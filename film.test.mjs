import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = p => readFileSync(new URL(p, import.meta.url))

test('The silent introduction stays under 3 MiB and supports progressive playback', () => {
  const mp4 = read('assets/backs-hero.mp4')
  assert.ok(mp4.length < 3 * 1024 * 1024)
  const boxes = []
  let pos = 0
  while (pos < mp4.length) {
    const size = mp4.readUInt32BE(pos)
    assert.ok(size >= 8 && pos + size <= mp4.length)
    boxes.push(mp4.toString('ascii', pos + 4, pos + 8))
    pos += size
  }
  assert.equal(boxes[0], 'ftyp')
  assert.ok(boxes.includes('moov') && boxes.indexOf('moov') < boxes.indexOf('mdat'))
  assert.ok(mp4.includes('vide') && mp4.includes('avc1'))
  assert.ok(!mp4.includes('soun'))
  const poster = read('assets/backs-film-poster.webp')
  assert.equal(poster.toString('ascii', 8, 12), 'WEBP')
  assert.ok(poster.length < 160 * 1024)
})
test('Viewers choose when to play, read an equivalent example or download the MP4', () => {
  const html = read('index.html').toString()
  const film = html.split('id="film"')[1].split('</figure>')[0]
  assert.doesNotMatch(film, /autoplay|\bloop\b|<script|<iframe/)
  assert.match(film, /controls muted playsinline preload="none"/)
  assert.ok(film.includes('aria-describedby="film-text"'))
  assert.ok(film.includes('id="film-text"') && film.includes('silent example'))
  assert.ok(film.includes('poster="assets/backs-film-poster.webp"'))
  assert.ok(film.includes('href="assets/backs-hero.mp4" download='))
  assert.ok(film.includes('datetime="PT28S"'))
})

test('Film download size is displayed in decimal MB to one decimal place', () => {
  const html = read('index.html').toString()
  const size = (read('assets/backs-hero.mp4').length / 1_000_000).toFixed(1)
  assert.ok(html.includes(`MP4 · ${size} MB`))
})
test('Lookup replay is static, accessible and matches the synthetic trace', () => {
  const html = read('index.html').toString()
  const example = html.split('id="example"')[1].split('</section>')[0]
  assert.doesNotMatch(html, /<script\b/i)
  assert.match(example, /aria-live="polite"/)
  assert.match(example, /record 7481/)
  assert.deepEqual([...example.matchAll(/data-pass="(\d+)"/g)].reduce((counts, [, level]) => {
    for (let n = 0; n <= Number(level); n++) counts[n]++
    return counts
  }, [0, 0, 0, 0]), [73, 21, 2, 1])
  const css = read('landing.css').toString() + read('reflex-motion.css').toString()
  assert.match(css, /scroll-snap-type\s*:\s*y\s+proximity/)
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/)
  assert.match(css, /scroll-snap-type\s*:\s*none/)
})
