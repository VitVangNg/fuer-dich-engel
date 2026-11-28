const form = document.querySelector('#unlock');
const field = document.querySelector('#passphrase');
const button = form.querySelector('button');
const status = document.querySelector('#status');
const base = new URL('./', location.href);
const mediaRevision = 'ffd16c11431d37581bb25b8c';
const transparentPixel = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

function installMediaHydrator(root, key) {
  const cache = new Map();
  const mimeTypes = { avif:'image/avif', gif:'image/gif', jpeg:'image/jpeg', jpg:'image/jpeg', png:'image/png', svg:'image/svg+xml', webp:'image/webp', mp3:'audio/mpeg', mp4:'video/mp4', m4a:'audio/mp4', wav:'audio/wav', webm:'video/webm', ttf:'font/ttf', woff2:'font/woff2' };
  const cleanPath = value => {
    if (!value || !value.startsWith('assets/')) return null;
    return value.split(/[?#]/, 1)[0];
  };
  const load = path => {
    if (!cache.has(path)) cache.set(path, decryptFile(base, mediaRevision, path, key).then(bytes => {
      const extension = path.split('.').at(-1).toLowerCase();
      return URL.createObjectURL(new Blob([bytes], { type: mimeTypes[extension] || 'application/octet-stream' }));
    }));
    return cache.get(path);
  };
  const hydrate = async node => {
    if (node.dataset.giftHydrated === 'loading' || node.dataset.giftHydrated === 'done') return;
    const path = cleanPath(node.dataset.giftSrc || node.getAttribute('src'));
    if (!path) return;
    node.dataset.giftHydrated = 'loading';
    try {
      node.src = await load(path);
      node.dataset.giftHydrated = 'done';
    } catch (error) {
      node.dataset.giftHydrated = 'error';
      console.error('Encrypted media unavailable:', path, error);
    }
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); hydrate(entry.target); }
  }, { rootMargin: '900px 0px' });
  const enroll = node => {
    if (!(node instanceof HTMLImageElement)) return;
    const path = cleanPath(node.getAttribute('src'));
    if (!path || node.dataset.giftSrc) return;
    node.dataset.giftSrc = node.getAttribute('src');
    node.src = transparentPixel;
    observer.observe(node);
  };
  root.querySelectorAll('img[src]').forEach(enroll);
  root.querySelectorAll('audio[src],video[src],audio source[src],video source[src]').forEach(node => hydrate(node));
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (!(node instanceof Element)) return;
    enroll(node);
    node.querySelectorAll?.('img[src]').forEach(enroll);
  }))).observe(root.documentElement, { childList:true, subtree:true });
  load('assets/IMFeENrm28P.ttf').then(url => {
    const style = root.createElement('style');
    style.textContent = `@font-face{font-family:'IM Fell English';src:url('${url}') format('truetype');font-style:normal;font-weight:400;font-display:swap}`;
    root.head.append(style);
  }).catch(() => {});
}

async function controllerForGift() {
  await navigator.serviceWorker.register(new URL('seal-worker.js', base), { scope: base.href });
  await navigator.serviceWorker.ready;
  const serviceWorker = navigator.serviceWorker;
  const expected = new URL('seal-worker.js', base).href;
  if (serviceWorker.controller?.scriptURL === expected) return serviceWorker.controller;
  return new Promise((resolve, reject) => {
    const cleanup = () => serviceWorker.removeEventListener('controllerchange', onChange);
    const timeout = setTimeout(() => { cleanup(); reject(new Error('Worker unavailable')); }, 8000);
    function onChange() {
      if (serviceWorker.controller?.scriptURL !== expected) return;
      clearTimeout(timeout);
      cleanup();
      resolve(serviceWorker.controller);
    }
    serviceWorker.addEventListener('controllerchange', onChange);
    onChange();
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Das Geschenk wird geöffnet …';
  try {
    if (window.top !== window || !navigator.serviceWorker || !crypto.subtle) throw new Error('Unsupported browser');
    const response = await fetch(new URL('seal.json', base), { cache: 'no-store' });
    if (!response.ok) throw new Error('Seal unavailable');
    const { revision, salt, iterations } = await response.json();
    const passphraseKey = await crypto.subtle.importKey('raw', encoder.encode(field.value), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({
      name: 'PBKDF2', salt: Uint8Array.from(atob(salt), c => c.charCodeAt(0)), iterations, hash: 'SHA-256',
    }, passphraseKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const html = new TextDecoder().decode(await decryptFile(base, revision, 'index.html', key));
    const controller = await controllerForGift();
    field.value = '';
    document.open();
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data !== 'gift-media-key') return;
      event.ports[0]?.postMessage({ key, revision: mediaRevision });
    });
    document.write(html);
    document.close();
    installMediaHydrator(document, key);
  } catch (error) {
    console.error('Gift unlock failed:', error);
    status.textContent = error.name === 'OperationError'
      ? 'Das Passwort stimmt nicht. Versuch es noch einmal.'
      : 'Das Geschenk konnte nicht geladen werden. Öffne den Link direkt in Safari und versuche es erneut.';
    button.disabled = false;
  }
});
