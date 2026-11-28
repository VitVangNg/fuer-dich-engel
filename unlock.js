const form = document.querySelector('#unlock');
const field = document.querySelector('#passphrase');
const button = form.querySelector('button');
const status = document.querySelector('#status');
const base = new URL('./', location.href);

const contentTypes = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  svg: 'image/svg+xml', gif: 'image/gif', avif: 'image/avif', mp3: 'audio/mpeg',
  mp4: 'video/mp4', webm: 'video/webm', m4a: 'audio/mp4', woff2: 'font/woff2', ttf: 'font/ttf',
};
const assetReference = /assets\/(?:[\w.-]+\/)*[\w.-]+(?:\?v=[\w.-]+)?/g;

function createMediaLoader(revision, key) {
  const loaded = new Map();
  return reference => {
    const path = reference.split('?')[0];
    if (!loaded.has(path)) {
      const mime = contentTypes[path.split('.').pop().toLowerCase()] || 'application/octet-stream';
      loaded.set(path, decryptFile(base, revision, path, key).then(bytes => {
        return URL.createObjectURL(new Blob([bytes], { type: mime }));
      }).catch(error => {
        loaded.delete(path);
        throw error;
      }));
    }
    return loaded.get(path);
  };
}

async function prepareDocument(html, media) {
  // Images and videos load as their section approaches the viewport. Inline
  // styles and the audio playlist need normal URLs when the original code runs.
  const deferred = html.replace(/<(?:img|video|source)\b[^>]*>/gi, tag => /\sdata-gift-eager(?=\s|>)/i.test(tag) ? tag : tag.replace(
    /\b(src|poster)="(assets\/[\w./?=-]+)"/g,
    (_, attribute, reference) => `data-gift-${attribute}="${encodeURIComponent(reference)}"`,
  )).replace('photo.src = sourcePhoto.currentSrc || sourcePhoto.src;', `
    if (sourcePhoto.dataset.giftSrc) photo.dataset.giftSrc = sourcePhoto.dataset.giftSrc;
    else photo.src = sourcePhoto.currentSrc || sourcePhoto.src;
  `);
  const eager = [...new Set(deferred.match(assetReference) || [])];
  const urls = new Map(await Promise.all(eager.map(async reference => [reference, await media(reference)])));
  return deferred.replace(assetReference, reference => urls.get(reference));
}

function startDeferredMedia(media) {
  const selector = '[data-gift-src], [data-gift-poster]';
  const targets = new WeakSet();
  const states = new WeakSet();
  async function load(target) {
    const nodes = [target, ...target.querySelectorAll('source[data-gift-src]')];
    await Promise.all(nodes.map(async node => {
      if (states.has(node)) return;
      states.add(node);
      let failed = false;
      for (const attribute of ['src', 'poster']) {
        const pending = `data-gift-${attribute}`;
        const reference = node.getAttribute(pending);
        if (!reference) continue;
        try {
          node.setAttribute(attribute, await media(decodeURIComponent(reference)));
          node.removeAttribute(pending);
          if (node.tagName === 'SOURCE') target.load();
        } catch {
          failed = true;
        }
      }
      if (failed) { states.delete(node); targets.delete(target); }
    }));
  }
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      load(entry.target);
    }
  }, { rootMargin: '240px' }) : null;
  function watch(node) {
    const target = node.tagName === 'SOURCE' ? node.closest('video, audio') : node;
    if (!target || targets.has(target)) return;
    targets.add(target);
    if (!observer || target.hasAttribute('data-gift-priority')) load(target);
    else observer.observe(target);
  }
  function scan(root) {
    if (root.matches?.(selector)) watch(root);
    root.querySelectorAll?.(selector).forEach(watch);
  }
  scan(document);
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(scan);
  }).observe(document.body, { childList: true, subtree: true });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  field.blur();
  status.textContent = 'Das Geschenk wird geöffnet …';
  try {
    if (window.top !== window || !crypto.subtle) throw new Error('Unsupported browser');
    const response = await fetch(new URL('seal.json', base), { cache: 'no-store' });
    if (!response.ok) throw new Error('Seal unavailable');
    const { revision, salt, iterations } = await response.json();
    const passphraseKey = await crypto.subtle.importKey('raw', encoder.encode(field.value), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({
      name: 'PBKDF2', salt: Uint8Array.from(atob(salt), c => c.charCodeAt(0)), iterations, hash: 'SHA-256',
    }, passphraseKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const html = new TextDecoder().decode(await decryptFile(base, revision, 'index.html', key));
    const media = createMediaLoader(revision, key);
    status.textContent = 'Die Erinnerungen werden vorbereitet …';
    const documentHtml = await prepareDocument(html, media);
    field.value = '';
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(history.state, '', base.pathname + location.search);
    document.open();
    document.write(documentHtml);
    document.close();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
    startDeferredMedia(media);
  } catch (error) {
    status.textContent = error.name === 'OperationError'
      ? 'Das Passwort stimmt nicht. Versuch es noch einmal.'
      : 'Das Geschenk konnte nicht geladen werden. Öffne den Link direkt in Safari und versuche es erneut.';
    button.disabled = false;
  }
});
