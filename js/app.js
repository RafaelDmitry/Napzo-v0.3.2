// A single document keeps the browser demo and the GitHub Pages build identical.
const modal = $("modal");
function popup(title, body = "", owl = false) {
  $("content").className = owl ? "tour" : "";
  $("content").innerHTML =
    (owl ? '<div class="zozo ' + (state === "idle" ? "friendly" : "serious") + '"></div>' : "") +
    '<h2 id="modalTitle">' +
    title +
    "</h2>" +
    body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const soon = () => tr("Coming soon", "Segera hadir");
const backBtn = () =>
  '<button class="wide soft" data-act="close">' + tr("Got it", "Mengerti") + "</button>";
function upcoming(title, description) {
  popup(title, '<p class="tag">' + soon() + "</p><p>" + description + "</p>" + backBtn());
}
function choices(title, desc, items) {
  popup(
    title,
    "<p>" +
      desc +
      "</p>" +
      Object.entries(items)
        .map(([key, name]) =>
          external(key)
            ? '<a class="row" href="' +
              links[key] +
              '" target="_blank" rel="noopener noreferrer">' +
              name +
              icon("arrow") +
              "</a>"
            : '<div class="row">' + name + "<small>" + soon() + "</small></div>",
        )
        .join(""),
  );
}
function external(key) {
  return /^https:\/\/[^"'<>\s]+$/.test(links[key] || "");
}
function feedback() {
  popup(
    tr("Feedback", "Masukan"),
    `<p>${tr("Create a message to share manually. Nothing is sent or saved by Napzo.", "Buat pesan untuk dibagikan sendiri. Napzo tidak mengirim atau menyimpan pesan ini.")}</p>
 <form id="feedbackForm">
 <div id="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((i) => '<button type="button" aria-label="' + i + '/5" aria-pressed="false">★</button>').join("")}</div>
 <label>${tr("Category", "Kategori")}<select name="category">${options({ feedback: tr("Feedback", "Masukan"), bug: "Bug", feature: tr("Feature request", "Permintaan fitur"), other: tr("Suggestion", "Saran") }, "feedback")}</select></label>
 <label>${tr("Your message", "Pesan kamu")}<textarea name="message" required maxlength="2000" rows="4"></textarea></label>
 <label class="check"><input name="anonymous" type="checkbox" checked>${tr("Anonymous", "Anonim")}</label>
 <label id="emailRow" hidden>Email (${tr("optional", "opsional")})<input name="email" type="email" maxlength="240" disabled></label>
 <button id="copy" class="wide primary">${tr("Copy feedback", "Salin masukan")}</button>
 <small id="result" role="status"></small><textarea readonly id="fallback" hidden rows="6"></textarea>
 </form>`,
  );
  const form = $("feedbackForm"),
    f = form.elements,
    result = $("result"),
    fallback = $("fallback");
  let rating = 0;
  const stars = [...$("stars").children];
  stars.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        rating = i + 1;
        stars.forEach((b, j) => {
          b.classList.toggle("lit", j < rating);
          b.setAttribute("aria-pressed", String(j === i));
        });
        result.textContent = "";
        fallback.hidden = true;
      }),
  );
  f.anonymous.onchange = () => {
    f.email.disabled = $("emailRow").hidden = f.anonymous.checked;
  };
  form.oninput = () => {
    result.textContent = "";
    fallback.hidden = true;
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!rating || !f.message.value.trim()) {
      result.textContent = tr("Choose a rating and write a message.", "Pilih bintang dan tulis pesan.");
      return;
    }
    const out = [
      "Napzo v0.3 · " + f.category.selectedOptions[0].textContent,
      rating + "/5",
      f.message.value.trim(),
      f.anonymous.checked ? tr("Anonymous", "Anonim") : f.email.value,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(out);
      result.textContent = tr("Copied! Paste it into your message.", "Tersalin! Tempel ke pesanmu.");
    } catch {
      fallback.hidden = false;
      fallback.value = out;
      fallback.select();
      result.textContent = tr(
        "Select and copy this text manually.",
        "Pilih dan salin teks ini secara manual.",
      );
    }
  };
}
function confirmStop(leave) {
  $("drawer")?.close();
  const demo = state === "demo";
  popup(
    demo ? tr("Stop simulation?", "Hentikan simulasi?") : tr("Cancel alarm?", "Batalkan alarm?"),
    "<p>" +
      tr("This stops monitoring your destination.", "Pemantauan tujuan akan berhenti.") +
      '</p><div class="line"><button class="soft" data-act="close">' +
      tr("Keep going", "Lanjutkan") +
      '</button><button id="confirm" class="primary">' +
      tr("Stop", "Hentikan") +
      "</button></div>",
  );
  $("confirm").onclick = () => {
    modal.close();
    reset();
    if (leave) location.hash = "";
  };
}
function action(key) {
  const info = {
    login: [
      tr("Sign in with Google", "Masuk dengan Google"),
      tr(
        "Use Napzo as a guest for now. Account sync is planned.",
        "Untuk sekarang gunakan Napzo sebagai tamu. Sinkronisasi akun sedang direncanakan.",
      ),
    ],
    linkedin: [
      "LinkedIn",
      tr("The profile link has not been added yet.", "Tautan profil belum ditambahkan."),
    ],
    github: ["GitHub", tr("Repository link pending.", "Tautan repositori belum tersedia.")],
    route: [
      tr("Route distance", "Jarak rute"),
      tr(
        "A future mode will use distance remaining along the route, including turns. Radius currently measures a straight line.",
        "Mode ini nantinya menghitung sisa jarak mengikuti belokan rute. Radius saat ini memakai garis lurus.",
      ),
    ],
    time: [
      tr("Time to arrival", "Waktu tiba"),
      tr(
        "Set a future alert by estimated travel time, for example five minutes before arrival.",
        "Nantinya kamu bisa memilih pengingat berdasarkan perkiraan waktu, misalnya lima menit sebelum tiba.",
      ),
    ],
    saved: [
      tr("Saved places", "Tempat tersimpan"),
      tr("Save favorite stops and reuse them for alarms.", "Simpan tujuan favorit untuk dipakai lagi."),
    ],
    activity: [
      tr("Activity", "Aktivitas"),
      tr(
        "Trip history, distance and alarm usage will appear here.",
        "Riwayat perjalanan, jarak, dan jumlah pemakaian alarm akan tampil di sini.",
      ),
    ],
    explore: [
      tr("Explore", "Jelajah"),
      tr("Discover other travelers by username.", "Temukan pengguna lain lewat nama pengguna."),
    ],
    profile: [
      tr("Profile", "Profil"),
      tr(
        "Your stats, achievements and rewards up to level 99 will go here.",
        "Statistik, pencapaian, dan hadiah sampai level 99 akan tersedia di sini.",
      ),
    ],
  };
  if (["github", "linkedin"].includes(key) && external(key))
    return window.open(links[key], "_blank", "noopener,noreferrer");
  if (Object.hasOwn(info, key)) return upcoming(...info[key]);
  switch (key) {
    case "guide":
      return guide();
    case "skip":
      return dismissIntro();
    case "close":
      return modal.close();
    case "settings":
      return settings();
    case "reset":
      return popup(
        tr("Reset preferences?", "Atur ulang setelan?"),
        "<p>" +
          tr(
            "Restore defaults and show Zozo’s tips again.",
            "Kembalikan setelan awal dan tampilkan tips Zozo lagi.",
          ) +
          '</p><div class="line"><button class="soft" data-act="close">' +
          tr("Cancel", "Batal") +
          '</button><button class="primary" data-act="resetNow">' +
          tr("Reset", "Atur ulang") +
          "</button></div>",
      );
    case "resetNow":
      return resetPrefs();
    case "feedback":
      return feedback();
    case "download":
      return choices(
        tr("Download App", "Unduh Aplikasi"),
        tr("You can use Napzo in your browser today.", "Napzo sudah bisa digunakan melalui browser."),
        { direct: "Desktop / Web", googlePlay: "Google Play Store", appleStore: "Apple App Store" },
      );
    case "donate":
      return choices(
        tr("Support Us", "Dukung Kami"),
        tr(
          "Donations are optional. Thank you for supporting Napzo!",
          "Donasi bersifat sukarela. Terima kasih sudah mendukung Napzo!",
        ),
        { saweria: "Saweria", trakteer: "Trakteer", kofi: "Ko-fi", paypal: "PayPal", qris: "QRIS" },
      );
    case "about":
      return popup(
        "Napzo v0.3",
        '<p>Rest easy. Arrive awake.</p><p>Leaflet · OpenStreetMap · Photon</p><div class="line"><button class="soft" data-act="privacy">' +
          tr("Privacy", "Privasi") +
          '</button><button class="soft" data-act="terms">' +
          tr("Terms", "Ketentuan") +
          "</button></div>",
      );
    case "privacy":
      return popup(
        tr("Privacy", "Privasi"),
        "<p>" +
          tr(
            "Opening the dashboard requests your location. This browser calculates distances. Napzo keeps no trip history and has no account server.",
            "Dashboard meminta izin lokasi saat dibuka. Browser menghitung jarak. Napzo tidak menyimpan riwayat perjalanan dan belum memiliki server akun.",
          ) +
          "</p><p>" +
          tr(
            "OpenStreetMap receives the map area you view. Photon receives submitted place searches. These services also see your IP address.",
            "OpenStreetMap menerima area peta yang kamu lihat. Photon menerima kata pencarian yang dikirim. Kedua layanan juga menerima alamat IP.",
          ) +
          "</p><p>" +
          tr(
            "Preferences and guide status stay in this browser. Clear site data to remove them. Feedback is only copied when you ask.",
            "Setelan dan status panduan tersimpan di browser ini. Hapus data situs untuk membersihkannya. Masukan hanya disalin saat kamu meminta.",
          ) +
          "</p>" +
          backBtn(),
      );
    case "terms":
      return popup(
        tr("Terms of use", "Ketentuan penggunaan"),
        "<p>" +
          tr(
            "Napzo is a travel reminder for passengers. GPS errors, device settings, low power or a hidden tab can delay or silence the alarm. Use a backup reminder for important stops.",
            "Napzo adalah pengingat perjalanan bagi penumpang. Galat GPS, setelan perangkat, hemat daya, atau tab tersembunyi bisa menunda atau membisukan alarm. Gunakan pengingat cadangan untuk tujuan penting.",
          ) +
          "</p><p>" +
          tr("Do not operate Napzo while driving.", "Jangan mengoperasikan Napzo saat mengemudi.") +
          "</p>" +
          backBtn(),
      );
  }
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-act]");
  if (button) {
    $("drawer")?.close();
    action(button.dataset.act);
  }
  if (e.target.closest("aside")) dismissIntro();
  if (!e.target.closest("#searchBox") && !e.target.closest("dialog")) closeSearch();
});
function setSheet(expanded) {
  $("dashboard").classList.remove("tall");
  $("dashboard").classList.toggle("collapsed", !expanded);
  $("grip").setAttribute("aria-expanded", String(expanded));
}
$("grip").onclick = (e) => {
  if (e.detail && dragGrip) return;
  setSheet($("dashboard").classList.contains("collapsed"));
};
let yStart = 0,
  dragGrip = false;
$("grip").onpointerdown = (e) => {
  dragGrip = false;
  yStart = e.clientY;
  e.target.setPointerCapture(e.pointerId);
};
$("grip").onpointerup = (e) => {
  if (Math.abs(e.clientY - yStart) > 10) {
    dragGrip = true;
    dismissIntro();
    const up = e.clientY < yStart,
      dash = $("dashboard");
    if (matchMedia("(min-height:621px)").matches && up && !dash.classList.contains("collapsed")) {
      dash.classList.add("tall");
    } else if (!up && dash.classList.contains("tall")) {
      setSheet(true);
    } else setSheet(up);
  }
};
$("home").onclick = () => {
  $("drawer")?.close();
  setSheet(true);
  if (chosen || previewOnly) center();
};
let previewTrip = false;
if ($("quickDemo"))
  $("quickDemo").onclick = () => {
    popup(
      tr("Try the alarm", "Coba alarm"),
      "<p>" +
        tr(
          "Watch the blue dot move into the circle. In about 9 seconds your alarm will go off. Check your volume first. This demo doesn’t use GPS.",
          "Lihat titik biru bergerak memasuki lingkaran. Alarm akan aktif dalam sekitar 9 detik. Cek volume dulu, ya. Demo ini tidak memakai GPS.",
        ) +
        '</p><button id="beginDemo" class="primary wide">' +
        icon("play") +
        tr("Start demo", "Mulai demo") +
        "</button>",
      true,
    );
    $("beginDemo").onclick = () => {
      modal.close();
      previewTrip = true;
      location.hash = "app";
    };
  };
document
  .querySelectorAll("[data-step]")
  .forEach((el) => (el.onclick = () => guide(Number(el.dataset.step))));
if ($("openMenu")) $("openMenu").onclick = () => $("drawer").showModal();
document.querySelectorAll("dialog").forEach((el) =>
  el.addEventListener("click", (e) => {
    if (e.target !== el) return;
    const b = el.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      el.close();
  }),
);
function routePage() {
  const app = location.hash === "#app";
  if (!app && state !== "idle") {
    history.pushState(null, "", "#app");
    confirmStop(true);
    return;
  }
  modal.close();
  $("drawer")?.close();
  $("edit").close();
  closeSearch();
  $("dashboard").hidden = !app;
  $("landing").hidden = app;
  document.body.classList.toggle("app", app);
  window.scrollTo(0, 0);
  document.title = app
    ? tr("Location alarm · Napzo", "Alarm lokasi · Napzo")
    : "Napzo · Rest easy. Arrive awake.";
  if (app) {
    setSheet(true);
    if (!map._loaded) map.setView(initialView, innerWidth < 760 ? 3 : 4);
    document.querySelector(".panel").scrollTop = 0;
    map.invalidateSize({ animate: false });
    applyDefaults();
    $("intro").hidden = prefs.guide;
    if (previewTrip) {
      previewTrip = false;
      $("intro").hidden = true;
      if (mode === "vibe" && !navigator.vibrate) document.querySelector('[data-mode="sound"]').click();
      // A city sample lets a first-time visitor try the alarm without sharing GPS.
      start(true, L.latLng(-6.17539, 106.82715));
    } else locate(true);
  } else {
    generation++;
    silence();
    say();
    $("toast").hidden = true;
  }
}
window.addEventListener("hashchange", routePage);
setLanguage();
routePage();

matchMedia("(orientation: landscape)").addEventListener("change", () => setSheet(true));
