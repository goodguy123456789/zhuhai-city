/**
 * Real-scale, draggable photo-spot map with a one-day route.
 *
 * The basemap is Natural Earth 10m land clipped to the Zhuhai / Macau bbox and
 * rendered as a Leaflet GeoJSON layer, so it needs no tile server: it works
 * offline and keeps the site's dark palette. Leaflet itself is loaded lazily.
 */
const SPOTS = [
  { name: '香炉湾', lat: 22.2648, lng: 113.5760, photo: 0, time: '06:12', route: 1 },
  { name: '珠海渔女', lat: 22.2614, lng: 113.5799, photo: 1, time: '09:00', route: 2 },
  { name: '日月贝', lat: 22.2706, lng: 113.5900, photo: 2, time: '19:10', route: 5 },
  { name: '东澳岛', lat: 21.9900, lng: 113.7200, photo: 3, time: '船程 40 分', island: true },
  { name: '淇澳岛', lat: 22.4200, lng: 113.6400, photo: 4, time: '半天', island: true },
  { name: '梅溪牌坊', lat: 22.2960, lng: 113.5260, photo: 5, time: '16:00', route: 5 },
  { name: '情侣路', lat: 22.2700, lng: 113.5840, photo: 6, time: '10:30', route: 3 },
  { name: '长隆', lat: 22.1000, lng: 113.5350, photo: 7, time: '夜场', route: 6 },
];

const ROUTE = [0, 1, 6, 5, 2, 7];
const LIST_ORDER = [0, 1, 6, 5, 2, 7, 3, 4];
const CITY = [0, 1, 2, 6];
const NUMBERS = new Map(LIST_ORDER.map((index, i) => [index, i + 1]));

const haversine = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const routeKm = ROUTE.slice(1).reduce((sum, index, i) => sum + haversine(SPOTS[ROUTE[i]], SPOTS[index]), 0);

let leafletPromise = null;
const loadLeaflet = () => {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/vendor/leaflet/leaflet.js';
      script.async = true;
      script.onload = () => (window.L ? resolve(window.L) : reject(new Error('Leaflet missing')));
      script.onerror = () => reject(new Error('Leaflet failed'));
      document.head.append(script);
    });
  }
  return leafletPromise;
};

const dotIcon = (L, number, island = false) =>
  L.divIcon({
    className: 'rm-marker',
    html: `<span class="rm-dot${island ? ' rm-dot--island' : ''}">${number}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const clusterIcon = (L) =>
  L.divIcon({
    className: 'rm-marker',
    html: '<span class="rm-cluster"><b>4</b><i>市区机位</i></span>',
    iconSize: [1, 1],
    iconAnchor: [0, 0],
  });

const buildList = (root, album) => {
  const list = root.querySelector('[data-map-list]');
  if (!list) return;
  list.innerHTML = LIST_ORDER.map((index) => {
    const spot = SPOTS[index];
    const cls = spot.island ? ' class="is-island"' : '';
    return `<li${cls}><button type="button" data-map-spot="${index}"><b>${String(NUMBERS.get(index)).padStart(2, '0')}</b><span>${spot.name}</span><i>${spot.time}</i></button></li>`;
  }).join('');
  list.querySelectorAll('[data-map-spot]').forEach((button) => {
    button.addEventListener('click', () => album.openAt(SPOTS[Number(button.dataset.mapSpot)].photo));
  });
};

export async function initRealMap(album, root = document) {
  const host = root.querySelector('[data-real-map]');
  if (!host || !album) return null;
  buildList(root, album);

  let L;
  try {
    L = await loadLeaflet();
  } catch (error) {
    console.warn('map unavailable', error);
    host.innerHTML = '<p class="real-map__fallback">地图没有加载成功，用下面的列表看照片。</p>';
    return null;
  }

  const map = L.map(host, {
    zoomControl: true,
    scrollWheelZoom: true,
    attributionControl: true,
    minZoom: 8,
    maxZoom: 15,
    worldCopyJump: false,
  });
  map.setView([22.26, 113.58], 10);
  map.attributionControl.setPrefix('');
  map.attributionControl.addAttribution('地形数据 © Natural Earth');

  let land = null;
  try { land = await fetch('assets/map/zhuhai-land.json').then((response) => response.json()); } catch (error) { console.warn('map land unavailable', error); }

  if (land) L.geoJSON(land, {
    interactive: false,
    style: { color: '#1b4438', weight: 1, fillColor: '#0b1a15', fillOpacity: 1 },
  }).addTo(map);

  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

  const routeLatLngs = ROUTE.map((index) => [SPOTS[index].lat, SPOTS[index].lng]);
  const place = (name, lat, lng) =>
    L.marker([lat, lng], {
      interactive: false,
      icon: L.divIcon({ className: 'rm-place', html: `<span>${name}</span>`, iconSize: [1, 1], iconAnchor: [0, 0] }),
    }).addTo(map);
  place('澳门', 22.19, 113.545);
  place('珠江口', 22.36, 113.72);

  const route = L.polyline(routeLatLngs, {
    color: '#2bd9a3',
    weight: 2,
    opacity: 0.95,
    dashArray: '1 9',
    lineCap: 'round',
    className: 'rm-route',
  }).addTo(map);

  const markers = new Map();
  const cityMarkers = [];
  let cluster = null;

  const bindSpot = (marker, spot, permanent = false) => {
    if (permanent) marker.bindTooltip(spot.name, { permanent: true, direction: 'right', offset: [14, 0], className: 'rm-label' });
    else marker.bindTooltip(`${spot.name} · ${spot.time}`, { direction: 'top', offset: [0, -12], className: 'rm-tip' });
    marker.on('click', () => album.openAt(spot.photo));
    return marker;
  };

  SPOTS.forEach((spot, index) => {
    if (CITY.includes(index)) return;
    markers.set(index, bindSpot(L.marker([spot.lat, spot.lng], { icon: dotIcon(L, NUMBERS.get(index), Boolean(spot.island)) }).addTo(map), spot, true));
  });

  const cityCenter = [
    CITY.reduce((sum, i) => sum + SPOTS[i].lat, 0) / CITY.length,
    CITY.reduce((sum, i) => sum + SPOTS[i].lng, 0) / CITY.length,
  ];

  const syncCity = () => {
    const detailed = map.getZoom() >= 14;
    if (detailed) {
      if (cluster) {
        cluster.remove();
        cluster = null;
      }
      if (!cityMarkers.length) {
        CITY.forEach((index) => {
          const spot = SPOTS[index];
          cityMarkers.push(bindSpot(L.marker([spot.lat, spot.lng], { icon: dotIcon(L, NUMBERS.get(index)) }).addTo(map), spot));
        });
      }
    } else {
      cityMarkers.forEach((marker) => marker.remove());
      cityMarkers.length = 0;
      if (!cluster) {
        cluster = L.marker(cityCenter, { icon: clusterIcon(L), keyboard: true, title: '市区四个机位' })
          .addTo(map)
          .on('click', () => map.setView(cityCenter, 14));
      }
    }
  };

  const bounds = L.latLngBounds(SPOTS.map((spot) => [spot.lat, spot.lng]));
  map.fitBounds(bounds, { padding: [36, 36] });
  syncCity();
  map.on('zoomend', syncCity);

  const toggle = root.querySelector('[data-route-toggle]');
  const stat = root.querySelector('[data-route-km]');
  const statLabel = root.querySelector('[data-route-label]');
  if (stat) stat.textContent = `${Math.round(routeKm)} km`;
  let routeOn = true;
  if (toggle) {
    toggle.addEventListener('click', () => {
      routeOn = !routeOn;
      toggle.setAttribute('aria-pressed', String(routeOn));
      if (routeOn) {
        route.addTo(map);
        if (stat) stat.textContent = `${Math.round(routeKm)} km`;
        if (statLabel) statLabel.textContent = '直线 · 6 站';
      } else {
        route.remove();
        if (stat) stat.textContent = '8';
        if (statLabel) statLabel.textContent = '个机位 · 拖拽查看';
      }
    });
  }

  return { map, route, markers, routeKm };
}
