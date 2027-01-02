import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
test('hero routes to the full research page and public harness', () => {
  const h=read('index.html');
  assert.match(h, /<h1[^>]*>B\.A\.C\.K\.S/);
  assert.match(h, /href="research\/"[^>]*>Read the research/);
  assert.match(h, /href="https:\/\/github.com\/Tcuzzo\/backs-aios-skills"[^>]*>Get the harness/);
  assert.match(h, /<video[^>]*controls/);
  assert.match(h, /src="assets\/backs-hero.mp4"/);
  assert.doesNotMatch(h, /autoplay|System Active|6 Providers|9 Agents|onMFAUnlock|onGuestMode/);
});
test('bottom directory has every inventoried public repo and upstream fork credit', () => {
  const h=read('index.html'), repos=JSON.parse(read('public-repos.json'));
  const footer=h.slice(h.indexOf('id="public-projects"'));
  assert.ok(h.indexOf('id="public-projects"') > h.indexOf('</section>'));
  assert.equal(repos.repositories.length,4);
  for (const repo of repos.repositories) {
    assert.equal(repo.private,false);
    assert.ok(footer.includes(`href="${repo.html_url}"`), repo.name);
  }
  assert.ok(footer.includes('href="https://github.com/OpenMontageInc/OpenMontage"'));
  assert.match(footer,/Fork/);
  assert.ok(footer.includes('href="https://github.com/Tcuzzo/tcuzzo.github.io"'));
});
test('full corrected paper preserves chapters, figures, and source credits', () => {
  const h=read('research/index.html');
  assert.equal((h.match(/<figure>/g)||[]).length,25);
  for(const term of ['Matt Pocock','Robert C. Martin','Uncle Bob','Executive Team','the Pack','BUCKS','HydraAgent','References'])assert.ok(h.includes(term),term);
  assert.match(h,/href="\.\.\/#public-projects"/);
  assert.doesNotMatch(h,/Final narrator approval has not yet been issued/);
  for(const match of h.matchAll(/<img[^>]*src="([^"]+)"/g))assert.ok(existsSync(new URL('research/'+match[1],import.meta.url)),match[1]);
});
test('research page publishes verified Dory R7, Ornith R3, and K-Model 80B R1 & R2 engineering receipts', () => {
  const home=read('index.html');
  assert.match(home, /K-Model 80B R2/);
  const h=read('research/index.html');
  assert.match(h, /id="custom-models"/);
  assert.match(h, /id="kmodel-80b-r2-scorecard"/);
  for (const required of [
    'Dory 2.0 4B R7', 'Ornith 1.0 35B R3', 'K-Model 80B R1', 'K-Model 80B R2', 'PunchIR',
    'Two-Track Segregation', 'max_stacked_adapters = 0', 'logits_to_keep=1',
    '@triton.jit', 'Q6_G32', '4.08 ms', '766 tok/s', '32.2×', '4.07 min', '280.81', '8.73 s/pass',
    '87.5%', '82.3%', '77.4%', '87.95%', '55.48 tok/s', '310.09 tok/s', '7/7', '3.63 GiB',
    '86.6%', '82.9%', '90.07%', '90.8%', '25.45 tok/s', '39.09 tok/s', '6/7', '27.10 GiB', '32.0 GiB', '8.86 GiB', '96.3 min', '6.66×',
    '1.40371', '0.25305', '80.0%', '75.0%', '95.73 tok/s', '35.79 GiB', '871.46 MiB',
    '92.1%', '93.3%', '+1.2 pts', '89.6%', '89.0%', '+80.0 pts', '91.74%', '95.15%', '91.28%',
    '79.11%', '84.89%', '87.05%', '74.68%', '81.77%', '84.05%', '3.86 BPW', '843', 'self-on-policy',
    'smaller_model_on_policy_rows = 0', '3,698',
    '85.0%', '34/40', '+85.0 pts', '+5.0 pts',
    '92.27%', '+0.53 pts', '+0.99 pts',
    '94.69%', '+3.41 pts',
    '78.93%', '+4.25 pts',
    '84.65%', '+2.88 pts',
    '81.89%', '86.93%',
    '83.3%', '10/12', '+8.3 pts',
    '1.36562', '0.24795',
    'Qwen3-Coder-Next-BACKS-R2-UD-IQ4_XS.gguf', '121.8–128.0 tok/s',
    'PROVEN',
  ]) {
    assert.ok(h.includes(required), `research/index.html missing verified receipt term: ${required}`);
  }
  assert.doesNotMatch(h, /IN PROGRESS \(Phase 2 evals\)|IN PROGRESS \(quantizing UD-IQ4_XS\)/);
});
test('public pages and stylesheets have no executable app, private topology, secrets, or operator-only data links', () => {
  for(const page of ['index.html','research/index.html','hydra/index.html','research/styles.css']){
    const h=read(page);
    assert.doesNotMatch(h,/<script\b|<iframe\b|<form\b|operator_records|AUTHORITY_PROPOSAL|CANONICAL_LEDGER|file:\/\/|\/(?:opt|home|mnt|content)\/|[A-Z]:\\/i);
    assert.doesNotMatch(h,/\b(?:192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)\b/);
    assert.doesNotMatch(h,/\b(?:cuzzo-server|dude_4080|console_4090|desktop_4090|hydra_4080|gaming_5070|omarchy)\b/i);
    assert.doesNotMatch(h,/\bWolf Pack\b|Co-Authored-By:|PRIVATE KEY|sk-[a-zA-Z0-9]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,}/i);
  }
  assert.ok(existsSync(new URL('.nojekyll',import.meta.url)));
});
test('every public page ships a link-preview card backed by a real 1200x630 image', () => {
  const pages = { 'index.html': 'https://tcuzzo.github.io/', 'research/index.html': 'https://tcuzzo.github.io/research/', 'hydra/index.html': 'https://tcuzzo.github.io/hydra/' };
  for (const [page, canonical] of Object.entries(pages)) {
    const h = read(page);
    const tag = (attr, key) => h.match(new RegExp(`<meta[^>]*(?:${attr}="${key}"[^>]*content="([^"]*)"|content="([^"]*)"[^>]*${attr}="${key}")`));
    for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:image:alt'])
      assert.ok(tag('property', key), `${page} missing ${key}`);
    assert.ok(tag('name', 'twitter:card'), `${page} missing twitter:card`);
    const url = m => (m[1] ?? m[2]);
    assert.equal(url(tag('property', 'og:url')), canonical, `${page} og:url must equal its canonical`);
    // og:image must be absolute https (relative URLs are silently dropped by crawlers)
    // and must resolve to a real PNG on disk at exactly 1200x630.
    const img = url(tag('property', 'og:image'));
    assert.match(img, /^https:\/\/tcuzzo\.github\.io\/assets\/[\w-]+\.png$/, `${page} og:image must be an absolute https URL`);
    const file = new URL(img.replace('https://tcuzzo.github.io/', ''), import.meta.url);
    assert.ok(existsSync(file), `${page} og:image ${img} has no file on disk`);
    const png = readFileSync(file);
    assert.equal(png.toString('ascii', 1, 4), 'PNG', `${img} is not a PNG`);
    assert.equal(png.readUInt32BE(16), 1200, `${img} width must be 1200`);
    assert.equal(png.readUInt32BE(20), 630, `${img} height must be 630`);
    assert.ok(png.length < 5 * 1024 * 1024, `${img} exceeds the 5MB share-card limit`);
    assert.equal(url(tag('property', 'og:image:width')), '1200');
    assert.equal(url(tag('property', 'og:image:height')), '630');
  }
});
test('hydra explainer ships static flow charts, plain-English placeholders and no script', () => {
  const h=read('hydra/index.html');
  assert.match(h,/<link href="https:\/\/tcuzzo\.github\.io\/hydra\/" rel="canonical"\/>/);
  const charts=[...h.matchAll(/<img alt="([^"]{40,})"[^>]*src="figures\/([\w-]+)\.svg"/g)];
  const names=charts.map(m=>m[2]);
  for(const required of ['setup-map','request-flow','failure-flow'])assert.ok(names.includes(required),required);
  for(const name of names){
    const svg=read(`hydra/figures/${name}.svg`);
    assert.match(svg,/^<svg\b/);
    assert.doesNotMatch(svg,/<script\b|<foreignObject\b|https?:\/\/(?!www\.w3\.org)/i, `${name}.svg must be self-contained static art`);
    assert.ok(existsSync(new URL(`hydra/charts/${name}.mmd`,import.meta.url)),`${name}.mmd source`);
  }
  for(const placeholder of ['&lt;provider&gt;','&lt;your-model&gt;','&lt;base-url&gt;'])assert.ok(h.includes(placeholder),placeholder);
  assert.doesNotMatch(h,/\b(?:172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)\b/);
  assert.doesNotMatch(read('hydra/styles.css'),/#[0-9a-f]{3,8}\b|font-family:\s*["']/i);
  const card=read('index.html').match(/<h3>HydraAgent<\/h3>[\s\S]*?<\/article>/)[0];
  assert.match(card,/href="hydra\/"[^>]*>How Hydra works/);
  assert.match(read('sitemap.xml'),/<loc>https:\/\/tcuzzo\.github\.io\/hydra\/<\/loc>/);
});
test('illustrated novella is linked from research and home, static, and uses only live crew art', () => {
  const h=read('novel/index.html');
  assert.match(read('research/index.html'),/href="\.\.\/novel\/"/);
  assert.match(read('index.html'),/href="novel\/"/);
  assert.doesNotMatch(h,/<script\b|<iframe\b|<form\b|file:\/\/|\/(?:opt|home|mnt)\//i);
  assert.doesNotMatch(h,/\b(?:192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)\b/);
  assert.equal((h.match(/<section class="chapter"/g)||[]).length,32);
  for(const match of h.matchAll(/<img[^>]*src="([^"]+)"/g))assert.ok(existsSync(new URL('novel/'+match[1],import.meta.url)),match[1]);
});
