import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPantryStore } from './store.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export function createAppServer({ store = createPantryStore() } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const userId = String(req.headers['x-user-id'] || 'demo-user').trim() || 'demo-user';

    try {
      if (url.pathname === '/api/items' && req.method === 'GET') {
        return sendJson(res, 200, { items: store.listByUser(userId) });
      }

      if (url.pathname === '/api/items' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const created = store.addItem(userId, body);
        return sendJson(res, 201, created);
      }

      const itemMatch = url.pathname.match(/^\/api\/items\/([^/]+)$/);
      if (itemMatch && req.method === 'PATCH') {
        const body = await readJsonBody(req);
        const updated = store.updateItem(userId, itemMatch[1], body);
        if (!updated) return sendJson(res, 404, { error: 'Item not found' });
        return sendJson(res, 200, updated);
      }

      if (itemMatch && req.method === 'DELETE') {
        const deleted = store.deleteItem(userId, itemMatch[1]);
        if (!deleted) return sendJson(res, 404, { error: 'Item not found' });
        return sendJson(res, 204, null);
      }

      if (req.method === 'GET') {
        const rel = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
        const safePath = path.resolve(PUBLIC_DIR, rel);
        if (safePath.startsWith(PUBLIC_DIR) && fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
          const ext = path.extname(safePath);
          res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
          res.end(fs.readFileSync(safePath));
          return;
        }
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      sendJson(res, 400, { error: err.message || 'Bad request' });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.PORT || 3000);
  const store = createPantryStore([
    { id: 'seed-1', userId: 'demo-user', name: 'Oats', quantity: 2, unit: 'jars', expiryDate: '2027-02-01', updatedAt: '2026-12-25T00:00:00.000Z' },
    { id: 'seed-2', userId: 'demo-user', name: 'Olive Oil', quantity: 1, unit: 'bottle', expiryDate: '2027-06-15', updatedAt: '2026-12-25T00:00:00.000Z' },
  ]);
  const server = createAppServer({ store });
  server.listen(port, () => {
    console.log(`Pantry running at http://localhost:${port}`);
  });
}
