// Serves a built site the way GitHub Pages does: index.html for a folder, and
// 404.html with status 404 for a missing page. Unlike Eleventy's own server, it
// adds no reload script, so the browser tests see the files that get published.
//
// Usage: node scripts/serve-site.mjs <folder> <port>
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';

const CONTENT_TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

const [folder, port] = process.argv.slice(2);
const root = path.resolve(folder);

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  // Joining from "/" keeps the path inside the served folder.
  const requested = path.join('/', decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : '');
  let status = 200;
  let file = path.join(root, requested);
  let body = await readFile(file).catch(() => null);
  if (!body) {
    status = 404;
    file = path.join(root, '404.html');
    body = await readFile(file);
  }
  response.writeHead(status, { 'content-type': CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream' });
  response.end(body);
});

server.listen(Number(port), '127.0.0.1', () => {
  console.log(`${folder} on http://localhost:${port}`);
});
