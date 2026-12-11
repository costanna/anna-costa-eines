// PageSpeed Insights (API v5): puntuació de rendiment, mètriques i auditories
// pendents de cada pàgina, en mòbil i escriptori.
// La clau es llegeix de la variable PSI_KEY o del fitxer ~/.psi-key (mai del repositori).
// Ús: npm run psi -- <baseUrl> <sortida.json> [repeticions]
// Amb diverses repeticions es guarda la mediana de la puntuació.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const base = process.argv[2] ?? 'https://anna-costa-eines.netlify.app';
const out = process.argv[3] ?? 'psi.json';
const reps = Number(process.argv[4] ?? 1);
const pages = ['/', '/categoria', '/det1', '/det2', '/links'];
const keyFile = path.join(os.homedir(), '.psi-key');
const key = process.env.PSI_KEY ?? (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8').trim() : '');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function psi(url, strategy) {
  const params = new URLSearchParams({ url, strategy, category: 'performance', locale: 'ca' });
  if (key) params.set('key', key);
  for (let intent = 1; intent <= 4; intent++) {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`);
    if (res.ok) return res.json();
    console.error(`${strategy} ${url}: HTTP ${res.status} (intent ${intent})`);
    await wait(10000 * intent);
  }
  throw new Error(`PageSpeed Insights ha fallat per a ${url}`);
}

function resum(lh) {
  const a = lh.audits;
  const llista = (x) => (Array.isArray(x.details?.items) ? x.details.items : []);
  const pendents = Object.values(a)
    .filter((x) => x.score !== null && x.score < 0.9 && !['metrics', 'manual', 'informative', 'notApplicable'].includes(x.scoreDisplayMode))
    .map((x) => ({
      id: x.id,
      titol: x.title,
      valor: x.displayValue ?? '',
      score: x.score,
      estalvi: x.metricSavings ?? null,
      recursos: llista(x).slice(0, 8).map((i) => ({ url: i.url ?? i.node?.snippet ?? i.label ?? '', bytes: i.wastedBytes ?? i.totalBytes ?? null, ms: i.wastedMs ?? null })),
    }));
  return {
    puntuacio: Math.round(lh.categories.performance.score * 100),
    FCP: a['first-contentful-paint'].numericValue,
    LCP: a['largest-contentful-paint'].numericValue,
    TBT: a['total-blocking-time'].numericValue,
    CLS: a['cumulative-layout-shift'].numericValue,
    SI: a['speed-index'].numericValue,
    pendents,
    lighthouse: lh.lighthouseVersion,
    fetchTime: lh.fetchTime,
  };
}

const mediana = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const result = { data: new Date().toISOString(), base, pagines: {} };
for (const p of pages) {
  result.pagines[p] = {};
  for (const strategy of ['mobile', 'desktop']) {
    const runs = [];
    for (let i = 0; i < reps; i++) runs.push(resum((await psi(base + p, strategy)).lighthouseResult));
    const m = mediana(runs.map((r) => r.puntuacio));
    const triat = runs.find((r) => r.puntuacio === m);
    result.pagines[p][strategy] = { ...triat, puntuacions: runs.map((r) => r.puntuacio) };
    console.log(
      strategy.padEnd(7), p.padEnd(10), String(m).padStart(3),
      `FCP ${(triat.FCP / 1000).toFixed(1)} s · LCP ${(triat.LCP / 1000).toFixed(1)} s · TBT ${Math.round(triat.TBT)} ms · CLS ${triat.CLS.toFixed(3)} · SI ${(triat.SI / 1000).toFixed(1)} s`,
      '|', triat.pendents.map((x) => x.id).join(', ') || 'cap',
    );
  }
}
fs.writeFileSync(out, JSON.stringify(result, null, 2));
