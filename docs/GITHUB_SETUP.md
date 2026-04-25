# GitHub Setup

## A. Status project

Project ini sudah disiapkan sebagai repository Git lokal. Remote GitHub belum bisa aku sambungkan langsung karena memerlukan akun GitHub, URL repository, dan izin akses milikmu.

## B. Cara membuat repo GitHub

1. Buka GitHub.
2. Klik **New repository**.
3. Isi nama repo, misalnya `lesewelt-3d`.
4. Jangan centang README, karena README sudah ada di project ini.
5. Salin URL repo.

## C. Hubungkan project ke GitHub

Di terminal dalam folder project:

```bash
git remote set-url origin https://github.com/USERNAME/lesewelt-3d.git
git push -u origin main
```

Atau pakai script:

```bash
bash scripts/connect-github.sh https://github.com/USERNAME/lesewelt-3d.git
```

Windows:

```bat
scripts\connect-github.bat https://github.com/USERNAME/lesewelt-3d.git
```

## D. Workflow harian

Ambil update terbaru:

```bash
git pull
```

Simpan perubahan:

```bash
git add .
git commit -m "update game"
git push
```

## E. GitHub Pages

File `.github/workflows/deploy-pages.yml` sudah disediakan. Setelah push ke GitHub, buka Settings → Pages → Source: GitHub Actions.
