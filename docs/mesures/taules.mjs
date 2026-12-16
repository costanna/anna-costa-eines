// Genera les taules de la memòria a partir de les dades de docs/mesures/*.json
// i les escriu a docs/memoria-pac3.md entre els marcadors <!-- TAULA:nom --> i
// <!-- /TAULA:nom -->. Les dades que encara no existeixen surten com a "—".
// Ús: npm run taules
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const memoria = path.join(dir, '..', 'memoria-pac3.md');
const llegeix = (f) => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) : null);

const pagines = ['/', '/categoria', '/det1', '/det2', '/links'];
const mesures = [llegeix('1-inicial.json'), llegeix('2-primers-canvis.json'), llegeix('3-final.json')];
const psiAbans = llegeix('psi-abans.json');
const psiDespres = llegeix('psi-despres.json');

const num = (v, dec = 0) => (v == null ? '—' : v.toLocaleString('ca-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
const seg = (ms) => num(ms == null ? null : ms / 1000, 2);
const kb = (b) => num(b == null ? null : b / 1024, 0);
const fila = (m, p) => m?.resum?.[p] ?? null;

function taulaTemps() {
  const capM = '<th>1</th><th>2</th><th>3</th>';
  let h = '<table class="taula-temps">\n<thead>\n';
  h += '<tr><th rowspan="2">Pàgina</th><th colspan="3">Temps de càrrega (s)</th><th colspan="3">Pes total (KB)</th><th colspan="3">Pes transferit (KB)</th><th colspan="3">Recursos</th></tr>\n';
  h += `<tr>${capM}${capM}${capM}${capM}</tr>\n</thead>\n<tbody>\n`;
  for (const p of pagines) {
    const f = mesures.map((m) => fila(m, p));
    const cel = (fn) => f.map((x) => `<td>${x ? fn(x) : '—'}</td>`).join('');
    h += `<tr><th>${p}</th>${cel((x) => seg(x.load))}${cel((x) => kb(x.recursos))}${cel((x) => kb(x.transferit))}${cel((x) => num(x.peticions))}</tr>\n`;
  }
  h += '</tbody>\n</table>';
  return h;
}

function taulaPagines() {
  const ref = mesures.find((m) => m?.resum);
  let t = '| Pàgina | Títol | URL |\n|---|---|---|\n';
  for (const p of pagines) {
    const r = ref?.resum?.[p];
    t += `| ${p} | ${r?.titol ?? '—'} | <${r?.url ?? ''}> |\n`;
  }
  return t.trimEnd();
}

function taulaPsi() {
  const pt = (d, p, s) => d?.pagines?.[p]?.[s]?.puntuacio ?? null;
  let t = '| URL | Mòbil abans | Mòbil després | Escriptori abans | Escriptori després |\n|---|---:|---:|---:|---:|\n';
  for (const p of pagines) {
    t += `| ${p} | ${num(pt(psiAbans, p, 'mobile'))} | ${num(pt(psiDespres, p, 'mobile'))} | ${num(pt(psiAbans, p, 'desktop'))} | ${num(pt(psiDespres, p, 'desktop'))} |\n`;
  }
  return t.trimEnd();
}

function taulaMetriques() {
  const m = (d, p, k) => d?.pagines?.[p]?.mobile?.[k] ?? null;
  const parell = (p, k, fmt) => `${fmt(m(psiAbans, p, k))} → ${fmt(m(psiDespres, p, k))}`;
  const s1 = (v) => num(v == null ? null : v / 1000, 1);
  let t = '| Pàgina (mòbil) | FCP (s) | LCP (s) | Speed Index (s) | TBT (ms) | CLS |\n|---|---:|---:|---:|---:|---:|\n';
  for (const p of pagines) {
    t += `| ${p} | ${parell(p, 'FCP', s1)} | ${parell(p, 'LCP', s1)} | ${parell(p, 'SI', s1)} | ${parell(p, 'TBT', (v) => num(v))} | ${parell(p, 'CLS', (v) => num(v, 3))} |\n`;
  }
  return t.trimEnd();
}

const taules = { pagines: taulaPagines(), temps: taulaTemps(), psi: taulaPsi(), 'psi-metriques': taulaMetriques() };
let md = fs.readFileSync(memoria, 'utf8');
for (const [nom, contingut] of Object.entries(taules)) {
  const re = new RegExp(`(<!-- TAULA:${nom} -->)[\\s\\S]*?(<!-- /TAULA:${nom} -->)`);
  if (!re.test(md)) { console.warn(`Falta el marcador TAULA:${nom}`); continue; }
  md = md.replace(re, `$1\n${contingut}\n$2`);
}
fs.writeFileSync(memoria, md);
console.log('Taules actualitzades a docs/memoria-pac3.md');
