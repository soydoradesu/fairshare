# Memperbarui laporan dan presentasi

Buka berkas di `deliverables` langsung untuk membaca draf. Generator hanya diperlukan untuk membangun ulang berkas. Di Mac dengan runtime utama Codex dan keterampilan Presentations terpasang, jalankan `bash scripts/docs-build.sh` dari root proyek. Jika ada beberapa versi keterampilan tersebut, tetapkan variabel lingkungan `SKILL_DIR` ke direktori yang memuat `container_tools`. Generator memakai Node dengan Artifact Tool, Python dengan python-docx dan Pillow, serta LibreOffice headless.

- Salin `docs/identitas.json` ke `docs/identitas.local.json` untuk mengisi identitas. Sisakan satu hingga lima pasangan nama dan NPM. Bila file lokal tersedia, keluaran beridentitas masuk ke `.private`. Kedua lokasi privat itu dikecualikan dari Git.
- `docs/arsitektur.mmd` menghasilkan ilustrasi PNG dan diagram PowerPoint. Diagram berfokus pada permintaan aplikasi. S3 privat melayani distribusi paket saat deployment.
- `docs/pengujian.json` berisi baris hasil uji lokal. Perbarui sesudah menguji revisi aplikasi. Periksa ulang angka sampel pada teks laporan, naskah dan slide bila sumber berubah.
- Untuk menambahkan bukti lokal simulasi, jalankan `FIXTURE=1 npm run e2e` saat server lokal aktif dan Chromium tersedia. Generator laporan membaca landing.png, dashboard.png, nonkode.png dan histori.png di `deliverables/screenshots/lokal-simulasi`. Jika keempat gambar belum lengkap, laporan menyertakan hasil uji API.
- Sesudah deployment, verifikasi URL publik, persistensi dan log. Perbarui keterangan serta sumber bukti di `scripts/docs-report.py`, `scripts/docs-slides.mjs` dan `deliverables/Naskah-FairShare.md` berdasarkan hasil aktual. Gunakan tangkapan layar dari `deliverables/screenshots/cloud` untuk bukti AWS dengan data GitHub langsung.
- Periksa setiap halaman PDF dan slide setelah regenerasi. Pertahankan sembilan bagian naskah dengan format judul waktu yang sama karena setiap bagian menjadi catatan untuk satu slide.
