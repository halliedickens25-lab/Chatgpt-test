/**
 * Zero-dependency static server for local play and for the Arena preview.
 *
 * Binds 0.0.0.0 (not 127.0.0.1) so the sandbox/proxy can reach it, and sets no
 * host allowlist, so a preview origin like https://<port>-<id>.e2b.app works
 * without configuration. Do not add a host check here; it will break previews.
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const PORT = Number(process.env.PORT || 7777);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = resolve(process.cwd());

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(url.pathname);

    // Redirect rather than rewrite: the page uses relative module paths, so it
    // must be served from /prototype/ for ./src/main.js to resolve.
    if (pathname === '/') {
      res.writeHead(302, { location: '/prototype/' }).end();
      return;
    }
    if (pathname.endsWith('/')) pathname += 'index.html';

    // Contain every request inside the repo.
    const target = normalize(join(ROOT, pathname));
    if (!target.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    const info = await stat(target).catch(() => null);
    const file = info && info.isDirectory() ? join(target, 'index.html') : target;

    const body = await readFile(file);
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('404 Not found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`GAME 777 prototype -> http://${HOST}:${PORT}/`);
});
