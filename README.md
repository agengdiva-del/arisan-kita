# ArisanKita — Bersama, Semua Bisa

Aplikasi pengelolaan arisan transparan dengan kocokan otomatis, pengingat tagihan bulanan, rekapitulasi pembayaran real-time, pelaporan riwayat transaksi (CSV & cetak), diskusi grup, serta dukungan offline (PWA) dan siap dibuild menjadi **APK Android** otomatis melalui **GitHub Actions**.

## Cara Jadikan APK Otomatis di GitHub

1. **Upload / Push seluruh proyek ini ke repository GitHub Anda** (branch `main` atau `master`).
   Pastikan folder **`.github/workflows/build-apk.yml`** dan **`android-icons/`** (logo APK & splash screen) ikut ter-upload.
2. **Buka tab `Actions`** di repository GitHub Anda.
   Workflow **Build ArisanKita Android APK** akan berjalan otomatis setiap kali ada `push` ke `main`/`master` (atau bisa dijalankan manual lewat tombol **Run workflow**).
3. **Download file APK**:
   Setelah proses centang hijau selesai, klik workflow run terbaru → bagian **Artifacts** → unduh **`ArisanKita-debug-apk`**. Ekstrak zip-nya dan install **`ArisanKita-debug.apk`** di HP Android Anda.

## (Opsional) Build Release APK Bertanda Tangan

Tambahkan 4 *Repository Secrets* di **Settings → Secrets and variables → Actions** jika ingin workflow otomatis menghasilkan `ArisanKita-release.apk`:

- `KEYSTORE_BASE64`: isi file `.jks` / `.keystore` dalam format base64
- `KEYSTORE_PASSWORD`: password keystore
- `KEY_ALIAS`: alias kunci
- `KEY_PASSWORD`: password kunci

Untuk mempublikasikan APK langsung ke halaman **Releases**, buat git tag berawalan `v` (contoh: `git tag v1.0.0 && git push origin v1.0.0`).

## Perintah Lokal

```bash
npm install --legacy-peer-deps
npm run dev       # Jalankan server lokal
npm run lint      # Cek TypeScript
npm run build     # Build web + PWA ke folder dist/
npm run cap:add   # Generate folder android/ (sekali saja)
npm run cap:sync  # Build & sinkronisasi ke proyek Android
```
