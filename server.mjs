import http from 'node:http';
import { readFile, stat, mkdir, writeFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt, randomBytes } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';

const SYNC_FILE = process.env.SYNC_DATA_FILE || path.join(root, '.data', 'cloud-sync.json');
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 16;
const MAX_SAVE_BYTES = 512 * 1024;
const MAX_BODY_BYTES = 600 * 1024;
const MAX_RECORDS = 500;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(body);
}

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(body);
}

// ---------- Cloud saves (docs/API in the Settings > Cloud sync panel) ----------

// Accept codes typed with or without hyphens, spaces, or lowercase. Return the display form.
function normalizeCode(value) {
  if (typeof value !== 'string') return null;
  const chars = value.replace(/[-\s]/g, '').toUpperCase();
  if (chars.length !== CODE_LENGTH) return null;
  for (const ch of chars) {
    if (!CODE_ALPHABET.includes(ch)) return null;
  }
  return chars.match(/.{4}/g).join('-');
}

function newCode() {
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) out += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  return out.match(/.{4}/g).join('-');
}

let syncStore = null;
let syncLoad = null;
let syncWriteChain = Promise.resolve();

async function loadSyncStore() {
  if (syncStore) return syncStore;
  if (syncLoad) return syncLoad;
  syncLoad = (async () => {
    try {
      const raw = await readFile(SYNC_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      syncStore = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      syncStore = {};
      if (error && error.code !== 'ENOENT') {
        console.error('Cloud sync store could not be read. Starting empty:', error.message || error);
        // Keep a copy of an unreadable store instead of silently overwriting useful data.
        try {
          await rename(SYNC_FILE, `${SYNC_FILE}.corrupt-${Date.now()}`);
        } catch { /* The file may be missing or locked; the next save will replace it. */ }
      }
    }
    return syncStore;
  })();
  return syncLoad;
}

// Serialize writes and swap a temp file into place so concurrent saves never leave half a JSON file.
function persistSyncStore() {
  const snapshot = JSON.stringify(syncStore);
  const job = syncWriteChain.catch(() => {}).then(async () => {
    const dir = path.dirname(SYNC_FILE);
    await mkdir(dir, { recursive: true });
    const tmp = `${SYNC_FILE}.${process.pid}.${Date.now()}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(tmp, snapshot, 'utf8');
      await rename(tmp, SYNC_FILE);
    } catch (error) {
      await unlink(tmp).catch(() => {});
      throw error;
    }
  });
  syncWriteChain = job.catch((error) => {
    console.error('Cloud sync store write failed:', error);
  });
  return job;
}

function evictOldSyncRecords(keepCode) {
  while (Object.keys(syncStore).length > MAX_RECORDS) {
    const oldest = Object.keys(syncStore)
      .filter((code) => code !== keepCode)
      .sort((a, b) => String(syncStore[a]?.updatedAt || '').localeCompare(String(syncStore[b]?.updatedAt || '')))[0];
    if (!oldest) break;
    delete syncStore[oldest];
  }
}

function readJsonBody(req, limit) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      fn(value);
    };
    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > limit) {
      req.resume();
      const error = new Error('Request body is too large.');
      error.status = 413;
      error.reason = 'size';
      finish(reject, error);
      return;
    }
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > limit) {
        const error = new Error('Request body is too large.');
        error.status = 413;
        error.reason = 'size';
        finish(reject, error);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        finish(resolve, JSON.parse(text));
      } catch {
        const error = new Error('Request body must be valid JSON.');
        error.status = 400;
        error.reason = 'json';
        finish(reject, error);
      }
    });
    req.on('error', () => {
      const error = new Error('Request body could not be read.');
      error.status = 400;
      error.reason = 'body';
      finish(reject, error);
    });
  });
}

async function handleSyncApi(req, res, url) {
  if (req.method === 'GET') {
    const code = normalizeCode(url.searchParams.get('code'));
    if (!code) {
      sendJson(res, 400, { ok: false, reason: 'code' });
      return;
    }
    const store = await loadSyncStore();
    const record = store[code];
    if (!record || typeof record !== 'object' || !record.save || typeof record.save !== 'object' || Array.isArray(record.save)) {
      sendJson(res, 404, { ok: false, reason: 'missing' });
      return;
    }
    sendJson(res, 200, { ok: true, code, save: record.save, updatedAt: record.updatedAt });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, reason: 'method' }, { Allow: 'GET, POST' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_BODY_BYTES);
  } catch (error) {
    sendJson(res, error.status || 400, { ok: false, reason: error.reason || 'json' });
    return;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { ok: false, reason: 'body' });
    return;
  }
  const save = body.save;
  if (!save || typeof save !== 'object' || Array.isArray(save)) {
    sendJson(res, 400, { ok: false, reason: 'save' });
    return;
  }
  let saveBytes;
  try {
    saveBytes = Buffer.byteLength(JSON.stringify(save), 'utf8');
  } catch {
    saveBytes = Infinity;
  }
  if (!Number.isFinite(saveBytes) || saveBytes > MAX_SAVE_BYTES) {
    sendJson(res, 413, { ok: false, reason: 'size' });
    return;
  }

  const hasCode = body.code != null && String(body.code).trim() !== '';
  let code = hasCode ? normalizeCode(String(body.code)) : null;
  if (hasCode && !code) {
    sendJson(res, 400, { ok: false, reason: 'code' });
    return;
  }

  const store = await loadSyncStore();
  const updatedAt = new Date().toISOString();

  if (!hasCode) {
    let attempts = 0;
    do {
      code = newCode();
      attempts += 1;
    } while (store[code] && attempts < 20);
    store[code] = { save, updatedAt };
    evictOldSyncRecords(code);
    await persistSyncStore();
    sendJson(res, 201, { ok: true, code, updatedAt, created: true });
    return;
  }

  if (!store[code] || typeof store[code] !== 'object') {
    sendJson(res, 404, { ok: false, reason: 'missing' });
    return;
  }
  store[code] = { save, updatedAt };
  await persistSyncStore();
  sendJson(res, 200, { ok: true, code, updatedAt, created: false });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');

    if (url.pathname === '/api/sync') {
      await handleSyncApi(req, res, url);
      return;
    }

    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';

    // Never serve dotfiles or dot-directories (for example .data/cloud-sync.json or .git).
    if (rel.split('/').some((segment) => segment.startsWith('.'))) {
      send(res, 403, 'Forbidden');
      return;
    }

    const filePath = path.resolve(root, `.${rel}`);
    if (filePath !== root && !filePath.startsWith(root + path.sep)) {
      send(res, 403, 'Forbidden');
      return;
    }

    let info;
    try {
      info = await stat(filePath);
    } catch {
      send(res, 404, 'Not found');
      return;
    }

    if (info.isDirectory()) {
      send(res, 404, 'Not found');
      return;
    }

    const data = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(data);
    }
  } catch (error) {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    console.error('Request failed:', error);
    if (req.url && req.url.startsWith('/api/sync')) {
      sendJson(res, 500, { ok: false, reason: 'server' });
    } else {
      send(res, 500, 'Something went wrong.');
    }
  }
});

server.listen(port, host, () => {
  console.log(`Moss & Mellow is growing at http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
