const gpsOptions = { enableHighAccuracy: true, timeout: 18000, maximumAge: 0 };
function gpsError(e) {
  return e.code === 1
    ? tr(
        "Location denied. Allow location access in site settings or try the simulation.",
        "Izin lokasi ditolak. Izinkan lokasi di pengaturan situs atau coba simulasi.",
      )
    : tr(
        "No location fix. Check GPS and try again.",
        "Lokasi belum terbaca. Periksa GPS dan coba lagi.",
      );
}
const gpsOK = () => {
  if (navigator.geolocation && isSecureContext) return true;
  say(
    tr(
      "Location requires HTTPS and a compatible browser. Try the simulation.",
      "GPS perlu browser yang mendukung lokasi dan koneksi HTTPS. Coba simulasi.",
    ),
  );
  return false;
};
function locate(auto = false) {
  if (state !== "idle") {
    if (map.hasLayer(dot)) map.setView(dot.getLatLng(), 16);
    return;
  }
  if (!isSecureContext || !navigator.geolocation) {
    $("hint").textContent = tr(
      "GPS unavailable · Choose manually",
      "GPS tidak tersedia · Cari tujuan manual",
    );
    return;
  }
  const token = ++generation,
    revision = viewRevision;
  $("hint").textContent = tr("Locating you…", "Mencari lokasimu…");
  const fail = (e) => {
    if (token !== generation || state !== "idle") return;
    $("hint").textContent =
      e.code === 1
        ? tr("Location denied · Choose manually", "Izin lokasi ditolak · Pilih tujuan manual")
        : tr("No GPS fix · Tap My location", "Lokasi belum terbaca · Ketuk tombol bidik");
  };
  try {
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (token !== generation || state !== "idle") return;
        device = L.latLng(c.latitude, c.longitude);
        showDot(device);
        const focus = revision === viewRevision && (!auto || !chosen);
        if (focus) map.setView(device, Math.abs(c.latitude) < 85 ? 15 : 4, { animate: false });
        $("hint").textContent = focus
          ? tr("Blue dot · Your location", "Titik biru adalah lokasimu") + " ±" + fmt(c.accuracy)
          : defaultHint();
      },
      fail,
      { enableHighAccuracy: true, timeout: 14000, maximumAge: 15000 },
    );
  } catch {
    fail({ code: 2 });
  }
}
$("here").onclick = () => locate();
