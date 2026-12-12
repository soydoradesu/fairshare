import {Presentation, PresentationFile, addMermaidDiagramToSlide} from '@oai/artifact-tool'
import {existsSync,readFileSync,copyFileSync,mkdirSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
const helpers=process.env.SKILL_DIR+'/container_tools/'
const {defineLayoutSlot,fillLayoutSlot,addSlideNumber}=await import(helpers+'native_layout_slots.mjs')
const {makeSpeakerNotesParagraphs,finalizePresentation}=await import(helpers+'artifact_tool_utils.mjs')
const root=mkdtempSync(path.join(tmpdir(),'fairshare-slides-'))
const privateMode=existsSync('docs/identitas.local.json')
const team=JSON.parse(readFileSync(privateMode?'docs/identitas.local.json':'docs/identitas.json'))
if(team.anggota.length>5) throw new Error('Maksimal lima anggota')
const cues=readFileSync('deliverables/Naskah-FairShare.md','utf8').split(/^## /m).slice(1).map(s=>s.trim().split('\n\n'))
const pres=Presentation.create({slideSize:{width:1280,height:720}})
const ink='#151C3A', purple='#5144D7', white='#FFFFFF', slate='#38425B'
const fontPolicy={basis:'design',families:['Arial']}
const box=(left,top,width,height)=>({left,top,width,height})
const style=(n,color=slate,bold=false)=>({typeface:'Arial',fontSize:n+'pt',color,bold,insets:0,verticalAlignment:'top',autoFit:'none',wrap:'square'})
const master=pres.masters.add('FairShare')
const layout=pres.layouts.add('Materi')
layout.setParentLayoutId(master.id)
const title=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:box(64,48,1152,80),style:style(33,ink,true)})
addSlideNumber(master,{position:box(1170,657,50,30),style:{...style(12,slate),alignment:'right'}})
function text(s,value,position,pt=21,color=slate,bold=false,name='Teks'){
  const t=s.shapes.add({name,geometry:'textbox',position,fill:'none',line:{fill:'none',width:0}})
  t.text=value
  t.text.style=style(pt,color,bold)
}
let index=0
function slide(label,sources=[]){
  const s=pres.slides.add(label?{layoutId:layout.id}:{})
  s.background.fill=label?'#FAFAFE':ink
  if(label)fillLayoutSlot(s,title,label)
  s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:cues[index++],sources})
  return s
}
function rows(s,data,y=177,step=143){
  data.forEach(([key,value],i)=>{
    text(s,key,box(64,y+i*step,348,105),23,purple,true)
    text(s,value,box(428,y+i*step,780,112),21,slate)
  })
}
function big(s,metric,unit,explain,extra){
  text(s,metric,box(64,180,520,165),94,purple,true)
  text(s,unit,box(68,355,500,120),28,ink,true)
  text(s,explain,box(599,195,595,175),24,ink,true)
  text(s,extra,box(599,394,595,185),21)
}
let s=slide(null,['docs/identitas.json','Laporan FairShare, bagian 1'])
text(s,'FairShare',box(70,88,1130,125),76,white,true,'Title')
text(s,'Aktivitas GitHub dan pekerjaan nonkode dalam satu tim',box(72,229,1140,95),28,'#DBD8FF',false,'Subtitle')
text(s,'Komputasi Awan     Kelompok '+team.kelompok+'     Kelas '+team.kelas,box(74,365,1100,54),20,white,true)
text(s,'Dosen pengampu '+team.dosen,box(74,428,1100,50),17,'#DBD8FF')
text(s,team.anggota.map(a=>a.join('   ')).join('\n'),box(74,486,1100,193),17,white)
s=slide('Apa yang bisa kita pelajari dari commit?',['server/analytics.ts','src/Entries.tsx'])
rows(s,[['Dua repositori','Tim mengembangkan aplikasi web dan seluler. Satu commit bisa muncul di kedua repositori.'],['Satu identitas commit','FairShare mengenali commit yang sama melalui SHA dan mencocokkan akun melalui ID pengguna GitHub.'],['Pekerjaan nonkode','Anggota dapat mencatat waktu pengujian atau riset yang tidak menghasilkan commit.']])
s=slide('Jalur lokal dan deployment AWS',['docs/arsitektur.mmd','infra/stack.yml','https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html'])
await addMermaidDiagramToSlide(s,{code:readFileSync('docs/arsitektur.mmd','utf8'),position:box(52,125,1160,460)})
text(s,'Stack HTTPS di us-east-1 telah dideploy dan diuji.',box(64,612,1140,53),17)
s=slide('Periode yang sama untuk dua repositori',['server/github.ts','https://docs.github.com/en/rest/commits/commits','src/Landing.tsx'])
big(s,'90','hari kalender UTC','FairShare memeriksa cabang main pada PBP-F-F01/BaKet dan PBP-F-F01/baket-mobile.','Tanggal commit terakhir yang paling baru menjadi akhir periode bersama. Pengguna juga bisa memilih tanggal secara manual.')
s=slide('Sampel GitHub langsung berisi 442 SHA unik',['server/github.ts','fairshare.sqlite, sinkronisasi lokal 12 Desember 2026 UTC','PBP-F-F01/BaKet','PBP-F-F01/baket-mobile'])
big(s,'442','SHA unik dalam gabungan langsung','BaKet memuat 300 commit dan sampel mencapai batas. baket-mobile memuat 142 commit tanpa pemotongan.','Hasil mencakup 5 identitas akun GitHub, 26 hari aktif dan 230 merge. Identitas akun tidak menunjukkan keanggotaan kelompok penyusun.')
text(s,'Periode bersama: 24 September hingga 22 Desember 2024 UTC. Fixture terpisah menguji satu SHA ganda: 164 + 103 − 1 = 266.',box(64,623,1140,48),15)
s=slide('Catatan pengujian sebagai laporan mandiri',['src/Entries.tsx','deliverables/Naskah-FairShare.md, 05:40–06:55'])
big(s,'1,5','jam pengujian','Demo Kelas mengoreksi catatan uji tampilan cloud dari satu jam menjadi satu setengah jam.','Durasi baru muncul pada rekap Demo Kelas dan kategori Pengujian. Koreksi ini tidak mengubah jumlah commit.')
s=slide('Setiap sesi memiliki ruang kerja sendiri',['server/api.ts','server/api.test.ts, isolasi dua sesi, CRUD, histori dan muat ulang'])
rows(s,[['Sesi A','Setelah membaca ulang data, sesi A masih memiliki hasil analisis 266 commit simulasi dan dua jam kegiatan riset.'],['Sesi B','Sesi B menerima HTTP 404 saat mencoba mengubah atau menghapus catatan sesi A. Histori sesi B tetap kosong.'],['Batas akses','Server mengenali sesi melalui cookie. Jika cookie hilang atau kedaluwarsa, pengguna kehilangan akses ke histori.']])
s=slide('Verifikasi deployment dan batas biaya',['server/analytics.test.ts','server/api.test.ts','docs/pengujian.json','infra/stack.yml','https://fhf9n06rxb.execute-api.us-east-1.amazonaws.com/','AWS Pricing Calculator rates: API Gateway, Lambda, DynamoDB'])
rows(s,[['Uji aplikasi','15 tes, lint, typecheck, build dan smoke HTTPS lulus. Waterfox menguji desktop/mobile, Histori, analisis GitHub dan CRUD Nonkode.'],['Data langsung','442 SHA unik; BaKet mencapai batas 300, baket-mobile 142. Ada 5 akun, 26 hari aktif dan 230 merge.'],['AWS dan biaya','Stack aktif di us-east-1. Demo sekitar USD 0,02/bulan; stres 4 RPS dan lima Lambda penuh dapat melampaui USD 64,47. Saldo terakhir USD 29; pemilik menyetujui provisioning.']])
s=slide('Cara membaca hasil bersama tim',['Laporan FairShare, bagian 8'])
text(s,'Pekerjaan apa yang belum terlihat di GitHub?',box(63,190,1150,210),49,purple,true)
text(s,'Tim dapat membandingkan tren commit dengan catatan kegiatan. Frekuensi commit saja tidak menjelaskan durasi, mutu hasil, atau keadilan pembagian tugas.',box(65,442,1090,180),24,ink)
const candidatePath=root+'/draft.pptx'
mkdirSync(root+'/export')
const finalPath=root+'/export/final.pptx'
await (await PresentationFile.exportPptx(pres)).save(candidatePath)
console.log(root)
await finalizePresentation({workspaceDir:root,candidatePath,finalPath,pythonExecutable:process.env.RUNTIME_PYTHON,integrityValidatorPath:helpers+'inspect_presentation_package_integrity.py',layoutValidatorPath:helpers+'inspect_presentation_layout_geometry.py',layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],fontPolicy,verifyArtifactToolImport:true,receiptPath:root+'/checks.json'})
const dest=privateMode?'.private':'deliverables'
mkdirSync(dest,{recursive:true})
copyFileSync(finalPath,dest+'/Presentasi-FairShare.pptx')
