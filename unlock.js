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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const style = document.createElement('style');
  style.textContent = ".gift-apartment-photo { position: relative; overflow: hidden; }\n.gift-apartment-photo .gift-apartment-roller { position: absolute; inset: 0; pointer-events: none; }\n.gift-apartment-roller .roller {\n  position: absolute;\n  width: 20%;\n  height: clamp(12px, 2.7vh, 24px);\n  left: 0;\n  top: 100%;\n  transform: translateY(-50%);\n  border-radius: 5px;\n  background: repeating-linear-gradient(93deg, #fff2 0 1px, transparent 1px 3px), linear-gradient(#fff3ed, #d1b7cd 60%, #a386a2);\n  box-shadow: inset 0 0 0 1px #654e6866, 0 4px 8px #2c19335c;\n}\n.gift-apartment-roller .roller::before {\n  content: \"\";\n  position: absolute;\n  left: 100%;\n  top: 50%;\n  width: 8px;\n  height: 28px;\n  border: solid #a29aa1;\n  border-width: 3px 3px 0 0;\n  border-radius: 0 5px 0 0;\n  box-shadow: 1px -1px #fff7;\n}\n.gift-apartment-roller .roller::after {\n  content: \"\";\n  position: absolute;\n  left: calc(100% + 5px);\n  top: calc(50% + 23px);\n  width: 10px;\n  height: 30px;\n  border-radius: 4px;\n  background: linear-gradient(90deg, #523c54, #87668b 35%, #483447);\n  box-shadow: 1px 2px 4px #2c19334d;\n}\n\n.gift-apartment-photo { width: fit-content; max-width: 100%; margin-inline: auto; }\n.gift-apartment-photo > img { display: block; }\n.gift-silver-star { margin: 0 0 1.25rem; overflow: hidden; border-radius: 12px; }\n.gift-silver-star svg { display: block; width: 100%; height: auto; }\n.gift-silver-star .gift-silver-rail { fill: none; stroke: #35394e; stroke-width: 5; }\n.gift-silver-star .gift-silver-bubble { opacity: 0; transition: opacity .16s ease; }\n.gift-silver-star .gift-silver-bubble[data-visible] { opacity: 1; }\n";
  document.head.append(style);

  function animateApartmentPhoto(photo, toggle) {
  const stage = document.createElement('div');
  stage.className = 'gift-apartment-roller';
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
    if (!toggle.checked) {
      photo.style.removeProperty('clip-path');
      stage.remove();
      return;
    }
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

  const apartmentToggle = document.getElementById('memory-7');
  const apartmentDialog = document.querySelector('#memory-7 ~ .native-overlay');
  const apartmentPhoto = apartmentDialog?.querySelector('img.modalimg');
  if (apartmentToggle && apartmentPhoto) {
    if (typeof paintApartmentPhoto === 'function') window.paintApartmentPhoto = () => {};
    apartmentDialog.querySelector('.paint-roller')?.closest('.theme-stage')?.remove();
    const wrapper = document.createElement('div');
    wrapper.className = 'gift-apartment-photo';
    apartmentPhoto.before(wrapper);
    wrapper.append(apartmentPhoto);
    let played = false;
    function playApartmentPhoto() {
      if (!apartmentToggle.checked || played || reducedMotion.matches ||
          !apartmentPhoto.complete || !apartmentPhoto.naturalWidth ||
          apartmentPhoto.currentSrc.startsWith('data:image/gif')) return;
      played = true;
      animateApartmentPhoto(apartmentPhoto, apartmentToggle);
    }
    apartmentToggle.addEventListener('change', () => {
      if (!apartmentToggle.checked) {
        played = false;
        apartmentPhoto.style.removeProperty('clip-path');
        wrapper.querySelector('.gift-apartment-roller')?.remove();
        return;
      }
      apartmentPhoto.loading = 'eager';
      requestAnimationFrame(playApartmentPhoto);
    });
    apartmentPhoto.addEventListener('load', playApartmentPhoto);
  }

  const coasterToggle = document.getElementById('europapark');
  const coasterBody = document.querySelector('#europapark ~ .native-overlay .modalbody');
  if (coasterToggle && coasterBody) {
    if (typeof effects === 'object' && effects) delete effects.europapark;
    const stage = document.createElement('div');
    stage.className = 'gift-silver-star';
    stage.innerHTML = "<svg viewBox=\"0 0 640 290\" role=\"img\" aria-label=\"Ein Silver-Star-Wagen erklimmt einen hohen Hügel und fährt steil hinab\">\n<defs><linearGradient id=\"gift-silver-sky\" x2=\"0\" y2=\"1\"><stop stop-color=\"#cfdff9\"/><stop offset=\"1\" stop-color=\"#f8e9e9\"/></linearGradient></defs>\n<rect width=\"640\" height=\"290\" fill=\"url(#gift-silver-sky)\"/>\n<path d=\"M0 271H640\" stroke=\"#a9a0b7\" stroke-width=\"2\"/>\n<path d=\"M75 199V271M123 155V271M170 100V271M216 48V271M263 38V271M309 89V271M357 182V271M406 240V271M458 223V271M515 193V271M572 223V271\" fill=\"none\" stroke=\"#7b7892\" stroke-width=\"2\" opacity=\".65\"/>\n<path class=\"gift-silver-rail\" d=\"M18 238C108 212 164 112 216 48C237 23 263 23 280 48\"/>\n<path class=\"gift-silver-rail\" d=\"M280 48C323 94 353 247 411 246C436 245 450 227 464 217\"/>\n<path class=\"gift-silver-rail\" d=\"M464 217C510 168 548 190 575 225S611 248 630 244\"/>\n<g class=\"gift-silver-train\" transform=\"translate(24 234)\">\n<path d=\"M-25 -9H27L22 1H-22Z\" fill=\"#6a275c\" stroke=\"#fff5ff\" stroke-width=\"1.5\"/>\n<path d=\"M-21 -10V-18H-11V-10M-5 -10V-18H5V-10M11 -10V-18H21V-10\" fill=\"#ba70a1\"/>\n<circle cx=\"-16\" cy=\"2\" r=\"3\" fill=\"#383447\"/><circle cx=\"0\" cy=\"2\" r=\"3\" fill=\"#383447\"/><circle cx=\"16\" cy=\"2\" r=\"3\" fill=\"#383447\"/>\n</g>\n<g class=\"gift-silver-bubble\" aria-hidden=\"true\">\n<path d=\"M407 48H597Q609 48 609 60V83Q609 95 597 95H448L426 111L432 95H407Q395 95 395 83V60Q395 48 407 48Z\" fill=\"#fffafc\" stroke=\"#8f5681\" stroke-width=\"2\"/>\n<text x=\"502\" y=\"78\" text-anchor=\"middle\" fill=\"#57304d\" font-size=\"21\" font-family=\"system-ui, sans-serif\">Aaaaaaaahhhhhhhh!</text>\n</g></svg>";
    const oldStage = coasterBody.querySelector('.theme-stage, .silver-star-stage, .silver-star-animation');
    if (oldStage && !oldStage.querySelector('img, picture, video, a, button, p')) oldStage.replaceWith(stage);
    else coasterBody.querySelector('h2')?.after(stage);

    const tracks = [...stage.querySelectorAll('.gift-silver-rail')];
    const train = stage.querySelector('.gift-silver-train');
    const bubble = stage.querySelector('.gift-silver-bubble');
    let frame;
    function moveTrain(path, distance) {
      const length = path.getTotalLength();
      const position = path.getPointAtLength(distance * length);
      const before = path.getPointAtLength(Math.max(0, distance * length - 1));
      const after = path.getPointAtLength(Math.min(length, distance * length + 1));
      const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
      train.setAttribute('transform', `translate(${position.x} ${position.y}) rotate(${angle})`);
    }
    coasterToggle.addEventListener('change', () => {
      cancelAnimationFrame(frame);
      bubble.removeAttribute('data-visible');
      moveTrain(tracks[0], 0);
      if (!coasterToggle.checked || reducedMotion.matches) return;
      let start;
      function animate(now) {
        start ??= now;
        const elapsed = now - start;
        if (elapsed < 3700) moveTrain(tracks[0], elapsed / 3700);
        else if (elapsed < 4700) moveTrain(tracks[1], ((elapsed - 3700) / 1000) ** 1.55);
        else moveTrain(tracks[2], Math.min(1, (elapsed - 4700) / 1200));
        bubble.toggleAttribute('data-visible', (elapsed >= 3975 && elapsed < 4550) || (elapsed >= 4750 && elapsed < 5500));
        if (elapsed < 5900 && coasterToggle.checked) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    });
  }

  const surprise = document.querySelector('#memory-2 ~ .native-overlay details.secret');
  if (surprise && surprise.id !== 'quackie-surprise') {
    surprise.addEventListener('toggle', () => {
      if (!surprise.open) return;
      const dialog = surprise.closest('.native-window');
      const photo = surprise.querySelector('img');
      requestAnimationFrame(() => {
        if (!surprise.open || !dialog?.getClientRects().length || !photo) return;
        const top = dialog.scrollTop + photo.getBoundingClientRect().top - dialog.getBoundingClientRect().top - 16;
        dialog.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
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
