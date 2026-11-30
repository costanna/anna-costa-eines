# Respostes a les activitats — M1, M2 i M3

**Alumna:** Anna Costa

---

## M1. Eines per a desenvolupadors del navegador

### Inspector — Activitat 1

**Què podem veure en el panell d'HTML?**
L'arbre del DOM tal com l'està interpretant el navegador en aquell moment. No és exactament el codi font original, ja que inclou els canvis fets dinàmicament per JavaScript i qualsevol correcció que el navegador hagi aplicat si hi havia HTML mal format.

**Què representa cada línia?**
Cada línia és un node: una etiqueta d'obertura amb els seus atributs, un node de text, un comentari o pseudoelements com `::before` i `::after`.

**Què ens mostra la indentació?**
La jerarquia de pares i fills. Si una línia està més tabulada que la de sobre, vol dir que és descendent d'aquell element.

**Per a què serveixen les fletxes?**
Serveixen per desplegar o plegar els nodes que tenen fills a dins. Un truc molt còmode és fer Alt + clic per desplegar tot el subarbre de cop.

**Què mostra la barra inferior?**
La ruta d'ancestres (*breadcrumb bar*), des de l'etiqueta `html` fins a l'element que tens seleccionat. Si cliques qualsevol dels elements de la barra, el selecciones directament.

**Menú contextual (clic dret)**
Permet fer moltes accions ràpides sense tocar el codi font:
- Edit As HTML, Create New Node, Duplicate Node i Delete Node.
- Attributes (per afegir o editar atributs al moment).
- Change Pseudo-class (`:hover`, `:active`, `:focus`, `:focus-within`, `:focus-visible`, `:visited`, `:target`).
- Copy: Inner/Outer HTML, CSS Selector, CSS Path, XPath.
- Screenshot Node (molt pràctic per capturar només un component) i Scroll Into View.
- Show DOM Properties o Use in Console.
- Expand All / Collapse.
- Show Accessibility Properties i Break on… (per pausar l'execució si JS modifica un atribut o esborra el node).

**Edit as HTML i estats**
Fent servir *Edit As HTML* he canviat el text d'un enllaç del menú i es veu a l'instant a la pantalla, però com que només toca la còpia local en memòria, en recarregar la pàgina tot torna a com estava. Per forçar l'estat `:hover` i poder-lo inspeccionar tranquil·lament, va molt bé fer clic dret > Change Pseudo-class > `:hover` (o clicar el botó `:hov` del panell de regles). Així l'enllaç es queda fixat amb l'estil del hover i pots veure quines regles s'activen al panell Rules.

### Inspector — Activitat 2

**Rules vs Computed**
- **Rules** ensenya totes les regles CSS que afecten l'element seleccionat, ordenades per especificitat. S'hi veu el selector, el fitxer i la línia exacta d'on surt, quines declaracions estan ratllades (perquè una altra de més específica les sobreescriu o perquè no són vàlides) i les que s'hereten dels pares. A més, és editable: pots activar/desactivar propietats, afegir-ne de noves o obrir el selector de color.
- **Computed** mostra el valor final real que té cada propietat un cop aplicada la cascada, l'herència i el càlcul d'unitats relatives (per exemple, et tradueix `2em` a `32px`). Si desplegues una propietat, et diu quines regles hi han intervingut, i a dalt tens el diagrama del model de caixa. Va molt bé quan vols saber quina mida o color real s'està aplicant, sense perdre't entre regles sobreescrites.

A banda d'això, a la pestanya Layout pots editar directament el `margin`, el `border`, el `padding` i les mides des del dibuix del model de caixa, i a la pestanya Fonts pots tocar al vol el pes, la mida o els eixos d'una font variable.

### Inspector — Activitat 3

Tres utilitats de l'Inspector que van molt bé en el dia a dia:
- Els avisos d'**inactive CSS**: quan poses una propietat que no té efecte (com un `justify-content` en un bloc que no és flex), surt en gris amb una icona (i) que t'explica per què no funciona.
- La pestanya **Changes**, que va guardant un historial de tots els retocs de CSS que has fet en viu perquè els puguis copiar fàcilment cap al teu editor.
- El **comptagotes** (*eyedropper*) i l'indicador de contrast integrats dins del selector de color, que et diuen de seguida si el text compleix els nivells d'accessibilitat AA o AAA.

### Inspector de Flexbox — Activitat 1

**Com identificar un contenidor flex?**
- Al panell HTML surt una etiqueta petita amb el text `flex` al costat del node.
- Al panell Rules apareix una icona al costat de `display: flex` que, en clicar-la, dibuixa les guies sobre la pàgina.
- També surt llistat a l'apartat Flexbox de la pestanya Layout.

**Què es veu a la vista Layout?**
- El contenidor que tens seleccionat i la llista dels seus fills.
- Un esquema de la direcció de l'eix principal.
- Si selecciones un fill concret, t'explica com ha calculat la seva amplada o alçada final (mida base, `flex-basis`, si ha crescut o s'ha encongit i els límits mínims/màxims).
- La superposició (*overlay*) visual a la pantalla mostra clarament els marges, els elements i l'espai sobrant.

### Inspector de Flexbox — Activitat 2

És especialment útil quan tens una barra de navegació o un grup de targetes i un element no agafa la mida que esperaves. En lloc d'anar provant propietats a cegues, l'inspector et diu exactament com s'han repartit l'espai `flex-grow`, `flex-shrink` i `flex-basis`, o on queda l'espai lliure.

### Inspector de Grid — Activitat 3

**Com identificar un contenidor grid?**
- Amb el distintiu `grid` al panell HTML.
- Amb la icona de graella al costat de `display: grid` a Rules.
- A la llista de graelles de la secció Grid dins de Layout.

**Clic sobre el distintiu `grid`**
Activa les guies visuals de la graella directament sobre la web. Hi veus les línies, els *gaps* ombrejats, la numeració de les línies i els noms de les àrees si n'has definit. Com que tot això és estructura invisible al codi, ajuda molt a veure en quina cel·la ha caigut cada element o si s'estan creant files implícites sense voler.

**Què es veu a la vista Layout?**
- Un selector per activar les guies de cada graella i triar el color de les línies (molt útil si tens grids imbricats).
- Opcions per mostrar els números de línia (*Display line numbers*), els noms d'àrea (*Display area names*) i allargar les línies (*Extend lines infinitely*).
- Un minimapa interactiu: quan passes el ratolí per sobre d'una cel·la al panell, s'il·lumina a la pàgina amb les seves mides exactes.

### Inspector de Grid — Activitat 4

Facilita moltíssim la feina perquè Grid treballa en dues dimensions i maneja conceptes abstractes (línies negatives, pistes implícites, *auto-placement*) que costa imaginar només llegint el CSS. Poder veure la graella dibuixada a sobre mentre canvies `grid-template-columns` o el `gap` en viu estalvia molta estona de prova i error.

### Editor d'estils — Activitat 1

A l'esquerra de l'editor (Style Editor a Firefox o Sources a Chrome) surten totes les fulles d'estil carregades. Si selecciones un element a l'inspector i cliques sobre el nom del fitxer i línia al panell Rules, s'obre directament al punt exacte per editar-lo en viu.

El botó **New (+)** crea un full d'estils buit en memòria on pots escriure regles des de zero (per exemple `h1 { color: rebeccapurple; }`), i **Import** permet carregar un `.css` que tinguis al disc.

**Local o en línia.** Si edites una web publicada a internet, tot queda a la memòria del navegador i es perd en refrescar (només pots baixar una còpia amb Save). En canvi, treballant en local, Save guarda els canvis directament al fitxer real del projecte, i si tens el servidor de Parcel en marxa, la pàgina s'actualitza sola.

### Disseny responsive — Activitat 1

**Mode responsive o redimensionar la finestra**
- El mode responsive permet fixar resolucions exactes o triar perfils de mòbils reals amb el seu DPR (densitat de píxels) i *user agent*.
- Simula el dit en lloc del ratolí (esdeveniments tàctils) i permet girar la pantalla (vertical/horitzontal).
- Et deixa provar mides més grans o més petites del que et permetria la finestra del teu monitor.

**Captures**
Amb la icona de la càmera fas una captura exacta del marc del dispositiu simulat. També pots fer servir l'ordre `:screenshot --fullpage` des de la consola per capturar tota la pàgina sencera encara que tingui scroll, o capturar un sol node amb el clic dret.

**Throttling**
Permet simular connexions lentes (com 3G lent o 4G). Serveix per veure com es comporta la web quan no vas amb fibra: veus com triguen a baixar les imatges o les fonts, si hi ha salts en el disseny mentre carrega (*layout shift*) i si la pàgina es fa pesada.

### Disseny responsive — Activitat 2

Si el teu telèfon no surt a la llista, el pots donar d'alta a *Edit list… > Add custom device* posant-hi el nom, l'amplada i l'alçada en píxels CSS (és a dir, la resolució física dividida pel DPR), el *device pixel ratio*, el *user agent* i marcant que és tàctil. Tot i això, sempre hi ha petites diferències amb el mòbil real, sobretot pel comportament de la barra d'adreces que s'amaga en fer scroll, les tipografies pròpies del sistema, el motor de renderització (com Safari a iOS) i la potència real del processador.

---

## M2. Un workflow modern de desenvolupament front-end

### Terminal — Activitat 1

Treballo amb PowerShell a Windows 11 (tot i que també tinc Git Bash instal·lat). Les ordres bàsiques que faig servir per moure'm són aquestes:

| Acció | PowerShell | bash |
| --- | --- | --- |
| Veure en quina carpeta soc | `pwd` | `pwd` |
| Llistar fitxers | `ls` / `Get-ChildItem` | `ls -la` |
| Canviar de carpeta | `cd carpeta`, `cd ..` | `cd carpeta`, `cd ..` |
| Crear carpeta | `mkdir nom` | `mkdir -p nom` |
| Crear fitxer buit | `New-Item fitxer.txt` | `touch fitxer.txt` |
| Copiar / moure | `cp`, `mv` | `cp`, `mv` |
| Esborrar | `rm fitxer`, `rm -r carpeta` | `rm`, `rm -r` |
| Llegir contingut | `cat fitxer` | `cat`, `less` |

### Gestors de paquets — Activitat 1

En executar `node -v` em retorna `v24.18.1` i `npm -v` retorna `11.16.0`. Com que ja és superior a la versió 20, no m'ha calgut actualitzar res.

### Gestors de paquets — Activitats 2 i 3 (idees clau)

- Un **paquet** és un directori descrit per un `package.json`, mentre que un **mòdul** és qualsevol fitxer o carpeta que es pot importar al codi amb `import` o `require`.
- `npm install <paquet>` el baixa dins de `node_modules/` i l'apunta a `dependencies`. Si hi afegeixes `-D` (`--save-dev`), va a `devDependencies`, que són les eines que només fem servir per desenvolupar (com Parcel o Sharp) i no van a producció.
- El fitxer `package-lock.json` bloqueja l'arbre exacte de versions instal·lades perquè qualsevol company o servidor instal·li exactament el mateix.
- `npm uninstall` elimina un paquet, `npm outdated` avisa si hi ha versions noves i `npm update` actualitza respectant el rang marcat (el símbol `^` permet actualitzacions menors dins la mateixa versió principal).

### Module bundlers — Activitat 1

**Per a què serveix `npx`?**
Executa el binari d'un paquet. Si ja el tens instal·lat al projecte, agafa el de `node_modules/.bin`; si no, el descarrega un moment per executar-lo. Amb `npx parcel src/index.html`, Parcel ha compilat el projecte i ha aixecat el servidor local a <http://localhost:1234> sense haver d'embrutar el sistema instal·lant-lo globalment.

**Global o local?**
- En global (`npm i -g`) s'instal·la una única versió per a tot l'ordinador i no queda apuntada al `package.json`.
- En local, cada projecte té la seva pròpia versió declarada al `package.json` i al `package-lock.json`.

Sempre és millor instal·lar-ho en local perquè el projecte és reproduïble: quan puges el codi a GitHub i Netlify fa `npm install`, s'assegura d'utilitzar la mateixa versió de Parcel que tu, evitant conflictes entre projectes diferents.

**Canvis al `package.json`**
- S'ha afegit `parcel` dins de `devDependencies`.
- S'ha definit `"source": "src/index.html"`.
- S'han creat els scripts `start` i `build`.
- He esborrat el camp `"main": "index.js"` que crea `npm init` per defecte, perquè si el deixes, Parcel es pensa que estàs creant una llibreria i dona error.

**Scripts**
- `"start": "parcel"` arrenca el servidor de desenvolupament agafant com a entrada el `source`.
- `"build": "parcel build"` genera la versió final optimitzada dins de `dist/`.

### Module bundlers — Activitat 2

**`npm run build`**
- A la consola, Parcel va mostrant les fases (*Building…*, *Bundling…*, *Packaging & Optimizing…*), el temps total i una taula final amb cada fitxer generat i el seu pes.
- A l'explorador de fitxers apareixen dues carpetes noves: `dist/` (amb la web llesta per pujar) i `.parcel-cache/` (la memòria cau per fer que les pròximes compilacions siguin més ràpides).
- Dins de `dist/` hi ha l'`index.html`, un `.css` i un `.js` amb un hash al nom (com `EINES.7e4dca01.css`) i els seus respectius fitxers `.map`.

**Diferències entre `src/` i `dist/`**
- L'HTML de `dist/` està minificat: sense comentaris i sense cometes als atributs on no són estrictament necessàries, tot i que conserva bona part dels salts de línia (sobretot els del codi que arriba pels `include`). Les rutes ja apunten als fitxers amb hash.
- Tant el CSS com el JS estan comprimits i sense comentaris.
- El hash al nom del fitxer serveix per al *cache busting*: si canvies el CSS, canvia el hash, i així obligues el navegador de l'usuari a baixar el fitxer nou en lloc de servir-li el vell que tenia guardat.
- Els fitxers `.map` (*source maps*) serveixen perquè, quan obres les DevTools sobre la versió de producció, puguis veure i depurar el teu codi original ben formatat.

**`npm run start`**
- Aixeca el servidor a <http://localhost:1234> i es queda escoltant canvis als fitxers fins que el pares amb Ctrl+C.
- A diferència del build, no minifica el codi perquè prioritza la velocitat de compilació i hi injecta l'script de *Hot Module Replacement* (HMR).
- Quan canvies qualsevol text o estil i deses, la pàgina s'actualitza al moment sense perdre l'estat ni haver de fer F5.

**Benefici per als desenvolupadors**
Et treu de sobre tota la feina mecànica de recarregar, compilar i optimitzar a mà, fent que el cicle d'escriure codi i veure el resultat sigui immediat.

### Module bundlers — Activitat 3

**Segon `npm run build` sense neteja**
Si tornes a fer un build després de tocar el codi, Parcel genera fitxers amb hashes nous dins de `dist/`, però no esborra els antics, de manera que es van acumulant fitxers morts que ja ningú fa servir.

**`npm install --save-dev rimraf npm-run-all`**
Afegeix tots dos paquets a `devDependencies`.

**Scripts nous**
```json
"parcel:dev": "parcel",
"parcel:build": "parcel build",
"clean": "rimraf dist .parcel-cache",
"start": "npm-run-all clean parcel:dev",
"build": "npm-run-all clean parcel:build"
```

**Resultat i avantatges**
Amb aquesta configuració, cada vegada que arrenques el servidor o fas un build, primer s'esborren de soca-rel `dist/` i `.parcel-cache/`. Així t'assegures que a `dist/` només hi ha els fitxers exactes de l'última compilació, no puges brossa al servidor i evites errors estranys per culpa d'una memòria cau antiga.

**Paper de cada ordre i paquet**
- `parcel:dev` i `parcel:build` executen Parcel directament, mentre que `clean` neteja les carpetes i `start`/`build` encadenen les dues accions.
- `rimraf` equival a fer `rm -rf`, però funciona igual tant a Windows (PowerShell/CMD) com a Mac o Linux.
- `npm-run-all` permet encadenar diversos scripts de npm un darrere l'altre (o en paral·lel amb `-p`) de manera compatible amb qualsevol sistema operatiu.

### Pre- i postprocessadors — Activitat 1 (JavaScript)

**Codi afegit per Parcel**
Quan treballes amb diversos mòduls, Parcel hi afegeix un petit *runtime* per gestionar les importacions entre fitxers. En aquesta prova inicial, com que només hi havia un fitxer senzill, gairebé no hi afegeix codi extra.

**Transformació del codi nou**
En escriure:
```js
const name = 'world';
console.log(`Hello ${name}`);
```
El fitxer resultant a `dist/` queda reduït a:
```js
console.log("Hello world");
```

**Diferències respecte al codi anterior**
Parcel 2 utilitza SWC per defecte (un compilador escrit en Rust molt ràpid, que substitueix Babel tret que posis un `.babelrc` manualment). En compilar, ha aplicat *constant folding*: com que ha vist que `name` era una constant que no canviava, l'ha incrustat directament dins del text i ha convertit el *template literal* en un string normal per estalviar bytes.

### Pre- i postprocessadors — Activitat 2 (Browserslist)

Al `package.json` hi tenim:
```json
"browserslist": [
  "> 0.5%",
  "last 2 versions",
  "not dead",
  "IE 11"
]
```
Això li diu a les eines que han de donar suport als navegadors que tinguin més d'un 0,5 % de quota de mercat mundial i a les dues últimes versions de cada navegador, deixant fora els que ja estan descatalogats, i que a més han de tenir en compte Internet Explorer 11 de manera explícita.

Executant `npx browserslist` al terminal pots veure la llista exacta de versions que hi entren. Si en treus `"IE 11"` o el canvies per exemple a `["defaults", "not op_mini all", "iOS >= 15"]`, veuràs que el codi generat a `dist/` canvia: com més navegadors vells hi ha a la llista, més polyfills de JS i prefixos antics de CSS s'han d'afegir i més creix.

### Pre- i postprocessadors — Activitat 3 (PostCSS / Autoprefixer)

**Codi original (`src/styles.css`):**
```css
body {
  height: 100vh;
  color: #1f1f1f;
  background: linear-gradient(to bottom, #bada55, #c0ffee);
}
```

**Codi compilat (`dist/*.css`):**
```css
body{color:#1f1f1f;background:linear-gradient(#bada55,#c0ffee);height:100vh;...}
```

**Quines diferències veus?**
- S'han eliminat tots els espais i salts de línia (minificació) i s'ha reordenat l'ordre de les propietats.
- Ha esborrat `to bottom` del gradient perquè ja és la direcció per defecte i així estalvia caràcters.
- No ha posat cap prefix `-webkit-` al `linear-gradient` perquè tots els navegadors del nostre browserslist ja l'entenen de manera nativa.

**Responsabilitat de cada eina**
L'Autoprefixer s'encarrega només d'afegir o treure prefixos de fabricant segons el browserslist, mentre que la minificació i la simplificació de valors és feina del minificador. A Parcel 2, totes dues coses les fa integrades Lightning CSS.

**Exemples de propietats amb prefix i sense**
- **Amb prefix:** `user-select: none` (que surt al botó del menú, `.site-header__toggle`) es compila com `-webkit-user-select:none;user-select:none` perquè Safari encara el necessita. Altres propietats que encara en porten són `backdrop-filter` o `mask-image`.
- **Sense prefix:** propietats estàndard com `color`, `display: flex` o `linear-gradient` ja van netes.

### Pre- i postprocessadors — Activitat 4

Per afegir un plugin de PostCSS:
1. L'instal·les en desenvolupament: `npm i -D postcss-nesting`.
2. Crees el fitxer `.postcssrc` a l'arrel amb la configuració:
   ```json
   { "plugins": { "postcss-nesting": {} } }
   ```

Cal anar amb compte de no posar-hi `autoprefixer` ni `postcss-preset-env`, perquè Parcel ja fa aquesta feina amb Lightning CSS i, si els afegeixes, només aconsegueixes alentir el build (de fet, el mateix Parcel et treu un avís per consola).

### Pre- i postprocessadors — Activitat 5 (PostHTML)

Després d'instal·lar `npm i -D posthtml-include`, configurar el `.posthtmlrc` i posar `<include src="partials/header.html"></include>` dins de `src/index.html`:

**Resultat a `dist/`**
- Dins de `dist/index.html`, l'etiqueta `<include>` ha desaparegut i al seu lloc hi ha incrustat tot el codi HTML de la capçalera.
- El fitxer `header.html` no existeix a `dist/`, ja que només s'ha fet servir com a peça per muntar l'HTML final en el moment de compilar.

### Publicació — Activitats 1–3

El flux per deixar la web publicada amb integració contínua és molt directe:
1. **GitHub:** Crees un repositori buit (sense README ni `.gitignore` per no crear conflictes) i connectes la carpeta local fent:
   ```bash
   git remote add origin https://github.com/<usuari>/<repo>.git
   git push -u origin main
   ```
2. **Netlify:** A *Add new site > Import an existing project*, connectes amb GitHub, tries el repositori i li indiques que l'ordre de compilació és `npm run build` i la carpeta final és `dist`.
3. **Desplegament continu:** A partir d'aquí, cada vegada que fas un `git commit` i un `git push` de qualsevol canvi, Netlify ho detecta automàticament, executa el build als seus servidors i actualitza la URL pública al cap de pocs segons.

---

## M3. Imatges i animació a la web

### Imatges web: formats — Activitat 2

| Cas | Format clàssic | Format modern | Motiu |
| --- | --- | --- | --- |
| Foto d'un paisatge | JPEG | AVIF (o WebP com a alternativa) | Té milers de degradats i colors; la compressió amb pèrdua redueix moltíssim el pes sense que es noti. |
| Icona | PNG | WebP sense pèrdua | Manté les vores afilades i la transparència. Si es pot fer en vectorial, SVG és encara millor. |
| Gràfica | PNG | WebP sense pèrdua | Té pocs colors plans i text que ha de quedar nítid (o SVG si és vectorial). |

### Imatges web: formats — Activitat 3

Ho he comprovat directament a la pestanya Network de Chrome sobre GastroCAT: efectivament, les fotografies s'estan servint en AVIF i les tessel·les del mapa en PNG, tal com tocava. Al principi del projecte les tenia en WebP, però el salt a AVIF s'ha notat bastant en el pes: per exemple, la imatge principal (hero) ha passat dels 344 KB en WebP als 276 KB actuals en AVIF sense perdre qualitat apreciable.

### Imatges responsive — Activitat 4

He fet la prova obrint les DevTools amb la memòria cau desactivada (*Disable cache*) i partint d'una finestra petita: a la pestanya Network es veu que el navegador demana només la variant estreta (la de 480 px). A mesura que he anat eixamplant la finestra, ha anat llançant noves peticions per baixar les versions més grans. En canvi, si comences amb la finestra maximitzada i la fas petita, Chrome ja no torna a descarregar res perquè aprofita la imatge gran que ja té en memòria per escalar-la.

### SVG i clip-path — Activitat 1

**Diferència entre clipping i masking**
- El **clipping** funciona com unes tisores: dibuixes un contorn vectorial i tot el que queda a dins es veu i el que queda a fora desapareix, amb un tall completament net i sec.
- El **masking** funciona més com un degradat o una plantilla de llums i ombres: fa servir una imatge o gradient on els píxels blancs deixen passar la imatge, els negres l'amaguen i els grisos generen semitransparències (això és en mode luminància; en mode alfa, el que compta és la transparència de la màscara).

A la meva web he fet servir clipping (`clip-path`) perquè només necessitava retallar formes amb la vora neta (la cinta de les etiquetes de les targetes, el tall en diagonal de l'hero i dels bàners, l'ona de les imatges destacades i la flama del logo) i no em calia jugar amb degradats ni transparències parcials, a més que a nivell de rendiment és més directe per al navegador.

### Optimització d'imatges — Activitat 2

Proves fetes amb Sharp sobre dues fotografies mantenint les dimensions originals (pesos en KB):

| Imatge | Original | PNG | JPEG 80 | WebP 70 | AVIF 50 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `hero.jpg` (1920×1280) | 669 | 5.345 | 435 | 344 | 276 |
| `pa-destacada.jpg` (1280×625) | 173 | 1.866 | 111 | 67 | 46 |

**Què observes i quina millora s'aplica?**
Només recomprimint a JPEG 80 ja es redueix un 35 % el pes respecte a l'original sense tocar les mides, i amb AVIF baixem a menys de la meitat.

**Varia en funció de la grandària o el format?**
Moltíssim. El format és el factor més determinant: guardar una foto en PNG dispara el pes fins als 5,3 MB (entre 8 i 11 vegades més que l'original), mentre que AVIF és el que més comprimeix. Pel que fa a la mida, en la foto més petita (`pa-destacada.jpg`), WebP i AVIF aconsegueixen un percentatge d'estalvi encara més alt que en la gran (un 61 % i un 73 % menys, enfront del 49 % i 59 % de la foto hero).

### Optimització d'imatges — Activitat 3

**Quins canvis observes en la grandària de les imatges?**
Posar `{ "quality": 80 }` dona exactament els mateixos pesos que no tenir cap fitxer de configuració (3.035 KB en total per a WebP i 3.173 KB per a JPEG), perquè 80 ja és el valor per defecte de Parcel.

**Què passa si canvies el valor a un de molt baix? I al contrari?**
Si el baixes a 30, el pes cau en picat (1.301 KB en WebP i 1.056 KB en JPEG), però en fer zoom es nota bastanta pèrdua de definició i artefactes. Si el puges a 95, el pes es dispara per sobre dels 6 MB sense que a simple vista es noti cap millora real.

**L'optimització més adequada**
L'equilibri el dona configurar qualitats separades per format (JPEG a 80 i WebP a 70), aconseguint baixar el pes total de les variants WebP fins als 2.322 KB, ja que si deixes el mateix valor per a tots dos, en moltes imatges el WebP acaba pesant més que el JPEG (els resultats detallats de cada imatge són a `memoria-pac2.md`).

### Optimització d'imatges — Activitat 4

**Com es transformarà l'HTML?**
Quan executes el build, Parcel agafa l'etiqueta `<picture>`, genera físicament cada variant de mida i format a la carpeta `dist/` i substitueix les rutes originals pels noms amb el hash corresponent, minificant també les etiquetes. Per exemple, la imatge del pa amb tomàquet de la portada queda així a `dist/index.html`:
```html
<picture>
  <source type=image/avif srcset="/pa-destacada.81d84a68.avif 480w,/pa-destacada.af515f89.avif 800w,/pa-destacada.4cf23ca3.avif 1280w" sizes="(min-width: 1100px) 33vw,(min-width: 700px) 50vw,100vw">
  <source type=image/webp srcset="/pa-destacada.e43868c1.webp 480w,/pa-destacada.fa659670.webp 800w,/pa-destacada.846cf0cc.webp 1280w" sizes="(min-width: 1100px) 33vw,(min-width: 700px) 50vw,100vw">
  <img src=/pa-destacada.3e80eb19.jpeg srcset="/pa-destacada.7ed27881.jpeg 480w,/pa-destacada.3e80eb19.jpeg 800w,/pa-destacada.b76fa3d8.jpeg 1280w" sizes="(min-width: 1100px) 33vw,(min-width: 700px) 50vw,100vw" alt="Llesca de pa amb tomàquet en un plat" width=1280 height=625 loading=lazy decoding=async>
</picture>
```

**Quines millores aporten aquestes optimitzacions?**
Més enllà de no haver d'anar convertint i redimensionant cada foto a mà amb eines externes, el que més es nota és l'estalvi real de dades. Durant les proves amb Sharp em va xocar veure com un simple PNG de la imatge hero s'enfilava als 5,3 MB, mentre que amb AVIF baixava a 276 KB; o comprovar que, si baixaves massa la qualitat (a 30), el WebP acabava pesant més que el JPEG tradicional. Amb aquesta estructura de `<picture>`, t'assegures que els navegadors moderns carreguin sempre la versió més lleugera possible però sense deixar penjats els més antics, que tenen el JPEG de seguretat.

### Animació web en CSS — Activitat 3

La diferència pràctica és que la **transició** necessita un disparador (com un `:hover` o afegir una classe amb JS) i només va d'un punt A a un punt B. A GastroCAT l'he fet servir per als botons i els enllaços del menú, perquè només volia que canviessin de color o pugessin un parell de píxels suaument quan hi passes el ratolí per sobre.

L'**animació** amb `@keyframes`, en canvi, va per lliure: pot arrencar tota sola en carregar la pàgina, tenir múltiples passos intermedis i repetir-se en bucle. És el que he utilitzat per a l'efecte `heroZoom`, ja que volia que la imatge de capçalera fes un zoom suau de 4,5 s en carregar la pàgina, sense esperar cap interacció de l'usuari, i que s'aturés sola abans dels 5 s (així no cal cap botó per pausar-la, WCAG 2.2.2).
