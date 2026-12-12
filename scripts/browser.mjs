import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const url=process.env.BASE_URL || 'http://127.0.0.1:4173'
const fixture=process.env.FIXTURE==='1'
const folder='deliverables/screenshots/'+(url.startsWith('https:')?'cloud':'lokal')+(fixture?'-simulasi':'')
await mkdir(folder,{recursive:true})
const browser=await chromium.launch()
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:960},locale:'id-ID'})
  const button=name=>page.getByRole('button',{name})
  const nav=name=>page.locator('nav').getByRole('button',{name,exact:true}).click()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  async function shot(name){
   await page.evaluate(()=>document.fonts.ready)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow '+name)
   await page.screenshot({path:folder+'/'+name+(width===390?'-mobile':'')+'.png',fullPage:true,animations:'disabled'})
  }
  await page.goto(url)
  await page.getByLabel('Data simulasi').waitFor({state:'attached'})
  if(fixture)await page.getByText('Data simulasi',{exact:true}).click()
  await shot('landing')
  await button(/Analisis keduanya/).click()
  await page.getByRole('heading',{name:'Ringkasan kontribusi'}).waitFor()
  assert.equal(await page.getByText('Parsial',{exact:false}).count(),0)
  await shot('dashboard')
  await nav('Nonkode')
  await button('Tambah aktivitas').click()
  await page.locator('input[name=name]').fill('Tim Demo')
  await page.locator('input[name=title]').fill('Menyusun panduan pengguna')
  await page.locator('input[name=hours]').fill('1.5')
  await button('Simpan').click()
  await button(/Ubah Menyusun/).waitFor()
  await shot('nonkode')
  await page.reload()
  await nav('Histori')
  await button(/BaKet.*baket-mobile/i).waitFor()
  await shot('histori')
  await nav('Nonkode')
  await button(/Ubah Menyusun/).click()
  await page.locator('input[name=title]').fill('Revisi panduan')
  await button('Simpan').click()
  page.once('dialog',d=>d.accept())
  await button('Hapus Revisi panduan').click()
  await page.getByText('Belum ada aktivitas').waitFor()
  assert.deepEqual(errors,[])
  console.log('OK',folder,width)
  await page.close()
 }
}finally{await browser.close()}
