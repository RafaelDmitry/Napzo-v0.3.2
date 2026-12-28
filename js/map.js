const coords = (p) => p.lat.toFixed(5) + ", " + p.lng.toFixed(5);
const map = L.map("map", {
  zoomControl: false,
  minZoom: 2,
  maxZoom: 19,
  zoomSnap: 0.25,
  doubleClickZoom: false,
  worldCopyJump: true,
  zoomAnimation: false,
});
map.attributionControl.setPrefix(false);
const initialView = L.latLng(-2.5, 118);
let chosen = false,
  device = null,
  previewOnly = false,
  viewBeforeDemo,
  viewRevision = 0;
let goal = initialView,
  radius = 500,
  mode = "sound",
  state = "idle",
  watch = null,
  simTimer,
  alarmTimer,
  generation = 0,
  ctx,
  tone,
  lock = null;
const offline = location.protocol === "file:";
function tileNotice(t) {
  $("tileNote").textContent = t;
  $("tileNote").hidden = !t;
}
if (!offline) {
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
  });
  tiles.on("tileerror", (e) => {
    e.tile.classList.add("error");
    tileNotice(
      tr(
        "Map unavailable. Check your connection or enter coordinates.",
        "Peta gagal dimuat. Cek internet atau gunakan koordinat.",
      ),
    );
  });
  tiles.on("load", () => {
    if (!document.querySelector(".leaflet-tile:not(.leaflet-tile-loaded),.leaflet-tile.error"))
      tileNotice("");
  });
  tiles.on("loading", () => $("map").classList.add("loading"));
  tiles.on("load", () => $("map").classList.remove("loading"));
  tiles.addTo(map);
} else
  tileNotice(
    tr(
      "Local file · Street maps require localhost or GitHub Pages.",
      "Mode lokal · Peta jalan tersedia di GitHub Pages.",
    ),
  );
// All destination math stays local. Search requests only contain submitted text.
const ring = L.circle(goal, {
  radius,
  color: "#335ccf",
  weight: 2.5,
  dashArray: "7 5",
  fillColor: "#5875ed",
  fillOpacity: 0.17,
  interactive: false,
});
const pin = L.marker(goal, {
  interactive: false,
  keyboard: false,
  icon: L.divIcon({
    className: "",
    iconSize: [46, 54],
    iconAnchor: [23, 52],
    html: '<svg class="pin" viewBox="0 0 46 54"><path d="M23 52C20 49 2 33 2 22a21 21 0 1 1 42 0c0 11-18 27-21 30Z" fill="#ff782e" stroke="#151d39" stroke-width="3"/><circle cx="23" cy="22" r="8" fill="#fff6e1" stroke="#151d39" stroke-width="3"/></svg><div class="pinlabel" id="pinlabel"></div>',
  }),
});
const dot = L.marker(goal, {
  keyboard: false,
  interactive: false,
  zIndexOffset: 600,
  icon: L.divIcon({ className: "dot", iconSize: [20, 20] }),
});
function showDot(p) {
  dot.setLatLng(p);
  if (!map.hasLayer(dot)) dot.addTo(map);
}
function center(extra) {
  if (!chosen && !previewOnly) return;
  const b = goal.toBounds(radius * 2);
  if (extra) b.extend(extra);
  map.fitBounds(b, { padding: [45, Math.min(78, map.getSize().y * 0.24)], maxZoom: 18, animate: false });
}
function radiusUI() {
  const slider = $("range");
  const min = Number(slider.min),
    max = Number(slider.max);
  radius = slider.valueAsNumber;
  ring.setRadius(radius);
  $("value").textContent = fmt(radius);
  slider.style.setProperty("--v", ((radius - min) * 100) / (max - min) + "%");
  slider.setAttribute("aria-valuetext", fmt(radius));
  document
    .querySelectorAll("[data-m]")
    .forEach((btn) => btn.setAttribute("aria-pressed", String(+btn.dataset.m === radius)));
  if ($("pinlabel")) $("pinlabel").textContent = fmt(radius);
}
function defaultHint() {
  return chosen
    ? tr("Tap the map to change destination", "Ketuk peta untuk mengubah tujuan")
    : tr("Search or tap the map", "Cari tujuan atau ketuk peta");
}
function placePin(p) {
  goal = p.wrap();
  pin.setLatLng(goal).addTo(map);
  ring.setLatLng(goal).addTo(map);
  radiusUI();
}
function choose(p, name = tr("Dropped pin", "Pin pilihan")) {
  if (state !== "idle") return;
  setSheet(true);
  dismissIntro();
  viewRevision++;
  chosen = true;
  closeSearch();
  say();
  $("query").value = "";
  $("query").blur();
  $("dest").hidden = false;
  $("start").disabled = false;
  $("focus").hidden = false;
  $("place").textContent = name;
  $("coords").textContent = coords(p.wrap());
  placePin(p);
  document.querySelector(".panel").scrollTop = 0;
  center();
  $("hint").textContent = defaultHint();
}

radiusUI();
if ($("unpin"))
  $("unpin").onclick = () => {
    if (state !== "idle") return;
    chosen = false;
    viewRevision++;
    pin.remove();
    ring.remove();
    $("dest").hidden = true;
    $("focus").hidden = true;
    $("start").disabled = true;
    $("place").textContent = $("coords").textContent = "";
    $("hint").textContent = defaultHint();
    say();
    $("query").focus();
  };
let pending = null;
const cache = new Map();
function closeSearch() {
  pending?.abort();
  pending = null;
  $("answers").hidden = true;
  $("hits").replaceChildren();
  $("searchForm").removeAttribute("aria-busy");
}
function statusText(t) {
  $("answers").hidden = false;
  $("searchStatus").textContent = t;
}
function places(data) {
  const list = [],
    seen = new Set();
  for (const f of data.features || []) {
    const [lng, lat] = f.geometry?.coordinates || [];
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180)
      continue;
    const a = f.properties || {},
      street = [a.street, a.housenumber].filter(Boolean).join(" ");
    const label = a.name || street || a.district || a.city || a.state || a.country;
    if (!label) continue;
    const area = [
      ...new Set([street, a.district, a.city, a.state, a.country].filter((v) => v && v !== label)),
    ].join(", ");
    const point = L.latLng(lat, lng),
      key = [label, lat.toFixed(4), lng.toFixed(4)].join("|");
    if (
      seen.has(key) ||
      list.some(
        (item) => item.label === label && item.area === area && item.point.distanceTo(point) < 120,
      )
    )
      continue;
    seen.add(key);
    list.push({ point, label, area: area || coords(point) });
  }
  return list;
}
function showPlaces(list) {
  statusText(
    list.length
      ? list.length + tr(" results · Choose a destination", " hasil · Pilih tujuan")
      : tr("No matches. Add a city or country.", "Tidak ditemukan. Coba tambahkan kota atau negara."),
  );
  const results = $("hits");
  results.replaceChildren();
  for (const { label, area, point } of list) {
    const row = document.createElement("button"),
      extra = document.createElement("small");
    row.type = "button";
    row.textContent = label;
    extra.textContent = area;
    row.append(extra);
    row.onclick = () => choose(point, label);
    results.append(row);
  }
  results.scrollTop = 0;
}
$("dismiss").onclick = () => {
  closeSearch();
  $("query").focus();
};
$("query").oninput = closeSearch;
$("searchBox").addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("answers").hidden) {
    e.preventDefault();
    closeSearch();
    $("query").focus();
  }
  if (e.key === "ArrowDown" && e.target === $("query") && $("hits").firstChild) {
    e.preventDefault();
    $("hits").firstChild.focus();
  }
});
$("searchForm").onsubmit = async (e) => {
  e.preventDefault();
  dismissIntro();
  const query = $("query").value.trim().replace(/\s+/g, " ");
  if (pending && pending.query === query) return;
  closeSearch();
  if (query.length < 2) {
    statusText(tr("Enter at least two characters.", "Ketik minimal dua karakter."));
    return;
  }
  $("query").blur();
  const key = query.toLowerCase();
  if (cache.has(key)) {
    showPlaces(cache.get(key));
    return;
  }
  statusText(tr("Searching…", "Mencari tempat…"));
  $("searchForm").setAttribute("aria-busy", "true");
  const ctrl = new AbortController();
  ctrl.query = query;
  pending = ctrl;
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const url = new URL("https://photon.komoot.io/api/");
    url.search = new URLSearchParams({ q: query, limit: "7", lang: "en" });
    const response = await fetch(url, { signal: ctrl.signal, credentials: "omit" });
    if (!response.ok) throw Error("search");
    const list = places(await response.json());
    if (pending !== ctrl) return;
    if (cache.size >= 25) cache.delete(cache.keys().next().value);
    cache.set(key, list);
    showPlaces(list);
  } catch {
    if (pending === ctrl)
      statusText(
        tr(
          "Search failed. Retry, tap the map or enter coordinates.",
          "Pencarian gagal. Coba lagi, ketuk peta, atau masukkan koordinat.",
        ),
      );
  } finally {
    clearTimeout(timer);
    if (pending === ctrl) {
      pending = null;
      $("searchForm").removeAttribute("aria-busy");
    }
  }
};
$("range").oninput = () => {
  radiusUI();
  center();
};
$("focus").onclick = () => {
  viewRevision++;
  center();
};
$("plus").onclick = () => map.zoomIn();
$("minus").onclick = () => map.zoomOut();
map.on("click", (e) => {
  if (state === "idle" && Math.abs(e.latlng.lat) <= 85) choose(e.latlng);
});
map.on("dragstart zoomstart", () => viewRevision++);
new ResizeObserver(() => {
  if (!$("dashboard").hidden) map.invalidateSize({ animate: false });
}).observe($("map"));

document.querySelectorAll(".close").forEach((el) => (el.onclick = () => el.closest("dialog").close()));
$("manual").onclick = $("dest").onclick = () => {
  closeSearch();
  $("input").value = chosen ? coords(goal) : "";
  $("error").hidden = true;
  $("edit").showModal();
  $("input").select();
};
$("form").onsubmit = (e) => {
  e.preventDefault();
  const a = $("input")
    .value.split(",")
    .map((t) => (t.trim() === "" ? NaN : Number(t)));
  if (a.length !== 2 || !a.every(Number.isFinite) || Math.abs(a[0]) > 85 || Math.abs(a[1]) > 180) {
    $("error").hidden = false;
    return;
  }
  choose(L.latLng(a));
  $("edit").close();
};

document.querySelectorAll("[data-m]").forEach(
  (btn) =>
    (btn.onclick = () => {
      if (state !== "idle") return;
      $("range").value = btn.dataset.m;
      radiusUI();
      center();
    }),
);
