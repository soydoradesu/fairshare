# FairShare dalam 10 menit

**Durasi total 600 detik.** Waktu mencakup perpindahan tampilan dan interaksi langsung. Satu orang dapat membawakan semua bagian. Untuk lima pembicara, bagi peran menurut huruf A–E. Gunakan nama dan NPM dari metadata kelompok saat sudah lengkap.

**Persiapan rekaman 20 Desember 2026, WIB.** Deployment AWS belum dilakukan. Gunakan aplikasi lokal dengan data GitHub historis atau tangkapan layar di `deliverables/screenshots/lokal`. Jangan menyebut bukti lokal sebagai deployment cloud. Tutup notifikasi dan hindari memperlihatkan identitas atau kredensial akun AWS.

## 00:00–00:40 · A · Slide 1 · Pembukaan (40 detik)

Selamat datang. Kami akan memperagakan FairShare untuk tugas Komputasi Awan. Bayangkan satu tim yang mengembangkan situs web sekaligus aplikasi seluler. Bagaimana cara membaca aktivitas anggota yang bekerja di kedua repositori itu? Lalu bagaimana dengan rekan yang mewawancarai pengguna atau menyusun skenario pengujian? Kami akan membuka dua repositori dalam satu ruang kerja dan menunjukkan bagaimana tim dapat membahas kedua jenis kontribusi secara terpisah.

## 00:40–01:40 · A · Slide 2 · Cakupan (60 detik)

Satu commit bisa muncul di lebih dari satu repositori. Jika kita langsung menjumlahkan total keduanya, ada risiko menghitung pekerjaan yang sama dua kali. FairShare memakai SHA sebagai identitas commit. Untuk mengenali akun di kedua repositori, kami menggunakan ID pengguna GitHub. Bot memiliki kategori sendiri. Kalau GitHub tidak menghubungkan penulis dengan sebuah akun, kami tidak mencoba menebak orangnya dari nama.

Sekarang perhatikan aktivitas pengujian. Satu jam mencoba formulir belum tentu menghasilkan perubahan kode. Karena itu, pengguna bisa mencatatnya sebagai laporan mandiri. Angka commit dan jumlah jam punya satuan serta sumber yang berbeda. Kami mempertahankan keduanya sebagai informasi terpisah.

## 01:40–02:55 · B · Slide 3 · Arsitektur (75 detik)

*Tunjukkan jalur lokal dan garis putus-putus di diagram.*

Pengguna hanya memerlukan peramban untuk membuka tampilan React. Pada mode lokal, Node.js melayani antarmuka dan permintaan API. Sistem menyimpan data di SQLite. Ketika pengguna memasukkan alamat repositori, server memeriksa format URL dan hanya meminta metadata serta daftar commit dari API GitHub. Server tidak menjalankan kode dari repositori.

Pada rancangan AWS, satu alamat HTTPS di API Gateway melayani antarmuka dan API. Lambda menjalankan logika analitik yang sama. DynamoDB menyimpan data ruang kerja dan cache pada kunci terpisah. CloudWatch menampung log operasional. Kami memilih rancangan ini agar tidak perlu memelihara mesin virtual yang terus berjalan. Penggunaan layanan tetap dapat menimbulkan biaya, sehingga tim memeriksa saldo lab dan membatasi permintaan sebelum demonstrasi.

## 02:55–04:15 · C · Slide 4 · Demo langsung (80 detik)

*Buka aplikasi lokal, beri nama ruang kerja “Demo kelas”, lalu tunjukkan tombol BaKet dan baket-mobile. Cadangan menggunakan landing.png.*

Di sini kita bisa menempelkan URL repositori publik. Untuk repositori umum, sistem memakai 30 hari terakhir. Hari ini kita memilih dua contoh dari PBP-F-F01. Kita gunakan tombol Analisis keduanya, sehingga FairShare memproses BaKet dan baket-mobile secara berurutan.

*Hasil GitHub langsung tersimpan pada cache lokal. Jika koneksi API tidak tersedia saat rekaman, tunjukkan dashboard.png dan jelaskan bahwa tangkapan tersebut berasal dari sinkronisasi asli sebelumnya. Jangan menggantinya dengan angka fixture tanpa menyebut simulasi.*

Perhatikan tanggal awal dan akhir. Sistem membaca commit terakhir pada cabang main, memilih tanggal yang paling akhir, kemudian menghitung mundur 89 hari agar kedua batas masuk dalam 90 hari kalender UTC. Dengan cara ini kita bisa meninjau proyek historis pada periode yang sama. Kotak tanggal manual memungkinkan kita menguji periode lain.

## 04:15–05:40 · C · Slide 5 · Hasil (85 detik)

*Buka setiap tab lalu kembali ke Gabungan. Sebutkan nilai dan batas sampel yang tampil. Cadangan menggunakan dashboard.png.*

Sinkronisasi lokal dari GitHub pada 12 Desember 2026 memuat 300 commit BaKet dan 142 commit baket-mobile. Sampel BaKet mencapai batas 300 dan terpotong. Gabungan menampilkan 442 SHA unik, 5 identitas akun GitHub, 26 hari aktif dan 230 merge pada 24 September hingga 22 Desember 2024 UTC. Angka akun ini tidak menunjukkan siapa yang menjadi anggota kelompok penyusun.

Uji otomatis memakai fixture terpisah dengan 164 commit web dan 103 commit seluler. Satu SHA muncul di kedua sisi sehingga total uniknya 266. Akun rekaan rimba memiliki 78 commit atau 29,3 persen. Hasil itu hanya menunjukkan bahwa deduplikasi bekerja; angka tersebut bukan data GitHub asli.

Tabel kontributor memakai seluruh SHA unik sebagai penyebut, termasuk bot dan commit tanpa akun terhubung. Dua ratus tiga puluh merge sudah masuk ke total 442. Jadi, persentase menjelaskan bagian dari sampel yang tercatat pada sebuah akun. Angka itu tidak mengukur jam kerja, mutu kontribusi, ataupun siapa yang sebenarnya mengerjakan tugas dalam kelompok.

## 05:40–06:55 · D · Slide 6 · Pekerjaan nonkode (75 detik)

*Buka Kontribusi nonkode, pilih Tambah aktivitas. Cadangan menggunakan nonkode.png.*

Saya masukkan nama contoh “Sari”, judul “Uji navigasi seluler”, kategori Pengujian, tanggal hari ini, dan durasi satu jam. Sesudah saya simpan, lihat rekap per orang dan kategori. Sekarang saya ubah durasinya menjadi satu setengah jam. Perhatikan bahwa kedua rekap berubah, sementara jumlah commit pada histori tidak berubah.

*Tambahkan satu catatan percobaan lain. Pilih hapus, batalkan sekali, lalu konfirmasikan penghapusan catatan percobaan.*

Pengguna dapat mengoreksi catatan yang keliru. Setiap isian merupakan laporan mandiri. Gunakan nama panggilan dan hindari informasi sensitif. Ringkasan jam ini mencakup catatan di ruang kerja, terlepas dari periode analisis GitHub yang sedang kita buka.

## 06:55–08:10 · D · Slide 7 · Sesi dan histori (75 detik)

*Muat ulang, buka Histori, pilih hasil gabungan. Buka jendela privat baru tanpa sesi sebelum demonstrasi. Cadangan menggunakan histori.png.*

Server memberikan cookie acak untuk mengenali sesi tamu. Setelah memuat ulang halaman di peramban yang sama, kita bisa membuka kembali hasil tanpa mengambil ulang data dari GitHub. Sekarang bandingkan dengan jendela privat. Di sesi baru, periksa bahwa histori dan catatan Sari tidak terlihat. Memberi ruang kerja nama yang sama juga tidak memberikan akses ke data sesi pertama.

*Kembali ke sesi awal. Pilih Data simulasi dan tanggal manual 1 hingga 7 Januari 2020, lalu jalankan kedua contoh.*

Untuk rentang ini tidak ada commit simulasi. Hasil kosong berbeda dari kegagalan jaringan. Pengguna bisa mengubah periode. Jika cookie hilang atau kedaluwarsa, pengguna kehilangan akses ke histori lamanya.

## 08:10–09:20 · E · Slide 8 · Verifikasi (70 detik)

*Tunjukkan hasil uji otomatis, tangkapan desktop/mobile dan bukti sinkronisasi lokal. Jangan mengklaim URL HTTPS atau log CloudWatch karena deployment belum dilakukan.*

Pengujian lokal mencakup perhitungan SHA, pembacaan halaman GitHub, cache, data kosong, dan kegagalan salah satu sumber. Pengujian API juga memeriksa bahwa sesi lain tidak bisa mengubah catatan kita. Untuk menguji penanganan kuota, kami menggunakan respons GitHub buatan supaya tidak membebani layanan sebenarnya.

Server lokal berhasil membaca dua repositori langsung dari GitHub. Browser Waterfox memeriksa tampilan desktop dan mobile, catatan Nonkode, Histori setelah reload dan rincian kontributor pada kartu mobile. Lima belas tes otomatis, lint, typecheck dan build lulus. Playwright Chromium gagal dimulai karena pembatasan MachPortRendezvous pada sandbox macOS.

AWS CLI 2.43.7 sudah terpasang, tetapi profil `academy` belum terlihat pada konfigurasi CLI. Karena itu STS, validasi CloudFormation melalui AWS, endpoint publik dan persistensi DynamoDB belum teruji. Estimasi demo sekitar USD 0,02 per bulan untuk 1.000 request dengan fungsi 256 MB berdurasi rata-rata tiga detik. Beban publik konstan 4 request per detik dengan lima Lambda penuh dapat melampaui USD 64 per bulan, sebelum transfer data dan biaya lain. Saldo lab terakhir yang dilaporkan adalah USD 29. Deployment memerlukan persetujuan biaya dan profil Academy yang dapat diakses.

## 09:20–10:00 · E · Slide 9 · Penutup (40 detik)

FairShare membantu tim meninjau dua repositori dengan periode yang sama dan menghitung setiap SHA sekali. Tim juga dapat membahas kegiatan yang anggotanya laporkan sendiri. Jika seseorang tidak terlihat pada tabel GitHub, pertanyaan berikutnya adalah pekerjaan apa yang belum tercatat di sana. Jumlah commit saja tidak bisa menjelaskan jam kerja, mutu hasil, atau keadilan pembagian tugas. Terima kasih.
