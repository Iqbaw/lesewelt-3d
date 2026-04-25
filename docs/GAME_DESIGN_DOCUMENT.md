# Game Design Document - LeseWelt 3D GitHub Pro Edition

## 1. Ringkasan

**LeseWelt 3D** adalah game edukasi 3D bergaya cozy life simulation modern. Pemain menjelajahi kota kecil virtual untuk memahami teks deskriptif Bahasa Jerman. Game ini dirancang sebagai media pembelajaran Virtual Map berbasis pendekatan Contextual Teaching and Learning (CTL).

## 2. Tujuan pembelajaran

1. Membantu siswa memahami teks deskriptif Bahasa Jerman secara kontekstual.
2. Mengubah aktivitas membaca dari menerjemahkan pasif menjadi eksplorasi aktif.
3. Memvisualisasikan konsep spasial seperti *neben*, *zwischen*, *vor*, *hinter*, *links von*, *rechts von*, dan *gegenüber*.
4. Menyediakan bukti proses belajar melalui skor, kuis, jurnal, dan progres misi.

## 3. Target pengguna

Siswa SMA kelas XI yang mempelajari Bahasa Jerman pada fase F Kurikulum Merdeka.

## 4. Core loop

1. Pemain membaca petunjuk misi dalam Bahasa Jerman.
2. Pemain menggerakkan karakter dan mengamati Virtual Map.
3. Pemain menemukan lokasi yang sesuai dengan petunjuk.
4. Pemain berinteraksi dengan lokasi/NPC/kartu kosakata.
5. Pemain membaca teks deskriptif dan menjawab kuis Leseverstehen.
6. Progres tersimpan dalam jurnal CTL.

## 5. Pemetaan CTL ke fitur game

| Komponen CTL | Implementasi Game |
|---|---|
| Modeling | Lukas memberi contoh cara membaca petunjuk spasial. |
| Inquiry | Pemain mencari lokasi berdasarkan kalimat Jerman. |
| Questioning | Petunjuk misi memancing pemain bertanya dan menafsirkan posisi. |
| Learning Community | Area sekolah dan perpustakaan merepresentasikan pembelajaran sosial. |
| Constructivism | Pemain membangun makna melalui visual, teks, dan aksi. |
| Reflection | Jurnal CTL mencatat misi, kosakata, dan hasil kuis. |
| Authentic Assessment | Skor, kuis, dan riwayat misi menjadi data evaluasi. |

## 6. World design

Dunia game terdiri atas:

- Startplatz / plaza awal
- Rumah / Wohnung
- Wohnzimmer
- Küche
- Badezimmer
- Schlafzimmer
- Garten
- Schule
- Bibliothek
- Café
- Markt
- Bahnhof
- Rathaus
- Museum
- Reflexionsplatz
- Banyak pohon, lampu jalan, bangku, jembatan, sungai kecil, pagar, dan rel kereta

## 7. Sistem kontrol

- WASD / Arrow untuk jalan
- Shift untuk lari
- Mouse drag untuk orbit kamera 360 derajat
- Scroll untuk zoom
- E untuk interaksi
- R untuk pusatkan kamera

## 8. Sistem stabilitas

- Input keyboard dipasang ke window agar tidak kehilangan fokus.
- Kamera dibuat manual tanpa dependency tambahan agar tidak stuck.
- Collision sederhana berbasis AABB.
- Quality mode: low, medium, high.
- Save otomatis memakai localStorage.

## 9. Keterbatasan versi web prototype

Versi ini belum memakai rigged 3D character, GLTF asset, voice over, atau build Android native. Namun untuk kebutuhan demonstrasi produk skripsi/R&D, versi ini sudah playable, eksploratif, dan dapat divalidasi sebagai media pembelajaran.
