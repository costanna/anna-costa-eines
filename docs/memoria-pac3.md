# PAC 3 — Rendiment web

**Anna Costa** · Eines HTML i CSS I (UOC) · Desembre de 2026

- **Web pública:** <https://anna-costa-eines.netlify.app/>
- **Repositori:** <https://github.com/costanna/anna-costa-eines>

GastroCAT és el portal de cuina catalana de les PAC 1 i 2 (5 pàgines: `/`, `/categoria`, `/det1`, `/det2` i `/links`), construït amb Parcel, PostHTML i PostCSS i publicat a Netlify. En aquesta PAC s'analitza el rendiment de cada pàgina, s'aplica lazy loading i càrrega asíncrona de scripts i es corregeixen els punts que detecta Google PageSpeed Insights.

---

## 1. Taula i anàlisi del temps de càrrega

### 1.1 Metodologia

- **Condicions:** Chrome 158 amb el perfil de xarxa *Regular 3G* de DevTools (latència 100 ms, baixada 750 kbit/s, pujada 250 kbit/s), *Disable cache* activat i finestra d'escriptori de 1366 × 768.
- **Automatització:** les càrregues es fan amb [`docs/mesures/mesura-3g.mjs`](mesures/mesura-3g.mjs) (`npm run mesura`), que controla Chrome pel protocol de DevTools i recull les mateixes dades que la barra inferior de la pestanya *Xarxa*: peticions, *transferred* (bytes per la xarxa, comprimits), *resources* (pes total descomprimit), *DOMContentLoaded*, *Load* i *Finish*. Cada càrrega es fa en un context de navegador nou, sense cookies ni cache.
- **Mitjana sense soroll:** 7 càrregues per pàgina; es descarten la més ràpida i la més lenta i es fa la mitjana de les 5 restants (mitjana retallada). Així, una càrrega anòmala, com la de 7,9 s de `/det2` a la primera tanda (les altres eren de 5,2 a 5,7 s), no altera el resultat.
- **Antivirus:** l'antivirus de l'equip injecta uns 870 KB de scripts propis a totes les pàgines. Es bloquegen i no es compten, perquè no formen part de la web.
- **Temps de càrrega:** és l'esdeveniment `load`. *Finish* (fi de l'última petició) és gairebé igual perquè, després del `load`, la pàgina no fa peticions fins que l'usuari fa scroll.

Les dades completes de cada càrrega (temps i llista de recursos) són a `docs/mesures/*.json`.

### 1.2 Taula comparativa

Les tres mesures corresponen a: **1** web de la PAC 2 abans de cap canvi; **2** després del lazy loading del mapa i dels vídeos; **3** versió final, amb el script `async` i les millores de PageSpeed (apartat 3). El script `async` es va publicar amb les millores, de manera que el seu efecte surt a la mesura 3.

<!-- TAULA:pagines -->
| Pàgina | Títol | URL |
|---|---|---|
| / | GastroCAT — Cuina catalana | <https://anna-costa-eines.netlify.app/> |
| /categoria | Receptes — GastroCAT | <https://anna-costa-eines.netlify.app/categoria> |
| /det1 | Pa amb tomàquet — GastroCAT | <https://anna-costa-eines.netlify.app/det1> |
| /det2 | Calçotada — GastroCAT | <https://anna-costa-eines.netlify.app/det2> |
| /links | Enllaços — GastroCAT | <https://anna-costa-eines.netlify.app/links> |
<!-- /TAULA:pagines -->

<!-- TAULA:temps -->
<table class="taula-temps">
<thead>
<tr><th rowspan="2">Pàgina</th><th colspan="3">Temps de càrrega (s)</th><th colspan="3">Pes total (KB)</th><th colspan="3">Pes transferit (KB)</th><th colspan="3">Recursos</th></tr>
<tr><th>1</th><th>2</th><th>3</th><th>1</th><th>2</th><th>3</th><th>1</th><th>2</th><th>3</th><th>1</th><th>2</th><th>3</th></tr>
</thead>
<tbody>
<tr><th>/</th><td>10,03</td><td>4,53</td><td>—</td><td>1.016</td><td>396</td><td>—</td><td>885</td><td>366</td><td>—</td><td>28</td><td>9</td><td>—</td></tr>
<tr><th>/categoria</th><td>3,56</td><td>3,21</td><td>—</td><td>435</td><td>282</td><td>—</td><td>294</td><td>252</td><td>—</td><td>11</td><td>10</td><td>—</td></tr>
<tr><th>/det1</th><td>4,12</td><td>2,23</td><td>—</td><td>320</td><td>196</td><td>—</td><td>179</td><td>167</td><td>—</td><td>12</td><td>11</td><td>—</td></tr>
<tr><th>/det2</th><td>5,22</td><td>3,27</td><td>—</td><td>416</td><td>288</td><td>—</td><td>274</td><td>258</td><td>—</td><td>12</td><td>11</td><td>—</td></tr>
<tr><th>/links</th><td>1,95</td><td>1,62</td><td>—</td><td>293</td><td>140</td><td>—</td><td>151</td><td>109</td><td>—</td><td>7</td><td>6</td><td>—</td></tr>
</tbody>
</table>
<!-- /TAULA:temps -->

*Temps de càrrega: esdeveniment `load`, mitjana retallada de 7 càrregues. Pes total: bytes descomprimits. Pes transferit: bytes per la xarxa. Recursos: peticions.*

### 1.3 Anàlisi

**Mesura 1 (punt de partida).** La portada és la pàgina més lenta: 10,0 s i 885 KB transferits per a 28 peticions. El pes es reparteix així:

| Recurs (portada, mesura 1) | Transferit |
|---|---:|
| 18 tessel·les d'OpenStreetMap | 477 KB |
| Imatges pròpies (hero i targetes) | 336 KB |
| JS (amb Leaflet) | 41 KB |
| HTML + 2 CSS + script de Netlify | 30 KB |

Més de la meitat del pes (54 %) és el mapa, que és al final de la pàgina. Amb 750 kbit/s (≈ 94 KB/s), aquests 477 KB representen uns 5 s de baixada que retarden el `load`. A totes les pàgines el `DOMContentLoaded` (1,5–3,1 s) era alt per la mateixa raó: el JS diferit de 41 KB s'havia de baixar i executar abans que es disparés l'esdeveniment.

**Mesura 2 (lazy loading).**

| Pàgina | `load` | Transferit | `DOMContentLoaded` |
|---|---:|---:|---:|
| `/` | 10,03 → 4,53 s (−55 %) | 885 → 366 KB (−59 %) | 2,07 → 0,62 s |
| `/det1` | 4,12 → 2,23 s (−46 %) | 179 → 167 KB (−7 %) | 2,52 → 0,61 s |
| `/det2` | 5,22 → 3,27 s (−37 %) | 274 → 258 KB (−6 %) | 3,08 → 0,61 s |
| `/links` | 1,95 → 1,62 s (−17 %) | 151 → 109 KB (−28 %) | 1,49 → 0,58 s |
| `/categoria` | 3,56 → 3,21 s (−10 %) | 294 → 252 KB (−14 %) | 2,75 → 0,59 s |

- **Portada:** les tessel·les i Leaflet ja no es baixen a la càrrega inicial i les peticions baixen de 28 a 9. El temps que queda és bàsicament el hero (277 KB en AVIF a 1920 px), que és l'element LCP i no s'ha de fer lazy.
- **Fitxes `det1` i `det2`:** guanyen gairebé 2 s amb només un 6–7 % menys de bytes. Hi ha dues causes: el JS passa de 41 a 2 KB, i l'`iframe` de YouTube, encara que tenia `loading="lazy"`, començava a carregar-se i el `load` de la pàgina l'esperava. Ara només hi ha la miniatura de la façana (≈ 30 KB).
- **`DOMContentLoaded`:** baixa a ≈ 0,6 s a totes les pàgines, perquè ara depèn d'un JS de 2 KB i no de 41 KB.
- **`/categoria`** és la que millora menys: no té mapa ni vídeo, i amb *Regular 3G* Chrome baixa les imatges del llistat encara que siguin `lazy`, perquè el marge de càrrega anticipada és més gran en connexions lentes (vegeu 4.1).

**Mesura 3 (versió final).** ⟨PENDENT: anàlisi amb les dades de la mesura 3.⟩

---

## 2. Primers canvis: lazy loading i càrrega asíncrona

### 2.1 Punt de partida

La PAC 2 ja incloïa algunes optimitzacions:

- `loading="lazy"` a totes les imatges que queden per sota de la primera pantalla, i `loading="eager"` + `fetchpriority="high"` a la imatge principal (hero o bàner), que és l'element LCP.
- `width` i `height` a totes les imatges, perquè el navegador reservi l'espai abans de baixar-les i no hi hagi salts de maquetació (CLS).
- `loading="lazy"` als `iframe` de YouTube.
- Un únic script `type="module"`, que ja es comporta com `defer`.

Tot i això, la primera mesura mostrava dos problemes:

1. **Leaflet anava dins del JS principal de totes les pàgines.** El fitxer feia 147 KB (41 KB comprimits) i també es baixava a les quatre pàgines sense mapa. A la portada, a més, el mapa es creava de seguida i demanava 18 tessel·les d'OpenStreetMap (≈ 500 KB) encara que el mapa quedés fora de la pantalla.
2. **`loading="lazy"` en un iframe només retarda la càrrega fins que l'iframe s'acosta a la pantalla.** Quan hi arriba, el reproductor de YouTube baixa uns 30 recursos, encara que l'usuari no vegi el vídeo.

### 2.2 Lazy loading

**Imatges (atribut `loading`).** Es manté el criteri de la PAC 2: `lazy` per a tot el que és fora de la primera pantalla i `eager` per a l'element LCP, perquè fer lazy la imatge principal la retardaria.

```html
<!-- Hero (LCP): càrrega immediata i prioritat alta -->
<img class="hero__bg" src="img/hero.jpg?width=1280" … width="1920" height="1280"
     loading="eager" fetchpriority="high" decoding="async">

<!-- Targetes, galeries i llistat: només quan s'acosten a la pantalla -->
<img src="img/crema.jpg?width=800" … width="1280" height="960"
     loading="lazy" decoding="async">
```

**Mapa (import dinàmic + `IntersectionObserver`).** El codi de Leaflet passa a un mòdul propi, `src/mapa.js`, que importa la llibreria i el seu CSS. `index.js` només l'importa quan el contenidor del mapa és a menys de 300 px de la pantalla. Parcel genera un fitxer a part (`mapa.*.js` + `mapa.*.css`) que no es baixa a les altres pàgines.

```js
// src/index.js
const mapEl = document.querySelector('#mapa');
if (mapEl) {
  const carregaMapa = () => import('./mapa.js').then(({ default: iniciaMapa }) => iniciaMapa(mapEl));
  if ('IntersectionObserver' in window) {
    const obsMapa = new IntersectionObserver((entrades) => {
      if (entrades.some((entrada) => entrada.isIntersecting)) {
        obsMapa.disconnect();
        carregaMapa();
      }
    }, { rootMargin: '300px 0px' });
    obsMapa.observe(mapEl);
  } else {
    carregaMapa(); // navegadors sense IntersectionObserver
  }
}
```

**Vídeos (façana).** L'`iframe` se substitueix per un enllaç amb la miniatura del vídeo (`loading="lazy"`) i un botó de reproducció dibuixat amb CSS. En clicar-hi, el JS crea l'`iframe` amb `autoplay=1` i hi passa el focus. Sense JS, l'enllaç obre el vídeo a YouTube.

```html
<a class="video__facana" href="https://www.youtube.com/watch?v=2pwY-sprtIM"
   data-video="2pwY-sprtIM" data-titol="Vídeo: Pa amb tomàquet, …">
  <img src="https://i.ytimg.com/vi_webp/2pwY-sprtIM/hqdefault.webp" alt=""
       width="480" height="360" loading="lazy" decoding="async">
  <span class="video__play" aria-hidden="true"></span>
  <span class="visually-hidden">Reprodueix el vídeo: Pa amb tomàquet, …</span>
</a>
```

```js
enllac.addEventListener('click', (ev) => {
  ev.preventDefault();
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube.com/embed/${enllac.dataset.video}?autoplay=1`;
  iframe.title = enllac.dataset.titol;
  // … allow, referrerPolicy, allowFullscreen
  enllac.replaceWith(iframe);
  iframe.focus();
});
```

Abans de clicar, només es baixa la miniatura (26–30 KB). El reproductor (≈ 30 peticions) només es carrega si l'usuari vol veure el vídeo.

### 2.3 Càrrega asíncrona de scripts

La pàgina té tres scripts:

| Script | Abans | Ara | Motiu |
|---|---|---|---|
| Classe `js` a `<html>` (en línia, 80 bytes) | Síncron | Síncron | S'ha d'executar abans de pintar, perquè `.js .reveal` amagui les targetes sense parpelleig; no fa cap petició |
| `index.js` (menú, pàgina activa, any, animacions, façanes) | `type="module"` (diferit) | `type="module"` + **`async`** | No depèn de cap altre script; no ha de retardar el `DOMContentLoaded` |
| Leaflet (`mapa.js`) | Dins d'`index.js` | **Import dinàmic** (sempre asíncron, sota demanda) | Només fa falta a la portada i quan el mapa és a prop |

```html
<script>document.documentElement.className=document.documentElement.className.replace('no-js','js');</script>
<script type="module" src="index.js" async></script>
```

Amb `async`, el navegador baixa el fitxer en paral·lel sense aturar el parser i l'executa tan bon punt arriba, sense esperar que acabi l'HTML. Per això el codi, que treballa amb el DOM, ara és dins d'una funció `inicia()`. Si el script arriba abans que el parser acabi, la funció espera el `DOMContentLoaded`:

```js
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicia, { once: true });
} else {
  inicia();
}
```

Al build, Parcel conserva l'atribut als dos fitxers que genera: el mòdul per als navegadors moderns i el `nomodule` per a IE 11 (`<script nomodule async defer>`).

---

