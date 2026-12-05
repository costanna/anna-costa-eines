// Mapa d'origen dels plats amb Leaflet. Aquest mòdul es carrega sota demanda
// (import dinàmic des d'index.js) només quan el mapa s'acosta a la pantalla:
// Leaflet, el seu CSS i les tessel·les d'OpenStreetMap no bloquegen la càrrega inicial.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function iniciaMapa(mapEl) {
  const map = L.map(mapEl, { scrollWheelZoom: false }).setView([41.65, 1.6], 8);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  // Icona pròpia en SVG (divIcon) per evitar l'asset trencat de l'icona per defecte.
  const pinSvg = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Z" fill="#9a3412" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="9" r="2.5" fill="#fff"/></svg>';
  const pin = L.divIcon({ className: 'map-pin', html: pinSvg, iconSize: [28, 28], iconAnchor: [14, 26] });

  const llocs = [
    { nom: 'Valls — bressol de la calçotada', coords: [41.2859, 1.2501], href: '/det2' },
    { nom: 'Barcelona — capital del pa amb tomàquet', coords: [41.3874, 2.1686], href: '/det1' },
  ];
  llocs.forEach(({ nom, coords, href }) => {
    L.marker(coords, { icon: pin }).addTo(map).bindPopup(`<strong>${nom}</strong><br><a href="${href}">Veure la fitxa</a>`);
  });
}
