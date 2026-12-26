import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
const read = p => readFileSync(new URL(p,import.meta.url),'utf8')
test('People can find the builder, active release, partnership path and contributor boundary',()=>{
  const h=read('index.html'),a=read('hydra/index.html')
  for (const id of ['partnerships','builder']){
    assert.equal(h.split('id="'+id+'"').length,2)
    assert.ok(a.includes('href="../#'+id+'"'))
  }
  for (const t of ['Army veteran','Phi Theta Kappa','Truitt J. Cousin','prior approval','MIT','proposed','research/system-three/two-card-retrieval.html'])assert.ok(h.includes(t),t)
  assert.ok(a.indexOf('/QUICKSTART.md') < a.indexOf('id="what"'))
  assert.ok(a.includes('MIT-licensed') && a.includes('proposed'))
  for(const doc of [h,a,read('research/index.html')]){
    const ids=[...doc.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
    assert.equal(ids.length,new Set(ids).size)
    for(const m of doc.matchAll(/\shref="#([^"]+)"/g)) assert.ok(ids.includes(m[1]),m[1])
    assert.doesNotMatch(doc,/<script\b|<iframe\b|<form\b|file:\/\/|javascript:|\/mnt\/|192\.168\./i)
  }
})
test('The series uses the same descriptive titles in both directories',()=>{
  const a=read('index.html').split('<ol class="study-trail">')[1].split('</ol>')[0],b=read('research/index.html').split('class="paper-nav">')[1].split('</nav>')[0]
  const labels=s=>[...s.matchAll(/<a [^>]*href="(?:research\/)?system-three\/[^"]*"[^>]*>([^<]+)<\/a>/g)].slice(0,4).map(m=>m[1])
  assert.equal(labels(a).length,4)
  assert.deepEqual(labels(a),labels(b))
})
test('The builder portrait uses the complete original aspect ratio and no EXIF or XMP metadata',()=>{
 const h=read('index.html').split('id="builder"')[1].split('</section>')[0]
 assert.match(h,/src="assets\/truitt-cousin-ptk.webp"[^>]+width="1536" height="2048"/)
 assert.ok(h.includes('Phi Theta Kappa'))
 const b=readFileSync(new URL('assets/truitt-cousin-ptk.webp',import.meta.url))
 assert.equal(b.toString('ascii',8,12),'WEBP')
 assert.equal(b.length,8+b.readUInt32LE(4))
 assert.equal(b.readUIntLE(24,3)+1,1536)
 assert.equal(b.readUIntLE(27,3)+1,2048)
 for(let i=12;i<b.length;){
   const chunk=b.toString('ascii',i,i+4)
   assert.ok(['VP8X','ICCP','VP8 ','VP8L','ALPH'].includes(chunk),chunk)
   let n=b.readUInt32LE(i+4)
   i+=8+n+(n&1)
   assert.ok(i<=b.length)
 }
})
test('Personal authorship is separate from employment and education',()=>{
 const h=read('index.html')
 assert.ok(h.includes('I don’t speak for my employer, any school or Phi Theta Kappa'))
 assert.ok(h.includes('https://www.linkedin.com/in/truitt-cousin-98153b375/'))
 assert.ok(!h.includes('linkedin.com/search/'))
 for(const p of ['index','ordered-pairs','skill-selection','two-card-retrieval']){
   const s=read('research/system-three/'+p+'.html')
   assert.ok(s.includes('independently of his employer and the schools he attended'))
   assert.doesNotMatch(s,/Cousin<\/strong>Architect/)
 }
})
