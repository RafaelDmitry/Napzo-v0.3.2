<p align="center"><img src="assets/zozo.svg" alt="Napzo" width="70"></p>

# Napzo v0.3

**Rest easy. Arrive awake.**

Napzo adalah alarm lokasi untuk penumpang. Pilih tujuan, atur radius, lalu uji suara atau getaran. Zozo, burung hantu ungu, akan memandu perjalanan pertamamu.

[Buka Napzo](https://rafaeldmitry.github.io/Napzo/) · [Langsung ke peta](https://rafaeldmitry.github.io/Napzo/#app)

Beranda menyediakan tiga langkah interaktif dan tombol **Coba demo** untuk mencoba alarm tanpa GPS. Buka **Open in Browser** untuk memasang alarm sendiri. Pilih jarak cepat atau geser slider, lalu pilih mode dan tes alarm. Menu **Pemicu alarm** memuat penjelasan rute dan waktu tiba yang masih direncanakan.

## Mulai di laptop

1. Ekstrak ZIP dan buka folder yang memuat `index.html`.
2. Buka terminal di folder itu, lalu jalankan `python -m http.server 8000 --bind 127.0.0.1`. Di Windows kamu juga bisa menggunakan `py` sebagai pengganti `python`. Alternatifnya, gunakan Live Server di VS Code.
3. Buka [localhost](http://localhost:8000/). Tekan **Open in Browser** untuk membuka peta. Izin lokasi baru diminta di sini.
4. Coba **Simulasi** tanpa tujuan untuk melihat titik biru bergerak ke dalam radius. Tekan **Matikan alarm** setelah alarm terpicu.

Peta jalan membutuhkan internet dan situs yang disajikan melalui HTTP atau HTTPS. Jika membuka berkas dengan klik ganda, latar petanya berupa kisi. Simulasi tetap bisa dicoba. Untuk GPS gunakan localhost atau HTTPS.

## GitHub Pages

1. Simpan salinan versi lama atau buat commit terlebih dahulu. Gunakan repositori yang kamu pilih untuk Napzo.
2. Unggah **isi folder hasil ekstrak** ke root repositori. Letakkan `index.html`, `app.html`, `assets/`, `css/`, `js/` dan `vendor/` sejajar. Sertakan juga dokumen dan berkas tersembunyi. Tidak perlu npm atau proses build.
3. Di pengaturan Pages pilih penerbitan dari branch yang berisi berkas tadi, misalnya `main` dan folder `/(root)`.
4. Setelah penerbitan berhasil, buka tautan HTTPS yang ditampilkan GitHub. Tautan berakhiran `/#app` membuka dashboard langsung. `app.html` juga mengarah ke dashboard.
5. Cek izin lokasi, tampilan HP, tombol suara dan simulasi di situs yang sudah diterbitkan.

## Memasang alarm

- Izinkan akses lokasi agar peta menuju titik biru. Jika ditolak, pencarian, pin, koordinat dan simulasi masih dapat digunakan.
- Ketik nama tempat atau alamat, tekan Enter atau kaca pembesar, lalu pilih hasil. Tambahkan kota atau negara jika perlu. Kamu juga bisa mengetuk peta atau memasukkan koordinat desimal seperti `-6.17539, 106.82715`.
- Geser radius dari 100 m sampai 5 km dengan langkah 50 m. Lingkaran menunjukkan **jarak garis lurus**. Jalan berbelok bisa membuat sisa perjalanan lebih panjang.
- Pilih Suara, Getar, atau Keduanya. Gunakan **Tes alarm**. Jika memakai TWS, cek langsung keluaran audio perangkat. Napzo tidak memaksa pemilihan speaker.
- Tekan **Aktifkan alarm**. Saat jarak dan angka ketidakpastian GPS sama-sama tidak melebihi radius, alarm dipicu. Jika sejak awal sudah masuk radius, alarm bisa langsung berbunyi.
- Biarkan tab terlihat dan layar menyala. Napzo mencoba mempertahankan layar aktif jika browser mendukungnya. GPS, audio dan getaran dapat tertunda atau terhenti di latar belakang. Gunakan cadangan untuk pemberhentian penting.
- Ketuk pegangan panel di HP untuk memperluas peta. Geser isi panel untuk melihat opsi lainnya. Tombol bidik kembali ke posisi perangkat dan ikon pin kembali ke tujuan.
- Setelan bawaan radius dan mode berlaku saat dashboard dibuka kembali. Buka kembali panduan melalui **Guide / Cara pakai**.

## Yang tersedia

| Bagian | Status |
| --- | --- |
| Peta global, pencarian Photon, pin manual, koordinat, GPS, tes alarm, simulasi, radius dan jarak langsung | Aktif |
| Halaman depan, panduan Zozo, tema gelap/terang/sistem, bahasa Indonesia/Inggris, animasi, preferensi lokal | Aktif |
| Masukan | Bintang, kategori, pesan dan email opsional. Tombol salin membuat teks untuk dibagikan sendiri. Belum ada kotak masuk. |
| Download App dan Support Us | Pilihan platform sudah tersedia. Tautan kosong bertanda Segera hadir. |
| Rute dan waktu tiba | Pratinjau penjelasan. Belum menghitung sisa rute atau ETA. |
| Login Google, tempat tersimpan, aktivitas, jelajah, profil, level dan hadiah | Pratinjau menu. Belum memakai akun atau basis data. |
| Musik lokal, integrasi layanan musik, alarm latar belakang native | Rencana lanjutan. |

## Menyesuaikan tautan

Edit `js/config.js`. Gunakan hanya URL publik HTTPS. `github` saat ini menuju repositori Napzo. Isi `linkedin`, `direct`, `googlePlay`, `appleStore`, `saweria`, `trakteer`, `kofi`, `paypal`, dan `qris` hanya setelah alamatnya siap. Untuk QRIS masukkan tautan halaman pembayaran resmi. Tidak ada pemrosesan transaksi di situs ini.

## Struktur proyek

- `index.html` memuat halaman depan dan dashboard. Perpindahan halaman menggunakan hash.
- `css/` memuat komponen dasar, dashboard, tema dan tata letak responsif.
- `js/map.js` mengatur Leaflet, pencarian dan pemilihan tujuan.
- `js/location.js` dan `js/alarm.js` menangani GPS, status pemantauan, simulasi serta audio dan getaran.
- `js/language.js`, `js/settings.js`, `js/onboarding.js` dan `js/app.js` mengatur bahasa, preferensi dan interaksi tampilan.
- `assets/` memuat logo, Zozo, ilustrasi perjalanan, latar versi awal dan font lokal. `vendor/leaflet/` memuat Leaflet 1.9.4 dan lisensinya.

## Kredit dan penggunaan layanan

Peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright). Pencarian menggunakan [Photon](https://photon.komoot.io/). Periksa [kebijakan tile OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) dan [informasi server Photon](https://github.com/komoot/photon) sebelum memperluas penggunaan. Permintaan pencarian hanya dijalankan saat dikirim pengguna. Untuk penggunaan berskala besar siapkan infrastruktur yang memadai.

Leaflet memakai BSD-2-Clause. Font DM Sans, Bricolage Grotesque, Nunito dan Fredoka memakai SIL Open Font License. Lisensi masing-masing disertakan. Logo dan ilustrasi Zozo dikembangkan untuk Napzo dengan bantuan AI. Lihat juga [keamanan dan privasi](SECURITY.md) dan [catatan versi](CHANGELOG.md).
