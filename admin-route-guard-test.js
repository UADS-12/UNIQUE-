'use strict';
const fs = require('node:fs');
const source = fs.readFileSync('server.js', 'utf8');
const routePattern = /app\.(get|post|put|patch|delete)\(\s*['"]([^'"]*?\/api\/admin[^'"]*)['"]\s*,/g;
const routes = [...source.matchAll(routePattern)].map(match => {
  const tail = source.slice(match.index + match[0].length, match.index + match[0].length + 140);
  return { method: match[1].toUpperCase(), path: match[2], tail, line: source.slice(0, match.index).split('\n').length };
});
const failures = routes.filter(route => {
  if (route.method === 'POST' && route.path === '/api/admin/login') {
    return !/^\s*limit\('alogin'/.test(route.tail);
  }
  return !/^\s*(?:auth\('admin'\)|A)\s*,/.test(route.tail);
});
console.log(`INFO ${routes.length} administrator API route declarations inspected (including aliases/duplicates).`);
console.log(`${failures.length ? 'FAIL' : 'PASS'} every administrator route except the rate-limited login endpoint requires the administrator auth middleware`);
if (failures.length) {
  for (const route of failures) console.error(`UNGUARDED ${route.method} ${route.path} at server.js:${route.line}`);
  process.exit(1);
}
if (routes.length < 70) {
  console.error(`FAIL expected at least 70 administrator route declarations; found ${routes.length}`);
  process.exit(1);
}
console.log('PASS administrator login is protected by its dedicated rate limiter');
console.log('2/2 administrator route guard checks passed.');
