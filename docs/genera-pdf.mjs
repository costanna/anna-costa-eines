// Genera el PDF d'entrega a partir de docs/memoria-pac3.md (Markdown → HTML → PDF amb Chrome).
// El PDF no es versiona (*.pdf és a .gitignore): es lliura a l'aula.
// Ús: npm run pdf
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import puppeteer from 'puppeteer-core';

const dir = path.dirname(fileURLToPath(import.meta.url));
const md = fs.readFileSync(path.join(dir, 'memoria-pac3.md'), 'utf8');
const sortida = path.join(dir, 'PAC3-Documentacio-Anna-Costa.pdf');

const css = `
  @page { size: A4; margin: 18mm 17mm 18mm 17mm; }
  body { font-family: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; font-size: 10pt; line-height: 1.45; color: #1f1a16; }
  h1 { font-size: 20pt; margin: 0 0 4pt; color: #9a3412; }
  h2 { font-size: 14pt; margin: 18pt 0 6pt; color: #9a3412; border-bottom: 1.5px solid #e0d5c3; padding-bottom: 2pt; break-after: avoid; }
  h3 { font-size: 11.5pt; margin: 12pt 0 4pt; break-after: avoid; }
  h4 { font-size: 10.5pt; margin: 10pt 0 3pt; break-after: avoid; }
  p, li { margin: 3pt 0; }
  ul { padding-left: 16pt; margin: 3pt 0; }
  hr { border: 0; border-top: 1px solid #e0d5c3; margin: 10pt 0; }
  a { color: #9a3412; text-decoration: none; }
  code { font-family: Consolas, "Cascadia Mono", monospace; font-size: 8.6pt; background: #f4efe6; padding: 0 2pt; border-radius: 2pt; }
  pre { background: #f4efe6; border-left: 3px solid #9a3412; padding: 5pt 7pt; border-radius: 3pt; white-space: pre-wrap; break-inside: avoid; margin: 5pt 0; }
  pre code { background: none; padding: 0; font-size: 8.2pt; line-height: 1.35; }
  table { border-collapse: collapse; width: 100%; margin: 5pt 0 7pt; font-size: 8.8pt; break-inside: avoid; }
  th, td { border: 1px solid #d8ccb8; padding: 2.5pt 4pt; vertical-align: top; }
  thead th { background: #f4efe6; }
  td { font-variant-numeric: tabular-nums; }
  .taula-temps td { text-align: right; }
  .taula-temps tbody th { text-align: left; background: #faf7f1; }
  em { color: #4b4239; }
`;

const html = `<!doctype html><html lang="ca"><head><meta charset="utf-8"><title>PAC 3 — Rendiment web — Anna Costa</title><style>${css}</style></head><body>${marked.parse(md)}</body></html>`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({
  path: sortida,
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:7.5pt;color:#777;width:100%;padding:0 17mm;display:flex;justify-content:space-between;font-family:Segoe UI,sans-serif"><span>Anna Costa · PAC 3 — Rendiment web</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  margin: { top: '16mm', bottom: '18mm', left: '17mm', right: '17mm' },
});
const pagines = (fs.readFileSync(sortida, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
await browser.close();
console.log(`PDF generat: ${sortida} (${pagines} pàgines)`);
