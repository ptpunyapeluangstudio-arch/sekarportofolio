# Website Portofolio — Sekar Handayani

Website portofolio satu halaman (HTML/CSS/JS statis, 3 bahasa: Indonesia · English · 日本語) dengan **dashboard admin** di `/admin` untuk mengubah isi tanpa coding.

**Alur:** edit di `/admin` → tersimpan ke GitHub → Netlify otomatis build & online (±1–2 menit).

## Struktur
```
content/        ← SEMUA ISI WEBSITE (diedit lewat dashboard /admin)
  hero.json, portfolio.json, layanan.json, about.json,
  pengalaman.json, skills.json, kontak.json, pengaturan.json
static/         ← file yang disalin apa adanya ke website
  css/style.css    tampilan & warna (variabel di :root)
  js/main.js       interaksi (filter, modal, dark mode, bahasa)
  assets/img/      gambar; upload dari dashboard masuk ke assets/img/uploads/
  admin/           dashboard Decap CMS (config.yml = isi form dashboard)
build.js        ← menyusun dist/index.html dari content/ (tanpa library tambahan)
netlify.toml    ← pengaturan build Netlify
docs/           ← panduan
```

## Perintah (perlu Node.js 18+)
| Perintah | Fungsi |
|---|---|
| `npm run build` | Membuat website di `dist/` |
| `npm run preview` | Build lalu buka di http://localhost:3000 |
| `npm run cms` | Menjalankan dashboard secara lokal (buka `localhost:3000/admin/` bersamaan dengan `npm run preview`) |

## Panduan
- [Setup GitHub + Netlify + login dashboard](docs/SETUP-GITHUB-NETLIFY.md) — untuk developer, sekali saja
- [Panduan dashboard admin](docs/PANDUAN-ADMIN.md) — untuk client
