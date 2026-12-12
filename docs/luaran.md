# Memperbarui laporan dan presentasi

Buka berkas di `deliverables` langsung untuk membaca hasil. Generator dijalankan dengan `bash scripts/docs-build.sh` dari root proyek di Mac dengan runtime utama Codex, keterampilan Presentations, python-docx, Pillow, dan LibreOffice atau Apple Pages untuk ekspor PDF. Jika ada beberapa versi skill, tetapkan `SKILL_DIR` ke direktori skill Presentations yang memuat `container_tools`.

- Salin `docs/identitas.json` ke `docs/identitas.local.json` untuk mengisi identitas kelompok. Sisakan satu hingga lima pasangan nama dan NPM. Bila file lokal tersedia, keluaran beridentitas masuk `.private`; jangan mengarang atau mempublikasikan identitas.
- `docs/arsitektur.mmd` menggambarkan arsitektur lokal dan layanan AWS aktif. S3 privat menyimpan paket Lambda selama paling lama 7 hari.
- `docs/pengujian.json` mencatat 15 tes, lint/typecheck/build, analisis GitHub langsung, browser desktop/mobile di AWS, smoke test dan batas bukti CloudWatch. Perbarui hanya dari pemeriksaan aktual.
- `deliverables/screenshots/cloud` berisi screenshot asli deployment HTTPS untuk desktop, mobile, Histori dan Nonkode. `deliverables/screenshots/lokal` adalah bukti lokal terpisah. BaKet berhenti pada batas sampel 300; baket-mobile memuat 142 commit.
- Screenshot Nonkode cloud menunjukkan entri anonim sintetis “Demo Kelas · Uji tampilan cloud” sebesar 1,5 jam. Entri ini dibuat untuk pengujian CRUD dan bukan kontribusi anggota tim.
- Biaya aktual belum tersedia dari log pemeriksaan. Pra-estimasi demo sekitar USD 0,02/bulan; skenario publik stres melampaui USD 64,47/bulan dibanding saldo Academy USD 29. Pemilik anggaran menyetujui konfigurasi saat ini setelah melihat estimasi tersebut.
- Laporan menyebut endpoint `https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/`. Jangan memasukkan identitas akun AWS atau kredensial ke naskah/screenshots.
- Setelah regenerasi, periksa semua halaman PDF dan slide. Pertahankan sembilan bagian naskah dengan rentang waktu yang sama karena tiap bagian menjadi catatan pembicara untuk satu slide.
- Sebelum pengumpulan, lengkapi identitas melalui file lokal. Pertahankan placeholder di repositori publik/private bila datanya belum diberikan.
