# PAC 2 — Web i recursos multimèdia

**Anna Costa** · Eines HTML i CSS I (UOC) · Novembre de 2026

- **Web pública:** <https://anna-costa-eines.netlify.app/>
- **Repositori:** <https://github.com/costanna/anna-costa-eines>

GastroCAT és el portal de cuina catalana de la PAC 1 (5 pàgines: `index`, `categoria`, `det1`, `det2` i `links`), construït amb Parcel, PostHTML (`posthtml-include` per a la capçalera i el peu) i `postcss-nesting`. En aquesta PAC s'hi han afegit imatges responsive optimitzades amb sharp, gràfics SVG, retalls amb `clip-path` i animacions CSS accessibles.

La PAC 1 també tenia l'exigència d'apuntar compatibilitat amb IE 11, que va ser una complicació interessant des de la primera volta. Per a aquesta PAC 2 em vaig plantejar fer-ho pas a pas, comprovant cada canvi amb les eines del navegador abans de començar el següent.

---

## 1. Formats d'imatge utilitzats

La taula de millora de cada imatge optimitzada (nom, format antic, format nou i estalvi de pes) i la seva anàlisi són a l'apartat 2, seguint l'estructura de l'enunciat.

| Recurs | Format font | Formats servits | Motiu |
|---|---|---|---|
| Fotografies (11) | JPG (Wikimedia Commons) | AVIF, WebP, JPEG | Imatge fotogràfica: compressió amb pèrdua |
| Retalls per a direcció d'art i clip-path (4) | JPG derivat de l'original | AVIF, WebP, JPEG | Igual que les fotografies |
| Logo, favicon, pin del mapa, formes de retall | SVG | SVG | Gràfic vectorial: escalable i molt lleuger |
| Vídeos | — | `iframe` de YouTube | Streaming adaptatiu sense allotjar fitxers pesants |

**Fotografies.** Cada foto se serveix en tres formats, en ordre de preferència dins de `<picture>`:

- **AVIF** (còdec AV1): el que comprimeix més a igualtat de qualitat visual. Ja el suporten Chrome, Firefox, Safari i Edge actuals.
- **WebP**: segona opció per als navegadors sense AVIF; també comprimeix més que el JPEG.
- **JPEG** (amb `mozjpeg`): reserva universal a l'`<img>`, necessària per als navegadors antics que encara inclou el `browserslist` del projecte.

No s'ha fet servir PNG per a les fotos: és un format sense pèrdua, pensat per a transparències o gràfics plans, i amb fotografies genera fitxers molt més pesants.

**Retalls derivats.** `hero-mobil.jpg`, `pa-destacada-mobil.jpg`, `calcots-destacada-mobil.jpg` i `escalivada-flama.jpg` s'han obtingut dels originals amb `sharp().extract()` i es desen en JPG d'alta qualitat (92) perquè facin de fitxer mestre. Parcel en genera després les variants finals com amb la resta de fotos.

**SVG integrats.**

- **Logo animat.** La flama és un SVG en línia dins de l'HTML de la capçalera. El CSS pinta i anima els nodes: `logo-flama` mou el conjunt i `brasa` canvia el `fill` del nucli. Fa tres cicles al principi (menys de 5 segons) i només continua amb el ratolí a sobre. És purament visual (`aria-hidden`) perquè el nom és text normal.
- **Favicon.** També utilitzo `flama.svg` com a favicon, net i escalable a qualsevol mida sense perdre qualitat (355 bytes). Com a reserva per als navegadors que no accepten favicons SVG i per a la pantalla d'inici d'iOS, s'han generat amb sharp `favicon-32.png` (32 × 32) i `apple-touch-icon.png` (180 × 180, amb fons opac, perquè iOS no admet transparència).
- **Pin del mapa.** He substituït l'emoji del mapa perquè canviava segons el sistema operatiu: el meu propi SVG de pin, dins d'un `L.divIcon` de Leaflet, té una forma consistent a tot arreu.
- **Forma de clip-path.** La `vora-ona` és la mateixa que utilitzo per als clips (apartat 5), demostrant com un SVG petit pot tenir múltiples usos. Les formes `#vora-ona` i `#forma-flama` són `<clipPath>` SVG reutilitzables.

**Recursos de llibreria.** El `leaflet.css` fa que Parcel copiï a `dist/` tres PNG (`layers.png`, `layers-2x.png` i `marker-icon.png`), però no es descarreguen mai: el control de capes no es fa servir i el marcador per defecte s'ha substituït pel pin SVG.

**Generació de variants amb Parcel.** Totes les imatges originals són JPG que he pujat a `src/img/`. Parcel fa la feina pesada: transforma cadascuna en 3 formats (AVIF, WebP, JPEG) i genera versions a diferents mides. A la carpeta `dist/` es van generar **123 imatges** en total (41 per format), amb hash per versionar-les automàticament. Parcel fa servir sharp internament: cada `srcset` demana la variant amb paràmetres a l'URL, per exemple `img/crema.jpg?as=avif&width=800`, i en el build es genera el fitxer amb un hash al nom.

---

## 2. Taula d'imatges optimitzades

### 2.1 Configuració de sharp

He creat `sharp.config.json` per dir a Parcel com processar les imatges. La configuració final és:

```json
{
  "jpeg": { "quality": 80, "mozjpeg": true },
  "webp": { "quality": 70 },
  "avif": { "quality": 50 }
}
```

No vaig acceptar els valors per defecte sense pensar-hi. Vaig provar diferents combinacions (pes total de 33 variants: 11 fotos × 3 amplades) i fer proves visuals:

| Qualitat única | WebP | JPEG | Variants on WebP > JPEG |
|---:|---:|---:|---:|
| 30 | 1.301 KB | 1.056 KB | 26 de 33 |
| 60 | 2.051 KB | 1.909 KB | 19 de 33 |
| 80 | 3.035 KB | 3.173 KB | 13 de 33 |
| 95 | 6.846 KB | 6.335 KB | 26 de 33 |

Aquesta taula em va ensenyar una cosa important: **un sol valor no serveix per als dos formats**. A la mateixa qualitat nominal, el WebP sovint pesa més que el JPEG i aleshores servir-lo no aporta res.

Amb valors separats (JPEG 80 + WebP 70), vaig trobar que el WebP baixa un **23,5 %** respecte a la configuració per defecte sense canviar el JPEG de reserva. I comparant l'hero a 1280 px amb zoom 2x: WebP 70 i JPEG 80 no mostren diferències visibles a simple vista.

**Per què no qualitat 30?** Primer vaig pensar que "menys qualitat = millor compressió". Però en provar-la amb zoom al 100 %, veia com es perdien detalls subtils de la textura (la sorra del pa, el fum del foc). A més, el WebP a qualitat 30 pesava més que el JPEG! L'equilibri s'havia de buscar en un rang on els formats moderns encara demostrin la seva superioritat.

També vaig provar AVIF amb les 11 fotos principals a 1280 px:

- Qualitat 40 → 579 KB (massa poc detall)
- Qualitat 50 → 899 KB (bo, el que he triat)
- Qualitat 60 → 1.400 KB (més pesat del necessari)

**Per què AVIF amb qualitat 50 i no 40 o 60?** A qualitat 40, ja es notava que la textura de la sorra s'abonyava massa (com si fos pintura diluïda). A 60, el pes es disparava sense cap avantatge visual perceptible en pantalles normals. La qualitat 50 va ser el punt òptim: mantenia els detalls importants i feia un estalvi real de dades. A aquest nivell, l'AVIF pesa un **22 %** menys que el WebP, i les 33 variants comunes fan 1.864 KB en AVIF, un **41 %** menys que el JPEG.

**Decisió final.** He triat aquesta configuració perquè:

1. L'AVIF és el format preferent (la millor compressió) per als navegadors que el suporten.
2. El WebP és la segona opció per als navegadors que no entenen AVIF.
3. El JPEG de reserva funciona per dispositius antics que no entenen els formats moderns.

### 2.2 Resultats per imatge

Es compara el JPG original amb la variant generada a la **mateixa amplada** que l'original, perquè la diferència de pes vingui només del format i la compressió. Pesos en KB.

| Imatge | Amplada | Format antic: JPG | Nou: JPEG (mozjpeg) | Nou: WebP | Nou: AVIF | Millora AVIF |
|---|---:|---:|---:|---:|---:|---:|
| hero | 1920 | 669,0 | 434,5 (−35 %) | 344,3 (−49 %) | 276,7 | **−59 %** |
| hero-mobil | 720 | 279,0 | 176,3 (−37 %) | 144,3 (−48 %) | 116,0 | **−58 %** |
| pa-destacada | 1280 | 172,6 | 111,5 (−35 %) | 67,9 (−61 %) | 46,4 | **−73 %** |
| pa-destacada-mobil | 720 | 106,4 | 62,4 (−41 %) | 38,2 (−64 %) | 27,7 | **−74 %** |
| pa-2 | 1280 | 185,7 | 112,2 (−40 %) | 66,9 (−64 %) | 42,0 | **−77 %** |
| pa-3 | 1280 | 192,3 | 110,0 (−43 %) | 67,4 (−65 %) | 50,4 | **−74 %** |
| pa-4 | 1280 | 219,7 | 132,6 (−40 %) | 75,4 (−66 %) | 52,7 | **−76 %** |
| calcots-destacada | 1280 | 572,1 | 147,7 (−74 %) | 87,4 (−85 %) | 70,6 | **−88 %** |
| calcots-destacada-mobil | 840 | 169,9 | 92,9 (−45 %) | 53,8 (−68 %) | 41,5 | **−76 %** |
| calcots-festa | 1280 | 336,4 | 218,7 (−35 %) | 180,9 (−46 %) | 149,9 | **−55 %** |
| calcots-3 | 1280 | 314,3 | 214,4 (−32 %) | 151,1 (−52 %) | 131,6 | **−58 %** |
| calcots-4 | 1280 | 240,2 | 149,8 (−38 %) | 119,2 (−50 %) | 94,6 | **−61 %** |
| crema | 1280 | 245,1 | 152,6 (−38 %) | 97,3 (−60 %) | 81,3 | **−67 %** |
| escalivada | 1280 | 243,3 | 150,0 (−38 %) | 94,9 (−61 %) | 74,6 | **−69 %** |
| **Total** | | **3.945,9** | **2.265,5 (−43 %)** | **1.589,0 (−60 %)** | **1.256,1** | **−68 %** |

`escalivada-flama` no surt al total perquè només es genera a 240 i 480 px (vegeu l'apartat 3). La variant de 480 px pesa 55,0 KB en JPEG, 38,2 KB en WebP i 30,3 KB en AVIF, davant dels 135,5 KB del retall mestre de 590 px.

### 2.3 Anàlisi

- **L'AVIF és el format més lleuger en totes les imatges**: en conjunt pesa un 68 % menys que l'original i un 21 % menys que el WebP (1.256 KB contra 1.589 KB). Com que és la primera opció del `<picture>`, és el que descarreguen la majoria de visitants.
- **Només recomprimint en JPEG ja s'estalvia un 43 %.** Els originals de Wikimedia Commons estan desats amb una qualitat molt alta, i `mozjpeg` a qualitat 80 elimina informació que no es percep.
- **La millora depèn del contingut de la foto.** Les imatges amb zones planes (estovalles, plat, fons llis), com les de pa amb tomàquet, milloren entre un 73 % i un 77 %. Les que tenen molt de detall fi (gent, fum, sorra i brases), com `hero`/`calcots-festa`, que són la mateixa foto, o `calcots-3`, es queden entre el 55 % i el 59 %: el soroll d'alta freqüència es comprimeix pitjor.
- **`calcots-destacada` és el cas extrem (−88 %).** L'original pesa 572 KB per a 1280 px perquè està desat amb una compressió mínima; és la foto que més es beneficia de l'optimització.
- **El WebP és sempre una millora real respecte al JPEG de reserva** (entre 11 i 26 punts percentuals més d'estalvi), cosa que justifica mantenir-lo com a segona opció.
- **L'estalvi real és més gran que el de la taula.** Amb `srcset` i `sizes`, un mòbil descarrega les variants de 480 o 720 px en lloc de les de 1280 px (vegeu l'apartat 3).

---

## 3. Tècniques d'imatge responsive

**Què havia d'aconseguir.**

- Servir imatges en 3 formats: **AVIF** (la millor compressió), **WebP** i **JPEG** com a reserva.
- Generar múltiples mides per adaptar-se a dispositius (hero, targetes, galeria).
- Afegir un retall a la imatge d'hero per mòbil perquè la composició funcioni en pantalles estretes.

Totes les fotos de la web fan servir `<picture>` o `srcset`, i n'hi ha almenys una per a cada tècnica del Mòdul 3:

| Tècnica | Sintaxi | On s'aplica |
|---|---|---|
| Canvi de resolució segons l'amplada | `srcset` amb descriptors `w` + `sizes` | Totes les fotos amb amplada fluida |
| Canvi de resolució segons la densitat | `srcset` amb descriptors `x` | Foto en forma de flama de la portada |
| Canvi de format | `<source type="image/avif">`, `<source type="image/webp">` + `<img>` JPEG | Totes les fotos |
| Direcció d'art | `<source media="(max-width: 699px)">` amb un altre retall | Hero de la portada; imatge destacada de `det1` i `det2` |

### 3.1 Amplada variable: `srcset` amb `w` i `sizes`

Cada foto té tres amplades (480, 800 i 1280; l'hero, 800, 1280 i 1920). L'atribut `sizes` diu al navegador quant ocuparà la imatge segons la maquetació, i amb aquesta dada tria el fitxer més petit que es vegi nítid:

| Context | `sizes` |
|---|---|
| Hero i bàners | `100vw` |
| Targetes de la portada | `(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 100vw` |
| Llistat de `categoria` | `(min-width: 700px) 40vw, 100vw` |
| Imatge destacada de la fitxa | `(min-width: 760px) 720px, 100vw` |
| Galeria de la fitxa | `(min-width: 700px) 230px, 100vw` |

El navegador tria automàticament el format i la mida més petita possible. Per exemple, en una targeta de mòbil, el navegador carrega la versió de 480 px en comptes de la de 1280 px: estalvia dades sense perdre qualitat visible.

### 3.2 Densitat de píxels: `srcset` amb `x`

La foto de l'escalivada de la portada es mostra sempre a **240 × 392 px CSS**, en qualsevol pantalla. Com que la mida no canvia, no cal `sizes`: només s'ha de triar segons la densitat de píxels de la pantalla.

```html
<source type="image/avif"
  srcset="img/escalivada-flama.jpg?as=avif&width=240 1x,
          img/escalivada-flama.jpg?as=avif&width=480 2x">
```

Una pantalla normal descarrega la de 240 px (12,7 KB en AVIF) i una pantalla retina, la de 480 px (30,3 KB).

### 3.3 Canvi de format

A l'HTML, utilitzo `<picture>` amb múltiples `<source>`: un per AVIF, un per WebP i l'`<img>` final amb JPEG de reserva. Els `<source>` amb `type` van per ordre de preferència (AVIF i després WebP) i l'`<img>` final porta el JPEG. El navegador fa servir el primer format que entén, i un navegador que no entén `<picture>` mostra directament l'`<img>`.

### 3.4 Direcció d'art

En revisar el disseny amb les eines del navegador, vaig trobar que en pantalles petites l'hero apaisat (1920×1280) no n'hi havia prou: la persona de la foto es tallava als costats i perdia totes les emocions de la graella. Això em va fer pensar com ho solucionaria un dissenyador professional: **retallar la imatge pel centre**.

Vaig crear `hero-mobil.jpg`, que és un retall vertical de 720×1280 centrat en el cuiner i la graella. Ara, amb `media="(max-width: 699px)"`, els dispositius petits carreguen aquesta versió especial que manté la composició correcta sense estirar ni distorsionar res.

Retallar no és el mateix que reduir: en una pantalla estreta, una foto panoràmica reduïda deixa el motiu principal massa petit. Per això, el mateix criteri s'aplica a la imatge destacada de les fitxes, i fins a 699 px s'hi serveix un **altre enquadrament** amb `<source media>`:

| Pàgina | Imatge d'escriptori | Retall per a mòbil |
|---|---|---|
| Portada (hero) | 1920 × 1280, escena completa de la festa | 720 × 1280 vertical, centrat en el cuiner i la graella |
| `det1` (destacada) | 1280 × 625 panoràmica, amb plat i estovalles | 720 × 625, centrat en la llesca |
| `det2` (destacada) | 1280 × 960, amb el braç i el guant | 840 × 840 quadrat, centrat en els calçots i la flama |

```html
<source media="(max-width: 699px)" type="image/avif"
  srcset="img/pa-destacada-mobil.jpg?as=avif&width=480 480w,
          img/pa-destacada-mobil.jpg?as=avif&width=720 720w"
  sizes="100vw" width="720" height="625">
```

Els `<source>` amb `media` van abans dels generals perquè el navegador agafa el primer que encaixa. Cada un porta `width` i `height` propis perquè el navegador reservi la proporció correcta del retall abans de descarregar-lo i la pàgina no salti.

![La imatge destacada de det2 a escriptori, apaïsada i amb el braç del cuiner, i a mòbil, quadrada i centrada en els calçots i la flama](img/direccio-art.jpg)

*Captura de `det2` amb el mode responsive: el valor de `currentSrc` confirma que cada amplada carrega un fitxer diferent.*

### 3.5 Altres decisions

- Totes les `<img>` porten `width` i `height`, i així el navegador coneix la proporció abans de descarregar la imatge (sense salts de maquetació).
- `loading="lazy"` a les imatges que queden fora de la primera pantalla; `loading="eager"` i `fetchpriority="high"` a la imatge principal de cada pàgina; `decoding="async"` a totes.

### 3.6 Eines del navegador i proves fetes

He utilitzat intensament les eines de desenvolupament de Chrome per validar cada canvi:

**Inspector de graella.** A `/categoria`, el `<picture>` apareixia com a element de graella i ocupava la primera columna, fent que la imatge passés a la segona i el text baixés. Es va resoldre amb la regla `picture { display: contents }` perquè el contenidor no alteri la graella, i `picture source { display: none }` perquè els `<source>` no ocupin cel·les.

**Estils computats.** Vaig verificar l'opacitat de `.reveal` per veure que, sense JS, les targetes queden visibles (perquè l'estat ocult només s'activa amb `.js .reveal`).

**Disseny responsive.** Revisat a 320, 390, 600, 800 i 1280 px: no hi ha desplaçament horitzontal i les imatges es comporten bé en cada context.

**Xarxa i currentSrc.** Per veure quin fitxer exacte tria el navegador a cada mida. Així vaig detectar que el `sizes` de la galeria (33vw, 422 px) necessitava ajustar-se per funcionar correctament: les cel·les fan uns 230 px. També confirma que, a mòbil, es carreguen els retalls en AVIF.

---

## 4. Animació d'elements en CSS

| Element | Tècnica | Detall |
|---|---|---|
| Foto de l'hero | `@keyframes heroZoom` | `scale(1.05)` → `scale(1)` en 4,5 s, una sola vegada |
| Targetes i galeries | `@keyframes puja` + `IntersectionObserver` | Opacitat i desplaçament de 24 px en 0,7 s en entrar a la pantalla |
| Logo SVG | `@keyframes flama` i `brasa` | El contorn es deforma i el nucli canvia de `fill`: 3 cicles en carregar i continu amb el ratolí a sobre |
| Botons | `transition` de `transform` i `background-color` | Pugen 2 px amb el ratolí a sobre |
| Navegació | `transition` de `background-color` | Canvi de fons progressiu |
| Foto en forma de flama | `transition` de `transform` i `filter` | Creix des de la base i se satura amb el ratolí a sobre, com si cremés |

**Hero zoom.** L'hero comença lleugerament més gran (`scale(1.05)`) i es redueix fins a la mida normal en **4,5 segons**. He triat menys de 5 segons perquè les pautes WCAG (criteri 2.2.2) no exigeixen un control per aturar-lo. I és important: acaba amb el mateix estat que si l'usuari tingués moviment reduït activat.

**Animació de la flama.** El logo de la flama a la capçalera juga tres cicles en carregar (menys de 5 segons) i només continua animant si passes el ratolí a sobre. Està marcat com a decoratiu (`aria-hidden`) perquè els lectors de pantalla entenguin que és només visual. Els dos `<path>` del SVG en línia s'animen per separat. `transform-box: fill-box` i `transform-origin: 50% 100%` fan que la flama es deformi des de la base, com una flama real.

```css
@keyframes flama {
  0%, 100% { transform: scale(1, 1) rotate(0deg); }
  30% { transform: scale(0.92, 1.1) rotate(-4deg); }
  60% { transform: scale(1.06, 0.94) rotate(4deg); }
}
.logo-flama { animation: flama 1.2s ease-in-out 3; }
```

**Transicions suaus.** Botons i navegació tenen transicions de `transform` i `background-color` per millorar l'experiència d'usuari: els botons es mouen lleugerament cap amunt (`translateY(-2px)`) quan passes el ratolí, i els enllaços canvien de color progressivament.

**Aparició progressiva: per què IntersectionObserver amb threshold 0.15?** Aquest llindar vol dir que l'element ha de tenir almenys el 15 % visible perquè es dispari l'animació. És un bon equilibri: no espera que l'usuari arribi al final, però no dispara l'animació abans que sigui realment necessari. I quan s'activa, ja no ho observa més (`.unobserve()`), estalviant recursos. El JavaScript només afegeix la classe `.is-visible`; l'animació en si és CSS.

**Rendiment.** Només s'animen `transform`, `translate`, `opacity` i `filter`. El navegador pot resoldre aquestes propietats en la fase de composició sense recalcular la maquetació, i per això les animacions són fluides també en mòbils.

**Accessibilitat: per què les animacions només amb `prefers-reduced-motion: no-preference`?** Un bon disseny respecta sempre les preferències de l'usuari. Alguns tenen nistagme o malalties vestibulars per les quals les animacions els provoquen mareig. Si deixes que el sistema controli aquest aspecte, estàs dissenyant per a tothom, no només per als usuaris sense necessitats específiques.

**Respecte per les preferències d'accés.** Tota l'animació està dins de `@media (prefers-reduced-motion: no-preference)`. El bloc `reduce` anul·la qualsevol animació/transició (`animation: none`, `transition: none`) i els elements `.reveal` queden visibles per defecte. I sense JavaScript, tot el contingut és visible directament perquè l'estat inicial ocult només s'activa amb `.js .reveal`. Les animacions automàtiques duren menys de 5 s (WCAG 2.2.2, *Pausar, aturar, amagar*); la que es repeteix indefinidament només s'activa amb el ratolí a sobre.

---

## 5. Ús de clip-path

| Element | Forma | Tècnica |
|---|---|---|
| Hero i bàners interiors | Tall en diagonal a la part inferior | `polygon()` amb `clamp()` |
| Etiquetes de les targetes | Cinta amb cua en V | `polygon()` de 5 punts |
| Imatge destacada de `det1` i `det2` | Vora inferior ondulada | `url(#vora-ona)`: `<clipPath>` SVG amb corbes |
| Foto de l'escalivada (portada) | Flama del logo | `url(#forma-flama)`: `<clipPath>` SVG amb el traçat del logo |

![Resultat dels dos retalls SVG: la foto de l'escalivada amb forma de flama a la portada i la imatge destacada de det1 amb la vora inferior ondulada](img/clip-path.jpg)

*Captura a 1280 px: a l'esquerra, `#forma-flama` a la portada; a la dreta, `#vora-ona` a la imatge destacada de `det1`.*

**Hero amb retall diagonal responsive.** A l'hero i als banners utilitzo `clip-path: polygon()` per fer un retall en diagonal a la part inferior. La màgia és que fa servir `clamp()` perquè el retall sigui responsive:

```css
.hero {
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - clamp(20px, 4vw, 56px)), 0 100%);
}
```

Això vol dir que a mòbil el retall és de 20 px, a tablets s'augmenta progressivament i a desktop arriba a 56 px. És un bon exemple de com CSS pot adaptar-se a cada dispositiu sense necessitat de milers de media queries.

**Cintes en targetes.** Les etiquetes amb el tag (`card__tag`) també tenen retall:

```css
.card__tag {
  clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 50%, 100% 100%, 0 100%);
}
```

**Imatges destacades amb forma SVG.** Per a les imatges de les fitxes completes (`det1` i `det2`), he anat un pas més enllà: en lloc de fer un polígon fix, utilitzo `clip-path: url(#vora-ona)`, que apunta a un `<clipPath>` definit al `<svg class="svg-defs">` del footer. Un polígon amb coordenades fixes funcionaria, però si la imatge canvia de mida, la forma quedaria distorsionada. Amb unitats relatives (`objectBoundingBox`), la forma s'escala proporcionalment amb la imatge: sempre queda igual, independentment del context. És una tècnica avançada però molt útil per mantenir el disseny consistent arreu del projecte.

**Formes SVG.** `polygon()` només dibuixa segments rectes, i `path()` fa servir coordenades absolutes en píxels, que no s'adapten a la mida de l'element. Les dues formes corbes es defineixen en un `<svg>` ocult al peu (`width="0"`, `aria-hidden="true"`) amb `clipPathUnits="objectBoundingBox"`: les coordenades van de 0 a 1 i la forma s'escala amb la caixa de cada imatge.

**Flama de la portada.** La foto de l'escalivada (pebrot i albergínia a la brasa) es retalla amb el mateix traçat de la flama del logo, i així el retall lliga amb la identitat visual del lloc. El traçat original és en un `viewBox` de 24 × 24 i ocupa de x = 6 a 19 i de y = 1 a 22,2. Una matriu el porta a l'espai 0–1:

```html
<clipPath id="forma-flama" clipPathUnits="objectBoundingBox">
  <path transform="matrix(0.076923 0 0 0.04717 -0.461538 -0.04717)" d="M12.5 1c.8 3.8…Z"/>
</clipPath>
```

`0.076923 = 1/13` i `0.04717 = 1/21,2` escalen l'amplada i l'alçada del traçat; `-0.461538 = -6/13` i `-0.04717 = -1/21,2` el desplacen a l'origen. La imatge fa 240 × 392 px, la mateixa proporció que el traçat (13 : 21,2), perquè la flama no es deformi.

**Compatibilitat.** Si un navegador no suporta `clip-path`, la imatge es veu rectangular i el contingut continua sent accessible (degradació elegant).

---

## 6. Semàntica i accessibilitat

S'han revisat totes les pautes AA de WCAG 2.2. Aquests són els punts aplicats:

**Estructura i títols.**

- Regions `header`, `nav` (amb `aria-label` per distingir la navegació principal de la secundària), `main` i `footer`.
- `section` amb `aria-labelledby`, `article` per a cada recepta, `figure`/`figcaption` per a les imatges amb peu i `dl` per a les dades de la fitxa (temps, dificultat, racions).
- Un sol `h1` per pàgina i jerarquia `h1` → `h2` → `h3` sense salts.
- Títols de pàgina únics amb el patró «Pàgina — GastroCAT» (per exemple, «Pa amb tomàquet — GastroCAT»).

**Blocs repetits.** Cada pàgina comença amb un enllaç «Salta al contingut» cap a `#contingut` (el `main`). Queda amagat fora de la pantalla i apareix en rebre el focus.

**Idioma.** `lang="ca"` a l'element `html` de cada pàgina, i `lang="en"` als fragments en anglès de la pàgina d'enllaços (el títol del vídeo d'Easy Catalan i «module bundler»).

**Alternatives al contingut no textual.**

- Les fotos amb contingut tenen un `alt` descriptiu.
- Les fotos de fons dels bàners interiors tenen `alt=""`, perquè la mateixa foto apareix més avall amb la seva descripció.
- Els SVG decoratius porten `aria-hidden="true"` i `focusable="false"`.
- El botó del menú té un text amagat visualment («Obrir menú» / «Tancar menú») i `aria-expanded`.
- Cada vídeo té un `title` a l'`iframe`.
- El mapa té `role="application"` amb un `aria-label` que en descriu el contingut.

**Enllaços.**

- Els textos dels enllaços descriuen el destí.
- Els enllaços repetits («Recepta completa») porten un `aria-label` que comença pel text visible (per exemple, «Recepta completa: pa amb tomàquet»), tal com demana WCAG 2.5.3 (*Etiqueta en el nom*).
- La pàgina actual es marca amb `aria-current="page"`, i no només amb color: també té subratllat i fons.
- Els enllaços dins del text van subratllats.

**Contrast** (relacions calculades amb la fórmula de WCAG):

| Combinació | Relació | Mínim |
|---|---|---|
| Text `#292019` sobre fons `#faf7f1` | 14,9 : 1 | 4,5 : 1 |
| Text secundari `#5d5347` sobre `#faf7f1` | 7,0 : 1 | 4,5 : 1 |
| Enllaç `#9a3412` sobre `#faf7f1` | 6,8 : 1 | 4,5 : 1 |
| Botó: blanc sobre `#9a3412` | 7,3 : 1 | 4,5 : 1 |
| Peu: `#a8a094` sobre `#1c1410` | 7,0 : 1 | 4,5 : 1 |
| Contorn del focus `#b45309` sobre `#faf7f1` | 4,7 : 1 | 3 : 1 |

El text sobre fotografies porta al darrere un vel degradat (fins al 80 % de negre a la zona del text) i una `text-shadow` suau, de manera que es llegeix bé encara que la foto tingui zones clares.

**Focus i teclat.**

- Tots els elements interactius són enllaços o botons nadius.
- `:focus-visible` dibuixa un contorn de 3 px.
- La capçalera és `sticky`; perquè no tapi l'element enfocat en navegar amb el teclat (WCAG 2.4.11, *Focus no tapat*, nova a la versió 2.2), s'ha afegit `scroll-padding-top: 5rem` a `html`.

**Moviment.** Vegeu l'apartat 4: es respecta `prefers-reduced-motion` i cap animació automàtica dura més de 5 s.

**Reajustament.** La maquetació és fluida (graella, `clamp()`, `min()`) i s'adapta fins a 320 px d'amplada sense desplaçament horitzontal (WCAG 1.4.10).

**Formularis i taules.** La web no té formularis ni taules de dades.

**Validació.** Les 5 pàgines generades a `dist/` passen el validador del W3C (Nu HTML Checker) amb 0 errors i 0 avisos (22/11/2026).

**Crèdits.** Totes les fotografies són de Wikimedia Commons amb llicència oberta (domini públic, CC BY o CC BY-SA). L'autoria i la llicència de cadascuna són a la pàgina d'enllaços i al peu de cada pàgina.
