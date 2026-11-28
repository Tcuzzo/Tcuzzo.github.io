// Review the actual static pages in the runner's browser before capturing them.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');

const requireTools = createRequire(path.join(process.env.SITE_REVIEW_TOOLS, 'package.json'));
const puppeteer = requireTools('puppeteer');
const { PNG } = requireTools('pngjs');
const widths = [1440, 390, 320];
const targets = [
  { name: 'home', page: '/', anchor: '#november-title' },
  { name: 'hydra', page: '/hydra/', anchor: '#routing' },
  { name: 'research', page: '/research/', anchor: '#november-routing' },
  { name: 'system-one', page: '/research/', anchor: '#system-one' },
  { name: 'system-one-table', page: '/research/', anchor: '#system-one-contracts', element: true },
  { name: 'router', page: '/hydra/', anchor: '#routing-map', element: true },
  { name: 'hydra-evidence', page: '/hydra/', anchor: '#verified' },
  { name: 'hydra-console', page: '/hydra/', anchor: '#console-output' },
  { name: 'research-evidence', page: '/research/', anchor: '#november-evidence' },
  { name: 'research-current-vm', page: '/research/', anchor: '#november-28-verification' },
  { name: 'research-console', page: '/research/', anchor: '#console-evidence' },
];

async function captureShareCard(browser) {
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
  await fs.mkdir('site-review', { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
    headless: true,
    args: ['--no-sandbox'],
  });
  const results = [];
  try {
    await captureShareCard(browser);
    for (const width of widths) {
      for (const target of targets) {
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
        await element.evaluate(node => node.scrollIntoView({ block: 'start' }));
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        await page.waitForFunction(() => [...document.images].every(img => {
          const box = img.getBoundingClientRect();
          return box.bottom <= 0 || box.top >= innerHeight || (img.complete && img.naturalWidth > 0);
        }));
        const metrics = await page.evaluate(() => {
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
              const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
              return [...table.querySelectorAll('tbody tr')].flatMap(row =>
                [...row.querySelectorAll('td')].filter((cell, index) => {
                  const label = getComputedStyle(cell, '::before');
                  return label.display === 'none' || label.content !== JSON.stringify(headers[index]);
                }).map(cell => cell.textContent.trim()));
            }) : [];
          return {
            width: innerWidth,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
            overflowingCards,
            unlabeledCells,
            title: document.title,
          };
        });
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
    assert.equal(results.length, widths.length * targets.length);
  } finally {
    await fs.writeFile('site-review/browser-checks.json', JSON.stringify(results, null, 2) + '\n');
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
