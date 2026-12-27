'use strict';

// Answers requests for the desktop app. The app window loads the game from a
// private address (moss://game/), so the built files in dist/ are served here
// without opening a network port.

const fs = require('node:fs');
const path = require('node:path');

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

function reply(status, headers, body) {
  return { status, headers, body };
}

function text(status, message) {
  return reply(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }, Buffer.from(message, 'utf8'));
}

function json(status, payload) {
  return reply(
    status,
    { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    Buffer.from(JSON.stringify(payload), 'utf8'),
  );
}

// Turn a URL path into a safe relative file path, or null if it is not allowed.
function safeRelative(pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname || '/');
  } catch {
    return null;
  }
  if (rel.includes('\0') || rel.includes('\\')) return null;
  if (!rel.startsWith('/')) rel = `/${rel}`;
  if (rel.endsWith('/')) rel += 'index.html';
  // Never serve dotfiles or dot-folders, and never allow parent folders.
  if (rel.split('/').some((segment) => segment.startsWith('.'))) return null;
  return rel;
}

// Returns { status, headers, body } where body is a Buffer or null (for HEAD).
async function respond(root, rawUrl, method = 'GET') {
  let url;
  try {
    url = new URL(rawUrl, 'moss://game');
  } catch {
    return text(400, 'Bad request');
  }

  // Cloud sync needs the online server. The desktop app has none.
  if (url.pathname === '/api/sync' || url.pathname === '/api/sync/') {
    return json(503, { ok: false, reason: 'server' });
  }

  const rel = safeRelative(url.pathname);
  if (!rel) return text(403, 'Forbidden');

  const filePath = path.resolve(root, `.${rel}`);
  if (filePath !== root && !filePath.startsWith(root + path.sep)) return text(403, 'Forbidden');

  let data;
  try {
    data = await fs.promises.readFile(filePath);
  } catch {
    return text(404, 'Not found');
  }

  const ext = path.extname(filePath).toLowerCase();
  return reply(
    200,
    {
      'content-type': MIME[ext] || 'application/octet-stream',
      'content-length': String(data.length),
      'cache-control': 'no-cache',
      'x-content-type-options': 'nosniff',
    },
    method === 'HEAD' ? null : data,
  );
}

module.exports = { respond, safeRelative };
