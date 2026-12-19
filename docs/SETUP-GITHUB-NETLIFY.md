# Setup GitHub + Netlify + Dashboard Admin

Cukup dilakukan **sekali**. Perkiraan waktu: 15 menit.

## 1. Hubungkan repo ke Netlify
1. Login ke **app.netlify.com** (bisa pakai akun GitHub).
2. **Add new site → Import an existing project → GitHub** → pilih repo `ptpunyapeluangstudio-arch/sekarportofolio`.
3. Pengaturan build otomatis terbaca dari `netlify.toml`:
   - Build command: `node build.js`
   - Publish directory: `dist`
4. Klik **Deploy**. Website akan online di alamat seperti `nama-acak.netlify.app`.
5. (Opsional) Ganti nama di **Site configuration → Site details → Change site name**, misalnya `sekarhandayani.netlify.app`.

## 2. Buat GitHub OAuth App (agar bisa login ke dashboard)
1. Di GitHub, buka **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Isi form:
   - **Application name:** `Dashboard Sekar Handayani`
   - **Homepage URL:** alamat Netlify Anda, misalnya `https://sekarhandayani.netlify.app`
   - **Authorization callback URL:** `https://api.netlify.com/auth/done` ← harus persis seperti ini
3. Klik **Register application**.
4. Salin **Client ID**, lalu klik **Generate a new client secret** dan salin **Client Secret**.

## 3. Pasang OAuth di Netlify
1. Di Netlify, buka situs Anda → **Site configuration → Access & security → OAuth**.
2. Di bagian **Authentication providers**, klik **Install provider** → pilih **GitHub**.
3. Tempel **Client ID** dan **Client Secret** dari langkah 2, lalu simpan.

Nama menu Netlify kadang berubah. Kalau tidak ketemu, cari kata "OAuth" di pengaturan situs.

## 4. Beri akses client
1. Client membuat akun GitHub (gratis) di github.com.
2. Di repo GitHub, buka **Settings → Collaborators → Add people**, lalu masukkan username client.
3. Client menerima undangan lewat email atau github.com/notifications.

## 5. Coba login
Buka `https://<alamat-website>/admin/` → **Login with GitHub** → izinkan (Authorize).
Dashboard terbuka. Coba ubah sesuatu, klik **Publish**, lalu tunggu 1–2 menit hingga website berubah.

## Catatan
- **Jika nama repo atau pemilik berubah**, ubah baris `repo:` di `static/admin/config.yml`.
- **Domain sendiri** (misalnya sekarhandayani.com): Netlify → **Domain management → Add a domain**.
- **Kenapa tidak memakai Netlify Identity / Git Gateway?** Netlify mengumumkan fitur itu dihentikan. Login lewat GitHub OAuth tidak bergantung padanya.
- **Riwayat semua perubahan** tersimpan di GitHub (tab Commits). Kesalahan bisa dikembalikan dari sana, atau dari Netlify → Deploys → pilih deploy lama → **Publish deploy**.
