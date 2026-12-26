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
  for (const t of ['Army veteran','Phi Theta Kappa','Truitt Jermaine Cousin','prior approval','MIT','proposed','research/system-three/two-card-retrieval.html'])assert.ok(h.includes(t),t)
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
