function dismissIntro() {
  if ($("intro").hidden) return;
  $("intro").hidden = true;
  prefs.guide = true;
  storePrefs();
}
function guide(n = 0) {
  dismissIntro();
  const steps = [
    [
      tr("Hi, I’m Zozo!", "Hai, aku Zozo!"),
      tr(
        "I’ll help you set a location alarm. Allow location access on the map to find yourself, or try a simulation without GPS.",
        "Yuk, pasang alarm lokasi! Izinkan akses lokasi di peta untuk menemukan posisimu, atau coba simulasi tanpa GPS.",
      ),
    ],
    [
      tr("Pin your stop", "Tandai tujuanmu"),
      tr(
        "Search for a place anywhere in the world and select a result. Or tap the map or enter coordinates. My location centers the blue dot without moving your pin.",
        "Cari tempat di seluruh dunia dan pilih salah satu hasilnya. Bisa juga ketuk peta atau masukkan koordinat. Tombol bidik memusatkan titik biru tanpa memindahkan pin.",
      ),
    ],
    [
      tr("Make it yours", "Atur alarmmu"),
      tr(
        "Choose a radius from 100 m to 5 km. It measures straight-line distance. Pick sound, vibration or both. Test your volume and earbuds first.",
        "Pilih radius 100 m sampai 5 km. Radius memakai jarak garis lurus. Pilih suara, getar, atau keduanya. Tes dulu volume dan TWS kamu.",
      ),
    ],
    [
      tr("Ready to travel?", "Siap berangkat?"),
      tr(
        "Tap Activate alarm. Keep this tab visible and the screen on. If you’re already inside, the alarm can ring immediately. Weak GPS may delay it. Tap Stop alarm when you’re in range.",
        "Ketuk Aktifkan alarm. Biarkan tab terlihat dan layar menyala. Kalau sudah dalam radius, alarm bisa langsung berbunyi. GPS lemah bisa menundanya. Ketuk Matikan alarm saat sudah masuk radius.",
      ),
    ],
  ];
  const last = n === steps.length - 1;
  popup(
    steps[n][0],
    `<p>${steps[n][1]}</p><div class="steps">${steps.map((_, i) => '<b class="' + (n === i ? "current" : "") + '"></b>').join("")}</div>
 <div class="line"><button class="soft" id="previous">${n ? tr("Back", "Kembali") : tr("Skip", "Lewati")}</button><button id="next" class="primary">${last ? tr("Get started", "Mulai") : tr("Next", "Lanjut")}${icon("arrow")}</button></div>`,
    true,
  );
  $("previous").onclick = () => (n ? guide(n - 1) : $("modal").close());
  $("next").onclick = () => {
    if (!last) return guide(n + 1);
    $("modal").close();
    if ($("dashboard").hidden) location.hash = "app";
    else if (state === "idle") $("query").focus();
  };
  $("next").focus();
}
