const systemLight = matchMedia("(prefers-color-scheme:light)");
let toastTimer;
function toast(text) {
  clearTimeout(toastTimer);
  $("toast").textContent = text;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 4500);
}
function storePrefs() {
  try {
    localStorage.setItem("napzo.v03", JSON.stringify(prefs));
  } catch {
    toast(tr("Preferences only kept for this session.", "Setelan hanya berlaku selama sesi ini."));
  }
}
function themeUI() {
  const light = prefs.theme === "light" || (prefs.theme === "system" && systemLight.matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
  document.documentElement.classList.toggle("still", !prefs.motion);
  document.querySelector('meta[name="theme-color"]').content = light ? "#fcf8ee" : "#101b31";
  $("theme").innerHTML = icon(light ? "moon" : "sun");
  label($("theme"), light ? tr("Dark theme", "Tema gelap") : tr("Light theme", "Tema terang"));
}
systemLight.addEventListener("change", themeUI);
$("theme").onclick = () => {
  prefs.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  themeUI();
  storePrefs();
};
function applyDefaults() {
  if (state !== "idle") return;
  $("range").value = prefs.radius;
  radiusUI();
  mode = ["sound", "vibe", "both"].includes(prefs.mode) ? prefs.mode : "sound";
  document
    .querySelectorAll("[data-mode]")
    .forEach((b) => b.setAttribute("aria-pressed", String(mode === b.dataset.mode)));
  if (chosen) center();
}
function setLanguage() {
  translate();
  themeUI();
  radiusUI();
  closeSearch();
  if (state === "idle") {
    if (map._loaded) $("hint").textContent = defaultHint();
    if (offline)
      tileNotice(
        tr(
          "Local file · Street maps require localhost or GitHub Pages.",
          "Mode lokal · Peta jalan tersedia di localhost atau GitHub Pages.",
        ),
      );
    if (["Dropped pin", "Pin pilihan"].includes($("place").textContent))
      $("place").textContent = tr("Dropped pin", "Pin pilihan");
    say();
  }
}
$("lang").onclick = () => {
  if (state !== "idle") {
    toast(tr("Stop the alarm before changing language.", "Matikan alarm sebelum mengganti bahasa."));
    return;
  }
  prefs.lang = tr("id", "en");
  setLanguage();
  storePrefs();
};
function options(group, val) {
  return Object.entries(group)
    .map(
      ([key, text]) =>
        '<option value="' + key + '" ' + (val === key ? "selected" : "") + ">" + text + "</option>",
    )
    .join("");
}
function settings() {
  const busy = state !== "idle";
  popup(
    tr("Settings", "Setelan"),
    `
<form id="preferences">
<label>${tr("Theme", "Tema")}<select name="theme">${options({ dark: tr("Dark", "Gelap"), light: tr("Light", "Terang"), system: tr("System", "Sistem") }, prefs.theme)}</select></label>
<label>${tr("Language", "Bahasa")}<select name="lang" ${busy ? "disabled" : ""}>${options({ en: "English", id: "Bahasa Indonesia" }, prefs.lang)}</select></label>
<label>${tr("Default alarm mode", "Mode alarm bawaan")}<select name="mode">${options({ sound: tr("Sound", "Suara"), vibe: tr("Vibrate", "Getar"), both: tr("Both", "Keduanya") }, prefs.mode)}</select></label>
<label>${tr("Default radius", "Radius bawaan")} <output id="savedRadius">${fmt(prefs.radius)}</output><input type="range" name="radius" min="${$("range").min}" max="${$("range").max}" step="${$("range").step}" value="${prefs.radius}"></label>
<label class="check"><input type="checkbox" name="motion" ${prefs.motion ? "checked" : ""}>${tr("Animations", "Animasi")}</label>
<small>${tr("Defaults apply when you reopen the dashboard.", "Setelan bawaan berlaku saat dashboard dibuka kembali.")}</small>
<button class="primary wide">${tr("Save settings", "Simpan setelan")}</button>
</form>
<div class="line extra"><button data-act="guide">${tr("Guide", "Cara pakai")}</button><button data-act="about">${tr("About", "Tentang")}</button><button data-act="reset" ${busy ? "disabled" : ""}>${tr("Reset", "Atur ulang")}</button></div>`,
  );
  const form = $("preferences"),
    fields = form.elements;
  fields.radius.oninput = () => ($("savedRadius").textContent = fmt(+fields.radius.value));
  form.onsubmit = (e) => {
    e.preventDefault();
    const changed = fields.lang.value !== prefs.lang;
    Object.assign(prefs, {
      theme: fields.theme.value,
      lang: fields.lang.value,
      radius: +fields.radius.value,
      mode: fields.mode.value,
      motion: fields.motion.checked,
    });
    $("modal").close();
    if (changed) setLanguage();
    else themeUI();
    toast(tr("Settings saved", "Setelan tersimpan"));
    storePrefs();
  };
}
function resetPrefs() {
  if (state !== "idle") return;
  prefs = { ...defaults };
  setLanguage();
  applyDefaults();
  storePrefs();
  $("modal").close();
  $("intro").hidden = false;
}
