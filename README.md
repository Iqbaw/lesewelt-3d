# LeseWelt 3D - GitHub Pro Edition

Prototype game 3D berbasis web untuk media pembelajaran **Virtual Map + Contextual Teaching and Learning (CTL)** pada pembelajaran Bahasa Jerman kelas XI. Game ini memakai Three.js dan dibuat agar bisa langsung dijalankan tanpa build kompleks.

## Fitur utama

- Karakter 3D bisa digerakkan dengan WASD / Arrow.
- Kamera third-person orbit 360 derajat dengan mouse drag.
- Zoom kamera dengan scroll.
- Interaksi dengan tombol E.
- Banyak pohon, jalan, plaza, rumah, sekolah, perpustakaan, cafe, museum, pasar, balai kota, stasiun, dan taman.
- Sistem quest berbasis CTL: Modeling, Inquiry, Constructivism, Learning Community, Reflection, dan Authentic Assessment.
- Teks deskriptif Bahasa Jerman + kuis Leseverstehen.
- Kosakata spasial: neben, zwischen, vor, hinter, links von, rechts von, gegenüber.
- Minimap, target marker, skor, level, jurnal belajar, dan save otomatis.
- Mobile joystick untuk HP/tablet.
- Siap dijadikan repository GitHub.

## Cara menjalankan paling mudah

Buka `index.html` di Chrome atau Edge. Internet harus aktif karena Three.js dimuat melalui CDN.

## Cara menjalankan lebih stabil

```bash
python -m http.server 8080
```

Lalu buka:

```text
http://localhost:8080
```

Alternatif dengan Node.js:

```bash
npm install
npm run dev
```

## Kontrol

- `WASD` / `Arrow`: jalan
- `Shift`: lari
- `Mouse drag`: putar kamera mengelilingi player
- `Scroll`: zoom kamera
- `E`: interaksi
- `R`: pusatkan kamera di belakang karakter
- `Esc`: tutup panel/dialog

## Struktur project

```text
lesewelt-3d-github-pro/
├── index.html
├── package.json
├── src/
│   ├── data.js
│   ├── game.js
│   └── styles.css
├── docs/
│   ├── GAME_DESIGN_DOCUMENT.md
│   ├── GITHUB_SETUP.md
│   ├── CHANGELOG.md
│   └── PENGUJIAN.md
├── scripts/
│   ├── connect-github.sh
│   └── connect-github.bat
└── .github/workflows/deploy-pages.yml
```

## GitHub cepat

Setelah membuat repo kosong di GitHub:

```bash
git remote set-url origin https://github.com/USERNAME/lesewelt-3d.git
git push -u origin main
```

Setelah itu workflow normal:

```bash
git pull
git add .
git commit -m "update game"
git push
```

## Catatan penting

Folder ini sudah diinisialisasi sebagai Git repository lokal. Remote GitHub belum bisa benar-benar aku sambungkan tanpa URL repository milikmu dan akses akun GitHub-mu. Karena itu aku siapkan script dan dokumentasi agar setelah kamu isi URL repo, tinggal push/pull.
