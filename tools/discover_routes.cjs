// Discover public static routes from index.html files and enforce explicit
// capture/exclusion coverage so new pages cannot be silently omitted.
const fs = require('node:fs');
const path = require('node:path');

const IGNORED_DIRS = new Set([
  '.git',
  '.github',
  'node_modules',
  'site-review',
  'evidence',
  'tools',
  'assets',
]);

// Explicit exclusion list for intentionally uncaptured public index.html routes.
// Any discovered index.html route not listed in capture targets OR here fails loudly.
const EXCLUDED_ROUTES = [];

function discoverPublicRoutes(rootDir) {
  const routes = [];

  function walk(currentDir, relSegments) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name === 'index.html') {
        const route = relSegments.length === 0 ? '/' : `/${relSegments.join('/')}/`;
        routes.push(route);
      } else if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
        walk(path.join(currentDir, entry.name), [...relSegments, entry.name]);
      }
    }
  }

  walk(path.resolve(rootDir), []);
  routes.sort((a, b) => {
    if (a === '/') return -1;
    if (b === '/') return 1;
    return a.localeCompare(b);
  });
  return routes;
}

function validateRouteCoverage({ rootDir, targets, excludedRoutes = EXCLUDED_ROUTES }) {
  for (const route of excludedRoutes) {
    if (typeof route !== 'string' || !route.startsWith('/') || !route.endsWith('/')) {
      throw new Error(`Invalid excluded route "${route}": must start and end with "/"`);
    }
  }
  const discovered = discoverPublicRoutes(rootDir);
  const capturedSet = new Set(targets.map(target => target.page));
  const excludedSet = new Set(excludedRoutes);

  const uncovered = discovered.filter(route => !capturedSet.has(route) && !excludedSet.has(route));
  if (uncovered.length > 0) {
    throw new Error(
      `Uncovered public index.html route(s): ${uncovered.join(', ')}. ` +
      'Add each route to capture targets or explicitly list it in EXCLUDED_ROUTES.'
    );
  }

  return {
    discovered,
    captured: discovered.filter(route => capturedSet.has(route)),
    excluded: discovered.filter(route => excludedSet.has(route)),
  };
}

module.exports = {
  IGNORED_DIRS,
  EXCLUDED_ROUTES,
  discoverPublicRoutes,
  validateRouteCoverage,
};
