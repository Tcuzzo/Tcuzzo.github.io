import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
const read = p => readFileSync(new URL("research/system-three/" + p,import.meta.url),"utf8")
const pages=["index.html","skill-selection.html","ordered-pairs.html","two-card-retrieval.html"]
test("A reader can reach and cite each System Three study", () => {
 const refs = read("README.md").match(/^Cousin, T\. J\./gm) || []
 assert.equal(refs.length,4)
 for(const page of pages){
   const html=read(page)
   const nav=html.match(/<nav class="series-nav"[\s\S]+?<\/nav>/)?.[0] || ""
   assert.equal((nav.match(/aria-current="page"/g)||[]).length,1)
   for(const other of pages)assert.ok(nav.includes('href="'+other+'"'),other)
   for(const field of ["title","author","publication_date","pdf_url"])assert.ok(html.includes('name="citation_'+field+'"'),page+" "+field)
   const link=html.match(/name="citation_pdf_url" content="[^"]*\/([^/"]+\.pdf)"/)[1]
   assert.ok(read(link).startsWith("%PDF-"))
   assert.ok(html.includes('href="'+link+'"'))
   assert.match(html,/href="#study-main"/)
   assert.doesNotMatch(html,/<script\b|<iframe\b|javascript:/i)
 }
})
test("The shared excerpt identifies its denominator and the measured condition",()=>{
 const html=read(pages.at(-1))
 for(const key of ["description","og:description","twitter:description","og:image:alt","twitter:image:alt"]){
   const line=html.split("\n").find(l=>l.includes('="'+key+'"'))
   assert.match(line,/skills alone/i)
   assert.match(line,/20/)
   assert.match(line,/17/)
 }
 assert.match(read(pages[2]),/Next study[^<]*Retrieving two skills/i)
 assert.match(html,/TaskBench/)
 assert.match(html,/Re-Invoke/)
 assert.match(html,/1\.1\.1/)
})
test('All current study bylines use the author’s requested name and credit',()=>{
  for(const page of pages){
    const html=read(page)
    assert.ok(html.includes('name="citation_author" content="Truitt J. Cousin"'))
    assert.ok(html.includes('Cousin, T. J. (2026)'))
    assert.doesNotMatch(html,/Truitt Jermaine/)
  }
})
