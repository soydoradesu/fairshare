# FairShare dalam 10 menit

**Durasi total 600 detik.** Waktu mencakup perpindahan tampilan dan interaksi langsung. Satu orang dapat membawakan semua bagian. Untuk lima pembicara, bagi peran menurut huruf A–E. Gunakan nama dan NPM dari metadata kelompok saat sudah lengkap.

**Persiapan demonstrasi deployment AWS, WIB.** Buka [FairShare](https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/) di Waterfox. Deployment berada di us-east-1 dan telah diuji dengan data GitHub publik. Siapkan screenshot asli di `deliverables/screenshots/cloud` sebagai cadangan. Catatan “Demo Kelas” pada halaman Nonkode adalah data uji sintetis anonim, bukan laporan anggota. Tutup notifikasi dan jangan tampilkan identitas atau kredensial akun AWS.

## 00:00–00:40 · A · Slide 1 · Pembukaan (40 detik)

Selamat datang. Kami akan memperagakan FairShare untuk tugas Komputasi Awan. Bayangkan satu tim yang mengembangkan situs web sekaligus aplikasi seluler. Bagaimana cara membaca aktivitas anggota yang bekerja di kedua repositori itu? Lalu bagaimana dengan rekan yang mewawancarai pengguna atau menyusun skenario pengujian? Kami akan membuka dua repositori dalam satu ruang kerja dan menunjukkan bagaimana tim dapat membahas kedua jenis kontribusi secara terpisah.

## 00:40–01:40 · A · Slide 2 · Cakupan (60 detik)

Satu commit bisa muncul di lebih dari satu repositori. Jika kita langsung menjumlahkan total keduanya, ada risiko menghitung pekerjaan yang sama dua kali. FairShare memakai SHA sebagai identitas commit. Untuk mengenali akun di kedua repositori, kami menggunakan ID pengguna GitHub. Bot memiliki kategori sendiri. Kalau GitHub tidak menghubungkan penulis dengan sebuah akun, kami tidak mencoba menebak orangnya dari nama.

Sekarang perhatikan aktivitas pengujian. Satu jam mencoba formulir belum tentu menghasilkan perubahan kode. Karena itu, pengguna bisa mencatatnya sebagai laporan mandiri. Angka commit dan jumlah jam punya satuan serta sumber yang berbeda. Kami mempertahankan keduanya sebagai informasi terpisah.

## 01:40–02:55 · B · Slide 3 · Arsitektur (75 detik)

*Tunjukkan jalur lokal dan deployment AWS aktif pada diagram.*

Pengguna hanya memerlukan peramban untuk membuka tampilan React. Pada mode lokal, Node.js melayani antarmuka dan permintaan API. Sistem menyimpan data di SQLite. Ketika pengguna memasukkan alamat repositori, server memeriksa format URL dan hanya meminta metadata serta daftar commit dari API GitHub. Server tidak menjalankan kode dari repositori.

Deployment aktif memakai satu alamat HTTPS di API Gateway untuk antarmuka dan API. Lambda menjalankan logika analitik yang sama. DynamoDB menyimpan data ruang kerja dan cache pada kunci terpisah. CloudWatch menampung log operasional, sedangkan S3 privat menyimpan paket fungsi untuk pembaruan. Kami memilih rancangan ini agar tidak perlu memelihara mesin virtual yang terus berjalan. Penggunaan layanan menimbulkan biaya, jadi tim menilai estimasi sebelum deployment dan membatasi laju API.

## 02:55–04:15 · C · Slide 4 · Demo langsung (80 detik)

*Buka endpoint HTTPS produksi. Tunjukkan tombol BaKet dan baket-mobile. Cadangan menggunakan screenshot dashboard cloud.*

Di sini kita bisa menempelkan URL repositori publik. Untuk repositori umum, sistem memakai 30 hari terakhir. Hari ini kita memilih dua contoh dari PBP-F-F01. Kita gunakan tombol Analisis keduanya, sehingga FairShare memproses BaKet dan baket-mobile secara berurutan.

*Hasil analisis disimpan pada ruang kerja sesi cloud. Jika koneksi API tidak tersedia saat demonstrasi, tunjukkan `dashboard-desktop.png` dan jelaskan bahwa itu tangkapan dari deployment AWS yang sama. Jangan menggantinya dengan angka fixture tanpa menyebut simulasi.*

Perhatikan tanggal awal dan akhir. Sistem membaca commit terakhir pada cabang main, memilih tanggal yang paling akhir, kemudian menghitung mundur 89 hari agar kedua batas masuk dalam 90 hari kalender UTC. Dengan cara ini kita bisa meninjau proyek historis pada periode yang sama. Kotak tanggal manual memungkinkan kita menguji periode lain.

## 04:15–05:40 · C · Slide 5 · Hasil (85 detik)

*Buka setiap tab lalu kembali ke Gabungan. Sebutkan nilai dan batas sampel yang tampil. Cadangan menggunakan screenshot dashboard cloud.*

Sinkronisasi lokal dari GitHub pada 12 Desember 2026 memuat 300 commit BaKet dan 142 commit baket-mobile. Sampel BaKet mencapai batas 300 dan terpotong. Gabungan menampilkan 442 SHA unik, 5 identitas akun GitHub, 26 hari aktif dan 230 merge pada 24 September hingga 22 Desember 2024 UTC. Angka akun ini tidak menunjukkan siapa yang menjadi anggota kelompok penyusun.

Uji otomatis memakai fixture terpisah dengan 164 commit web dan 103 commit seluler. Satu SHA muncul di kedua sisi sehingga total uniknya 266. Akun rekaan rimba memiliki 78 commit atau 29,3 persen. Hasil itu hanya menunjukkan bahwa deduplikasi bekerja; angka tersebut bukan data GitHub asli.

Tabel kontributor memakai seluruh SHA unik sebagai penyebut, termasuk bot dan commit tanpa akun terhubung. Dua ratus tiga puluh merge sudah masuk ke total 442. Jadi, persentase menjelaskan bagian dari sampel yang tercatat pada sebuah akun. Angka itu tidak mengukur jam kerja, mutu kontribusi, ataupun siapa yang sebenarnya mengerjakan tugas dalam kelompok.

## 05:40–06:55 · D · Slide 6 · Pekerjaan nonkode (75 detik)

*Buka Kontribusi nonkode. Tunjukkan entri sintetis anonim “Demo Kelas · Uji tampilan cloud” yang telah diedit menjadi 1,5 jam. Cadangan menggunakan `nonkode.png`.*

Entri contoh ini memakai nama “Demo Kelas”, judul “Uji tampilan cloud” dan kategori Pengujian. Saya membuatnya selama satu jam, lalu mengubah durasi menjadi satu setengah jam. Setelah disimpan, kedua rekap berubah dan catatan bertahan setelah halaman dimuat ulang. Isian ini sengaja sintetis dan anonim untuk menguji CRUD cloud; ini bukan kontribusi anggota kelompok.

*Tambahkan satu catatan percobaan lain. Pilih hapus, batalkan sekali, lalu konfirmasikan penghapusan catatan percobaan.*

Pengguna dapat mengoreksi catatan yang keliru. Setiap isian merupakan laporan mandiri. Gunakan nama panggilan dan hindari informasi sensitif. Ringkasan jam ini mencakup catatan di ruang kerja, terlepas dari periode analisis GitHub yang sedang kita buka.

## 06:55–08:10 · D · Slide 7 · Sesi dan histori (75 detik)

*Muat ulang, buka Histori dan pilih hasil gabungan. Cadangan menggunakan `histori.png`.*

Server memberikan cookie acak dan aman untuk mengenali sesi tamu. Setelah memuat ulang halaman di peramban yang sama, kita bisa membuka kembali hasil dan catatan tanpa mengambil ulang data GitHub. Smoke test cloud juga membuat sesi tamu kedua dan memastikan histori awalnya kosong. Dengan demikian, sesi terpisah tidak menerima data sesi pertama hanya karena nama ruang kerjanya sama.

*Kembali ke sesi awal. Pilih Data simulasi dan tanggal manual 1 hingga 7 Januari 2020, lalu jalankan kedua contoh.*

Untuk rentang ini tidak ada commit simulasi. Hasil kosong berbeda dari kegagalan jaringan. Pengguna bisa mengubah periode. Jika cookie hilang atau kedaluwarsa, pengguna kehilangan akses ke histori lamanya.

## 08:10–09:20 · E · Slide 8 · Verifikasi (70 detik)

*Tunjukkan hasil uji otomatis, dashboard desktop/mobile, URL HTTPS, dan batas bukti log CloudWatch.*

Pengujian otomatis mencakup perhitungan SHA, pembacaan halaman GitHub, cache, data kosong, kegagalan salah satu sumber, penyimpanan dan isolasi sesi. Untuk menguji penanganan kuota, kami menggunakan respons GitHub buatan supaya tidak membebani layanan sebenarnya.

Browser Waterfox memeriksa deployment HTTPS pada desktop 1200×900 dan mobile 390×844 CSS pixel. Kami memeriksa analisis langsung dua repositori, rincian kontributor pada layar ponsel, Histori setelah reload, serta catatan Nonkode yang ditambah dan diedit lalu tetap tersimpan. Lima belas tes otomatis, lint, typecheck, build produksi dan smoke HTTPS lulus. Playwright Chromium sebelumnya gagal dimulai karena pembatasan MachPortRendezvous di sandbox macOS.

AWS CLI 2.43.7 terpasang, tetapi profil lokal `academy` tidak tersedia. Karena itu kami menjalankan pemeriksaan STS, validasi template CloudFormation, deployment stack dan smoke test dari CloudShell yang sudah terautentikasi. Stack `fairshare` aktif di us-east-1 pada [endpoint HTTPS ini](https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/). Smoke mengonfirmasi analisis dua repo, cookie HttpOnly/Secure, histori persisten serta sesi kedua yang kosong. Pemeriksaan filter CloudWatch mengembalikan daftar event kosong, jadi kami tidak mengklaim isi log sebagai bukti. Pra-estimasi demo sekitar USD 0,02 per bulan untuk 1.000 request dengan fungsi 256 MB berdurasi rata-rata tiga detik. Beban publik konstan 4 request per detik dengan lima Lambda penuh dapat melampaui USD 64,47 per bulan, sebelum transfer data dan biaya lain. Saldo Academy terakhir yang dilaporkan USD 29; pemilik anggaran menyetujui konfigurasi dengan mengetahui risiko estimasi stres tersebut. Angka billing aktual belum tersedia.

## 09:20–10:00 · E · Slide 9 · Penutup (40 detik)

FairShare membantu tim meninjau dua repositori dengan periode yang sama dan menghitung setiap SHA sekali. Tim juga dapat membahas kegiatan yang anggotanya laporkan sendiri. Jika seseorang tidak terlihat pada tabel GitHub, pertanyaan berikutnya adalah pekerjaan apa yang belum tercatat di sana. Jumlah commit saja tidak bisa menjelaskan jam kerja, mutu hasil, atau keadilan pembagian tugas. Terima kasih.
