/**
 * Preview the site on your computer: node server.js, then open http://localhost:3000
 * It serves the pages and answers /api/chat with the keys written in .env.
 * Vercel does not use this file.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const env = path.join(__dirname, '.env');
if (fs.existsSync(env)) for (const line of fs.readFileSync(env, 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const chat = require('./api/chat.js');
const PORT = process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.glb': 'model/gltf-binary' };
const PUBLIC = /^\/($|en\b|img\/|css\/|js\/|fonts\/|logo\/|demo\/|conseils\b|realisations\b|[\w-]+(\.(html|svg|png|txt|xml))?$)/;
const isFile = f => fs.existsSync(f) && fs.statSync(f).isFile();

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  res.status = code => { res.statusCode = code; return res; };
  res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };

  if (pathname === '/api/chat') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => { try { req.body = JSON.parse(body || '{}'); } catch { req.body = {}; } chat(req, res); });
    return;
  }

  let clean; try { clean = decodeURIComponent(pathname); } catch { clean = '/404'; }
  const base = path.join(__dirname, clean);
  const file = PUBLIC.test(clean) && base.startsWith(__dirname) && [base, base + '.html', path.join(base, 'index.html')].find(isFile);
  if (!file) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return res.end(fs.readFileSync(path.join(__dirname, '404.html'))); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`HC Agency: http://localhost:${PORT}`));
