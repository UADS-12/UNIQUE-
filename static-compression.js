'use strict';
const zlib = require('node:zlib');
const ASSET_PATH = /\.(?:css|js|mjs|json|svg|xml|txt|html|woff2?)$/i;
const TEXT_TYPE = /^(?:text\/|application\/(?:javascript|json|manifest\+json|xml|wasm)|image\/svg\+xml)/i;
const MIN_BYTES = 1024;
const MAX_BYTES = 1024 * 1024;

function acceptedEncoding(header) {
  const accepted = new Map();
  for (const part of String(header || '').split(',')) {
    const [name, ...params] = part.trim().toLowerCase().split(';');
    if (!name) continue;
    let q = 1;
    for (const param of params) {
      const match = /^\s*q\s*=\s*(0(?:\.\d+)?|1(?:\.0+)?)\s*$/.exec(param);
      if (match) q = Number(match[1]);
    }
    accepted.set(name, q);
  }
  const wildcard = accepted.get('*') || 0;
  if ((accepted.get('br') ?? wildcard) > 0) return 'br';
  if ((accepted.get('gzip') ?? wildcard) > 0) return 'gzip';
  return null;
}

function appendVary(res, value) {
  const current = String(res.getHeader('Vary') || '');
  const values = current.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (!values.includes(value.toLowerCase())) res.setHeader('Vary', current ? `${current}, ${value}` : value);
}

// Compresses only small public static text assets. API, app shell, range, private,
// already-encoded, streaming, and oversized responses are passed through unchanged.
function staticCompression(req, res, next) {
  if (req.method !== 'GET' || !ASSET_PATH.test(req.path || '') || req.path.startsWith('/api/') || req.path === '/app.html' || req.headers.range) return next();
  appendVary(res, 'Accept-Encoding');
  const encoding = acceptedEncoding(req.headers['accept-encoding']);
  if (!encoding) return next();

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  const chunks = [];
  let size = 0;
  let bypass = false;
  res.write = function (chunk, enc, cb) {
    if (bypass) return originalWrite(chunk, enc, cb);
    if (typeof enc === 'function') { cb = enc; enc = undefined; }
    if (chunk != null) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc);
      size += buffer.length;
      if (size > MAX_BYTES) {
        bypass = true;
        for (const item of chunks) originalWrite(item);
        chunks.length = 0;
        return originalWrite(buffer, cb);
      }
      chunks.push(buffer);
    }
    if (cb) process.nextTick(cb);
    return true;
  };
  res.end = function (chunk, enc, cb) {
    if (typeof enc === 'function') { cb = enc; enc = undefined; }
    if (bypass) return originalEnd(chunk, enc, cb);
    if (chunk != null && typeof chunk !== 'function') {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc);
      size += buffer.length;
      if (size > MAX_BYTES) {
        bypass = true;
        for (const item of chunks) originalWrite(item);
        chunks.length = 0;
        return originalEnd(buffer, cb);
      }
      chunks.push(buffer);
    }
    const body = Buffer.concat(chunks, size);
    const type = String(res.getHeader('Content-Type') || '');
    const status = res.statusCode || 200;
    const alreadyEncoded = res.getHeader('Content-Encoding');
    const cacheControl = String(res.getHeader('Cache-Control') || '').toLowerCase();
    if (status !== 200 || alreadyEncoded || !TEXT_TYPE.test(type) || body.length < MIN_BYTES || /no-transform|private|no-store/.test(cacheControl)) {
      if (body.length) return originalEnd(body, cb);
      return originalEnd(cb);
    }
    try {
      const compressed = encoding === 'br'
        ? zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } })
        : zlib.gzipSync(body, { level: 6 });
      if (compressed.length >= body.length) return originalEnd(body, cb);
      res.setHeader('Content-Encoding', encoding);
      res.setHeader('Content-Length', String(compressed.length));
      res.removeHeader('ETag'); // Express's static ETag is for the uncompressed representation.
      return originalEnd(compressed, cb);
    } catch (_) {
      return originalEnd(body, cb);
    }
  };
  next();
}

module.exports = { staticCompression, acceptedEncoding, MIN_BYTES, MAX_BYTES };
