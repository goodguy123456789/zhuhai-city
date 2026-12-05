/**
 * 三张主题地图（美食 / 酒鬼 / 骑行）
 * 底图：Leaflet 1.9.4 + OpenStreetMap 栅格瓦片（真实比例、可拖拽/缩放）
 * 点位来自小红书原帖的推荐（见 src/js/guide-data.js），坐标为大致位置。
 */
import { THEMES, CENTERS } from './guide-data.js';

const BY_KEY = Object.fromEntries(THEMES.map(t => [t.key, t]));
const maps = new Map();

function pinIcon(n) {
  return window.L.divIcon({
    className: 'guide-pin',
    html: `<span class="guide-pin__dot"></span><span class="guide-pin__n">${n}</span>`,
    iconSize: [34, 26],
    iconAnchor: [10, 13],
    popupAnchor: [6, -12],
  });
}

export function initGuideMaps() {
  if (!window.L) return null;
  const section = document.querySelector('[data-guide]');
  if (!section) return null;

  const spots = [...section.querySelectorAll('[data-spot]')];

  const build = key => {
    if (maps.has(key)) return maps.get(key);
    const el = section.querySelector(`[data-map="${key}"]`);
    const theme = BY_KEY[key];
    const view = CENTERS[key];
    if (!el || !theme || !view) return null;

    const map = window.L.map(el, {
      center: view.center,
      zoom: view.zoom,
      zoomControl: true,
      scrollWheelZoom: false,      // 避免劫持页面滚动：点击地图后才启用滚轮
      dragging: true,
      attributionControl: true,
    });

    const markers = new Map();
    const latlngs = [];
    theme.places.forEach(p => {
      const marker = window.L.marker(p.coord, { icon: pinIcon(p.n), title: p.name }).addTo(map);
      marker.bindPopup(
        `<b>${p.name}</b><span>推荐指数 ${p.score} · ${p.area}</span><span>${p.note}</span>`,
        { closeButton: false, offset: [0, -2] }
      );
      markers.set(p.n, marker);
      latlngs.push(p.coord);
    });

    const fit = () => {
      if (latlngs.length > 1) {
        map.fitBounds(window.L.latLngBounds(latlngs), { padding: [36, 36], maxZoom: view.zoom + 0.6 });
      }
    };
    const addTiles = () => {
      if (map.__tilesAdded) return;
      map.__tilesAdded = true;
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors',
        crossOrigin: true,
        updateWhenIdle: true,
      }).addTo(map);
    };
    const boot = () => { map.invalidateSize(); fit(); addTiles(); };
    if (el.clientWidth > 40 && el.clientHeight > 40) {
      boot();
    } else {
      const ro = new ResizeObserver(entries => {
        const box = entries[0]?.contentRect;
        if (!box || box.width < 40 || box.height < 40) return;
        ro.disconnect();
        boot();
      });
      ro.observe(el);
    }

    map.on('click', () => map.scrollWheelZoom.enable());
    map.on('mouseout', () => map.scrollWheelZoom.disable());

    const entry = { map, markers };
    maps.set(key, entry);
    return entry;
  };

  // 点位点一下 → 地图飞过去并开气泡
  spots.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.spot;
      const n = btn.dataset.n;
      const entry = build(key);
      if (!entry) return;
      const marker = entry.markers.get(n);
      if (!marker) return;
      entry.map.flyTo(marker.getLatLng(), Math.max(entry.map.getZoom(), 13), { duration: 0.8 });
      marker.openPopup();
      entry.map.scrollWheelZoom.enable();
    });
  });

  return {
    show(key) {
      const entry = build(key);
      if (entry) requestAnimationFrame(() => entry.map.invalidateSize());
    },
  };
}
