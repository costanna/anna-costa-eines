// JS: sintaxi moderna transpilada per Parcel/SWC segons browserslist (inclou IE 11).
// El mapa Leaflet (dependència externa visible) viu a mapa.js i es carrega sota demanda.
//
// El fitxer es carrega amb l'atribut async: es baixa en paral·lel sense aturar el
// parser i s'executa en arribar, sense esperar l'HTML ni fer esperar el
// DOMContentLoaded. Com que treballa amb el DOM, si arriba abans que el parser
// acabi espera el DOMContentLoaded.

function inicia() {
  const page = document.body?.dataset?.page ?? 'index';

  const toggle = document.querySelector('.site-header__toggle');
  const nav = document.querySelector('#navegacio');

  toggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open') ?? false;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Tancar menú' : 'Obrir menú';
  });

  // Marca la pàgina activa per a accessibilitat (aria-current).
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.getAttribute('data-nav') === page) {
      link.setAttribute('aria-current', 'page');
    }
  });

  // Any del footer.
  const year = document.querySelector('#any');
  if (year) year.textContent = String(new Date().getFullYear());

  // Mapa d'origen dels plats (només a la portada): lazy loading del mòdul.
  // L'import dinàmic genera un fitxer a part que el navegador baixa de manera
  // asíncrona quan el mapa és a 300 px de la pantalla; sense IntersectionObserver
  // es carrega directament.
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
      carregaMapa();
    }
  }

  // Vídeos de YouTube amb façana: l'iframe es crea només quan es vol veure el vídeo.
  document.querySelectorAll('.video__facana').forEach((enllac) => {
    enllac.addEventListener('click', (ev) => {
      ev.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${enllac.dataset.video}?autoplay=1`;
      iframe.title = enllac.dataset.titol;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      enllac.replaceWith(iframe);
      iframe.focus();
    });
  });

  // Aparició progressiva de targetes i galeries (només sense reduced-motion).
  // Només s'amaguen els elements que comencen fora de la pantalla: el que ja es
  // veu en carregar no espera el JS ni l'animació (millor FCP i Speed Index).
  const redueixMoviment = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!redueixMoviment && 'IntersectionObserver' in window) {
    const vistos = new WeakSet();
    const observador = new IntersectionObserver((entrades) => {
      entrades.forEach((entrada) => {
        const el = entrada.target;
        if (!vistos.has(el)) {
          // Primera notificació: estat inicial de l'element.
          vistos.add(el);
          if (entrada.intersectionRatio > 0) observador.unobserve(el);
          else el.classList.add('reveal--espera');
        } else if (entrada.intersectionRatio >= 0.15) {
          el.classList.replace('reveal--espera', 'is-visible');
          observador.unobserve(el);
        }
      });
    }, { threshold: [0, 0.15] });
    document.querySelectorAll('.reveal').forEach((el) => observador.observe(el));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicia, { once: true });
} else {
  inicia();
}
