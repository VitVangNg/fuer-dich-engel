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

// Apply the animation fixes after unlocking the existing encrypted payload.
function applyGiftAnimationUpdate(html) {
  const cover = /(<label class="card window-cover" for="memory-7" tabindex="0">\n)(<img[^>]*>)/;
  const surprise = /(<input[^>]*id="memory-2"[\s\S]*?)(<details class="secret")(?=>)/;
  const changes = [
    [
      ".fx-paint {\n  inset: 0;\n  display: grid;\n  place-items: center;\n  background: #21152855;\n}\n.fx-paint-wall {\n  position: relative;\n  width: min(80vw, 45vh, 460px);\n  width: min(80vw, 45dvh, 460px);\n  aspect-ratio: 9 / 16;\n  background: repeating-linear-gradient(106deg, #8a6d8210 0 1px, transparent 1px 5px), #e9dce6;\n  box-shadow: 0 18px 64px #1c10295c;\n}\n.fx-paint-wall img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  clip-path: inset(0 100% 0 0);\n}\n",
      ".apartment-cover-photo { position: relative; overflow: hidden; }\n.apartment-cover-photo .fx-paint { position: absolute; inset: 0; pointer-events: none; }\n"
    ],
    [
      "body:has(.fx-paint:not(.is-finished)) #memory-7 ~ .native-overlay .modalimg {\n  visibility: hidden;\n}\n.fx-paint.is-finished { animation: paint-photo-out .4s .65s ease both; }\n.fx-paint.is-finished .roller { opacity: 0; transition: opacity .2s ease; }\n@keyframes paint-photo-out { to { opacity: 0; } }",
      ""
    ],
    [
      "function paintApartmentPhoto() {\n  const toggle = document.getElementById('memory-7');\n  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n\n  const sourcePhoto = document.querySelector('#memory-7 ~ .native-overlay .modalimg');\n  const stage = document.createElement('div');\n  stage.className = 'fx-paint';\n  const wall = document.createElement('div');\n  wall.className = 'fx-paint-wall';\n  const photo = new Image();\n  photo.alt = '';\n  photo.src = sourcePhoto.currentSrc || sourcePhoto.src;\n  const roller = document.createElement('i');\n  roller.className = 'roller';\n  wall.append(photo, roller);\n  stage.append(wall);\n  screenEffects.append(stage);\n\n  const strokeCount = 5;\n  const strokeLength = 550;\n  const shiftLength = 125;\n  const cycle = strokeLength + shiftLength;\n  let startedAt;\n\n  function paintFrame(now) {\n    if (!toggle.checked || !stage.isConnected) {\n      stage.remove();\n      return;\n    }\n    startedAt ??= now;\n    const elapsed = now - startedAt;\n    const stroke = Math.min(strokeCount - 1, Math.floor(elapsed / cycle));\n    const offset = elapsed - stroke * cycle;\n    const progress = Math.min(1, offset / strokeLength);\n    const eased = progress * progress * (3 - 2 * progress);\n    const movingUp = stroke % 2 === 0;\n    const edge = movingUp ? (1 - eased) * 100 : eased * 100;\n    const left = stroke * 100 / strokeCount;\n    const right = (stroke + 1) * 100 / strokeCount;\n    const clip = movingUp\n      ? `0 0, ${left}% 0, ${left}% ${edge}%, ${right}% ${edge}%, ${right}% 100%, 0 100%`\n      : `0 0, ${right}% 0, ${right}% ${edge}%, ${left}% ${edge}%, ${left}% 100%, 0 100%`;\n    photo.style.clipPath = `polygon(${clip})`;\n    const shift = Math.max(0, offset - strokeLength) / shiftLength;\n    roller.style.left = `${left + shift * 100 / strokeCount}%`;\n    roller.style.top = `${edge}%`;\n\n    if (stroke === strokeCount - 1 && progress === 1) {\n      photo.style.clipPath = 'none';\n      stage.classList.add('is-finished');\n      stage.addEventListener('animationend', () => stage.remove(), {once: true});\n      return;\n    }\n    requestAnimationFrame(paintFrame);\n  }\n\n  photo.decode().then(() => requestAnimationFrame(paintFrame), () => stage.remove());\n}\n",
      "function paintApartmentPhoto(photo) {\n  const stage = document.createElement('div');\n  stage.className = 'fx-paint';\n  stage.setAttribute('aria-hidden', 'true');\n  const roller = document.createElement('i');\n  roller.className = 'roller';\n  stage.append(roller);\n  photo.parentElement.append(stage);\n  photo.style.clipPath = 'inset(0 100% 0 0)';\n\n  const strokeCount = 5;\n  const strokeLength = 550;\n  const shiftLength = 125;\n  const cycle = strokeLength + shiftLength;\n  let startedAt;\n\n  function paintFrame(now) {\n    if (!stage.isConnected) return;\n    startedAt ??= now;\n    const elapsed = now - startedAt;\n    const stroke = Math.min(strokeCount - 1, Math.floor(elapsed / cycle));\n    const offset = elapsed - stroke * cycle;\n    const progress = Math.min(1, offset / strokeLength);\n    const eased = progress * progress * (3 - 2 * progress);\n    const movingUp = stroke % 2 === 0;\n    const edge = movingUp ? (1 - eased) * 100 : eased * 100;\n    const left = stroke * 100 / strokeCount;\n    const right = (stroke + 1) * 100 / strokeCount;\n    const clip = movingUp\n      ? `0 0, ${left}% 0, ${left}% ${edge}%, ${right}% ${edge}%, ${right}% 100%, 0 100%`\n      : `0 0, ${right}% 0, ${right}% ${edge}%, ${left}% ${edge}%, ${left}% 100%, 0 100%`;\n    photo.style.clipPath = `polygon(${clip})`;\n    const shift = Math.max(0, offset - strokeLength) / shiftLength;\n    roller.style.left = `${left + shift * 100 / strokeCount}%`;\n    roller.style.top = `${edge}%`;\n\n    if (stroke === strokeCount - 1 && progress === 1) {\n      photo.style.removeProperty('clip-path');\n      stage.remove();\n      return;\n    }\n    requestAnimationFrame(paintFrame);\n  }\n\n  requestAnimationFrame(paintFrame);\n}\n\nconst apartmentPhoto = document.querySelector('.apartment-cover-photo img');\nif ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {\n  let visible = false;\n  let played = false;\n  function playApartmentPhoto() {\n    if (!visible || played || !apartmentPhoto.complete || !apartmentPhoto.naturalWidth) return;\n    if (apartmentPhoto.dataset.giftSrc && !apartmentPhoto.currentSrc.startsWith('blob:')) return;\n    played = true;\n    apartmentObserver.disconnect();\n    apartmentPhoto.removeEventListener('load', playApartmentPhoto);\n    paintApartmentPhoto(apartmentPhoto);\n  }\n\n  const apartmentObserver = new IntersectionObserver(([entry]) => {\n    visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;\n    playApartmentPhoto();\n  }, { threshold: 0.35 });\n  apartmentPhoto.addEventListener('load', playApartmentPhoto);\n  apartmentObserver.observe(apartmentPhoto);\n}\n\n"
    ],
    [
      "  if (id === 'memory-7') {\n    paintApartmentPhoto();\n    return;\n  }\n",
      ""
    ],
    [
      "const quiz = document.getElementById('kennlernquiz');",
      "const quackieSurprise = document.getElementById('quackie-surprise');\nquackieSurprise.addEventListener('toggle', () => {\n  if (!quackieSurprise.open) return;\n  const dialog = quackieSurprise.closest('.native-window');\n  const photo = quackieSurprise.querySelector('img');\n  requestAnimationFrame(() => {\n    if (!quackieSurprise.open || !dialog.getClientRects().length) return;\n    const top = dialog.scrollTop + photo.getBoundingClientRect().top - dialog.getBoundingClientRect().top - 16;\n    dialog.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });\n  });\n});\n\nconst quiz = document.getElementById('kennlernquiz');"
    ]
  ];

  if (!cover.test(html) || !surprise.test(html) ||
      changes.some(([before]) => html.indexOf(before) < 0 || html.indexOf(before) !== html.lastIndexOf(before))) {
    return html;
  }

  for (const [before, after] of changes) html = html.replace(before, () => after);
  return html
    .replace(cover, '$1<div class="apartment-cover-photo">\n$2\n</div>')
    .replace(surprise, '$1$2 id="quackie-surprise"');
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
    document.write(applyGiftAnimationUpdate(html));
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
