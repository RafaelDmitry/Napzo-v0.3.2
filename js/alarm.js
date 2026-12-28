function say(s = "") {
  if (s) toast(s);
  $("msg").hidden = !s;
  $("msg").textContent = s;
}
function silence() {
  clearInterval(alarmTimer);
  if (tone) {
    try {
      tone.stop();
    } catch {}
    tone = null;
  }
  if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(0);
}
function prepare() {
  silence();
  say();
  if (mode !== "sound" && !navigator.vibrate) {
    say(
      mode === "vibe"
        ? tr("Vibration unavailable. Select Sound.", "Browser ini tidak mendukung getaran. Pilih Suara.")
        : tr("Vibration unavailable. Using sound.", "Getaran tidak didukung. Alarm memakai suara."),
    );
    if (mode === "vibe") return false;
  }
  if (mode !== "vibe") {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      ctx
        .resume()
        .catch(() =>
          say(
            tr(
              "Audio blocked. Check browser permissions.",
              "Audio diblokir. Periksa izin suara browser.",
            ),
          ),
        );
    } catch {
      say(tr("Audio unavailable. Try another browser.", "Audio tidak tersedia. Coba browser lain."));
      return false;
    }
  }
  return true;
}
function pulse() {
  if (mode !== "sound" && navigator.vibrate && !navigator.vibrate([350, 150, 350]))
    say(
      tr("Device blocked vibration. Check alarm mode.", "Getaran diblokir perangkat. Cek mode alarm."),
    );
  if (mode === "vibe") return;
  const t = ctx.currentTime,
    g = ctx.createGain();
  tone = ctx.createOscillator();
  tone.type = "sine";
  tone.frequency.value = 880;
  g.gain.setValueAtTime(0, t);
  for (const d of [0, 0.42]) {
    g.gain.linearRampToValueAtTime(0.27, t + d + 0.025);
    g.gain.setValueAtTime(0.27, t + d + 0.23);
    g.gain.linearRampToValueAtTime(0, t + d + 0.28);
    g.gain.setValueAtTime(0, t + d + 0.41);
  }
  tone.connect(g).connect(ctx.destination);
  tone.start();
  tone.stop(t + 0.83);
}
$("test").onclick = () => {
  if (prepare()) pulse();
};
document.querySelectorAll("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      silence();
      mode = b.dataset.mode;
      say();
      document
        .querySelectorAll("[data-mode]")
        .forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
      if (mode !== "sound" && !navigator.vibrate)
        say(
          tr("Vibration unavailable. Use sound.", "Browser ini tidak mendukung getaran. Gunakan suara."),
        );
    }),
);
async function keepAwake() {
  if (!navigator.wakeLock || lock || document.hidden || state === "idle") return;
  try {
    const current = await navigator.wakeLock.request("screen");
    if (state === "idle" || lock) {
      current.release();
      return;
    }
    lock = current;
    current.onrelease = () => {
      if (current === lock) lock = null;
    };
  } catch {}
}
function cancelTracking() {
  generation++;
  clearInterval(simTimer);
  if (watch !== null) {
    navigator.geolocation.clearWatch(watch);
    watch = null;
  }
}
function reset(message = "") {
  cancelTracking();
  silence();
  state = "idle";
  dot.remove();
  if (lock) {
    lock.release().catch(() => {});
    lock = null;
  }
  document.querySelector(".stopArea").hidden = true;
  document.querySelector(".stopArea").classList.remove("ringing");
  document.querySelector(".alarmButtons").hidden = false;
  $("setup").hidden = false;
  $("active").hidden = true;
  $("active").classList.remove("ringing");
  if (previewOnly) {
    previewOnly = false;
    ring.remove();
    pin.remove();
    $("focus").hidden = true;
    map.setView(viewBeforeDemo.center, viewBeforeDemo.zoom, { animate: false });
  } else center();
  if (device) showDot(device);
  $("hint").textContent = defaultHint();
  say(message);
}
function update(p, accuracy) {
  const d = goal.distanceTo(p);
  showDot(p);
  $("distance").textContent = fmt(d);
  $("detail").textContent =
    state === "demo"
      ? tr("Simulated distance to destination", "Jarak simulasi ke tujuan")
      : tr("Direct distance · Accuracy ±", "Jarak lurus ke tujuan · Akurasi ±") + fmt(accuracy);
  if (d > radius) return;
  if (state === "gps" && accuracy > radius) {
    $("detail").textContent =
      tr("Accuracy ±", "Akurasi ±") +
      fmt(accuracy) +
      tr(
        " exceeds radius. Waiting for a better fix.",
        " melebihi radius. Menunggu posisi lebih akurat.",
      );
    return;
  }
  const simulated = state === "demo";
  cancelTracking();
  state = "ring";
  center();
  $("badge").textContent = simulated
    ? tr("Simulation complete", "Simulasi selesai")
    : tr("Alarm ringing", "Alarm berbunyi");
  $("heading").textContent = tr("You’re in range!", "Sudah masuk radius!");
  $("hint").textContent = simulated
    ? tr("Simulation · In range", "Simulasi · Di dalam radius")
    : tr("In range", "Di dalam radius");
  $("stop").textContent = tr("Stop alarm", "Matikan alarm");
  $("active").classList.add("ringing");
  pulse();
  alarmTimer = setInterval(pulse, 1300);
  $("drawer")?.close();
  $("modal").close();
  setSheet(true);
  document.querySelector(".panel").scrollTop = 0;
  document.querySelector(".stopArea").classList.add("ringing");
  $("stop").focus();
}
function start(sim, samplePoint = null) {
  if (state !== "idle") return;
  dismissIntro();
  setSheet(true);
  if (!sim && (!chosen || !gpsOK())) return;
  if (!prepare()) return;
  closeSearch();
  if (sim && !chosen) {
    previewOnly = true;
    viewBeforeDemo = { center: map.getCenter(), zoom: map.getZoom() };
    placePin(samplePoint || map.getCenter().wrap());
    $("focus").hidden = false;
  }
  const token = ++generation;
  state = sim ? "demo" : "gps";
  dot.remove();
  keepAwake();
  document.querySelector(".stopArea").hidden = false;
  document.querySelector(".alarmButtons").hidden = true;
  $("setup").hidden = true;
  $("active").hidden = false;
  $("badge").textContent = sim ? tr("Simulation", "Simulasi") : tr("GPS active", "GPS aktif");
  $("heading").textContent = sim ? tr("On the way", "Menuju tujuan") : tr("Alarm active", "Alarm aktif");
  $("target").textContent = previewOnly
    ? samplePoint
      ? tr("Sample stop · Jakarta", "Contoh tujuan · Jakarta")
      : tr("Demo destination", "Titik simulasi")
    : $("place").textContent;
  $("threshold").textContent = fmt(radius);
  $("kind").textContent = document.querySelector('[data-mode][aria-pressed="true"]').textContent;
  $("hint").textContent = sim
    ? tr("Simulation · No GPS", "Simulasi · Tanpa GPS")
    : tr("Tracking location", "Memantau lokasi");
  $("stop").textContent = sim
    ? tr("Stop simulation", "Hentikan simulasi")
    : tr("Cancel alarm", "Batalkan alarm");
  $("distance").textContent = "…";
  $("detail").textContent = tr("Locating your device…", "Mencari lokasi perangkat…");
  document.querySelector(".panel").scrollTop = 0;
  window.scrollTo(0, 0);
  if (sim) {
    const point = (k) =>
      L.latLng(goal.lat, goal.lng - (radius * k) / (111195 * Math.cos((goal.lat * Math.PI) / 180)));
    center(point(2.25));
    const t = performance.now();
    function tick() {
      if (token === generation) update(point(Math.max(0.8, 2.25 - (performance.now() - t) / 7000)));
    }
    tick();
    simTimer = setInterval(tick, 80);
  } else {
    let first = true;
    try {
      watch = navigator.geolocation.watchPosition(
        ({ coords: c }) => {
          if (token !== generation) return;
          const p = L.latLng(c.latitude, c.longitude);
          device = p;
          if (first) {
            center(p);
            first = false;
          }
          update(p, c.accuracy);
        },
        (e) => {
          if (token !== generation) return;
          if (e.code === 1) {
            reset(gpsError(e));
            return;
          }
          $("distance").textContent = "…";
          $("detail").textContent = tr(
            "No signal. Check GPS. Waiting for a location update.",
            "Sinyal lokasi belum tersedia. Periksa GPS. Alarm menunggu pembaruan lokasi.",
          );
        },
        gpsOptions,
      );
    } catch (e) {
      reset(gpsError(e));
    }
  }
}
$("start").onclick = () => start(false);
$("demo").onclick = () => start(true);
$("stop").onclick = () => {
  if (state === "ring") reset();
  else confirmStop(false);
};
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && state !== "idle") {
    keepAwake();
    if (ctx) ctx.resume().catch(() => {});
  }
});
window.addEventListener("pagehide", () => {
  if (map._loaded) reset();
});
