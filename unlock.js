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

function initializeGiftAnimationUpdates() {
  const coverPhoto = document.querySelector('label[for="memory-7"] img');
  if (coverPhoto && !coverPhoto.closest('.apartment-cover-photo')) {
    if (typeof paintApartmentPhoto === 'function') window.paintApartmentPhoto = () => {};
    const wrapper = document.createElement('div');
    wrapper.className = 'apartment-cover-photo';
    coverPhoto.before(wrapper);
    wrapper.append(coverPhoto);
    const style = document.createElement('style');
    style.textContent = ".apartment-cover-photo { position: relative; overflow: hidden; }\n.apartment-cover-photo .fx-paint { position: absolute; inset: 0; pointer-events: none; }\n.fx-paint .roller {\n  position: absolute;\n  width: 20%;\n  height: clamp(12px, 2.7vh, 24px);\n  left: 0;\n  top: 100%;\n  transform: translateY(-50%);\n  border-radius: 5px;\n  background: repeating-linear-gradient(93deg, #fff2 0 1px, transparent 1px 3px), linear-gradient(#fff3ed, #d1b7cd 60%, #a386a2);\n  box-shadow: inset 0 0 0 1px #654e6866, 0 4px 8px #2c19335c;\n}\n.fx-paint .roller::before {\n  content: \"\";\n  position: absolute;\n  left: 100%;\n  top: 50%;\n  width: 8px;\n  height: 28px;\n  border: solid #a29aa1;\n  border-width: 3px 3px 0 0;\n  border-radius: 0 5px 0 0;\n  box-shadow: 1px -1px #fff7;\n}\n.fx-paint .roller::after {\n  content: \"\";\n  position: absolute;\n  left: calc(100% + 5px);\n  top: calc(50% + 23px);\n  width: 10px;\n  height: 30px;\n  border-radius: 4px;\n  background: linear-gradient(90deg, #523c54, #87668b 35%, #483447);\n  box-shadow: 1px 2px 4px #2c19334d;\n}\n";
    document.head.append(style);
    function animateCoverPhoto(photo) {
  const stage = document.createElement('div');
  stage.className = 'fx-paint';
  stage.setAttribute('aria-hidden', 'true');
  const roller = document.createElement('i');
  roller.className = 'roller';
  stage.append(roller);
  photo.parentElement.append(stage);
  photo.style.clipPath = 'inset(0 100% 0 0)';

  const strokeCount = 5;
  const strokeLength = 550;
  const shiftLength = 125;
  const cycle = strokeLength + shiftLength;
  let startedAt;

  function paintFrame(now) {
    if (!stage.isConnected) return;
    startedAt ??= now;
    const elapsed = now - startedAt;
    const stroke = Math.min(strokeCount - 1, Math.floor(elapsed / cycle));
    const offset = elapsed - stroke * cycle;
    const progress = Math.min(1, offset / strokeLength);
    const eased = progress * progress * (3 - 2 * progress);
    const movingUp = stroke % 2 === 0;
    const edge = movingUp ? (1 - eased) * 100 : eased * 100;
    const left = stroke * 100 / strokeCount;
    const right = (stroke + 1) * 100 / strokeCount;
    const clip = movingUp
      ? `0 0, ${left}% 0, ${left}% ${edge}%, ${right}% ${edge}%, ${right}% 100%, 0 100%`
      : `0 0, ${right}% 0, ${right}% ${edge}%, ${left}% ${edge}%, ${left}% 100%, 0 100%`;
    photo.style.clipPath = `polygon(${clip})`;
    const shift = Math.max(0, offset - strokeLength) / shiftLength;
    roller.style.left = `${left + shift * 100 / strokeCount}%`;
    roller.style.top = `${edge}%`;

    if (stroke === strokeCount - 1 && progress === 1) {
      photo.style.removeProperty('clip-path');
      stage.remove();
      return;
    }
    requestAnimationFrame(paintFrame);
  }

  requestAnimationFrame(paintFrame);
}


    const apartmentPhoto = coverPhoto;
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let visible = false;
  let played = false;
  function playApartmentPhoto() {
    if (!visible || played || !apartmentPhoto.complete || !apartmentPhoto.naturalWidth) return;
    if (apartmentPhoto.currentSrc.startsWith('data:image/gif')) return;
    played = true;
    apartmentObserver.disconnect();
    apartmentPhoto.removeEventListener('load', playApartmentPhoto);
    animateCoverPhoto(apartmentPhoto);
  }

  const apartmentObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
    playApartmentPhoto();
  }, { threshold: 0.35 });
  apartmentPhoto.addEventListener('load', playApartmentPhoto);
  apartmentObserver.observe(apartmentPhoto);
}


  }

  const surprise = document.querySelector('#memory-2 ~ .native-overlay details.secret');
  if (surprise && surprise.id !== 'quackie-surprise') {
    const quackieSurprise = surprise;
quackieSurprise.addEventListener('toggle', () => {
  if (!quackieSurprise.open) return;
  const dialog = quackieSurprise.closest('.native-window');
  const photo = quackieSurprise.querySelector('img');
  requestAnimationFrame(() => {
    if (!quackieSurprise.open || !dialog.getClientRects().length) return;
    const top = dialog.scrollTop + photo.getBoundingClientRect().top - dialog.getBoundingClientRect().top - 16;
    dialog.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
});


  }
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
    document.write(`<script>(${initializeGiftAnimationUpdates.toString()})();</script>`);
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
