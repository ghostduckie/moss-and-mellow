// Moss & Mellow Worker: serves the built static game from env.ASSETS and keeps
// cloud saves in the site's D1 database. Local development (server.mjs) uses a
// JSON file instead, with the same rules and responses.

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 16;
const MAX_SAVE_BYTES = 512 * 1024;
const MAX_BODY_BYTES = 600 * 1024;
const MAX_RECORDS = 500;
const SCHEMA_SQL = 'CREATE TABLE IF NOT EXISTS cloud_saves (code TEXT PRIMARY KEY, save TEXT NOT NULL, updated_at TEXT NOT NULL)';

let schemaReady = null;

function json(status, payload, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  });
}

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

// The alphabet has 32 letters and numbers, so one random byte picks a uniform character.
function newCode() {
  const bytes = new Uint8Array(CODE_LENGTH);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return out.match(/.{4}/g).join('-');
}

function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = Promise.resolve()
      .then(() => db.prepare(SCHEMA_SQL).run())
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  return schemaReady;
}

function byteLength(text) {
  return new TextEncoder().encode(text).length;
}

async function handleSyncApi(request, env) {
  if (!env.DB) return json(503, { ok: false, reason: 'server' });
  const db = env.DB;
  const url = new URL(request.url);

  if (request.method === 'GET') {
    const code = normalizeCode(url.searchParams.get('code'));
    if (!code) return json(400, { ok: false, reason: 'code' });
    await ensureSchema(db);
    const row = await db.prepare('SELECT save, updated_at FROM cloud_saves WHERE code = ?').bind(code).first();
    if (!row) return json(404, { ok: false, reason: 'missing' });
    let save;
    try {
      save = JSON.parse(row.save);
    } catch {
      return json(500, { ok: false, reason: 'server' });
    }
    if (!save || typeof save !== 'object' || Array.isArray(save)) {
      return json(500, { ok: false, reason: 'server' });
    }
    return json(200, { ok: true, code, save, updatedAt: row.updated_at });
  }

  if (request.method !== 'POST') {
    return json(405, { ok: false, reason: 'method' }, { Allow: 'GET, POST' });
  }

  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return json(413, { ok: false, reason: 'size' });
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, reason: 'body' });
  }
  if (byteLength(raw) > MAX_BODY_BYTES) return json(413, { ok: false, reason: 'size' });

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, reason: 'json' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json(400, { ok: false, reason: 'body' });
  }
  const save = body.save;
  if (!save || typeof save !== 'object' || Array.isArray(save)) {
    return json(400, { ok: false, reason: 'save' });
  }
  let saveText;
  try {
    saveText = JSON.stringify(save);
  } catch {
    return json(400, { ok: false, reason: 'save' });
  }
  if (byteLength(saveText) > MAX_SAVE_BYTES) return json(413, { ok: false, reason: 'size' });

  const hasCode = body.code != null && String(body.code).trim() !== '';
  let code = hasCode ? normalizeCode(String(body.code)) : null;
  if (hasCode && !code) return json(400, { ok: false, reason: 'code' });

  await ensureSchema(db);
  const updatedAt = new Date().toISOString();

  if (!hasCode) {
    let created = false;
    for (let attempts = 0; attempts < 20 && !created; attempts += 1) {
      code = newCode();
      const result = await db.prepare('INSERT OR IGNORE INTO cloud_saves (code, save, updated_at) VALUES (?, ?, ?)').bind(code, saveText, updatedAt).run();
      created = Number(result?.meta?.changes) === 1;
    }
    if (!created) return json(500, { ok: false, reason: 'server' });
    // Keep the store small: drop the oldest saves once there are more than MAX_RECORDS.
    await db.prepare('DELETE FROM cloud_saves WHERE code NOT IN (SELECT code FROM cloud_saves ORDER BY updated_at DESC, code DESC LIMIT ?)').bind(MAX_RECORDS).run();
    return json(201, { ok: true, code, updatedAt, created: true });
  }

  const existing = await db.prepare('SELECT code FROM cloud_saves WHERE code = ?').bind(code).first();
  if (!existing) return json(404, { ok: false, reason: 'missing' });
  await db.prepare('UPDATE cloud_saves SET save = ?, updated_at = ? WHERE code = ?').bind(saveText, updatedAt, code).run();
  return json(200, { ok: true, code, updatedAt, created: false });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/sync' || url.pathname === '/api/sync/') {
      try {
        return await handleSyncApi(request, env);
      } catch (error) {
        console.error('Cloud sync failed:', error);
        return json(500, { ok: false, reason: 'server' });
      }
    }
    return env.ASSETS.fetch(request);
  },
};
