"""Buat laporan dari root proyek. Perlu python-docx, Pillow, dan soffice."""
import json
import shutil
import sys
import subprocess
import tempfile
from pathlib import Path
from PIL import Image
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT

meta = Path("docs/identitas.local.json")
if not meta.exists():
    meta = Path("docs/identitas.json")
team = json.loads(meta.read_text())
assert 0 < len(team['anggota']) <= 5
dest = Path('deliverables') if meta.name == 'identitas.json' else Path('.private')
dest.mkdir(exist_ok=True)
shots = Path('deliverables/screenshots/cloud')
d = Document()
d.core_properties.author = 'Kelompok ' + team['kelompok']
d.core_properties.title = 'FairShare dan kontribusi tim perangkat lunak'
s = d.sections[0]
s.page_width, s.page_height = Inches(8.5), Inches(11)
s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Inches(1)
for key, size in [('Normal',12),('Title',19),('Heading 1',15),('Heading 2',13),('Caption',10.5)]:
    style = d.styles[key]
    style.font.name = 'Times New Roman'
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string('000000')
    style.font.bold = key not in ('Caption','Normal')
    style.font.italic = key == 'Caption'
    fmt = style.paragraph_format
    fmt.line_spacing = 1.1
    fmt.space_after = Pt(6)
    fmt.space_before = Pt(0 if key in ('Normal','Title','Caption') else 10)
    for attr in style.element.xpath('./w:rPr/w:rFonts'):
        for k in list(attr.attrib):
            if k.lower().endswith('theme'):
                del attr.attrib[k]
    for border in style.element.xpath('./w:pPr/w:pBdr/w:bottom'):
        border.set(qn('w:val'), 'nil')
head = s.header.paragraphs[0]
head.add_run('KOMPUTASI AWAN                                     FAIRSHARE                                 AWS TERUJI · US-EAST-1').font.size=Pt(10)
head.alignment=1
foot=s.footer.paragraphs[0]
foot.alignment=1
num=OxmlElement('w:fldSimple')
num.set(qn('w:instr'),'PAGE')
foot._p.append(num)
p=d.add_paragraph
def h(title): d.add_heading(title,2)
def page(title):
    x=d.add_heading(title,1)
    x.paragraph_format.page_break_before=True
    x.paragraph_format.space_before=Pt(0)

def table(rows, widths):
    t=d.add_table(rows=0,cols=len(widths))
    t.autofit=False
    for c,w in zip(t.columns,widths):
        c.width=Inches(w)
    edges=OxmlElement('w:tblBorders')
    for edge in ['top','bottom','insideH','insideV','left','right']:
        el=OxmlElement('w:'+edge)
        for k,v in [('val','single'),('sz','5'),('color','D9D9D9')]:
            el.set(qn('w:'+k),v)
        edges.append(el)
    t._tbl.tblPr.append(edges)
    for i,row in enumerate(rows):
        r=t.add_row()
        if not i:
            r._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
        for c,w,v in zip(r.cells,widths,row):
            c.width=Inches(w)
            a=c.paragraphs[0]
            a.paragraph_format.space_before=Pt(4)
            a.paragraph_format.space_after=Pt(4)
            a.paragraph_format.line_spacing=1.05
            run=a.add_run(v)
            run.bold=not i
            run.font.size=Pt(11.5)
            if i%2==0:
                shade=OxmlElement('w:shd')
                shade.set(qn('w:fill'),'E6EAF4' if not i else 'F7F8FC')
                c._tc.get_or_add_tcPr().append(shade)

def figure(path,caption,max_h):
    with Image.open(path) as img:
        w,h=img.size
    pic=p()
    pic.alignment=1
    pic.paragraph_format.keep_with_next=True
    pic.paragraph_format.space_after=Pt(3)
    pic.add_run().add_picture(str(path),width=Inches(min(6.5,max_h*w/h)))
    cap=p(caption,'Caption')
    cap.alignment=1

def ref(label,url):
    para=p()
    para.paragraph_format.space_after=Pt(1)
    link=OxmlElement('w:hyperlink')
    link.set(qn('r:id'),para.part.relate_to(url,RT.HYPERLINK,is_external=True))
    r=para.add_run(label)
    r.font.color.rgb=RGBColor.from_string('3730A3')
    r.font.underline=True
    r.font.size=Pt(11)
    link.append(r._r)
    para._p.append(link)

p('FairShare dan kontribusi tim perangkat lunak','Title')
p(f"Kelompok {team['kelompok']}     Kelas {team['kelas']}     Dosen pengampu {team['dosen']}")
table([['Nama anggota','Nomor Pokok Mahasiswa'],*team['anggota']],[3.5,3])
h('Abstrak')
p('FairShare merangkum aktivitas GitHub lintas repositori dan menyediakan catatan terpisah untuk pekerjaan nonkode. Analisis langsung pada PBP-F-F01/BaKet dan PBP-F-F01/baket-mobile memuat 442 SHA unik, 5 identitas akun GitHub, 26 hari aktif dan 230 merge pada 24 September–22 Desember 2024. Sampel BaKet mencapai batas 300 commit sehingga tidak mewakili keseluruhan riwayat. Lint, typecheck, build, 15 tes otomatis, smoke test HTTPS dan pemeriksaan Waterfox desktop/mobile pada deployment AWS us-east-1 lulus. Profil academy tidak ada pada CLI lokal; provisioning dilakukan dari CloudShell terautentikasi.')
h('1. Latar belakang dan tujuan')
p('Satu tim dapat memelihara aplikasi web dan seluler dalam repositori berbeda. Penjumlahan langsung berisiko menghitung commit yang sama dua kali. Di sisi lain, anggota yang menguji antarmuka atau memandu wawancara pengguna mungkin tidak menghasilkan commit sama sekali.')
p('Tujuan proyek ini adalah menyediakan satu periode pembanding, menghindari hitungan ganda, dan memberi ruang untuk mencatat kegiatan di luar GitHub. Tim dapat memakai hasilnya saat membahas pembagian tugas dengan tetap mempertimbangkan konteks tiap pekerjaan.')
h('2. Ruang lingkup')
p('Studi kasus menggunakan PBP-F-F01/BaKet dan PBP-F-F01/baket-mobile pada cabang main. Akun GitHub dalam analisis tidak menunjukkan keanggotaan kelompok penyusun laporan. Uji simulasi memakai nama akun rekaan dan tidak menggambarkan aktivitas aktual kedua proyek.')

page('3. Arsitektur dan model layanan')
p('FairShare mengikuti model Software as a Service (SaaS). Pengguna membuka aplikasi di peramban tanpa memasang perangkat lunak analitik atau membuat akun. Pengelola menjalankan satu aplikasi untuk beberapa ruang kerja dan mengatur penyimpanan pada sisi server.')
figure(Path('docs/arsitektur.png'),'Gambar 1. Jalur lokal memakai SQLite; layanan AWS di us-east-1 telah dideploy dan diuji.',3.2)
h('Pemilihan teknologi')
p('React menyajikan formulir dan grafik interaktif. Vite menyiapkan berkas statis, sedangkan TypeScript menjaga kesesuaian bentuk data antara tampilan dan API. Modul analitik Node.js yang sama dapat melayani permintaan lokal dan permintaan melalui Lambda.')
p('Pada deployment aktif, API Gateway HTTP API meneruskan HTTPS ke Lambda. Versi payload 2.0 mendukung pertukaran cookie [3]. Satu origin melayani antarmuka dan /api. Lambda memakai LabRole yang tersedia; CloudWatch Logs dikonfigurasi dengan retensi tiga hari. Endpoint publik: https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/.')
h('Penyimpanan dan konsistensi')
p('Node.js membuka SQLite melalui modul node:sqlite [4]. Tabel records memakai pk sebagai kunci, body untuk JSON terkompresi dalam Base64, version untuk mendeteksi perubahan bersamaan, serta expiresAt sebagai batas waktu dalam detik Unix. Server mengabaikan data kedaluwarsa.')
p('Di AWS, SDK JavaScript v3 memakai struktur serupa pada DynamoDB. Penulisan bersyarat memeriksa versi sebelum menyimpan perubahan. Mode sesuai permintaan membebankan biaya baca dan tulis berdasarkan penggunaan [5], sehingga tim tidak perlu memesan kapasitas tetap.')

page('4. Masukan, proses, dan keluaran')
p('Pengguna memasukkan URL repositori publik, misalnya https://github.com/PBP-F-F01/BaKet, atau memilih kedua contoh sekaligus. Untuk repositori umum, periode awal mencakup 30 hari kalender UTC hingga hari ini. Pengguna juga dapat memilih tanggal secara manual.')
h('Periode historis bersama')
p('Server meminta commit terakhir cabang main untuk setiap contoh, mengambil tanggal paling akhir, lalu mundur 89 hari. Kedua batas ikut dihitung. Jika tanggal akhirnya 22 Desember 2024, periode dimulai pada 24 September 2024. Aplikasi memeriksa tanggal sumber saat analisis langsung dan dapat memakai kembali data yang masih segar selama 15 menit.')
h('Pengambilan dan atribusi')
p('Setelah memeriksa URL, server hanya meminta metadata dan daftar commit dari api.github.com [1]. Server memproses repositori secara berurutan dan membaca hingga tiga halaman yang masing-masing memuat maksimal 100 commit [2]. Tautan halaman berikutnya setelah batas ini memicu peringatan sampel terpotong. Jika hanya satu sumber berhasil, dasbor menandai hasil parsial.')
p('Tanggal berasal dari waktu committer dalam UTC. Sistem memakai ID akun author untuk menyatukan akun lintas repositori. Setiap SHA tanpa akun tetap terpisah. Commit dengan lebih dari satu induk termasuk merge. Sistem tidak menyimpan alamat surel maupun isi kode.')
h('Sampel publik dan pembanding simulasi')
p('Pada sinkronisasi GitHub tanggal 12 Desember 2026 UTC, BaKet memuat 300 commit dan tanda sampelnya menunjukkan bahwa halaman berikutnya tersedia. baket-mobile memuat 142 commit tanpa pemotongan. Gabungan aplikasi menampilkan 442 SHA unik, 5 identitas akun GitHub, 26 hari aktif dan 230 merge. Angka akun tidak menunjukkan siapa yang menjadi anggota kelompok penyusun. Tabel berikut memisahkan hasil langsung dari fixture simulasi yang dipakai untuk menguji deduplikasi.')
table([['Sumber','Perhitungan dan cakupan'],['GitHub langsung: BaKet','300 commit tersimpan. Sampel mencapai batas 300 dan terpotong.'],['GitHub langsung: baket-mobile','142 commit tersimpan. Sampel tidak terpotong.'],['Gabungan langsung','442 SHA unik dalam periode 24 September–22 Desember 2024 UTC. Terdapat 5 akun, 26 hari aktif dan 230 merge.'],['Fixture pengujian','164 + 103 commit dengan satu SHA bersama = 266 SHA unik. Akun rekaan rimba memiliki 78/266 atau 29,3%.']],[1.85,4.65])

if all((shots/(f+'.png')).exists() for f in ['dashboard-desktop','dashboard-mobile','nonkode','histori']):
    page('5. Antarmuka pada deployment AWS')
    figure(shots/'dashboard-desktop.png','Gambar 2. Dasbor HTTPS pada desktop memuat analisis langsung. BaKet mencapai batas sampel 300; baket-mobile memuat 142 commit.',5.2)
    page('6. Persistensi dan catatan nonkode')
    figure(shots/'nonkode.png','Gambar 3. CRUD dan persistensi cloud diuji pada entri sintetis anonim “Demo Kelas · Uji tampilan cloud” sebesar 1,5 jam, bukan kontribusi anggota kelompok.',3.4)
    figure(shots/'histori.png','Gambar 4. Histori analisis tetap tersedia setelah memuat ulang sesi yang sama.',3.4)
    page('Tampilan pada viewport ponsel')
    figure(shots/'dashboard-mobile.png','Gambar 5. Dasbor deployment pada viewport ponsel 390 × 844 CSS pixel, tangkapan DPR 2.',7.15)
else:
    page('5. Antarmuka dan alur penggunaan')
    p('Tangkapan layar deployment belum lengkap. Uraian berikut menjelaskan alur yang diverifikasi melalui browser.')
    h('Analisis dua repositori')
    p('Pada halaman awal, pilihan Analisis keduanya menjalankan analisis gabungan. Jika tanpa jaringan, pengguna mengaktifkan Data simulasi sebelum memulai. Dasbor memberi label khusus pada hasil simulasi. Tab tiap repositori memperlihatkan ukuran sampel sebelum pengguna beralih ke Gabungan.')
    h('6. Catatan dan histori')
    p('Ruang kerja menampung hasil analisis dan laporan mandiri. Pengguna dapat membuka hasil lama dari histori tanpa perlu menjalankan permintaan GitHub baru.')

    p('Laporan pengujian otomatis mencantumkan hasil handler dan isolasi sesi. Pemeriksaan browser Waterfox juga mencakup desktop dan viewport mobile sempit: analisis langsung dua repositori, catatan Nonkode, Histori setelah memuat ulang, serta rincian kontributor dalam kartu pada ponsel.')

page('7. Isolasi ruang kerja dan hasil pengujian')
p('Server membuat sesi acak dan memakai cookie HttpOnly serta SameSite. Pada HTTPS di AWS, atribut Secure membatasi pengiriman cookie. Setiap perubahan memerlukan header X-FairShare. Server memilih data ruang kerja berdasarkan sesi. Cache bersama hanya memuat data publik. Jika pengguna kehilangan cookie, akses ke histori lama turut hilang.')
p('Formulir pekerjaan nonkode mencatat nama, tanggal, kategori, durasi dan judul aktivitas. Pengguna dapat memperbarui atau menghapus laporan setelah memeriksanya. Rekap jam per orang dan per kategori berdiri sendiri. Pengguna sebaiknya menghindari informasi sensitif.')
table([['Skenario','Hasil dan cakupan'],['Gabungan simulasi','Lulus. Satu SHA bersama dihitung sekali. Puncak harian mencapai 10 commit pada 4 Desember 2024.'],['Periode kosong','Rentang 1–7 Januari 2020 menghasilkan nol commit simulasi.'],*json.loads(Path('docs/pengujian.json').read_text())],[1.6,4.9])
page('8. Keterbatasan dan kesimpulan')
p('Simulasi mengonfirmasi bahwa sistem dapat menghitung SHA lintas repositori tanpa menggandakan total. Batas halaman dapat mengecilkan jumlah yang teramati. Anggota yang tidak muncul tetap mungkin bekerja. Frekuensi commit tidak mengukur durasi, mutu pekerjaan, atau keadilan.')
h('Pra-estimasi AWS di us-east-1')
p('Estimasi berikut memakai harga publik AWS untuk HTTP API, Lambda, DynamoDB, S3 dan CloudWatch [6]–[10], tanpa mengandalkan kredit atau Free Tier. Skenario demo mengasumsikan 1.000 panggilan HTTP API per bulan, Lambda 256 MB dengan waktu rata-rata 3 detik, sekitar 1.000 unit baca dan tulis DynamoDB, paket 100 MB disimpan 7 hari, log 10 MB dan transfer keluar 10 MB. Perkiraannya sekitar USD 0,02 untuk sebulan. Angka aktual bergantung pada durasi fungsi, ukuran respons, log dan tarif akun.')
table([['Skenario','Asumsi dan biaya terhitung'],['Demo kelas','1.000 request API: USD 0,001; Lambda requests dan 750 GB-second: sekitar USD 0,013; 1.000 baca dan tulis: USD 0,001; S3, log dan transfer kecil. Total kira-kira USD 0,02/bulan.'],['Lalu lintas publik terus-menerus','API Gateway 4 request/detik selama 30 hari: 10,368 juta request atau USD 10,37. Lima eksekusi Lambda 256 MB yang berjalan penuh 26 detik: USD 54 durasi dan sekitar USD 0,10 request. Subtotal lebih dari USD 64,47/bulan, sebelum transfer data, DynamoDB dan log.']],[1.65,4.85])
p('Skenario lalu lintas terus-menerus dapat melampaui saldo lab USD 29. Throttling membatasi laju, tetapi tidak menetapkan batas tagihan total. Pemilik anggaran menyetujui deployment dengan mengetahui estimasi tersebut; ini bukan data billing aktual atau batas biaya. Stack membatasi API hingga 4 permintaan per detik dengan burst 10 dan maksimal 5 eksekusi Lambda bersamaan. Paket pada S3 privat kedaluwarsa setelah 7 hari; log memiliki retensi 3 hari. Filter log mengembalikan daftar event kosong saat diperiksa. Menghapus stack berisiko menghilangkan data.')
h('Referensi resmi')
for label,url in [
    ('[1] GitHub. REST API endpoints for commits.','https://docs.github.com/en/rest/commits/commits'),
    ('[2] GitHub. Using pagination in the REST API.','https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api'),
    ('[3] AWS. Create AWS Lambda proxy integrations for HTTP APIs in API Gateway.','https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html'),
    ('[4] Node.js. SQLite, Class DatabaseSync.','https://nodejs.org/api/sqlite.html'),
    ('[5] AWS. DynamoDB on-demand capacity mode.','https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html'),
    ('[6] AWS. API Gateway pricing.','https://aws.amazon.com/api-gateway/pricing/'),
    ('[7] AWS. Lambda pricing.','https://aws.amazon.com/lambda/pricing/'),
    ('[8] AWS. DynamoDB pricing.','https://aws.amazon.com/dynamodb/pricing/'),
    ('[9] AWS. S3 pricing.','https://aws.amazon.com/s3/pricing/'),
    ('[10] AWS. CloudWatch pricing.','https://aws.amazon.com/cloudwatch/pricing/')]:
    ref(label,url)
file=dest/'Laporan-FairShare.docx'
d.save(file)
if shutil.which('soffice'):
    with tempfile.TemporaryDirectory() as directory:
        subprocess.run(['soffice','-env:UserInstallation='+Path(directory).as_uri(),'--headless','--convert-to','pdf','--outdir',str(dest),str(file)],check=True)
elif sys.platform == 'darwin' and shutil.which('osascript'):
    def apple_string(value):
        return '"' + str(value).replace('\\','\\\\').replace('"','\\"') + '"'
    script = '\n'.join([
        'tell application "Pages"',
        'activate',
        f'set reportDoc to open POSIX file {apple_string(file.resolve())}',
        f'export reportDoc to POSIX file {apple_string((dest / "Laporan-FairShare.pdf").resolve())} as PDF',
        'close reportDoc saving no',
        'end tell',
    ])
    subprocess.run(['osascript','-e',script],check=True)
else:
    raise RuntimeError('PDF export requires LibreOffice (soffice) or Apple Pages on macOS.')
