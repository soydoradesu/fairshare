# FairShare

Dashboard kontribusi repositori publik dan laporan aktivitas nonkode untuk diskusi tim. Frekuensi commit tidak menunjukkan waktu kerja, kualitas, atau keadilan. Akun yang absen bisa tetap berkontribusi.

**Deployment aktif:** [FairShare di AWS us-east-1](https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/). Repository sumber bersifat privat di [soydoradesu/fairshare](https://github.com/soydoradesu/fairshare). Stack memakai API Gateway HTTP API, Lambda, DynamoDB on-demand, CloudWatch Logs dan bucket S3 privat untuk paket Lambda.

## Mulai lokal

Gunakan Node.js 24 LTS terbaru atau lebih baru, npm, dan terminal dari root proyek.

```sh
npm ci
npm run dev
```

Buka **http://127.0.0.1:4173**. Perintah kedua membangun React dan menjalankan satu server lokal. Jalankan ulang setelah mengubah kode. Opsional, salin `.env.example` ke `.env` untuk mengubah PORT, DB_PATH atau MAX_PAGES. Jangan isi TABLE_NAME di lokal. Pengguna lokal tidak memerlukan akun GitHub atau AWS.

1. Tempel URL publik seperti https://github.com/octocat/Hello-World lalu tekan **Analisis**. Default 30 hari UTC inklusif pada branch utama.
2. Pilih [BaKet](https://github.com/PBP-F-F01/BaKet), [baket-mobile](https://github.com/PBP-F-F01/baket-mobile), atau **Analisis keduanya**. Pada mode otomatis, server membaca ujung main kedua contoh secara berurutan. Tanggal terakhir menjadi akhir rentang bersama 90 hari kalender. Jika satu gagal, lihat tanda parsial. Mode manual memakai tanggal pilihan. Coba 1–7 Januari 2020 untuk contoh kosong.
3. Jika jaringan mati, centang **Data simulasi** sebelum memilih contoh. Data sintetis memakai 164 dan 103 commit dengan satu SHA bersama. Hasil simulasi ditandai dan memiliki histori terpisah menurut parameter dalam sesi yang sama.
4. Ganti nama ruang kerja melalui tombol kanan atas. Tambahkan aktivitas melalui **Nonkode**, edit durasi, lalu cek ringkasan jam. Hapus dengan konfirmasi. Gunakan alias dan hindari informasi sensitif. Buka **Histori** sesudah reload.

## Desain dan API

![Arsitektur lokal dan layanan AWS yang telah di-deploy](docs/arsitektur.png)

[Sumber Mermaid](docs/arsitektur.mmd). React dan API berada pada origin yang sama. Handler Web Request dipakai oleh Node HTTP lokal dan adapter Lambda HTTP API v2. Backend hanya membaca metadata dan daftar commit dari api.github.com, tanpa clone, isi kode, email, token atau detail per commit. Batas 1–3 halaman × 100 per repo. SHA unik menjadi penyebut persentase, termasuk bot dan author tanpa akun. Akun dicocokkan melalui ID GitHub. Author tanpa akun dipisahkan per SHA. Merge termasuk dalam total. Jam nonkode berasal dari laporan mandiri.

| Metode | Path | Masukan |
|---|---|---|
| GET | /api/state | Membuat sesi bila belum ada |
| POST | /api/workspace | name |
| POST | /api/analyze | urls (1–2), start dan end opsional YYYY-MM-DD UTC, fixture opsional untuk demo |
| POST | /api/entries | name, category, date, hours (0–24, lebih dari nol), title |
| PUT | /api/entries/:id | Semua kolom aktivitas |
| DELETE | /api/entries/:id | Tanpa body |

Respons sukses berupa State lengkap, kegagalan berupa JSON dengan error. Lihat [tipe](contract.ts). Mutasi memakai JSON, cookie, header X-FairShare bernilai 1 dan pemeriksaan origin. Cookie acak HttpOnly SameSite Strict, Secure pada HTTPS, berlaku 30 hari. Satu sesi memegang satu workspace. Kehilangan cookie atau ganti browser berarti kehilangan akses. Tidak tersedia pemulihan akun.

SQLite lokal dan DynamoDB on-demand memakai skema records dengan pk string, body JSON gzip/base64, version UUID untuk tulis bersyarat, expiresAt detik epoch untuk TTL. Sesi disimpan menurut hash SHA-256, 200 aktivitas dan hingga 20 analisis terbaru sesuai batas ukuran. Parameter sama memperbarui histori. Cache publik menyimpan metadata dan data commit tersaring 15 menit. Entri kedaluwarsa diabaikan saat baca. SQLite membersihkannya saat tulis. Batas 10 analisis per sesi per menit dan jeda bersama saat GitHub membatasi permintaan. Sesi tamu baru dapat dibuat ulang sehingga batas per sesi tidak cukup untuk penggunaan publik berskala besar.

## Pengujian dan bukti

```sh
npm run lint
npm run typecheck
npm test
npm run bundle
# Terminal kedua saat npm run dev aktif
node scripts/smoke.mjs
npx playwright install chromium
npm run e2e
# Alternatif tanpa GitHub
FIXTURE=1 node scripts/smoke.mjs
FIXTURE=1 npm run e2e
```

Tes otomatis membangun aplikasi dan memeriksa analitik, kegagalan upstream tiruan, SQLite, isolasi, CRUD, render React di server, MIME, byte font dan cookie Lambda. Lima belas tes, lint, typecheck dan build produksi lulus. Smoke test HTTPS memeriksa MIME, cookie HttpOnly/Secure, analisis dua repo, persistensi Histori dan isolasi sesi baru. Waterfox memeriksa deployment pada desktop 1200×900 dan mobile 390×844 CSS pixel. Screenshot cloud ada di `deliverables/screenshots/cloud`; screenshot lokal di `deliverables/screenshots/lokal` adalah bukti lokal saja. Chromium Playwright sebelumnya terhalang sandbox macOS.

## AWS Academy

Deployment stack `fairshare` di **us-east-1** sudah berhasil. Endpoint publik HTTPS: https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/. AWS CLI 2.43.7 terpasang. Profil lokal `academy` tidak tersedia, sehingga STS, validasi CloudFormation, deployment dan smoke dijalankan dari AWS CloudShell memakai sesi `default` yang telah terautentikasi. Jangan salin atau publikasikan kredensial CloudShell. Saldo Academy terakhir yang dilaporkan: USD 29.

```sh
FAIRSHARE_AWS_PROFILE=default bash scripts/aws.sh check
FAIRSHARE_AWS_PROFILE=default BUDGET_CHECKED=yes bash scripts/aws.sh deploy
# Gunakan URL keluaran tanpa garis miring terakhir
BASE_URL=https://ID.execute-api.us-east-1.amazonaws.com npm run e2e
FAIRSHARE_AWS_PROFILE=default bash scripts/aws.sh logs
```

Template CloudFormation tervalidasi melalui AWS. Stack memakai bucket paket privat dengan siklus hidup 7 hari, Lambda Node.js 24 dengan AWS SDK v3 bawaan, LabRole, 256 MB, timeout 26 detik dan maksimal 5 eksekusi serentak. HTTP API memakai $default, 4 permintaan/detik dengan burst 10. Izin invoke terbatas ke API dan CloudWatch menyimpan log selama 3 hari. Tidak ada IAM baru. Smoke test dan browser Waterfox mengonfirmasi endpoint, analisis data GitHub, persistensi Histori dan cookie aman. Pemeriksaan filter log mengembalikan event kosong pada waktu pengecekan.

Biaya dapat muncul dari permintaan publik, durasi Lambda, baca/tulis dan penyimpanan DynamoDB, paket S3, transfer dan log. Throttling bukan batas biaya total. Resource bertahan antar sesi. Menjelang rekaman, Start Lab, segarkan profil, jalankan check, periksa stack dan jalankan kembali `node scripts/smoke.mjs URL`. Deploy ulang hanya bila perlu. Jika lab menolak reserved concurrency, LabRole, S3 atau layanan lain, periksa Events stack dan kuota bersama pengajar. Jangan menaikkan batas, mengubah IAM atau membuat stack kedua. Alternatif setelah evaluasi izin dan biaya adalah satu EC2 micro On-Demand dengan LabInstanceProfile, gp3 kecil, SQLite persisten dan HTTPS. Belum diimplementasikan.

Pra-estimasi di us-east-1: sekitar USD 0,02 untuk 1.000 request HTTP API per bulan, Lambda 256 MB berdurasi rata-rata tiga detik, pemakaian DynamoDB kecil, paket 100 MB yang disimpan 7 hari, 10 MB log dan transfer keluar 10 MB. Jika trafik mencapai 4 request/detik selama 30 hari dan lima Lambda berjalan penuh sampai timeout 26 detik, API dan Lambda saja dapat melebihi USD 64,47 per bulan. Skenario stress ini melampaui saldo lab USD 29 dan bukan batas tagihan. Pemilik anggaran menyetujui provisioning dengan mengetahui risiko tersebut; estimasi bukan data billing aktual. Cek [API Gateway](https://aws.amazon.com/api-gateway/pricing/), [Lambda](https://aws.amazon.com/lambda/pricing/), [DynamoDB](https://aws.amazon.com/dynamodb/pricing/), [S3](https://aws.amazon.com/s3/pricing/) dan [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) sebelum demo lanjutan.

**Cleanup destruktif** hanya dengan persetujuan setelah menyimpan bukti. Perintah `bash scripts/aws.sh cleanup HAPUS-fairshare` mengosongkan prefix paket dan menghapus stack termasuk data, sesi, log dan endpoint. Cek status akhir di CloudFormation. Jangan gunakan untuk memperbarui aplikasi.

## Kendala umum

- URL lokal harus memakai 127.0.0.1 dan port sesuai konfigurasi. EPERM listen atau MachPortRendezvous berarti gunakan terminal yang mengizinkan server serta Chromium.
- 404 GitHub dapat berarti privat atau salah URL. Untuk 403/429 tunggu hingga kuota pulih. Timeout dapat memunculkan hasil parsial. Jangan refresh terus.
- Profil lokal `academy` tidak ada pada sesi Codex ini; operasi AWS yang memerlukan kredensial memakai CloudShell terautentikasi, bukan nilai kredensial yang disalin ke proyek.
- Versi lokal hasil sesi terbatas menyimpan metadata Git di `.history.git`. Gunakan `git --git-dir=.history.git status` di root proyek. Repository GitHub privat sudah dibuat dan 21 commit sebelumnya telah dipush berurutan ke `main`; pembaruan laporan dan bukti cloud dipush sebagai commit berikutnya. Jangan mengganti riwayat dengan force push.

## Luaran dan daftar periksa

- [x] Scaffold, analitik, workspace, histori, UI, CRUD dan simulasi.
- [x] Lint, typecheck, build, 15 tes dan sinkronisasi REST aplikasi lokal dengan data GitHub asli. Sampel menghasilkan 442 SHA unik; BaKet mencapai batas 300 dan baket-mobile memuat 142.
- [x] Browser desktop dan mobile pada deployment AWS, analisis GitHub langsung, Histori setelah reload, tambah/edit catatan Nonkode, serta screenshot cloud.
- [x] Repository privat `soydoradesu/fairshare`; 21 commit proyek dipush berurutan sebelum pembaruan deliverables ini.
- [x] STS melalui CloudShell, validasi CloudFormation, persetujuan biaya, deployment stack, HTTPS smoke test dan pemeriksaan log.
- [x] [Laporan PDF](deliverables/Laporan-FairShare.pdf), [DOCX](deliverables/Laporan-FairShare.docx), [presentasi PPTX](deliverables/Presentasi-FairShare.pptx) dan [naskah](deliverables/Naskah-FairShare.md) diperbarui berdasarkan hasil cloud.
- [ ] Isi identitas dari `docs/identitas.local.json` sebelum pengumpulan. Hasil beridentitas masuk `.private`. Jangan publikasikan rekaman atau mengumpulkan tugas otomatis.

Rujukan teknis tersedia di [GitHub REST](https://docs.github.com/en/rest/commits/commits#list-commits), [Lambda Node.js](https://docs.aws.amazon.com/lambda/latest/dg/lambda-nodejs.html) dan [HTTP API v2](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html).
