import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const repoRoot = dirname(fileURLToPath(import.meta.url));
const scratchRoot = tmpdir();

test('dynamic route discovery finds every public index.html including /novel/ and /bartimaeus/', () => {
  const { discoverPublicRoutes } = require('./tools/discover_routes.cjs');
  const routes = discoverPublicRoutes(repoRoot);
  assert.ok(routes.includes('/'), 'root route / must be discovered');
  assert.ok(routes.includes('/research/'), '/research/ must be discovered');
  assert.ok(routes.includes('/research/system-three/'));
  assert.ok(routes.includes('/hydra/'), '/hydra/ must be discovered');
  assert.ok(routes.includes('/novel/'), '/novel/ must be discovered');
  assert.ok(routes.includes('/bartimaeus/'), '/bartimaeus/ must be discovered');
  assert.ok(routes.includes('/demos/'), '/demos/ must be discovered');
  assert.ok(routes.includes('/demos/kiln-crest-coffee/'), '/demos/kiln-crest-coffee/ must be discovered');
  assert.ok(routes.includes('/demos/standard-slate-cleaning/'), '/demos/standard-slate-cleaning/ must be discovered');
  assert.ok(routes.includes('/demos/wiregrass-cleaning/'), '/demos/wiregrass-cleaning/ must be discovered');
});

test('capture_site covers all discovered public routes across 320, 390, and 1440px', () => {
  const capture = require('./tools/capture_site.cjs');
  assert.deepEqual([...capture.widths].sort((a, b) => a - b), [320, 390, 1440]);
  const resolved = capture.resolveTargets(repoRoot);
  const pages = new Set(resolved.map(t => t.page));
  assert.ok(pages.has('/research/system-three/'));
  assert.ok(pages.has('/research/system-three/skill-selection.html'));
  assert.ok(pages.has('/research/system-three/ordered-pairs.html'));
  assert.ok(pages.has('/research/system-three/two-card-retrieval.html'));
  assert.ok(pages.has('/novel/'), 'capture_site targets must include /novel/');
  assert.ok(pages.has('/bartimaeus/'), 'capture_site targets must include /bartimaeus/');
  assert.ok(pages.has('/'), 'capture_site targets must include /');
  assert.ok(pages.has('/research/'), 'capture_site targets must include /research/');
  assert.ok(pages.has('/hydra/'), 'capture_site targets must include /hydra/');
  assert.ok(pages.has('/demos/'), 'capture_site targets must include /demos/');
  assert.ok(pages.has('/demos/kiln-crest-coffee/'), 'capture_site targets must include /demos/kiln-crest-coffee/');
  assert.ok(pages.has('/demos/standard-slate-cleaning/'), 'capture_site targets must include /demos/standard-slate-cleaning/');
  assert.ok(pages.has('/demos/wiregrass-cleaning/'), 'capture_site targets must include /demos/wiregrass-cleaning/');
});

test('route coverage fails loudly if a new index.html route is neither captured nor excluded', () => {
  const { validateRouteCoverage } = require('./tools/discover_routes.cjs');
  const capture = require('./tools/capture_site.cjs');
  const tmp = mkdtempSync(join(scratchRoot, 'site-routes-'));
  try {
    writeFileSync(join(tmp, 'index.html'), '<!doctype html><h1>Home</h1>');
    for (const dir of ['research', 'hydra', 'novel', 'bartimaeus', 'untracked-page']) {
      mkdirSync(join(tmp, dir), { recursive: true });
      writeFileSync(join(tmp, dir, 'index.html'), `<!doctype html><h1>${dir}</h1>`);
    }
    assert.throws(
      () => validateRouteCoverage({
        rootDir: tmp,
        targets: capture.targets,
        excludedRoutes: capture.EXCLUDED_ROUTES,
      }),
      /\/untracked-page\//,
      'must fail loudly when an index.html route is omitted and not explicitly excluded',
    );
    // Explicitly excluding the route makes validation succeed.
    const ok = validateRouteCoverage({
      rootDir: tmp,
      targets: capture.targets,
      excludedRoutes: ['/untracked-page/'],
    });
    assert.deepEqual(ok.excluded, ['/untracked-page/']);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
