# PAC 3: Rendiment web

**Anna Costa** · Eines HTML i CSS I (UOC) · Desembre de 2026

- **Web pública:** <https://anna-costa-eines.netlify.app/>
- **Repositori:** <https://github.com/costanna/anna-costa-eines>

Per a aquesta PAC he treballat sobre GastroCAT, el portal de cuina catalana que vaig fer a les PAC 1 i 2. Té cinc pàgines (`/`, `/categoria`, `/det1`, `/det2` i `/links`), està fet amb Parcel, PostHTML i PostCSS i el tinc publicat a Netlify. He mesurat quant triga a carregar cada pàgina, hi he aplicat lazy loading i càrrega asíncrona de scripts i després he anat corregint el que em marcava PageSpeed Insights.

---

## 1. Taula i anàlisi del temps de càrrega

### 1.1 Com he mesurat

He fet totes les mesures amb Chrome i el perfil de xarxa *Regular 3G* de DevTools (100 ms de latència, 750 kbit/s de baixada i 250 kbit/s de pujada), amb *Disable cache* activat i una finestra d'escriptori de 1366 × 768.

Com que havia de carregar cada pàgina moltes vegades i en tres moments diferents, en lloc de fer-ho a mà vaig fer un script petit, [`docs/mesures/mesura-3g.mjs`](mesures/mesura-3g.mjs) (`npm run mesura`), que obre Chrome, aplica el mateix perfil de xarxa i apunta el mateix que surt a la barra inferior de la pestanya *Xarxa*: peticions, *transferred*, *resources*, `DOMContentLoaded`, `load` i *Finish*. Cada càrrega la fa en una finestra nova, sense cookies ni cache.

Carrego cada pàgina 7 vegades, trec la més ràpida i la més lenta i faig la mitjana de les altres 5. Ho vaig decidir després de la primera tanda: una càrrega de `/det2` va trigar 7,9 s quan les altres anaven de 5,2 a 5,7 s, i m'hauria espatllat la mitjana.

També em va passar una cosa curiosa: les primeres proves em donaven pesos molt més alts del normal. Mirant la pestanya *Xarxa* vaig veure que l'antivirus de l'ordinador (Kaspersky) afegeix uns 870 KB de scripts seus a totes les pàgines. A l'script els bloquejo i no els compto, perquè no formen part de la web.

Com a temps de càrrega faig servir l'esdeveniment `load`. El *Finish* surt pràcticament igual, perquè després del `load` la pàgina no demana res més fins que l'usuari fa scroll. Totes les dades de cada càrrega són a `docs/mesures/*.json`.

### 1.2 Taula comparativa

He fet tres mesures: la **1** amb la web de la PAC 2 tal com estava, la **2** després del lazy loading del mapa i dels vídeos, i la **3** amb la versió final, que inclou el script `async` i les millores de PageSpeed. El script `async` el vaig publicar juntament amb les millores, i per això el seu efecte surt a la mesura 3.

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
<tr><th>/</th><td>10,03</td><td>4,53</td><td>3,20</td><td>1.016</td><td>396</td><td>241</td><td>885</td><td>366</td><td>242</td><td>28</td><td>9</td><td>7</td></tr>
<tr><th>/categoria</th><td>3,56</td><td>3,21</td><td>2,80</td><td>435</td><td>282</td><td>210</td><td>294</td><td>252</td><td>211</td><td>11</td><td>10</td><td>8</td></tr>
<tr><th>/det1</th><td>4,12</td><td>2,23</td><td>2,03</td><td>320</td><td>196</td><td>141</td><td>179</td><td>167</td><td>142</td><td>12</td><td>11</td><td>9</td></tr>
<tr><th>/det2</th><td>5,22</td><td>3,27</td><td>2,50</td><td>416</td><td>288</td><td>189</td><td>274</td><td>258</td><td>190</td><td>12</td><td>11</td><td>9</td></tr>
<tr><th>/links</th><td>1,95</td><td>1,62</td><td>1,58</td><td>293</td><td>140</td><td>105</td><td>151</td><td>109</td><td>104</td><td>7</td><td>6</td><td>4</td></tr>
</tbody>
</table>
<!-- /TAULA:temps -->

*Temps de càrrega: esdeveniment `load`, mitjana de 5 càrregues (de 7, sense la més ràpida i la més lenta). Pes total: bytes descomprimits. Pes transferit: bytes que passen per la xarxa. Recursos: nombre de peticions.*

### 1.3 Anàlisi

**Mesura 1.** La portada era de lluny la pàgina més lenta: 10 segons i 885 KB per a 28 peticions. Quan vaig mirar d'on venia tant de pes em vaig endur una sorpresa: 477 KB eren les 18 tessel·les d'OpenStreetMap del mapa, que està al final de la pàgina i que gairebé ningú veu en entrar. Les imatges pròpies sumaven 336 KB, el JS (amb Leaflet a dins) 41 KB i l'HTML, els dos CSS i el script de Netlify, uns 30 KB més. A 750 kbit/s, que són uns 94 KB per segon, només el mapa ja eren 5 segons de baixada.

També em va cridar l'atenció que el `DOMContentLoaded` anés d'1,5 a 3,1 s a totes les pàgines. La causa era la mateixa: com que Leaflet anava dins del JS principal, totes les pàgines havien de baixar 41 KB de JS abans que es disparés l'esdeveniment, encara que no tinguessin mapa.

**Mesura 2.** Després del lazy loading del mapa i dels vídeos (apartat 2), la portada va passar de 10,03 a 4,53 s i de 885 a 366 KB, i les peticions de 28 a 9. El temps que li queda és sobretot el hero, que en aquell moment pesava 277 KB. Com que és la imatge LCP, no té sentit fer-la lazy.

Les fitxes són les que em van sorprendre més: `/det1` va passar de 4,12 a 2,23 s i `/det2` de 5,22 a 3,27 s, quan només baixaven un 6 o 7 % menys de bytes. Hi ha dues raons. Per una banda, el JS va passar de 41 a 2 KB. Per l'altra, l'`iframe` de YouTube, tot i tenir `loading="lazy"`, començava a carregar-se igualment i el `load` de la pàgina l'esperava. Ara, en lloc del reproductor, només es baixa la miniatura, d'uns 30 KB.

El `DOMContentLoaded` va baixar a uns 0,6 s a totes les pàgines, ja que ara només depèn d'un JS de 2 KB. La pàgina que menys va millorar va ser `/categoria` (de 3,56 a 3,21 s), perquè no té ni mapa ni vídeo. A més, amb *Regular 3G* Chrome baixa igualment les imatges del llistat encara que siguin `lazy` (ho explico a la pregunta 4.1).

**Mesura 3.**

| Pàgina | `load` (2 / 3) | Transferit (2 / 3) | Peticions (2 / 3) | `load` des de la 1 |
|---|---:|---:|---:|---:|
| `/` | 4,53 / 3,20 s (−29 %) | 366 / 242 KB (−34 %) | 9 / 7 | −68 % |
| `/det2` | 3,27 / 2,50 s (−24 %) | 258 / 190 KB (−26 %) | 11 / 9 | −52 % |
| `/categoria` | 3,21 / 2,80 s (−13 %) | 252 / 211 KB (−16 %) | 10 / 8 | −21 % |
| `/det1` | 2,23 / 2,03 s (−9 %) | 167 / 142 KB (−15 %) | 11 / 9 | −51 % |
| `/links` | 1,62 / 1,58 s (−2 %) | 109 / 104 KB (−5 %) | 6 / 4 | −19 % |

Gairebé tota la millora d'aquesta última mesura ve de les imatges, que explico a la millora 2 de l'apartat 3.3. En aquesta mesura es veu en el hero de la portada (de 277 a 158 KB), en les galeries de `/det1` (de 38 a 17 KB) i de `/det2` (de 89 a 25 KB) i en les quatre imatges del llistat de `/categoria` (de 149 a 112 KB).

A totes les pàgines hi ha dues peticions menys. Una és el CSS, que ara va dins de l'HTML. L'altra és el script de la insígnia de Netlify, però aquesta no és una millora meva, sinó una diferència de la manera de mesurar (ho explico a la nota de sota).

L'`async` gairebé no el noto en els números: el `DOMContentLoaded` ha passat de 0,58–0,62 s a 0,52–0,59 s. És lògic, perquè el script només pesa 2 KB i, com que ja era `type="module"`, abans també s'executava de manera diferida.

A la portada encara queden 3,2 s, i dos terços del pes (158 de 242 KB) són el hero. A 94 KB per segon, només baixar els 242 KB ja són uns 2,6 s. Per anar més avall hauria de baixar la qualitat de la foto principal, i he preferit no fer-ho perquè és el primer que es veu de la web.

*Nota sobre la mesura 3.* La mesura 3 i el PageSpeed final els vaig fer el 15 de desembre sobre un desplegament de prova del mateix projecte de Netlify (<https://pac3-final--anna-costa-eines.netlify.app>), amb la mateixa compilació i el mateix `netlify.toml` que la versió publicada. Hi ha dues coses que he de comentar. La primera és que en els desplegaments de prova Netlify no posa la insígnia, així que en aquesta mesura no hi ha la petició del seu script, d'11 KB. Dels 124 KB que s'estalvien a la portada, 11 venen d'aquí. La segona la vaig descobrir mirant per què l'HTML pesava tant a la taula: el Chrome que fa servir el meu script rep l'HTML de Netlify sense comprimir. Passa igual a les tres mesures, així que es poden comparar entre elles, però amb el CSS en línia l'HTML surt uns 10 KB més gran del que és en realitat. Amb `curl` i `Accept-Encoding: br`, la portada arriba comprimida amb Brotli i fa 6,3 KB (abans de posar el CSS en línia, 3,7 KB).

---

## 2. Primers canvis: lazy loading i càrrega asíncrona

### 2.1 D'on partia

A la PAC 2 ja havia fet algunes coses pensant en el rendiment. Totes les imatges de sota de la primera pantalla tenien `loading="lazy"`, i la imatge principal de cada pàgina, que és l'element LCP, tenia `loading="eager"` i `fetchpriority="high"`. Totes les imatges tenien `width` i `height` per evitar salts de maquetació, els `iframe` de YouTube ja eren `lazy` i el JS era un únic script `type="module"`, que es comporta com `defer`.

Tot i així, la primera mesura em va ensenyar dos problemes que no havia vist. El primer és que Leaflet anava dins del JS principal: el fitxer feia 147 KB (41 KB comprimit) i es baixava a les cinc pàgines, quan només la portada té mapa. A més, a la portada el mapa es creava de seguida i demanava les 18 tessel·les encara que no es veiés. El segon és que `loading="lazy"` en un `iframe` només retarda la càrrega fins que l'`iframe` s'acosta a la pantalla. Quan hi arriba, el reproductor de YouTube baixa uns 30 recursos, tant si l'usuari mira el vídeo com si no.

### 2.2 Lazy loading

**Imatges.** Amb l'atribut `loading` he mantingut el criteri de la PAC 2: `lazy` per a tot el que queda fora de la primera pantalla, i `eager` per a la imatge LCP, perquè si la fes lazy arribaria més tard.

```html
<!-- Hero (LCP): es carrega de seguida i amb prioritat alta -->
<img class="hero__bg" src="img/hero.jpg?width=1280" … width="1920" height="1280"
     loading="eager" fetchpriority="high" decoding="async">

<!-- Targetes, galeries i llistat: només quan s'acosten a la pantalla -->
<img src="img/crema.jpg?width=800" … width="1280" height="960"
     loading="lazy" decoding="async">
```

**Mapa.** He passat tot el codi de Leaflet a un fitxer a part, `src/mapa.js`, que importa la llibreria i el seu CSS. Des d'`index.js` només l'importo quan el mapa és a menys de 300 px de la pantalla. Com que és un `import()` dinàmic, Parcel en fa un fitxer separat (`mapa.*.js` i `mapa.*.css`), i les pàgines sense mapa ja no el baixen mai.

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

**Vídeos.** He canviat l'`iframe` per una "façana": un enllaç amb la miniatura del vídeo (també `lazy`) i un botó de reproducció fet amb CSS. Quan l'usuari hi clica, el JS crea l'`iframe` amb `autoplay=1` i hi posa el focus, perquè amb el teclat no es perdi. Si no hi ha JS, l'enllaç obre el vídeo a YouTube.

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

Així, mentre l'usuari no clica, només es baixa la miniatura (26–30 KB), i les 30 peticions del reproductor només es fan si de veritat vol veure el vídeo.

### 2.3 Càrrega asíncrona de scripts

La web té tres scripts. El primer és un script en línia, d'una sola línia, que canvia la classe `no-js` per `js` a l'etiqueta `<html>`. L'he deixat síncron a propòsit: no fa cap petició i s'ha d'executar abans de pintar, perquè el CSS del menú mòbil (`.js .site-nav`) el pugui plegar sense que es vegi un parpelleig.

El segon és `index.js`, que porta el menú, la pàgina activa, l'any del peu, les animacions i les façanes dels vídeos. Abans era `type="module"` i ara també és `async`. No depèn de cap altre script, així que no hi ha cap problema d'ordre, i no cal que el `DOMContentLoaded` l'esperi.

El tercer és Leaflet, que ara ja no va dins d'`index.js` sinó que es carrega amb l'import dinàmic de l'apartat anterior. Un `import()` sempre és asíncron i, a més, només es fa quan cal.

```html
<script>document.documentElement.className=document.documentElement.className.replace('no-js','js');</script>
<script type="module" src="index.js" async></script>
```

Amb `async` el navegador baixa el fitxer sense aturar el parser i l'executa tan bon punt el té, sense esperar que acabi l'HTML. Això vol dir que, si arriba molt de pressa, els elements que busca encara podrien no existir. Per això he posat tot el codi dins d'una funció `inicia()`, i si el document encara s'està carregant, espera el `DOMContentLoaded`:

```js
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicia, { once: true });
} else {
  inicia();
}
```

Vaig comprovar al build que Parcel manté l'atribut als dos fitxers que genera, el mòdul per als navegadors moderns i el `nomodule` per a IE 11 (`<script nomodule async defer>`).

---

## 3. Informe de millores (PageSpeed Insights)

### 3.1 Com he fet l'anàlisi

Volia fer servir pagespeed.web.dev directament, però després d'unes quantes anàlisis seguides em donava error per excés de peticions. Al final vaig crear una clau de l'API de PageSpeed Insights (v5, la mateixa que fa servir la web, amb Lighthouse 13.6) i vaig fer un script, [`docs/mesures/psi.mjs`](mesures/psi.mjs) (`npm run psi`). Analitza cada pàgina en mòbil i en escriptori tres vegades i es queda amb la mediana, perquè la puntuació canvia una mica d'una vegada a l'altra. De cada anàlisi guardo la puntuació, les mètriques i totes les auditories que no arriben a 0,9, amb els recursos afectats (`docs/mesures/psi-abans.json` i `psi-despres.json`).

### 3.2 Resultat inicial

La primera anàlisi la vaig fer amb el lazy loading ja publicat. Les puntuacions ja eren altes (de 98 a 100 en mòbil i 100 en escriptori), però hi havia una mètrica en taronja i cinc recomanacions que sortien a gairebé totes les pàgines:

| Suggeriment de PageSpeed | Pàgines | Estalvi estimat |
|---|---|---|
| Speed Index en taronja (4,2 s; el verd és per sota de 3,4 s) | `/det1` mòbil | — |
| Sol·licituds de bloqueig de la renderització | Totes | 40 a 300 ms d'FCP |
| Millora la publicació d'imatges | `/` i `/categoria` escriptori; fitxes mòbil i escriptori | 8 a 139 KB per pàgina |
| Utilitza temps de vida eficients de la memòria cau | Totes | 11 a 34 KB |
| Arbre de dependències de la xarxa | Totes | — |

### 3.3 Millores aplicades

| | Auditoria | Què he fet | Resultat | Estat |
|---|---|---|---|---|
| 1 | Sol·licituds de bloqueig de la renderització | CSS en línia a cada HTML | Una petició menys abans del primer pintat | Resolta |
| 2 | Millora la publicació d'imatges | Variants ajustades a cada `srcset`, `sizes` corregit i metadades fora | Hero de 277 a 158 KB; galeria d'escriptori de 26–31 a 8–9 KB per imatge | Resolta; queden 18 KB al hero d'escriptori i la miniatura de YouTube |
| 3 | Speed Index de `/det1` en mòbil | L'aparició ja no amaga el que es veu en carregar | De 4,2 a 0,9 s | Resolta |
| 4 | Temps de vida de la memòria cau | Cache d'un any per als fitxers amb hash | Els meus fitxers ja no es revaliden a cada visita | Parcial: la insígnia de Netlify i la miniatura de YouTube no depenen de mi |
| 5 | Arbre de dependències de la xarxa | Res a part; el CSS en línia ja escurça la cadena | Només hi queda `index.js`, que és `async` | Informativa |

#### 1. Sol·licituds de bloqueig de la renderització

PageSpeed em deia que el full d'estils (`categoria.*.css`, 3 KB comprimit) bloquejava el primer pintat, perquè el navegador no pinta res fins que l'ha baixat, i calculava un estalvi de 300 ms en mòbil.

Podria haver separat la part crítica, però el CSS és petit i gairebé tot es fa servir a la primera pantalla (capçalera, hero, tipografia). Al final l'he posat sencer dins de cada HTML. Parcel resol l'`@import` i hi insereix el CSS ja processat, amb el nesting aplanat, els prefixos i minificat:

```html
<!-- Abans -->
<link rel="stylesheet" href="styles.css" />
<!-- Ara -->
<style>@import "./styles.css";</style>
```

Cada HTML creix uns 2,5 KB comprimit (passa d'uns 3,4 KB a 5,3–6,0 KB amb Brotli), però a canvi m'estalvio una petició sencera abans del primer pintat. L'inconvenient és que en les visites següents el CSS ja no es pot aprofitar de la memòria cau, però amb 3 KB em sembla que val la pena. Per assegurar-me que no havia trencat res, vaig comparar captures de pantalla d'abans i de després píxel a píxel: la diferència més gran era de 3 sobre 255, que és soroll de la imatge.

#### 2. Millora la publicació d'imatges

Diverses imatges es baixaven més grans que la mida a què es mostren. En escriptori, el hero es mostra a 1335 × 890 però es baixava a 1920 px (277 KB), les quatre imatges del llistat de `/categoria` es mostren a 542 px però es baixaven a 800 px, i les de les galeries es mostren a 229 px però es baixaven a 480 px. En mòbil, les galeries i la imatge destacada de `/det2` es baixaven a 800 i 840 px quan en necessitaven uns 660.

Ho he solucionat afegint als `srcset` amplades que s'ajusten a la mida real de cada lloc. Les variants les genera Parcel amb sharp en AVIF, WebP i JPEG:

```html
<!-- Galeria: 240w per a escriptori (230 px CSS) i 720w per a mòbil -->
<source type="image/avif" sizes="(min-width: 700px) 230px, calc(100vw - 2rem)"
  srcset="img/calcots-3.jpg?as=avif&width=240 240w, img/calcots-3.jpg?as=avif&width=480 480w,
          img/calcots-3.jpg?as=avif&width=720 720w, img/calcots-3.jpg?as=avif&width=1280 1280w">
```

Amb aquests canvis, el hero en AVIF passa de 277 a 158 KB (un 43 % menys), les imatges del llistat, de 23–41 KB a 17–30 KB, i les de la galeria d'escriptori, de 26–31 KB a 8–9 KB. En mòbil, la destacada de `/det2` passa de 41 a 35 KB. Per als monitors amb més densitat de píxels he mantingut les variants grans.

Aquí em vaig equivocar i ho vaig descobrir a l'anàlisi final. Al principi el `sizes` de les galeries deia `100vw`, i en mòbil PageSpeed em marcava més estalvi que abans dels canvis: 110 KB a `/det1` i 229 KB a `/det2`. Mirant quina imatge es baixava vaig entendre què passava. El mòbil que simula PageSpeed fa 412 px d'amplada i té una densitat d'1,75, així que el navegador calculava que necessitava 412 × 1,75 = 721 px. La variant de 720 px es quedava curta per un sol píxel i baixava la de 1280! En realitat la galeria no ocupa tota l'amplada, perquè el contenidor té 1 rem de marge a cada costat. Amb `calc(100vw - 2rem)` el càlcul dona 665 px i ja tria la de 720. Ho vaig comprovar amb `currentSrc` emulant el mateix mòbil, i l'estalvi pendent va baixar a 8 i 13 KB.

Encara quedava una imatge que no m'acabava de quadrar. A `/det2`, la variant de 240 px de `calcots-3` pesava 23,7 KB, quan les altres de la galeria en pesaven entre 6 i 9. Vaig descobrir que la foto original portava 14 KB de metadades de la càmera (EXIF i XMP) i que Parcel les copiava a totes les variants. Vaig treure aquests blocs del JPEG sense tornar-lo a comprimir i vaig comprovar amb sharp que els píxels eren idèntics. Ara la variant de 240 px fa 9,6 KB i la de 720 px ha passat de 74 a 60 KB. A les altres fotos les metadades no passen de 5 KB i PageSpeed no les marca.

La miniatura de YouTube també surt amb 4–8 KB d'estalvi per compressió, però és un fitxer de `i.ytimg.com` i no la puc canviar.

#### 3. Speed Index en mòbil a `/det1` (4,2 s)

Aquest va ser el més difícil d'entendre. A la tira de fotogrames de l'anàlisi, la pantalla sortia en blanc fins als 2,4 s, tot i que tot estava baixat als 0,7 s. El desglossament de l'LCP indicava 1,8 s d'*element render delay*. Al final vaig trobar la causa: la imatge destacada, que en mòbil és a la primera pantalla, tenia la classe `.reveal` de l'animació d'aparició. El CSS la deixava amb `opacity: 0` fins que el JS s'executava i l'animava durant 0,7 s. Com que el Speed Index mesura com de ràpid es completa visualment la pantalla, tenir contingut visible esperant el JS i una animació el feia pujar molt.

Per una banda, el CSS en línia de la millora 1 ja treu l'espera del full d'estils. Per l'altra, he canviat l'aparició progressiva perquè el CSS no amagui res d'entrada. Ara és el JS qui, la primera vegada que l'`IntersectionObserver` avisa, posa la classe `reveal--espera` només als elements que són fora de la pantalla, i els anima quan hi entren. El que es veu en carregar es pinta de seguida:

```js
const observador = new IntersectionObserver((entrades) => {
  entrades.forEach((entrada) => {
    const el = entrada.target;
    if (!vistos.has(el)) {                    // primer avís
      vistos.add(el);
      if (entrada.intersectionRatio > 0) observador.unobserve(el);   // ja es veu: no l'amago
      else el.classList.add('reveal--espera');                       // fora de pantalla
    } else if (entrada.intersectionRatio >= 0.15) {
      el.classList.replace('reveal--espera', 'is-visible');          // entra: l'animo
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

A més, ara la web és més robusta: si no hi ha JS o l'usuari té activat `prefers-reduced-motion`, no s'amaga mai res.

#### 4. Utilitza temps de vida eficients de la memòria cau

PageSpeed hi marcava dos recursos que no són meus. Un és `/.netlify/scripts/hud`, el script de la insígnia "Powered by Netlify" (11 KB), que Netlify afegeix als projectes gratuïts creats des de l'agost de 2026. L'altre és la miniatura de YouTube.

He decidit mantenir la insígnia. No forma part del meu codi: Netlify l'afegeix quan serveix la pàgina i també decideix la seva capçalera de memòria cau, que no puc canviar des de `netlify.toml`. Es podria apagar des de la configuració del projecte (*Project configuration → General → Powered by Netlify badge*), però això és una opció de l'allotjament, no una optimització de la web, i amb 11 KB l'efecte és petit. Per tant, aquest avís continuarà sortint. La capçalera de la miniatura de YouTube també la decideix YouTube, i com que només es baixa quan el vídeo s'acosta a la pantalla, no afecta l'LCP.

On sí que podia fer alguna cosa era en els meus fitxers. Mirant les capçaleres vaig veure que Netlify els servia tots amb `Cache-Control: public, max-age=0, must-revalidate`, és a dir, que el navegador havia de tornar a preguntar per cada fitxer a cada visita. Lighthouse no els marca perquè la revalidació és explícita, però com que Parcel posa un hash al nom de tots els fitxers (`categoria.8881a26e.js`, `hero.cc765b72.avif`…), es poden guardar un any sense cap risc: si el contingut canvia, també canvia el nom. Ho he afegit a `netlify.toml`, i l'HTML, que no té hash, es continua revalidant:

```toml
[[headers]]
  for = "/*.avif"   # també *.js, *.css, *.webp, *.jpeg, *.png i *.svg
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

#### 5. Arbre de dependències de la xarxa

Aquesta auditoria és informativa. Mostra la cadena de peticions crítiques (de l'HTML al CSS i de l'HTML al JS, uns 640 ms en mòbil) i diu que no hi ha cap origen per fer `preconnect`. Amb el CSS en línia, la cadena s'ha reduït: l'única dependència que queda és `index.js`, que és `async` i no bloqueja el pintat. No he afegit cap `preconnect` a YouTube ni a OpenStreetMap, perquè només es fan servir després que l'usuari cliqui o faci scroll, i obrir-hi connexions de bon principi competiria amb el que sí que cal a la primera pantalla.

### 3.4 Resultats abans i després

<!-- TAULA:psi -->
| URL | Mòbil abans | Mòbil després | Escriptori abans | Escriptori després |
|---|---:|---:|---:|---:|
| / | 99 | 100 | 100 | 100 |
| /categoria | 100 | 100 | 100 | 100 |
| /det1 | 98 | 100 | 100 | 100 |
| /det2 | 100 | 100 | 100 | 100 |
| /links | 100 | 100 | 100 | 100 |
<!-- /TAULA:psi -->

Mètriques de mòbil (abans → després):

<!-- TAULA:psi-metriques -->
| Pàgina (mòbil) | FCP (s) | LCP (s) | Speed Index (s) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|---:|
| / | 1,0 → 0,9 | 1,6 → 1,5 | 2,9 → 1,7 | 0 → 0 | 0,000 → 0,000 |
| /categoria | 0,8 → 0,9 | 1,3 → 1,2 | 2,7 → 1,0 | 0 → 0 | 0,000 → 0,000 |
| /det1 | 1,0 → 0,8 | 1,4 → 1,1 | 4,2 → 0,9 | 0 → 0 | 0,000 → 0,000 |
| /det2 | 0,8 → 0,9 | 1,7 → 1,3 | 1,1 → 1,1 | 0 → 0 | 0,003 → 0,000 |
| /links | 0,8 → 0,8 | 1,1 → 1,1 | 0,9 → 0,9 | 0 → 0 | 0,003 → 0,000 |
<!-- /TAULA:psi-metriques -->

Ara totes les pàgines treuen 100 en mòbil i en escriptori a les tres repeticions, i totes les mètriques són en verd. El que més ha canviat és el Speed Index. A `/det1` ha passat de 4,2 a 0,9 s, perquè la imatge destacada ja no espera el JS ni l'animació. També ha baixat a la portada (de 2,9 a 1,7 s) i a `/categoria` (de 2,7 a 1,0 s), pel mateix motiu: a la primera pantalla també hi havia elements `.reveal` que es pintaven tard.

L'FCP pràcticament no s'ha mogut, una dècima amunt o avall. Lighthouse calculava que treure el CSS bloquejant estalviaria entre 40 i 300 ms, però el full només feia 3 KB, i la diferència queda dins de la variació normal entre anàlisis. L'LCP ha millorat entre 0,1 i 0,4 s, sobretot a `/det2` (d'1,7 a 1,3 s), i el TBT i el CLS continuen a zero.

Encara queden algunes recomanacions, que he decidit no aplicar:

- A la portada d'escriptori, PageSpeed diu que el hero podria estalviar 18 KB, perquè es mostra a 1335 px i la variant més propera és la de 1440 px. Hauria de fer una variant de 1340 px que només serviria per a una amplada de finestra concreta, i serien tres fitxers més (AVIF, WebP i JPEG).
- A les fitxes, l'única cosa que surt a "publicació d'imatges" (4–8 KB) i a "memòria cau" (20–22 KB) és la miniatura de YouTube, que no depèn de mi.
- L'arbre de dependències surt sempre perquè és informatiu, però ara la cadena només és l'HTML i un `index.js` asíncron.

A la web publicada també tornarà a sortir l'avís de memòria cau de la insígnia de Netlify, que en el desplegament de prova no hi era.

Aquests resultats tenen límits. PageSpeed fa una prova de laboratori: simula un mòbil concret amb la xarxa i la CPU alentides, i la puntuació canvia una mica d'una anàlisi a l'altra, per això en faig tres i em quedo amb la mediana. Tampoc no l'he pogut comparar amb dades d'usuaris reals: la web té tan poc trànsit que PageSpeed no mostra cap dada a l'apartat de l'experiència dels usuaris (Chrome UX Report), ni de cada pàgina ni del domini sencer.

La meva conclusió és que, partint de 98–100, la puntuació no mostra gaire la millora real, que es veu molt més en els temps en 3G (apartat 1.3) i en els KB. On PageSpeed m'ha estat més útil és en el detall de les auditories: m'ha fet trobar dos errors meus que amb les mesures de temps no hauria vist, el `sizes` mal calculat i les metadades de la foto. També he après que l'anàlisi de mòbil simula un dispositiu molt concret (412 px amb densitat 1,75), i que val la pena comprovar quina imatge es baixa en aquest perfil i no només a l'escriptori.

---

## 4. Preguntes

### 4.1 Quins canvis detectes en les eines per a desenvolupadors en aplicar lazy loading a les imatges? Com afecta la performance?

A la pestanya *Xarxa* veig que les imatges amb `loading="lazy"` no surten a la càrrega inicial. Apareixen més tard, quan faig scroll, i al *waterfall* surten com a peticions noves més a la dreta. Fins al `load` hi ha menys peticions i menys KB transferits, i el `load` arriba abans perquè ja no espera aquestes imatges.

Amb *Regular 3G* vaig notar una cosa que no esperava: Chrome no espera que la imatge entri a la pantalla, sinó que la demana quan encara és a una certa distància, i en xarxes lentes aquesta distància és més gran (fins a 2.500 px). Per això a `/categoria` les imatges del llistat es baixen igualment a la càrrega inicial. Amb una connexió ràpida el marge és més petit i sí que es veu com es van carregant amb l'scroll.

Pel que fa al rendiment, el lazy loading fa que la imatge LCP i el CSS no hagin de competir amb la resta d'imatges per l'amplada de banda, i això millora l'FCP, l'LCP i el Speed Index. També fa que l'usuari que no arriba al final de la pàgina gasti menys dades, cosa que en mòbil es nota. Ara bé, l'he d'aplicar amb cura: si faig lazy la imatge LCP, arriba més tard (per això el hero és `eager` amb `fetchpriority="high"`), i si no poso `width` i `height`, la imatge no reserva el seu espai i la pàgina fa salts (CLS). També pot passar que, si l'usuari fa scroll molt ràpid, la imatge encara no hagi arribat.

### 4.2 Què passa en aplicar càrrega asíncrona als scripts? Quins problemes pot haver-hi?

Un `<script src>` normal atura el parser: el navegador deixa de construir el DOM fins que ha baixat i executat el fitxer. Els dos mètodes del mòdul 4 ho eviten, però de manera diferent:

| | Baixada | Execució | Ordre | `DOMContentLoaded` |
|---|---|---|---|---|
| `async` | En paral·lel | Tan bon punt arriba (atura el parser un moment) | No garantit | No l'espera |
| `defer` | En paral·lel | Quan acaba el parser | El del document | L'espera |

També he de dir que `type="module"` ja funciona com `defer`, i que un script afegit des de JS o un `import()` dinàmic sempre és asíncron.

El resultat és que el DOM es construeix abans, el primer pintat no depèn del JS i, amb `async`, el `DOMContentLoaded` ja no espera que es baixi el script. Però pot portar problemes:

- Amb `async`, el script es pot executar abans que el parser hagi arribat a l'element que busca, i `querySelector` retorna `null`. Per això el meu `index.js` espera el `DOMContentLoaded` si el document encara s'està carregant.
- Si un script depèn d'un altre, per exemple un plugin i la seva llibreria, amb `async` es poden executar en l'ordre equivocat i fallar. En aquest cas cal `defer`, que respecta l'ordre, o un import explícit. Jo ho he resolt fent que `mapa.js` importi Leaflet directament.
- Fins que el JS s'executa, les parts que en depenen no funcionen: el menú mòbil no respon o el mapa encara no hi és. Per això la pàgina ha de funcionar sense JS, i a la meva el menú és accessible i les targetes es veuen sense la classe `js`.
- `document.write` no funciona en scripts asíncrons. I si el script arriba tard, un `addEventListener('DOMContentLoaded', …)` no s'executa mai, perquè l'esdeveniment ja ha passat.
- Com que no se sap quan s'executarà, un script llarg pot coincidir amb un clic de l'usuari i fer que la pàgina respongui més lenta (INP i TBT).

### 4.3 Es podria fer càrrega asíncrona d'estils? Quins problemes tindríem?

Sí. No existeix l'atribut `async` per a `<link rel="stylesheet">`, però hi ha dues tècniques força conegudes:

```html
<link rel="preload" href="styles.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<!-- o bé -->
<link rel="stylesheet" href="styles.css" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="styles.css"></noscript>
```

El problema principal és el FOUC (*flash of unstyled content*): el navegador pinta l'HTML sense estils i, quan arriba el CSS, la pàgina canvia de cop. Queda malament i a més genera CLS, perquè els blocs canvien de mida i de lloc. També pot empitjorar l'LCP, perquè si el hero depèn del CSS (mida, `clip-path`, text a sobre) es pinta dues vegades. A més, les dues tècniques depenen del JS (`onload`), i per això cal el `<noscript>`. La manera correcta de fer-ho és posar en línia el CSS de la primera pantalla i carregar la resta de manera asíncrona, però llavors hi ha regles repetides i és més difícil de mantenir.

A GastroCAT sí que hi ha un full d'estils que es carrega de manera asíncrona: el de Leaflet, que arriba amb l'import dinàmic de `mapa.js` només quan el mapa és a prop. No es nota cap FOUC perquè no afecta la primera pantalla. El CSS principal (9 KB, uns 3 KB comprimit) no el carrego de manera asíncrona perquè pràcticament tot és necessari d'entrada. L'he posat en línia (millora 1 de l'apartat 3.3), així que no bloqueja amb cap petició i tampoc no hi ha FOUC.
