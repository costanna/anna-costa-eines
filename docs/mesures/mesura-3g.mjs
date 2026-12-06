// Mesura de càrrega amb Chrome emulant "Regular 3G" (100 ms, 750/250 kbit/s) i
// la cache desactivada, amb les mateixes dades que la barra inferior de la
// pestanya Xarxa de DevTools: peticions, transferit, recursos, DOMContentLoaded,
// Load i Finish. Cada càrrega es fa en un context de navegador nou.
// Ús: npm run mesura -- <baseUrl> <càrregues> <sortida.json>
// Resultat: mitjana retallada (es descarten la càrrega més ràpida i la més lenta).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const base = process.argv[2] ?? 'https://anna-costa-eines.netlify.app';
const runs = Number(process.argv[3] ?? 7);
const out = process.argv[4] ?? 'mesura.json';
const pages = ['/', '/categoria', '/det1', '/det2', '/links'];

const REGULAR_3G = { offline: false, latency: 100, downloadThroughput: (750 * 1024) / 8, uploadThroughput: (250 * 1024) / 8 };

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--window-size=1366,768'],
});

async function measure(url) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1366, height: 768, deviceScaleFactor: 1 });
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', REGULAR_3G);
  // L'antivirus local (Kaspersky) injecta scripts a cada pàgina: es bloquegen i no es compten.
  await cdp.send('Network.setBlockedURLs', { urls: ['*kaspersky-labs.com*'] });

  const reqs = new Map();
  let t0 = null;
  let lastActivity = Date.now();
  cdp.on('Network.requestWillBeSent', (e) => {
    if (e.request.url.startsWith('data:') || e.request.url.includes('kaspersky-labs.com')) return;
    if (t0 === null) t0 = e.timestamp;
    if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, type: e.type, decoded: 0, encoded: 0, end: null });
    lastActivity = Date.now();
  });
  cdp.on('Network.dataReceived', (e) => {
    const r = reqs.get(e.requestId);
    if (r) r.decoded += e.dataLength;
    lastActivity = Date.now();
  });
  cdp.on('Network.loadingFinished', (e) => {
    const r = reqs.get(e.requestId);
    if (r) { r.encoded = e.encodedDataLength; r.end = e.timestamp; }
    lastActivity = Date.now();
  });
  cdp.on('Network.loadingFailed', (e) => {
    const r = reqs.get(e.requestId);
    if (r) { r.end = e.timestamp; r.failed = true; }
    lastActivity = Date.now();
  });

  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  // Esperem 3 s sense activitat de xarxa per incloure les peticions posteriors al load.
  while (Date.now() - lastActivity < 3000) await new Promise((r) => setTimeout(r, 200));

  const timing = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    return { dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd };
  });
  const list = [...reqs.values()];
  const finish = Math.max(...list.filter((r) => r.end).map((r) => r.end)) - t0;
  const res = {
    requests: list.length,
    transferred: list.reduce((s, r) => s + r.encoded, 0),
    resources: list.reduce((s, r) => s + r.decoded, 0),
    finish: finish * 1000,
    dcl: timing.dcl,
    load: timing.load,
    title: await page.title(),
    detail: list.map((r) => ({ url: r.url, type: r.type, encoded: r.encoded, decoded: r.decoded })),
  };
  await ctx.close();
  return res;
}

const result = {};
for (const p of pages) {
  const url = base + p;
  result[p] = { url, runs: [] };
  for (let i = 0; i < runs; i++) {
    const r = await measure(url);
    result[p].runs.push(r);
    console.log(`${p} #${i + 1}: load ${Math.round(r.load)} ms · finish ${Math.round(r.finish)} ms · ${r.requests} req · ${(r.transferred / 1024).toFixed(1)} KB transf · ${(r.resources / 1024).toFixed(1)} KB rec`);
  }
}
await browser.close();

// Mitjana retallada: amb 3 o més càrregues es descarten la mínima i la màxima per treure soroll.
const retallada = (a) => {
  const o = [...a].sort((x, y) => x - y);
  const v = o.length >= 3 ? o.slice(1, -1) : o;
  return v.reduce((s, x) => s + x, 0) / v.length;
};
const kb = (b) => (b / 1024).toFixed(1);
const s = (ms) => (ms / 1000).toFixed(2);
const resum = {};
console.log('\nPàgina | Títol | Load (s) | Finish (s) | DOMContentLoaded (s) | Pes total (KB) | Transferit (KB) | Peticions');
for (const p of pages) {
  const rs = result[p].runs;
  const fila = {
    titol: rs[0].title,
    url: result[p].url,
    load: retallada(rs.map((r) => r.load)),
    finish: retallada(rs.map((r) => r.finish)),
    dcl: retallada(rs.map((r) => r.dcl)),
    recursos: retallada(rs.map((r) => r.resources)),
    transferit: retallada(rs.map((r) => r.transferred)),
    peticions: retallada(rs.map((r) => r.requests)),
    loads: rs.map((r) => Math.round(r.load)),
  };
  resum[p] = fila;
  console.log([p, fila.titol, s(fila.load), s(fila.finish), s(fila.dcl), kb(fila.recursos), kb(fila.transferit), fila.peticions.toFixed(1)].join(' | '));
}
result.resum = resum;
result.data = new Date().toISOString();
fs.writeFileSync(out, JSON.stringify(result, null, 2));
