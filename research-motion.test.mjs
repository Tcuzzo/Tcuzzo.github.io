import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = p=>readFileSync(new URL(p,import.meta.url),'utf8')
test('Study directory, existing maps and bounded user-controlled motion',()=>{
 const h=read('index.html')
 const paper=read('research/index.html')
 for (const path of ['index','skill-selection','ordered-pairs','two-card-retrieval']) assert.ok(h.includes('research/system-three/'+path+'.html'))
 assert.equal((paper.match(/<figure>/g)||[]).length,25)
 assert.match(paper,/id="november-routing"/)
 assert.match(paper,/id="meet-the-human"/)
 assert.match(h,/assets\/reflex-seam-light\.svg/)
 assert.match(h,/class="reflex-motion"/)
 assert.match(h,/type="checkbox"/)
 assert.match(h,/reflex-motion\.css/)
 const css=read('reflex-motion.css')
 assert.match(css,/prefers-reduced-motion: reduce/)
 assert.match(css,/animation-play-state:/)
 assert.doesNotMatch(css,/@import|url\(\s*["']?https?:/i)
 assert.doesNotMatch(h+paper,/<script\b|<iframe\b|<form\b|javascript:|192\.168\.|\/mnt\/|(?:^|[^a-z])SAP\b/i)
})
