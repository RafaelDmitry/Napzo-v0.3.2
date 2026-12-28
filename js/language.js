const $ = (id) => document.getElementById(id);
const icons = {
  menu: "M3 6h18M3 12h18M3 18h18",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  bell: "M5 10a7 7 0 1 1 14 0q0 5 2 7H3q2-2 2-7M10 21h4",
  play: "M6 4v16l14-8Z",
  sound: "M11 4 6 9H3v6h3l5 5ZM15 8q4 4 0 8m3-11q7 7 0 14",
  vibe: "M8 4h8v16H8ZM5 8v8M2 10v4M19 8v8m3-6v4",
  both: "M7 11a5 5 0 1 1 10 0q0 4 2 6H5q2-2 2-6M10 20h4M3 12q0-6 4-8m14 8q0-6-4-8",
  edit: "m4 16 12-12q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4",
  loc: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4m0 14v4M1 12h4m14 0h4m-8 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.4",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.2",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  x: "M5 5l14 14M5 19 19 5",

  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  book: "M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  chevron: "m9 5 7 7-7 7",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
  chat: "M21 11a9 9 0 0 1-12 9l-6 1 1-6a9 9 0 1 1 17-4ZM8 10h8m-8 4h5",
  heart: "M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z",
  moon: "M20.8 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 10.8 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  home: "m3 10 9-8 9 8v11h-6v-7H9v7H3Z",
  save: "M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6",
  chart: "M2 12h5l3-9 4 18 3-9h5",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7Z",
  settings:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  route: "M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10a3 3 0 1 0 3-3",
  radius: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l3 2",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3",
};
const icon = (key) =>
  '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="' + icons[key] + '"/></svg>';
const defaults = {
  lang: navigator.language?.startsWith("id") ? "id" : "en",
  theme: "light",
  radius: 500,
  mode: "sound",
  motion: true,
  guide: false,
};
function readPrefs() {
  try {
    return JSON.parse(localStorage.getItem("napzo.v03")) || {};
  } catch {
    return {};
  }
}
let prefs = { ...defaults, ...readPrefs() };
const tr = (en, id) => (prefs.lang === "id" ? id : en);
const fmt = (m) =>
  m >= 1000
    ? (m / 1000).toLocaleString(tr("en-US", "id-ID"), { maximumFractionDigits: 2 }) + " km"
    : Math.round(m) + " m";
function label(el, text) {
  el.title = text;
  el.setAttribute("aria-label", text);
}
function translate() {
  document.documentElement.lang = prefs.lang;
  document.querySelectorAll("[data-idn]").forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = tr(el.dataset.en, el.dataset.idn);
  });
  $("lang").querySelector("span").textContent = prefs.lang.toUpperCase();
  $("query").placeholder = tr("Search places worldwide", "Cari tempat di seluruh dunia");
  label($("query"), $("query").placeholder);
  if ($("unpin")) label($("unpin"), tr("Remove destination", "Hapus tujuan"));
  if ($("prefs")) label($("prefs"), tr("Settings", "Setelan"));
  label(document.querySelector(".guideBtn"), tr("Guide", "Cara pakai"));
  const names = {
    here: ["My location", "Lokasiku"],
    plus: ["Zoom in", "Perbesar"],
    minus: ["Zoom out", "Perkecil"],
    focus: ["Show destination", "Lihat tujuan"],
    help: ["Guide", "Cara pakai"],
    search: ["Search", "Cari"],
    dismiss: ["Close results", "Tutup hasil"],
    lang: ["Language", "Bahasa"],
    grip: ["Toggle panel", "Buka atau tutup panel"],
  };
  for (const [id, pair] of Object.entries(names)) label($(id), tr(...pair));
  document.querySelectorAll(".close,.closePrompt").forEach((el) => label(el, tr("Close", "Tutup")));
  label(
    document.querySelector(".sign"),
    tr("Sign in with Google · Coming soon", "Masuk dengan Google · Segera hadir"),
  );
}
document.querySelectorAll("i[data-i]").forEach((el) => (el.outerHTML = icon(el.dataset.i)));
