import assert from 'node:assert/strict'
const url=process.argv[2]||'http://127.0.0.1:4173'
const home=await fetch(url)
assert.match(home.headers.get('content-type'),/text\/html/)
const src=(await home.text()).match(/src="(\/assets\/[^"]+\.js)"/)[1]
assert.match((await fetch(url+src)).headers.get('content-type'),/javascript/)
const state=()=>fetch(url+'/api/state')
const a=await state()
const cookie=a.headers.get('set-cookie')
assert.match(cookie,/HttpOnly/i)
if(url.startsWith('https:'))assert.match(cookie,/; Secure/i)
const headers={cookie:cookie.split(';')[0],origin:url,'X-FairShare':'1','content-type':'application/json'}
const urls=['BaKet','baket-mobile'].map(x=>'https://github.com/PBP-F-F01/'+x)
const response=await fetch(url+'/api/analyze',{method:'POST',headers,body:JSON.stringify({urls,fixture:process.env.FIXTURE==='1'})})
assert.equal(response.status,200)
const [report]=(await response.json()).history
assert.equal(report.repos.length,2)
assert.ok(report.repos.every(r=>!r.error&&r.stats.total>0))
assert.equal((await (await fetch(url+'/api/state',{headers})).json()).history[0].id,report.id)
assert.equal((await (await state()).json()).history.length,0)
console.log('OK',report.fixture?'simulasi':'GitHub',report.start,report.end,report.repos.map(r=>r.stats.total),report.combined.total)
