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

## 3. Informe de millores (PageSpeed Insights)

### 3.1 Metodologia

L'anàlisi es fa amb l'API de PageSpeed Insights v5 (la mateixa que fa servir pagespeed.web.dev, Lighthouse 13.6) amb [`docs/mesures/psi.mjs`](mesures/psi.mjs) (`npm run psi`). Per a cada pàgina i format (mòbil i escriptori) es fan **3 anàlisis i es guarda la mediana**, perquè la puntuació varia d'una execució a l'altra. Per a cada anàlisi es desen la puntuació, les mètriques i totes les auditories per sota de 0,9, amb els recursos afectats (`docs/mesures/psi-abans.json` i `psi-despres.json`).

### 3.2 Resultat inicial

La primera anàlisi es va fer amb el lazy loading ja publicat. Les puntuacions ja eren altes (mòbil 98–100, escriptori 100), però hi havia una mètrica fora del verd i cinc recomanacions pendents a gairebé totes les pàgines:

| Suggeriment de PageSpeed | Pàgines | Estalvi estimat |
|---|---|---|
| Speed Index (mètrica en taronja: 4,2 s; verd < 3,4 s) | `/det1` mòbil | — |
| Sol·licituds de bloqueig de la renderització | Totes | FCP −40 a −300 ms |
| Millora la publicació d'imatges | `/` i `/categoria` escriptori; fitxes mòbil i escriptori | 8–139 KB per pàgina |
| Utilitza temps de vida eficients de la memòria cau | Totes | 11–34 KB |
| Arbre de dependències de la xarxa | Totes | — |

### 3.3 Millores aplicades

#### 1. Sol·licituds de bloqueig de la renderització

**Suggeriment.** `categoria.*.css` (3 KB comprimit) bloqueja el primer pintat: el navegador no pinta res fins que l'ha baixat. L'estalvi estimat és de 300 ms d'FCP en mòbil.

**Millora.** El CSS és petit i gairebé tot és necessari per a la primera pantalla (capçalera, hero, tipografia), així que no té sentit separar-ne una part crítica. Es posa sencer en línia dins de cada HTML. Parcel resol l'`@import` i insereix el CSS ja processat (nesting aplanat, prefixos i minificació):

```html
<!-- Abans -->
<link rel="stylesheet" href="styles.css" />
<!-- Ara -->
<style>@import "./styles.css";</style>
```

Cada HTML creix uns 2,5 KB comprimit (de ≈ 3,4 a 5,3–6,0 KB amb Brotli), però s'estalvia una petició sencera abans del primer pintat, amb la seva latència. En visites successives el CSS ja no es pot reaprofitar de la memòria cau, però amb 3 KB és un bon intercanvi. El resultat visual és idèntic: la comparació píxel a píxel de captures abans i després dona una diferència màxima de 3/255, que és soroll de descodificació de la imatge.

#### 2. Millora la publicació d'imatges

**Suggeriment.** Diverses imatges es baixaven més grans que la mida a què es mostren ("*This image file is larger than it needs to be*"):

| Imatge | Context | Es mostrava a | Es baixava |
|---|---|---|---|
| `hero` | Portada, escriptori | 1335 × 890 | 1920 px (283 KB) |
| Llistat (4 imatges) | `/categoria`, escriptori | 542 × 407 | 800 px |
| Galeria | Fitxes, escriptori | 229 × 172 | 480 px |
| Galeria | Fitxes, mòbil (DPR 1,75) | 662 px de dispositiu | 800 px |
| Destacada mòbil | `/det2`, mòbil | 662 px de dispositiu | 840 px |

**Millora.** Els `srcset` es completen amb amplades que encaixen amb la mida real de cada context. Les variants les genera Parcel amb sharp en els tres formats:

```html
<!-- Galeria: 240w per a escriptori (230 px CSS) i 720w per a mòbil -->
<source type="image/avif" sizes="(min-width: 700px) 230px, 100vw"
  srcset="img/calcots-3.jpg?as=avif&width=240 240w, img/calcots-3.jpg?as=avif&width=480 480w,
          img/calcots-3.jpg?as=avif&width=720 720w, img/calcots-3.jpg?as=avif&width=1280 1280w">
```

| Canvi | Variant abans → ara (AVIF) | Estalvi |
|---|---|---:|
| Hero: + 1440w | 1920w 276 KB → 1440w 157 KB | −43 % |
| Llistat: + 640w | 800w 23–41 KB → 640w 17–30 KB | −24 a −27 % |
| Galeria escriptori: + 240w | 480w 26–31 KB → 240w 8–9 KB | −69 a −72 % |
| Galeria mòbil: 800w → 720w | 66 KB → 58 KB (`calcots-3`) | −12 % |
| Destacada mòbil: 840w → 720w | 41 KB → 35 KB | −15 % |

Amb Chrome s'ha comprovat (`currentSrc`) que cada context tria la variant nova. Per als monitors amb DPR 2 es mantenen les variants grans.

La miniatura de la façana de YouTube també surt amb un estalvi de 4–8 KB per compressió. És un fitxer de `i.ytimg.com`: no se'n pot canviar la compressió i s'ha mantingut perquè és la imatge oficial del vídeo.

#### 3. Speed Index en mòbil a `/det1` (4,2 s)

**Diagnòstic.** Al detall de l'anàlisi, la tira de fotogrames mostra la pantalla en blanc fins als ≈ 2,4 s, tot i que tots els recursos ja eren a punt als 0,7 s (`load`). El desglossament de l'LCP indica 1,8 s de *element render delay*. A més, la imatge destacada de la fitxa, que en mòbil és a la primera pantalla, tenia la classe `.reveal`: el CSS la deixava amb `opacity: 0` fins que el JS s'executava i l'animava durant 0,7 s. El Speed Index mesura la rapidesa amb què es completa visualment la pantalla, així que contingut visible que espera el JS i una animació l'empitjoren.

**Millora.**
- El CSS en línia (millora 1) elimina l'espera del full d'estils abans del primer pintat.
- L'aparició progressiva ja no amaga res amb CSS. És el JS qui afegeix la classe `reveal--espera` als elements que, en la primera notificació de l'`IntersectionObserver`, són fora de la pantalla, i els anima quan hi entren. El que es veu en carregar es pinta de seguida, sense dependre del JS ni de l'animació:

```js
const observador = new IntersectionObserver((entrades) => {
  entrades.forEach((entrada) => {
    const el = entrada.target;
    if (!vistos.has(el)) {                    // estat inicial
      vistos.add(el);
      if (entrada.intersectionRatio > 0) observador.unobserve(el);   // ja es veu: no s'amaga
      else el.classList.add('reveal--espera');                       // fora de pantalla
    } else if (entrada.intersectionRatio >= 0.15) {
      el.classList.replace('reveal--espera', 'is-visible');          // entra: s'anima
      observador.unobserve(el);
    }
  });
}, { threshold: [0, 0.15] });
```

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal--espera { opacity: 0; }
  .reveal.is-visible { animation: puja 0.7s ease-out forwards; }
}
```

També millora la robustesa: sense JS o amb `prefers-reduced-motion`, no s'amaga mai res.

#### 4. Utilitza temps de vida eficients de la memòria cau

**Suggeriment.** PageSpeed assenyalava dos recursos de tercers:
- `/.netlify/scripts/hud` (11 KB): el script de la insígnia "Powered by Netlify", que Netlify injecta als projectes del pla gratuït creats des de l'agost de 2026. A més, la insígnia apareix a la pantalla (a la tira de fotogrames de PageSpeed es veu a sobre del contingut).
- La miniatura de `i.ytimg.com`.

**Millora.**
- **Insígnia de Netlify:** es manté. No forma part del codi del projecte sinó del servei d'allotjament: Netlify l'injecta en servir la pàgina i també decideix la seva capçalera de memòria cau, que no es pot canviar des de `netlify.toml`. Per tant, aquest avís continuarà sortint a PageSpeed i és un límit conegut de la mesura. L'única manera de treure'l seria apagar la insígnia a la configuració del projecte (*Project configuration → General → Powered by Netlify badge*), però és una decisió de l'allotjament, no una optimització de la web. Com que el script pesa 11 KB, el seu efecte sobre la puntuació és petit.
- **Miniatura de YouTube:** la seva capçalera de memòria cau la decideix YouTube. Només es baixa quan el vídeo s'acosta a la pantalla, i el seu efecte sobre l'LCP és nul.
- **Recursos propis:** revisant les capçaleres s'ha vist que Netlify servia tots els fitxers amb `Cache-Control: public, max-age=0, must-revalidate`, és a dir, que el navegador havia de revalidar-los a cada visita. Lighthouse no els marca perquè la revalidació és explícita, però com que Parcel posa un hash al nom de tots els recursos (`categoria.8881a26e.js`, `hero.cc765b72.avif`…), es poden guardar un any sense risc: si el contingut canvia, canvia el nom. S'ha afegit a `netlify.toml`, i l'HTML, que no té hash, es continua revalidant:

```toml
[[headers]]
  for = "/*.avif"   # també *.js, *.css, *.webp, *.jpeg, *.png i *.svg
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

#### 5. Arbre de dependències de la xarxa

**Suggeriment.** És una auditoria informativa: mostra la cadena de peticions crítiques (HTML → CSS i HTML → JS, ≈ 640 ms en mòbil) i indica que no hi ha cap origen candidat a `preconnect`.

**Millora.** Amb el CSS en línia, la cadena crítica es redueix a l'HTML: l'única dependència que queda és `index.js`, que és `async` i no bloqueja el pintat. No s'ha afegit cap `preconnect`, perquè els orígens externs (YouTube i OpenStreetMap) només es fan servir després d'una acció o d'un scroll. Obrir-hi connexions a la càrrega inicial competiria amb els recursos crítics.

### 3.4 Resultats abans i després

<!-- TAULA:psi -->
| URL | Mòbil abans | Mòbil després | Escriptori abans | Escriptori després |
|---|---:|---:|---:|---:|
| / | 99 | — | 100 | — |
| /categoria | 100 | — | 100 | — |
| /det1 | 98 | — | 100 | — |
| /det2 | 100 | — | 100 | — |
| /links | 100 | — | 100 | — |
<!-- /TAULA:psi -->

Mètriques de mòbil (abans → després):

<!-- TAULA:psi-metriques -->
| Pàgina (mòbil) | FCP (s) | LCP (s) | Speed Index (s) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|---:|
| / | 1,0 → — | 1,6 → — | 2,9 → — | 0 → — | 0,000 → — |
| /categoria | 0,8 → — | 1,3 → — | 2,7 → — | 0 → — | 0,000 → — |
| /det1 | 1,0 → — | 1,4 → — | 4,2 → — | 0 → — | 0,000 → — |
| /det2 | 0,8 → — | 1,7 → — | 1,1 → — | 0 → — | 0,003 → — |
| /links | 0,8 → — | 1,1 → — | 0,9 → — | 0 → — | 0,003 → — |
<!-- /TAULA:psi-metriques -->

⟨PENDENT: anàlisi amb les dades de psi-despres.json.⟩

---

## 4. Preguntes

### 4.1 Quins canvis detectes en les eines per a desenvolupadors en aplicar lazy loading a les imatges? Com afecta la performance?

A la pestanya *Xarxa*, les imatges amb `loading="lazy"` no apareixen a la càrrega inicial. Es demanen més tard, a mesura que es fa scroll, i al *waterfall* surten com a peticions noves, desplaçades a la dreta i iniciades per l'scroll. Baixen el nombre de peticions i els KB transferits fins al `load`. L'esdeveniment `load` també arriba abans, perquè ja no espera aquestes imatges.

Un detall que es veu clarament amb *Regular 3G*: Chrome no espera que la imatge entri a la pantalla, sinó que la demana quan és a una certa distància. Amb xarxes lentes aquesta distància és més gran (fins a 2.500 px), així que a `/categoria` les imatges de la llista es continuen baixant a la càrrega inicial. En connexions ràpides el marge és més petit.

Efecte sobre el rendiment:

- **Menys competència per l'amplada de banda.** La imatge LCP i el CSS es baixen abans, i milloren l'FCP, l'LCP i el Speed Index.
- **Menys dades** per a l'usuari que no arriba al final de la pàgina, cosa important en mòbil.
- **Riscos:** fer lazy la imatge LCP la retardaria (per això el hero és `eager` + `fetchpriority="high"`). Sense `width`/`height`, la imatge tampoc reservaria espai i provocaria salts (CLS). A més, la imatge pot no estar encara a punt quan l'usuari fa scroll ràpid.

### 4.2 Què passa en aplicar càrrega asíncrona als scripts? Quins problemes pot haver-hi?

Un `<script src>` normal atura el parser: el navegador deixa de construir el DOM fins que ha baixat i executat el fitxer. Els dos mètodes del mòdul 4 ho eviten d'una manera diferent:

| | Baixada | Execució | Ordre | `DOMContentLoaded` |
|---|---|---|---|---|
| `async` | En paral·lel | Tan bon punt arriba (interromp el parser un moment) | No garantit | No l'espera |
| `defer` | En paral·lel | En acabar el parser | Es respecta l'ordre del document | L'espera |

(`type="module"` és `defer` per defecte, i un script injectat amb JS o un `import()` dinàmic és asíncron.)

A la pràctica, el DOM es construeix abans, l'FCP no depèn del JS i, amb `async`, el `DOMContentLoaded` ja no espera la baixada del script. Problemes possibles:

- **DOM incomplet amb `async`:** si el script s'executa abans que el parser arribi a un element, `querySelector` retorna `null`. Per això `index.js` espera el `DOMContentLoaded` quan cal.
- **Ordre i dependències:** amb `async`, un script que depèn d'un altre (un plugin i la seva llibreria) pot executar-se primer i fallar. En aquests casos cal `defer` (que respecta l'ordre) o un import explícit. Aquí `mapa.js` importa Leaflet directament, i així l'ordre queda garantit.
- **Contingut sense millorar durant uns instants:** fins que el JS s'executa, el menú mòbil no respon o el mapa no hi és. Cal que la pàgina funcioni sense JS (el menú és accessible i les targetes són visibles sense la classe `js`).
- **`document.write`** no funciona en scripts asíncrons, i el codi que depèn de l'esdeveniment `load` o `DOMContentLoaded` es pot perdre si el script arriba tard.
- **Execució en un moment imprevisible:** amb `async`, una execució llarga pot coincidir amb la interacció de l'usuari i augmentar l'INP/TBT.

### 4.3 Es podria fer càrrega asíncrona d'estils? Quins problemes tindríem?

Sí. El navegador no té un atribut `async` per a `<link rel="stylesheet">`, però hi ha tècniques conegudes:

```html
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<!-- o bé -->
<link rel="stylesheet" href="styles.css" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>
```

Problemes:

- **FOUC (*flash of unstyled content*):** el navegador pinta l'HTML sense estils i, quan arriba el CSS, la pàgina canvia de cop. És una mala experiència i genera **CLS**, perquè els blocs canvien de mida i de posició.
- **LCP pitjor o enganyós:** si el hero depèn del CSS (mida, `clip-path`, superposició), es pinta dues vegades.
- **Dependència de JS** (`onload`): cal el `<noscript>` com a reserva.
- **Cal separar el CSS crític:** la solució correcta és posar en línia el CSS necessari per a la primera pantalla i carregar asíncronament la resta. Això duplica regles i complica el manteniment.

A GastroCAT sí que es carrega de manera asíncrona un full d'estils no crític: el `leaflet.css` arriba amb l'import dinàmic de `mapa.js`, només quan el mapa és a prop, i no es nota cap FOUC perquè no afecta la primera pantalla. El CSS principal (9 KB, ≈ 3 KB comprimit) no es carrega de manera asíncrona perquè és pràcticament tot crític. Per treure'l del camí crític s'ha optat per posar-lo en línia (apartat 3.3, millora 1): el primer pintat ja no espera cap petició, i no hi ha FOUC perquè els estils arriben amb el mateix HTML.
