# Deploy di Cloudflare Pages (gratis + domain sendiri)

Halaman utama (`index.html`), `ayat.json`, dan API **baca** (`/api/ayat`, `/api/ayat/random`) jalan di Pages lewat **Pages Functions**.

**Admin** (`/admin` — tambah/edit/hapus ayat, repair, AI) butuh Node + tulis file. Di Pages **tidak** dipasang di repo ini. Kelola ayat di lokal (`npm run dev`) lalu commit `ayat.json`, atau pakai [Render](https://render.com) untuk server penuh (`server.js`).

## 1. Buat project Pages

1. Login [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pilih repo **ander890/ayat-emas**.
3. **Build settings:**
   - **Framework preset:** None
   - **Build command:** *(kosongkan)*
   - **Build output directory:** `/` (root / `.`)
   - **Deploy command:** *(kosongkan — jangan `npx wrangler deploy`)*
4. **Environment variables → Build** (opsional): tambah `SKIP_DEPENDENCY_INSTALL` = `1` kalau mau cepat (halaman publik tidak butuh `npm install`).
5. **Save and Deploy**.

### Troubleshooting: `wrangler deploy` gagal

Log masih memuat baris:

`Executing user deploy command: npx wrangler deploy`

Artinya field **Deploy command** di dashboard **belum diubah** (itu perintah **Workers**, bukan Pages). Build akan gagal dengan `Missing entry-point to Worker script`.

**Opsi A (disarankan): hapus deploy command**

1. **Workers & Pages** → pilih project **Pages** (bukan Workers).
2. **Settings** → **Build**.
3. **Build command:** kosong.
4. **Build output directory:** `/`
5. **Deploy command:** **kosong** (hapus semua teks, termasuk `npx wrangler deploy`).
6. **Save** → **Deployments** → **Retry deployment**.

**Opsi B: kalau Deploy command wajib diisi**

Ganti isinya menjadi:

```bash
npm run pages:ship
```

(`package.json` menjalankan `wrangler pages deploy` untuk Pages, bukan `wrangler deploy`.)

Nama project harus cocok dengan `CF_PAGES_PROJECT_NAME` di Cloudflare, atau ubah default di script `pages:ship`.

**Jangan** pakai `npx wrangler deploy`.

## Deploy otomatis (GitHub Actions)

Repo punya workflow `.github/workflows/cloudflare-pages.yml` — deploy ke project **`ayat-profetik`** setiap push `main` (atau jalankan manual di tab Actions).

### Sekali saja: secret di GitHub

1. Cloudflare → **My Profile** → **API Tokens** → **Create** → template **Edit Cloudflare Workers** (atau custom: **Account** → **Cloudflare Pages** → Edit).
2. Salin **Account ID** dari overview dashboard (kolom kanan).
3. GitHub repo **ander890/ayat-emas** → **Settings** → **Secrets and variables** → **Actions** → New secret:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. **Actions** → workflow **Deploy Cloudflare Pages** → **Run workflow**.

Kalau project `ayat-profetik` belum ada: buat dulu di **Workers & Pages** → **Create** → **Pages** → **Direct Upload** (nama `ayat-profetik`), lalu jalankan workflow lagi.

Pasang **custom domain** di project Pages yang sama setelah `.pages.dev` menampilkan halaman ayat (bukan `Hello world`).

Tunggu deploy pertama selesai. URL sementara: `https://<nama-project>.pages.dev`.

## 2. Custom domain

Contoh: `ayatprofetik.gbtfk.com` (sesuai `CNAME` di repo).

1. Di project Pages → **Custom domains** → **Set up a custom domain**.
2. Ketik `ayatprofetik.gbtfk.com` (atau subdomain yang kamu mau).
3. Kalau domain **sudah** di Cloudflare (DNS zone aktif), record DNS biasanya dibuat otomatis.
4. Kalau domain di luar Cloudflare, ikuti petunjuk **CNAME** ke `<nama-project>.pages.dev`.

## 3. Cek

- Buka `https://ayatprofetik.gbtfk.com/` — ayat tampil, refresh tidak ganti ayat.
- Tombol **Ayat baru** memanggil `/api/ayat/random?fresh=1`.

## 4. Update konten ayat

1. Edit `ayat.json` di lokal (atau lewat admin di `npm run dev`).
2. Commit & push ke `main` → Pages redeploy otomatis.

## File terkait di repo

| Path | Fungsi |
|------|--------|
| `functions/api/ayat/random.js` | API ayat acak |
| `functions/api/ayat.js` | GET semua ayat (JSON) |
| `functions/utils/ayatData.js` | Baca `ayat.json` |

## Opsional: `wrangler.toml`

File `wrangler.toml` hanya referensi; deploy utama lewat **Git** di dashboard. Untuk preview lokal butuh [Wrangler](https://developers.cloudflare.com/workers/wrangler/): `npx wrangler pages dev .`