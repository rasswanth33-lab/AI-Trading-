import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createJournalEntry, createTrade, createUser, getDashboard, loginUser } from './app/engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
const port = Number(process.env.PORT || 4000);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
    }

    if (req.method === 'GET' && url.pathname === '/api/dashboard') {
      const dashboard = await getDashboard(url.searchParams.get('mode') || 'swing');
      return sendJson(res, 200, dashboard);
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/signup') {
      const body = await readJsonBody(req);
      return sendJson(res, 201, createUser(body));
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, { user: loginUser(body), token: 'demo-token' });
    }

    if (req.method === 'POST' && url.pathname === '/api/trades') {
      const body = await readJsonBody(req);
      return sendJson(res, 201, createTrade(body));
    }

    if (req.method === 'POST' && url.pathname === '/api/journal') {
      const body = await readJsonBody(req);
      return sendJson(res, 201, createJournalEntry(body));
    }

    return serveStatic(url.pathname, res);
  } catch (error) {
    return sendJson(res, 500, { message: error.message || 'Server error' });
  }
});

server.listen(port, () => {
  console.log(`AI Trading Intelligence Platform running at http://localhost:${port}`);
});

async function serveStatic(urlPath, res) {
  const safePath = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.normalize(path.join(publicDir, safePath));

  if (!filePath.startsWith(publicDir)) {
    return sendText(res, 403, 'Forbidden');
  }

  try {
    const extension = path.extname(filePath);
    const file = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[extension] || 'text/plain; charset=utf-8' });
    res.end(file);
  } catch {
    const file = await readFile(path.join(publicDir, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(file);
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(payload));
}

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  if (!chunks.length) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
