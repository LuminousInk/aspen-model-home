// Tiny static server for the anchor renderer. Usage: node serve.mjs <port>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const port = Number(process.argv[2] ?? 8765);
const SCRIPTS = '/home/claude/aspen/scripts';
const THREE = '/home/claude/aspen/work/render/node_modules/three';
const UPLOADS = '/mnt/user-data/uploads';
const GLBS = new Set(['aspen-house-furnished.glb', 'aspen-with-site.glb']);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let file = null;
  if (url.pathname === '/render.html') file = path.join(SCRIPTS, 'render.html');
  else if (url.pathname.startsWith('/three/')) {
    const rel = path.normalize(url.pathname.slice(7));
    if (!rel.includes('..')) file = path.join(THREE, rel);
  } else if (url.pathname.startsWith('/glb/')) {
    const name = url.pathname.slice(5);
    if (GLBS.has(name)) file = path.join(UPLOADS, name);
  }
  if (!file || !fs.existsSync(file)) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('listening', port));
