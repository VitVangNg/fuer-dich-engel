importScripts('crypto.js');

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

const mimeTypes = {
  avif: 'image/avif', gif: 'image/gif', jpeg: 'image/jpeg', jpg: 'image/jpeg', png: 'image/png',
  svg: 'image/svg+xml', webp: 'image/webp', mp3: 'audio/mpeg', mp4: 'video/mp4',
  m4a: 'audio/mp4', wav: 'audio/wav', webm: 'video/webm', woff2: 'font/woff2',
};

async function clientKey(clientId) {
  const client = clientId && await self.clients.get(clientId);
  if (!client) return null;
  const { port1, port2 } = new MessageChannel();
  try {
    return await new Promise(resolve => {
      const timeout = setTimeout(() => resolve(null), 3000);
      port1.onmessage = event => { clearTimeout(timeout); resolve(event.data); };
      client.postMessage('gift-media-key', [port2]);
    });
  } finally {
    port1.close();
  }
}

function respond(bytes, path, range) {
  const length = bytes.byteLength;
  const extension = path.split('.').at(-1).toLowerCase();
  const headers = {
    'Content-Type': mimeTypes[extension] || 'application/octet-stream',
    'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Length': String(length),
  };
  if (!range) return new Response(bytes, { headers });
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(range);
  const start = parts?.[1] ? Number(parts[1]) : Math.max(0, length - Number(parts?.[2]));
  const end = parts?.[1] && parts[2] ? Math.min(length - 1, Number(parts[2])) : length - 1;
  if (!parts || start > end || !Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${length}` } });
  }
  headers['Content-Range'] = `bytes ${start}-${end}/${length}`;
  headers['Content-Length'] = String(end - start + 1);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}

async function serve(event, path) {
  try {
    const access = await clientKey(event.clientId);
    if (!access?.key || !/^[a-f0-9]{24}$/.test(access.revision)) return new Response(null, { status: 403 });
    const bytes = await decryptFile(self.registration.scope, access.revision, path, access.key);
    return respond(bytes, path, event.request.headers.get('Range'));
  } catch {
    return new Response(null, { status: 404 });
  }
}

self.addEventListener('fetch', event => {
  const scope = self.registration.scope;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(scope) || event.request.method !== 'GET') return;
  const path = url.origin.concat(url.pathname).slice(scope.length);
  if (/^assets\/(?:[a-zA-Z0-9_.-]+\/)*[a-zA-Z0-9_.-]+$/.test(path)) event.respondWith(serve(event, path));
});
