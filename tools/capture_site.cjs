// Review the actual static pages in the runner's browser before capturing them.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { EXCLUDED_ROUTES, validateRouteCoverage } = require('./discover_routes.cjs');

const widths = [1440, 390, 320];
const targets = [
  { name: 'study-trail', page: '/', anchor: '.study-trail', element: true },
  { name: 'study-directory', page: '/research/', anchor: '.paper-nav', element: true },
  { name: 'home-hero', page: '/', anchor: '.site-header' },
  { name: 'first-week', page: '/', anchor: '#first-week', element: true },
  { name: 'lookup-replay', page: '/', anchor: '#example', element: true },
  { name: 'engineering', page: '/', anchor: '#engineering', element: true },
  { name: 'intro-film', page: '/', anchor: '.hero-media', element: true },
  { name: 'builder', page: '/', anchor: '#builder', element: true },
  { name: 'partnerships', page: '/', anchor: '#partnerships', element: true },
  { name: 'hydra-access', page: '/hydra/', anchor: 'header' },
  { name: 'home', page: '/', anchor: '#november-title' },
  { name: 'reflex-flow', page: '/', anchor: '.reflex-motion', element: true },
  { name: 'hydra', page: '/hydra/', anchor: '#routing' },
  { name: 'research', page: '/research/', anchor: '#november-routing' },
  { name: 'system-three', page: '/research/system-three/', anchor: 'h1', tableLabels: 'chart' },
  { name: 'skill-selection', page: '/research/system-three/skill-selection.html', anchor: 'h1', tableLabels: 'grid' },
  { name: 'two-card-retrieval', page: '/research/system-three/two-card-retrieval.html', anchor: 'h1' },
  { name: 'ordered-pairs', page: '/research/system-three/ordered-pairs.html', anchor: 'h1' },
  { name: 'novel', page: '/novel/', anchor: '#title' },
  { name: 'bartimaeus', page: '/bartimaeus/', anchor: 'h1' },
  { name: 'system-one', page: '/research/', anchor: '#system-one' },
  { name: 'system-one-table', page: '/research/', anchor: '#system-one-contracts', element: true },
  { name: 'router', page: '/hydra/', anchor: '#routing-map', element: true },
  { name: 'hydra-evidence', page: '/hydra/', anchor: '#verified' },
  { name: 'hydra-console', page: '/hydra/', anchor: '#console-output' },
  { name: 'research-evidence', page: '/research/', anchor: '#november-evidence' },
  { name: 'research-current-vm', page: '/research/', anchor: '#november-28-verification' },
  { name: 'research-console', page: '/research/', anchor: '#console-evidence' },
  { name: 'demos', page: '/demos/', anchor: '#demos-title' },
  { name: 'demo-kiln-crest-coffee', page: '/demos/kiln-crest-coffee/', anchor: 'h1', standaloneDemo: true },
  { name: 'demo-standard-slate-cleaning', page: '/demos/standard-slate-cleaning/', anchor: 'h1', standaloneDemo: true },
  { name: 'demo-wiregrass-cleaning', page: '/demos/wiregrass-cleaning/', anchor: 'h1', standaloneDemo: true },
];

function resolveTargets(rootDir = path.resolve(__dirname, '..'), excludedRoutes = EXCLUDED_ROUTES) {
  validateRouteCoverage({ rootDir, targets, excludedRoutes });
  return targets;
}

function loadReviewTools() {
  const requireTools = createRequire(path.join(process.env.SITE_REVIEW_TOOLS, 'package.json'));
  return {
    puppeteer: requireTools('puppeteer'),
    PNG: requireTools('pngjs').PNG,
  };
}

async function captureShareCard(browser, PNG) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    const response = await page.goto('http://127.0.0.1:4187/assets/og-card-hydra.html', { waitUntil: 'networkidle0' });
    assert.equal(response.status(), 200, 'Hydra share-card source');
    await page.evaluate(() => document.fonts.ready);
    const labels = await page.$$eval('.node', nodes => nodes.map(node => node.textContent.trim()));
    assert.deepEqual(labels, ['You type a goal', 'Your configured model', 'Policy + permitted tool', 'Answer + real results']);
    const output = 'site-review/og-card-hydra.png';
    await page.screenshot({ path: output });
    const bytes = await fs.readFile(output);
    const png = PNG.sync.read(bytes);
    assert.equal(png.width, 1200);
    assert.equal(png.height, 630);
    const source = await fs.readFile('assets/og-card-hydra.html');
    const sha256 = data => createHash('sha256').update(data).digest('hex');
    await fs.writeFile('site-review/share-card-build.json', JSON.stringify({
      source: 'assets/og-card-hydra.html', sourceSha256: sha256(source),
      image: output, imageSha256: sha256(bytes), width: png.width, height: png.height,
      browser: await browser.version(), labels,
    }, null, 2) + '\n');
  } finally {
    await page.close();
  }
}

async function main() {
  const activeTargets = resolveTargets();
  const { puppeteer, PNG } = loadReviewTools();
  await fs.mkdir('site-review', { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
    headless: true,
    args: ['--no-sandbox'],
  });
  const results = [];
  try {
    await captureShareCard(browser, PNG);
    for (const width of widths) {
      for (const target of activeTargets) {
        const page = await browser.newPage();
        const failures = [];
        page.on('pageerror', error => failures.push(String(error)));
        page.on('response', response => {
          if (response.status() >= 400 && ['document', 'stylesheet', 'image', 'font'].includes(response.request().resourceType())) {
            failures.push(`${response.status()} ${response.url()}`);
          }
        });
        await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 });
        await page.setCacheEnabled(false);
        const response = await page.goto(`http://127.0.0.1:4187${target.page}`, { waitUntil: 'networkidle0' });
        assert.equal(response.status(), 200, target.name);
        const element = await page.waitForSelector(target.anchor, { visible: true });
        await element.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await page.evaluate(async () => {
          for (const img of document.images) {
            if (img.loading === 'lazy') img.loading = 'eager';
          }
          await document.fonts.ready;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0));
        if (target.name === 'lookup-replay') {
          // Chrome may serialize the default proximity as the axis alone.
          assert.match(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), /^y(?: proximity)?$/);
          assert.equal(await element.evaluate(n => getComputedStyle(n).scrollSnapAlign), 'start');
          const counts = [73, 21, 2, 1];
          const radios = '#example input[name="trace"]';
          const checkStage = async stage => {
            await page.waitForFunction((stage) => {
              const selected = document.querySelector('#example input[name="trace"]:checked');
              const slots = [...document.querySelectorAll('#example .punch-plate i')];
              return selected && Number(selected.value) === stage && slots.length === 73 &&
                slots.every(slot => Math.abs(Number(getComputedStyle(slot).opacity) -
                  (Number(slot.dataset.pass) >= stage ? 1 : 0.14)) < 0.01);
            }, { timeout: 5000 }, stage);
            const lit = await page.$$eval('#example .punch-plate i', slots =>
              slots.filter(slot => Number(getComputedStyle(slot).opacity) > 0.9).length);
            assert.equal(lit, counts[stage]);
          };
          await page.focus(radios + '[value="0"]');
          await checkStage(0);
          for (let stage = 1; stage <= 3; stage++) {
            await page.keyboard.press('ArrowRight');
            await checkStage(stage);
          }
          assert.equal(await page.$eval('#example .trace-state', el => el.getAttribute('aria-live')), 'polite');
          assert.match(await page.$eval('#example .trace-state', el => el.innerText), /record 7481/);
          await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
          assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'none');
          await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
          await page.focus(radios + '[value="0"]');
          await page.keyboard.press('Space');
          await checkStage(0);
          await page.evaluate(() => {
            document.activeElement.blur();
            document.querySelector('#example').scrollIntoView({ block: 'start', behavior: 'instant' });
          });
        }
        if (target.name === 'intro-film') {
          const summary = '.hero-film summary';
          const video = '.hero-film video';
          await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
          assert.ok(await page.$eval(video, v => !v.autoplay && v.paused && v.controls && v.playsInline));
          await page.focus(summary);
          await page.keyboard.press('Enter');
          await page.waitForSelector(video, { visible: true });
          const poster = await page.$eval(video, async v => {
            const img = new Image();
            img.src = v.poster;
            await img.decode();
            return [img.naturalWidth, img.naturalHeight];
          });
          assert.deepEqual(poster, [1280, 720]);
          assert.ok(await page.$eval(video, v => v.paused && v.currentTime === 0));
          const playback = await page.$eval(video, async v => {
            v.muted = true;
            await v.play();
            return v.duration;
          });
          assert.ok(Math.abs(playback - 28) < 0.05);
          await page.waitForFunction(() => document.querySelector('.hero-film video').currentTime > 0.12, {timeout: 10000});
          // The preview server sends whole files without HTTP byte ranges.
          // First verify network playback, then seek on the same fully cached bytes.
          const seek = await page.$eval(video, async v => {
            v.pause();
            const url = v.currentSrc;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Cannot load the complete film for seeking');
            const blob = await response.blob();
            const clip = document.createElement('video');
            clip.muted = true;
            const local = URL.createObjectURL(blob);
            const waitFor = name => new Promise((resolve, reject) => {
              const timer = setTimeout(() => reject(new Error('Film failed to reach ' + name)), 12000);
              clip.addEventListener(name, () => { clearTimeout(timer); resolve(); }, {once:true});
              clip.addEventListener('error', () => { clearTimeout(timer); reject(new Error('Film could not decode')); }, {once:true});
            });
            try {
              const ready = waitFor('loadeddata');
              clip.preload = 'auto';
              clip.src = local;
              await ready;
              const sought = waitFor('seeked');
              clip.currentTime = 16;
              await sought;
              return [clip.paused, Math.round(clip.currentTime), clip.videoWidth, clip.videoHeight];
            } finally {
              clip.removeAttribute('src');
              clip.load();
              URL.revokeObjectURL(local);
            }
          });
          assert.deepEqual(seek, [true, 16, 1280, 720]);
          // Follow the visible player to the exploded assembly even without range requests.
          await page.$eval(video, async v => { v.playbackRate = 3; await v.play(); });
          await page.waitForFunction(() => document.querySelector('.hero-film video').currentTime >= 6.3, {timeout: 12000});
          const at = await page.$eval(video, v => { v.pause(); v.playbackRate = 1; return v.currentTime; });
          assert.ok(at >= 6.3 && at < 9);
          await page.focus(summary);
          await page.keyboard.press('Space');
          assert.ok(await page.$eval('.hero-film', n => !n.open));
          await page.keyboard.press('Enter');
          await page.waitForSelector(video, { visible: true });
        }
        if (target.name === 'reflex-flow') {
          const toggle = '.reflex-motion__toggle input';
          const motionState = () => page.$eval('.reflex-motion__burst', node =>
            getComputedStyle(node).animationPlayState);
          assert.equal(await motionState(), 'paused');
          await page.focus(toggle);
          await page.keyboard.press('Space');
          assert.equal(await motionState(), 'running');
          await page.waitForFunction(() => {
            const a = document.querySelector('.reflex-motion__burst').getAnimations()[0];
            return a && a.currentTime > 50;
          }, { timeout: 5000 });
          await page.keyboard.press('Space');
          assert.equal(await motionState(), 'paused');
          await page.emulateMediaFeatures([{name: 'prefers-reduced-motion', value: 'reduce'}]);
          assert.equal(await page.$eval(toggle, el => el.getClientRects().length), 0);
          assert.equal(await page.$eval('.reflex-motion__burst', el => el.getAnimations().length), 0);
          await page.emulateMediaFeatures([{name: 'prefers-reduced-motion', value: 'no-preference'}]);
          await page.$eval('.seam-map summary', el => el.focus());
          await page.keyboard.press('Enter');
          assert.equal(await page.$eval('.seam-map', el => el.open), true);
          await page.keyboard.press('Enter');
          assert.equal(await page.$eval('.seam-map', el => el.open), false);
          await page.evaluate(() => {
            document.activeElement.blur();
            for (const a of document.querySelector('.reflex-motion').getAnimations({subtree:true})) {
              a.currentTime = 2500;
            }
          });
        }
        const metrics = await page.evaluate(({ standaloneDemo, tableLabels }) => {
          const overflowingCards = [...document.querySelectorAll('.seam-points')].flatMap(grid => {
            const parent = grid.getBoundingClientRect();
            return [...grid.children].filter(card => {
              const box = card.getBoundingClientRect();
              return box.left < parent.left - 1 || box.right > parent.right + 1;
            }).map(card => card.querySelector('h3')?.textContent || 'Unnamed card');
          });
          const labeledTables = 'table';
          const unlabeledCells = innerWidth <= 720
            ? [...document.querySelectorAll(labeledTables)].flatMap(table => {
              // These charts and tables keep visible native labels at narrow widths.
              if (tableLabels) {
                const visible = node => node && node.textContent.trim() &&
                  node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0 &&
                  getComputedStyle(node).visibility === 'visible';
                const rows = [...table.querySelectorAll('tbody tr')];
                const labels = [...table.querySelectorAll('thead th[scope="col"]')];
                if (!rows.length) return ['Missing result rows'];
                if (tableLabels === 'chart' && !visible(table.caption)) return ['Missing chart caption'];
                return rows.flatMap(row => {
                  if (!visible(row.querySelector('th[scope="row"]'))) return ['Missing row label'];
                  const cells = [...row.querySelectorAll('td:not([aria-hidden="true"])')];
                  if (!cells.length || !cells.every(visible)) return ['Missing visible values'];
                  if (tableLabels === 'grid' && (labels.length !== row.cells.length || !labels.every(visible))) {
                    return ['Missing column labels'];
                  }
                  return [];
                });
              }
              if (standaloneDemo) {
                const thead = table.querySelector('thead');
                if (!thead || getComputedStyle(thead).display !== 'none') return [];
              }
              const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
              return [...table.querySelectorAll('tbody tr')].flatMap(row =>
                [...row.querySelectorAll('td')].filter((cell, index) => {
                  const label = getComputedStyle(cell, '::before');
                  return label.display === 'none' || label.content !== JSON.stringify(headers[index]);
                }).map(cell => cell.textContent.trim()));
            }) : [];
          const brokenImages = [...document.images]
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => img.getAttribute('src') || img.src);
          return {
            width: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            overflow: document.documentElement.scrollWidth > innerWidth,
            imageCount: document.images.length,
            brokenImages,
            overflowingCards,
            unlabeledCells,
            title: document.title,
          };
        }, { standaloneDemo: Boolean(target.standaloneDemo), tableLabels: target.tableLabels });
        if (metrics.overflow) {
          const offenders = await page.evaluate(() => [...document.querySelectorAll('body *')]
            .map(node => ({ node, rect: node.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width > 0 && (rect.right > innerWidth + 1 || rect.left < -1))
            .slice(0, 30)
            .map(({ node, rect }) => ({ tag: node.tagName, id: node.id, className: node.className,
              left: rect.left, right: rect.right, width: rect.width })));
          const screenshot = `site-review/${target.name}-${width}-overflow.png`;
          await page.screenshot({ path: screenshot });
          results.push({ ...metrics, target: target.name, screenshot, offenders, failures });
          console.error(JSON.stringify({ target: target.name, width, offenders }));
        }
        assert.equal(metrics.width, width);
        assert.equal(metrics.overflow, false, `${target.name} overflows at ${width}px`);
        assert.deepEqual(metrics.brokenImages, [], `${target.name} has broken images at ${width}px`);
        assert.deepEqual(metrics.overflowingCards, [], `${target.name} cards exceed their grid at ${width}px`);
        assert.deepEqual(metrics.unlabeledCells, [], `${target.name} mobile table cells need visible column labels`);
        assert.deepEqual(failures, [], target.name);
        const screenshot = `site-review/${target.name}-${width}.png`;
        const box = target.element ? await element.boundingBox() : { width, height: 1000 };
        if (target.element) await element.screenshot({ path: screenshot });
        else await page.screenshot({ path: screenshot });
        const png = PNG.sync.read(await fs.readFile(screenshot));
        assert.ok(Math.abs(png.width - Math.round(box.width)) <= 1, screenshot);
        assert.ok(Math.abs(png.height - Math.round(box.height)) <= 1, screenshot);
        const firstPixel = png.data.readUInt32BE(0);
        let varied = false;
        for (let i = 4; i < png.data.length && !varied; i += 4) varied = png.data.readUInt32BE(i) !== firstPixel;
        assert.ok(varied, `${screenshot} is uniformly blank`);
        results.push({ ...metrics, target: target.name, screenshot, imageWidth: png.width, imageHeight: png.height, varied, failures });
        await page.close();
      }
    }
    assert.equal(results.length, widths.length * activeTargets.length);
  } finally {
    await fs.writeFile('site-review/browser-checks.json', JSON.stringify(results, null, 2) + '\n');
    await browser.close();
  }
}

module.exports = {
  widths,
  targets,
  EXCLUDED_ROUTES,
  resolveTargets,
  main,
};

if (require.main === module) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
