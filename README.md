# Eines HTML i CSS I — PAC 3 (GastroCAT: rendiment web)

Portal de cuina catalana (**gastronomia**): portada (`/`), llistat de receptes
(`/categoria`), fitxes de pa amb tomàquet (`/det1`) i calçotada (`/det2`) i
pàgina de fonts (`/links`). Workflow **npm + Parcel + PostHTML + PostCSS**.

Web pública: https://anna-costa-eines.netlify.app/
Repositori: https://github.com/costanna/anna-costa-eines

La PAC 3 analitza i millora el **rendiment** de la web de la PAC 2 (Mòdul 4):
mesures de càrrega en *Regular 3G*, lazy loading, càrrega asíncrona de scripts i
les millores proposades per Google PageSpeed Insights. La documentació d'entrega
(PDF) es lliura a l'aula; la font és `docs/memoria-pac3.md`.

## Novetats PAC 3

- **Mapa sota demanda**: Leaflet (JS + CSS) viu a `src/mapa.js` i s'importa amb
  `import()` dinàmic quan el mapa és a 300 px de la pantalla
  (`IntersectionObserver`). El JS comú passa de 147 KB a ≈ 3 KB i les tessel·les
  d'OpenStreetMap ja no es baixen a la càrrega inicial.
- **Façana de YouTube**: miniatura `loading="lazy"` + botó; l'`iframe` es crea en
  clicar (sense JS, l'enllaç obre el vídeo a YouTube).
- **Scripts**: `index.js` amb `type="module" async` i inicialització quan el DOM
  és llest; Leaflet carregat de manera asíncrona amb l'import dinàmic.
- **CSS en línia** (`<style>@import "./styles.css";</style>`, resolt per Parcel):
  cap petició bloqueja el primer pintat.
- **Imatges**: `srcset` amb amplades ajustades a la mida real (hero 1440w, llistat
  640w, galeries 240w/720w); `loading="lazy"` fora de la primera pantalla i
  `eager` + `fetchpriority="high"` a l'element LCP.
- **Aparició progressiva**: només s'amaga el que comença fora de la pantalla, de
  manera que el contingut visible no espera el JS (millor Speed Index).
- **Memòria cau**: `Cache-Control: public, max-age=31536000, immutable` per als
  recursos amb hash (`netlify.toml`); l'HTML es continua revalidant.
- **Mesures reproduïbles**: scripts per a la càrrega en *Regular 3G* i per a
  PageSpeed Insights, amb les dades a `docs/mesures/`.

## Novetats PAC 2

## Novetats PAC 2

- **Imatges responsive**: cada `<img>` és ara un `<picture>` amb AVIF, WebP i
  JPEG de reserva, `srcset` amb 3 amplades (480/800/1280, hero de 800 a 1920) i
  `sizes` segons el context. Parcel genera les variants al build.
  `decoding="async"` i `fetchpriority` mantinguts.
- **Direcció d'art**: en mòbil, `<source media>` serveix un retall propi de
  l'hero de la portada (`hero-mobil.jpg`) i de la imatge destacada de les
  fitxes (`pa-destacada-mobil.jpg`, `calcots-destacada-mobil.jpg`).
- **Densitat de píxels**: la foto en forma de flama de la portada té mida fixa
  (240 × 392 px) i fa servir `srcset` amb descriptors `1x`/`2x`.
- **Optimització amb Sharp**: `sharp.config.json` amb JPEG 80, WebP 70 i AVIF 50.
  Respecte als JPG originals, l'AVIF estalvia un 68 % (3.946 KB → 1.256 KB).
- **Clipping amb `clip-path`**: tall en diagonal a l'hero (`92svh`) i als
  banners (`42svh`), etiquetes amb forma de cinta a les targetes, vora en ona
  amb un `<clipPath>` SVG a les imatges destacades i una foto retallada amb la
  forma de la flama del logo a la portada. Sense suport, el navegador
  ignora el retall (degradació elegant).
- **SVG**: logo amb flama animada des del CSS, favicon i pin del mapa.
- **Favicons**: SVG, PNG de 32 px i `apple-touch-icon` a totes les pàgines.
- **Animació web**: zoom de 4,5 s de l'hero (`heroZoom`), aparició de targetes i
  galeries amb `IntersectionObserver` (`.reveal` → `.is-visible`) i
  transicions a botons i navegació. Tot desactivat amb
  `prefers-reduced-motion` (bloc global `animation: none; transition: none`), i
  el contingut és visible sense JS (`.js .reveal`).

## Requisits

- Node.js ≥ 20 i npm

## Instal·lació

```bash
npm install
```

## Scripts (entorns)

| Ordre | Què fa |
| --- | --- |
| `npm run start` | Neteja i arrenca dev a http://localhost:1234 amb hot reload. |
| `npm run build` | Neteja i genera producció minificada amb hash + source maps a `dist/`. |
| `npm run clean` | Esborra `dist/` i `.parcel-cache` (multiplataforma). |
| `npm run parcel:dev` / `parcel:build` | Ordres pures de Parcel sense netejar. |
| `npm run mesura -- <url> <n> <sortida.json>` | Càrrega de les 5 pàgines en *Regular 3G* sense cache (mitjana retallada de *n* càrregues). |
| `npm run psi -- <url> <sortida.json> <n>` | PageSpeed Insights (mòbil i escriptori) amb mediana de *n* anàlisis. Clau a `PSI_KEY` o `~/.psi-key`. |
| `npm run taules` | Regenera les taules de `docs/memoria-pac3.md` a partir de `docs/mesures/*.json`. |
| `npm run pdf` | Genera el PDF de la memòria (no es versiona). |

## Estructura

```
.
├── src/
│   ├── index.html (/) · categoria.html (/categoria)
│   ├── det1.html (/det1) · det2.html (/det2) · links.html (/links)
│   ├── index.js (menú, pàgina activa, aparició progressiva, façanes, càrrega del mapa)
│   ├── mapa.js (Leaflet, carregat sota demanda)
│   ├── styles.css (responsive mobile-first, amb nesting, clip-path i animacions)
│   ├── img/ (fotos reals i retalls per a mòbil, flama.svg, favicons)
│   └── partials/header.html + footer.html (<include>, formes <clipPath>)
├── docs/
│   ├── memoria-pac3.md (font de la documentació de la PAC 3) + genera-pdf.mjs
│   ├── mesures/ (scripts de mesura, PageSpeed i taules + dades JSON)
│   ├── memoria-pac2.md (documentació de la PAC 2) + img/ (captures)
│   └── respostes-activitats.md (respostes M1, M2 i M3)
├── dist/ (generat, no es versiona)
├── .posthtmlrc · .postcssrc · .gitignore
├── sharp.config.json (qualitat per format: JPEG 80, WebP 70, AVIF 50)
├── netlify.toml (build, rewrites d'URL netes i capçaleres de memòria cau)
└── package.json (source: src/*.html, browserslist amb IE 11)
```

## Decisions (resum)

- **Parcel 2**: dev amb HMR; build amb hash, minificació i source maps.
  Les variants d'imatge es generen amb paràmetres a la URL
  (`img/hero.jpg?as=avif&width=800`) i Sharp.
- **Browserslist** amb `IE 11` (versions de fa 10 anys): Lightning CSS afegeix
  prefixos (`-ms-`) i `postcss-nesting` aplana regles; el JS és millora
  progressiva.
- **PostHTML + posthtml-include**: `header`/`footer` reutilitzats.
- **PostCSS + postcss-nesting**: nesting real al CSS (`nav`, `card`, `gallery`…).
- **Leaflet** (dependència externa visible): mapa interactiu a la portada, carregat sota demanda des de la PAC 3.
- **Responsive**: mobile-first, 700/1100px, hero `92svh`, vídeo 16:9 compatible.
- **WCAG 2.2 AA**: landmarks, `skip-link`, `aria-*`, `alt`, `focus-visible`,
  contrast, pàgina activa no només amb color, `lang="en"` als fragments en
  anglès, `scroll-padding-top` perquè la capçalera sticky no tapi el focus
  (2.4.11) i animacions de menys de 5 s (2.2.2). HTML validat amb el W3C
  sense errors.
- **URLs netes** `/categoria`, `/det1`, `/det2`, `/links` via rewrites 200.

## Desplegament (Netlify)

- **Build command:** `npm run build` — **Publish directory:** `dist`
- CD amb cada push a `main`.
