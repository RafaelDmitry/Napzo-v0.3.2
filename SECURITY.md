# Keamanan dan privasi Napzo v0.3

- Situs ini statis. Tidak ada backend, login aktif, database, pelacak analitik, API key privat, atau penyimpanan riwayat perjalanan.
- Dashboard meminta lokasi perangkat. Jarak dihitung di browser. Koordinat GPS tidak dilampirkan ke permintaan pencarian. Area peta yang dilihat dapat mengungkap perkiraan lokasi kepada penyedia tile.
- OpenStreetMap menerima permintaan gambar peta. Photon menerima teks pencarian yang dikirim pengguna. Layanan tersebut juga menerima alamat IP dan informasi jaringan peramban.
- Setelan disimpan dengan kunci `napzo.v03` dalam localStorage. Gunakan fitur hapus data situs untuk membersihkan penyimpanan. Hasil pencarian disimpan sementara di memori halaman.
- Tombol salin masukan menulis pesan ke clipboard atau menyediakan teks untuk disalin manual. Tidak ada pengiriman ke pengelola Napzo. Hindari menempelkan data sensitif ke laporan publik.
- Anggap seluruh berkas yang diterbitkan dapat dibaca pengunjung. Jangan memasukkan rahasia ke JavaScript, HTML, ZIP publik, atau riwayat Git. Periksa daftar berkas sebelum commit. Bila suatu rahasia terlanjur terpublikasi, cabut dan ganti.
- Untuk laporan masalah, sertakan langkah reproduksi, jenis perangkat dan versi browser. Samarkan koordinat dan informasi pribadi di tangkapan layar.
