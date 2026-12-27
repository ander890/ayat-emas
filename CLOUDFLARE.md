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

### Troubleshooting: `wrangler deploy`

Kalau log build berisi:

`Executing user deploy command: npx wrangler deploy`

itu **salah** untuk Pages (itu perintah **Workers**). Wrangler akan memperingatkan: gunakan `wrangler pages deploy`, atau lebih baik **hapus deploy command** sama sekali.

1. Pages project → **Settings** → **Build**
2. Kosongkan **Deploy command** (dan biarkan **Build command** kosong)
3. **Save** → **Retry deployment**

Deploy Git Pages otomatis meng-upload folder output + folder `functions/` — tidak perlu Wrangler di pipeline.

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