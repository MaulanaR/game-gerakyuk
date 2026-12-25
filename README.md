# GerakYuk!

Portal game olahraga gratis berbasis web. Empat game tersedia dengan 20 level per game dan mode satu atau dua pemain lokal. Lari-larian memiliki tiga rel. Badminton, Lompat Tali, dan Basket Mania memakai tantangan poin dengan batas waktu. Dalam mode berdua, masing-masing pemain mendapat tantangan yang sama di bidang terpisah.

## Menjalankan
Dengan Node.js terpasang, buka Mulai.cmd di Windows atau jalankan `npm start` lalu buka http://127.0.0.1:4173. Seluruh aset ada di public sehingga permainan lokal tidak membutuhkan internet. Untuk hosting, sajikan isi public melalui HTTPS dengan tipe MIME JavaScript untuk .mjs dan application/wasm untuk .wasm.

## Kontrol
- Mode TV perlu diaktifkan sekali di beranda dan membutuhkan izin kamera. Tahan telapak terbuka di sepertiga kiri atau kanan gambar untuk berpindah. Tahan di tengah sekitar satu detik untuk memilih, kemudian turunkan tangan.
- Saat kalibrasi, berdiri tegak dengan ruang di atas kepala. Dalam mode berdua, P1 berada di kiri pratinjau dan P2 di kanan. Pastikan area bermain lapang.
- Miringkan badan atau geser kepala untuk pindah rel. Kembali tegak untuk ke tengah. Lompat kecil untuk melewati palang. Hindari peti. Tunduk selama satu detik untuk jeda.
- Badminton dan Basket Mania memakai arah badan untuk memilih posisi. Angkat telapak setinggi wajah saat penanda masuk zona hijau, lalu turunkan sebelum giliran berikutnya. Lompat kecil juga bisa menjadi pemicu pukulan atau lemparan. Untuk Lompat Tali, lompat saat penanda hijau.
- Tombol layar, A/W/D (P1) dan panah (P2) juga tersedia. Saat sendiri bisa memakai keduanya.
- Pemrosesan kamera lokal. Mode TV tetap memakai kamera saat di menu hingga dimatikan. Tanpa Mode TV, keluar dari permainan untuk menghentikan kamera.
- Gunakan browser modern dengan WebAssembly dan WebGL untuk kamera. Pilih tombol jika perangkat lambat.

## Pengembangan
Daftar permainan ada di public/app.js. Tampilan dan kontrol terpisah dari logika level (race.js, sports.js) dan gambar Canvas (draw.js, court.js). Setelah npm ci, jalankan server, lalu npm test dengan Chrome terpasang. Data uji berupa gambar sintetis di folder test, tidak ikut dihosting.

Ilustrasi dibuat khusus untuk proyek ini. Font Fredoka dan Nunito memakai lisensi OFL di public. MediaPipe Tasks Vision, BlazeFace short range dan Hand Landmarker dari Google MediaPipe digunakan untuk pelacakan lokal (Apache 2.0). Semua level bebas dimainkan tanpa pembayaran.
