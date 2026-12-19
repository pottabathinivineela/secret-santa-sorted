import exchanges from './routes/exchanges.js';
import content from './routes/content.js';
import community from './routes/community.js';

const table = { ...exchanges, ...content, ...community };
const routes = Object.entries(table).map(([key, handler]) => {
  const [method, pattern] = key.split(' ');
  return { method, handler, keys: [...pattern.matchAll(/:(\w+)/g)].map((m) => m[1]), re: new RegExp(`^${pattern.replace(/:(\w+)/g, '([^/]+)')}/?$`) };
});
export function matchRoute(method, path) {
  for (const r of routes) {
    if (r.method !== method) continue;
    const m = r.re.exec(path);
    if (m) return { handler: r.handler, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}
