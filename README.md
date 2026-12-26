# GerakYuk!

Portal game olahraga gratis berbasis web. Delapan game tersedia dengan 20 level per game dan mode satu atau dua pemain lokal. Lari-larian memiliki tiga rel. Badminton, Lompat Tali, dan Basket Mania memakai tantangan poin dengan batas waktu. Balap Mobil memakai waktu finis. Tebak Angka, Tebak Buah, dan Tebak Warna memiliki tiga pilihan jawaban per soal. Dalam mode berdua, masing-masing pemain mendapat tantangan yang sama di bidang terpisah.

## Menjalankan
Dengan Node.js terpasang, buka Mulai.cmd di Windows atau jalankan `npm start` lalu buka http://127.0.0.1:4173. Seluruh aset ada di public sehingga permainan lokal tidak membutuhkan internet. Untuk hosting, sajikan isi public melalui HTTPS dengan tipe MIME JavaScript untuk .mjs dan application/wasm untuk .wasm.

## Kontrol
- Mode TV aktif saat memilih kamera atau menekan Mode TV di beranda. Izin kamera hanya diperlukan saat diminta oleh browser. Untuk berpindah, rentangkan tangan kiri atau kanan ke samping. Angkat tangan kiri untuk memilih, tangan kanan untuk kembali. Turunkan tangan sesudah memilih. Saat tubuh terlalu dekat, gunakan telapak di sepertiga kiri, tengah (pilih), atau kanan gambar.
- Saat kalibrasi, berdiri tegak. Usahakan bahu dan pinggang terlihat. Dalam mode berdua, P1 mulai di kiri pratinjau dan P2 di kanan. Jarak pemain boleh berbeda. Wajah tidak wajib terlihat. Hindari saling menutupi seluruh badan.
- Geser badan untuk pindah rel. Kembali tegak untuk ke tengah. Lompat kecil untuk melewati palang. Saat terlacak sebagian, sistem mencoba beralih dari tubuh ke wajah. Jika pemain hilang, arah terakhir ditahan 0,8 detik lalu kembali ke tengah. Permainan tetap berjalan.
- Tahan tangan kanan di atas kepala sekitar dua detik untuk jeda. Turunkan lalu angkat lagi untuk kembali ke koleksi game. Tangan kiri melanjutkan permainan dari jeda.
- Setelah berhasil, level 1Ã¢â‚¬â€œ19 lanjut otomatis setelah lima detik tanpa kalibrasi ulang. Gerakkan pilihan atau sentuh dialog untuk membatalkan.
- Badminton dan Basket Mania memakai arah badan untuk memilih posisi. Angkat telapak setinggi wajah saat penanda masuk zona hijau, lalu turunkan sebelum giliran berikutnya. Lompat kecil juga bisa menjadi pemicu pukulan atau lemparan. Untuk Lompat Tali, lompat saat penanda hijau.
- Balap Mobil memakai posisi badan untuk menyalip. Angkat tangan sebentar untuk mengaktifkan turbo selama 1,35 detik. Turbo bisa dipakai lagi setiap empat detik. Pemain yang finis tercepat menang.
- Untuk kuis, geser badan ke jawaban lalu angkat tangan sebentar. Alternatifnya ketuk jawaban atau pilih dengan tombol arah lalu tekan atas. Dalam mode berdua, jawaban benar ditampilkan sesudah kedua pemain menjawab atau waktu habis.
- Saat kelinci gagal melompati tali, animasi tersandung, jatuh, dan bangun berjalan otomatis. Pemain lain tetap bermain.
- Tombol layar, A/W/D (P1) dan panah (P2) juga tersedia. Saat sendiri bisa memakai keduanya.
- Pemrosesan kamera lokal. Mode TV tetap memakai kamera saat di menu hingga dimatikan. Gunakan Matikan Mode TV untuk menghentikan kamera.
- Gunakan browser modern dengan WebAssembly dan WebGL untuk kamera. Pilih tombol jika perangkat lambat.

## Audio

Buka ikon speaker di beranda atau Pengaturan suara di menu jeda. Atur volume suara alam dan efek secara terpisah. Pengaturan disimpan di perangkat ini. Suara aktif setelah interaksi pertama sesuai kebijakan browser. Kicauan pelan mengalun terus selama bermain. Embusan angin di dedaunan sesekali terdengar di beranda, Lari-larian, Lompat Tali dan Tebak Buah. Balap Mobil memiliki suara mesin dan ban. Tepuk tangan terdengar saat level berhasil. Rekaman dibuat dengan Sound. Efek pendek dibuat di Web Audio dari derau yang disaring dan mengikuti aksi pemain. Tidak ada musik atau trek instrumen.

## Mode Keluarga
Pilih game, pilih Keluarga, lalu tentukan sisi anak sesuai tampilan di layar. P1 di kiri, P2 di kanan. Gunakan Kamera atau Tombol. Dengan kamera, berdiri tenang sekitar dua detik sampai kedua indikator penuh. Kamera mengukur posisi netral dan skala gerakan tiap pemain secara terpisah di perangkat. Jika perlu, pilih Kalibrasi Manual. Untuk mengulang kalibrasi, buka Jeda lalu Atur Ulang.

Gerakan kecil anak lebih mudah terdeteksi. Anak mendapat lima nyawa dan lebih sedikit rintangan di kedua balapan, serta target lebih rendah dan toleransi waktu lebih besar di olahraga. Dalam kuis, soal anak dibatasi sampai tingkat enam dan waktu bersama ditambah tiga detik. Keluarga naik level bila salah satu pemain berhasil. Progres keluarga tersimpan terpisah dari mode biasa.

## Raket dan bola dengan kamera
Pilih Badminton atau Basket Mania, lalu pilih Kamera. Bahu dan pergelangan tangan perlu terlihat. Geser badan ke arah target. Di Badminton, angkat tangan pilihan sedikit lebih tinggi dari tangan lain lalu ayunkan saat indikator hijau. Di Basket Mania, pegang bola virtual dengan satu tangan atau rapatkan dua tangan di depan dada dan dorong ke atas saat hijau. Turunkan tangan sebelum mencoba lagi. Untuk mode Keluarga, sisakan ruang di antara kedua pemain.

Kendali mengikuti posisi pergelangan relatif terhadap badan di bidang kamera. Jarak maju-mundur dan rotasi jari tidak diukur. Arah dan kecepatan ayunan memengaruhi lintasan visual, sedangkan skor bergantung pada arah badan dan waktu aksi. Pemrosesan memakai hasil pelacakan tubuh yang sudah ada dan berjalan di perangkat. Jalankan `node test/grip.mjs` dan `node test/hand-play.cjs` untuk menguji gerakan dan pemisahan skor.

## Penanda gerak
Ikuti garis putih. Ketika masuk zona hijau, lakukan gerakan sesuai tulisan di atasnya. Di Badminton dan Basket Mania, geser dulu ke arah target lalu angkat tangan. Di Lompat Tali dan saat ada palang di rel Lari-larian, lompat kecil. Zona hijau olahraga mengikuti toleransi masing-masing pemain.

## Dunia 3D
Badminton dan Basket Mania menggunakan panda dan beruang dari `public/arena.glb`. Buat ulang dengan `node build-world.mjs --arena`. Uji penanda dengan `node test/arena.cjs`. Untuk simulasi kamera pada kedua game, set `SPORT=2` atau `SPORT=4` saat menjalankan `node test/mobile-perf.cjs`.

Lari-larian dan Balap Mobil memakai 37 model low-poly yang dibuat di `build-world.mjs`. Jalankan `node build-world.mjs` untuk membuat ulang `public/valley.glb`. Pembaca WebGL di `public/valley.js` khusus untuk tata letak data generator ini. Model diunduh ketika salah satu game dipilih dan dapat dipakai ulang oleh kedua pemain.

Di layar sentuh atau perangkat dengan maksimal empat inti logis, target gambar 3D sekitar 30 fps dengan batas 380 ribu piksel per tampilan. Saat lambat, resolusi diturunkan bertahap. Apabila WebGL tidak tersedia, model gagal dimuat, atau kinerja tetap sangat lambat, game bisa berlanjut dengan Canvas 2D. Skor, level, kontrol kamera dan aturan keluarga memakai logika yang sama.

Jalankan `node test/world.cjs` untuk memeriksa 3D dan jalur cadangan. Untuk simulasi dua pemain dengan kamera di Chrome, jalankan `node test/mobile-perf.cjs` dengan variabel lingkungan `CAR=1` untuk Balap Mobil, atau tanpa variabel itu untuk Lari-larian.

## Pengembangan
Daftar permainan ada di public/app.js. Tampilan dan kontrol terpisah dari logika level (race.js, sports.js, quiz.js) dan gambar Canvas (draw.js, court.js). Setelah npm ci, jalankan server, lalu npm test dengan Chrome terpasang. Data uji berupa gambar sintetis di folder test, tidak ikut dihosting.

Ilustrasi dibuat khusus untuk proyek ini. Font Fredoka dan Nunito memakai lisensi OFL di public. MediaPipe Tasks Vision, Pose Landmarker Lite, BlazeFace short range dan Hand Landmarker dari Google MediaPipe digunakan untuk pelacakan lokal (Apache 2.0). Semua level bebas dimainkan tanpa pembayaran.
