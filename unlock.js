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

// Desktop cloudscape: keep the original touch layout, but avoid nested blur/mask
// surfaces and stop animation work while the visitor scrolls or a scene is offscreen.
function initializeFuturePerformance() {
  const page = document.querySelector('.future-page');
  if (!page || document.getElementById('gift-future-performance')) return;
  const style = document.createElement('style');
  style.id = 'gift-future-performance';
  style.textContent = `
    @media (min-width: 681px) and (hover: hover) and (pointer: fine) {
      .future-page::before, .future-page::after {
        filter: none;
      }
      .future-page .dream-window:nth-child(n) {
        filter: none;
        will-change: auto;
      }
      .future-page .cloud-frame {
        filter: none;
      }
      .future-page .cloud-puff {
        filter: none;
        -webkit-mask-image: none;
        mask-image: none;
        background: radial-gradient(ellipse closest-side at 46% 43%,
          #fff 0%, #fff 40%, #f9fafb 59%, #e8ecf1b3 77%, #dce2eb40 90%, transparent 100%);
      }
      .future-page .cloud-veil::before {
        filter: none;
        background: radial-gradient(ellipse closest-side, #f8f9fbdd 0%, #f8f9fb99 53%, transparent 100%);
      }
      .future-page .dream-photo { will-change: auto; }
      .future-page.is-future-scrolling .dream-window,
      .future-page.is-future-scrolling .dream-photo,
      .future-page.is-future-scrolling .cloud-veil::before,
      .future-page .dream-window.is-future-offscreen,
      .future-page .dream-window.is-future-offscreen .dream-photo,
      .future-page .dream-window.is-future-offscreen .cloud-veil::before {
        animation-play-state: paused;
      }
    }
  `;
  document.head.append(style);
  const desktop = matchMedia('(min-width: 681px) and (hover: hover) and (pointer: fine)');
  const scenes = [...page.querySelectorAll('.dream-window')];
  let idleTimer;
  let observer;
  const resume = () => {
    clearTimeout(idleTimer);
    page.classList.remove('is-future-scrolling');
  };
  const onScroll = () => {
    if (!desktop.matches || page.hidden || document.hidden) return;
    if (!page.classList.contains('is-future-scrolling')) page.classList.add('is-future-scrolling');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(resume, 180);
  };
  const configure = () => {
    resume();
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener('scroll', onScroll);
    scenes.forEach(scene => scene.classList.remove('is-future-offscreen'));
    if (!desktop.matches) return;
    window.addEventListener('scroll', onScroll, {passive: true});
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('is-future-offscreen', !entry.isIntersecting);
      }, {rootMargin: '80px 0px'});
      scenes.forEach(scene => observer.observe(scene));
    }
  };
  desktop.addEventListener('change', configure);
  configure();
}

function initializeGiftMenuNavigation() {
  const menu = document.querySelector('.site-menu');
  const future = document.querySelector('.future-page');
  menu?.addEventListener('click', event => {
    const link = event.target.closest('nav a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    event.stopPropagation();
    menu.open = false;

    const url = new URL(location.href);
    const leavingFuture = future && !future.hidden;
    if (leavingFuture) {
      showFuturePage(false);
      url.searchParams.delete('seite');
    }
    url.hash = hash;
    if (url.href !== location.href) history.pushState({ future: false }, '', url);

    const navigate = () => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    if (leavingFuture) requestAnimationFrame(navigate);
    else navigate();
  }, true);

  // The story's popstate handler resets to the top when switching page views.
  // For history moves within the story, let the browser restore its position.
  window.addEventListener('popstate', event => {
    if (future?.hidden && new URL(location.href).searchParams.get('seite') !== 'zukunft') {
      event.stopImmediatePropagation();
    }
  }, true);
}

function initializeGiftAnimationUpdates() {
  const recordLabel = document.querySelector('#song .record span');
  if (recordLabel) recordLabel.textContent = 'Bei dir bin ich zu Hause';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const style = document.createElement('style');
  style.textContent = ".gift-apartment-photo { position: relative; overflow: hidden; }\n.gift-apartment-photo .gift-apartment-roller { position: absolute; inset: 0; pointer-events: none; }\n.gift-apartment-roller .roller {\n  position: absolute;\n  width: 20%;\n  height: clamp(12px, 2.7vh, 24px);\n  left: 0;\n  top: 100%;\n  transform: translateY(-50%);\n  border-radius: 5px;\n  background: repeating-linear-gradient(93deg, #fff2 0 1px, transparent 1px 3px), linear-gradient(#fff3ed, #d1b7cd 60%, #a386a2);\n  box-shadow: inset 0 0 0 1px #654e6866, 0 4px 8px #2c19335c;\n}\n.gift-apartment-roller .roller::before {\n  content: \"\";\n  position: absolute;\n  left: 100%;\n  top: 50%;\n  width: 8px;\n  height: 28px;\n  border: solid #a29aa1;\n  border-width: 3px 3px 0 0;\n  border-radius: 0 5px 0 0;\n  box-shadow: 1px -1px #fff7;\n}\n.gift-apartment-roller .roller::after {\n  content: \"\";\n  position: absolute;\n  left: calc(100% + 5px);\n  top: calc(50% + 23px);\n  width: 10px;\n  height: 30px;\n  border-radius: 4px;\n  background: linear-gradient(90deg, #523c54, #87668b 35%, #483447);\n  box-shadow: 1px 2px 4px #2c19334d;\n}\n\n.gift-apartment-photo { width: fit-content; max-width: 100%; margin-inline: auto; }\n.gift-apartment-photo > img { display: block; }\n.gift-silver-star { margin: 0 0 1.25rem; overflow: hidden; border-radius: 12px; }\n.gift-silver-star svg { display: block; width: 100%; height: auto; }\n.gift-silver-star .gift-silver-rail { fill: none;  }\n.gift-silver-star .gift-silver-bubble { opacity: 0; transition: opacity .16s ease; }\n.gift-silver-star .gift-silver-bubble[data-visible] { opacity: 1; }\n";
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
    const trackSections = [
      'M30 258 L222 84 C246 62 266 35 289 39 C303 41 312 51 318 63',
      'M318 63 C344 113 364 243 427 251 C456 255 476 227 493 203',
      'M493 203 C522 162 546 164 571 194 C589 216 611 249 646 249',
    ];
    stage.innerHTML = `
      <svg viewBox="0 0 680 290" role="img" aria-label="Silver Star mit silbergrauer Stahlschiene, dunklem Zug und steiler erster Abfahrt">
        <defs>
          <linearGradient id="gift-silver-sky" x2="0%" y2="100%">
            <stop stop-color="#7eb8e6"/><stop offset="1" stop-color="#e1eff5"/>
          </linearGradient>
          <g id="gift-silver-row">
            <path d="M-7 -5H8L7 0H-7Z" fill="#222b36" stroke="#828d9d" stroke-width=".8"/>
            <path d="M-6 -5L-7 -13Q-5 -16 -2 -13L0 -5M0 -5L-1 -13Q1 -16 4 -13L6 -5" fill="#263140" stroke="#a3aeb9" stroke-width=".7"/>
            <path d="M-5 -10L-2 -6M1 -10L4 -6" stroke="#839cc0" stroke-width="1.5"/>
          </g>
        </defs>
        <rect width="680" height="290" fill="url(#gift-silver-sky)"/>
        <path d="M15 66Q32 47 54 58Q79 39 105 63H138M444 81Q467 56 494 75Q527 56 551 78H601" fill="none" stroke="#f4fbff" stroke-width="7" stroke-linecap="round" opacity=".65"/>
        <path d="M0 265Q65 251 120 263T240 264T360 261T480 264T600 262T680 260V290H0Z" fill="#799477"/>
        <path d="M0 277H680" stroke="#55745d" stroke-width="2"/>
        <g fill="none" stroke="#465665" stroke-width="5" stroke-linecap="round">
          <path d="M65 226L58 278M115 181L101 278M170 131L155 278M226 81L210 278M278 45L249 278M302 49L334 278M329 90L356 278M350 151L385 278M383 218L406 278M448 249L459 278M496 202L482 278M543 174L530 278M575 199L591 278M614 239L627 278"/>
          <path d="M198 278L226 81L254 278M265 278L302 49L319 278M521 278L543 174L559 278" stroke="#5d6e7c" stroke-width="2.5"/>
        </g>
        <path d="M31 250L221 77" stroke="#687887" stroke-width="2" stroke-dasharray="3 3"/>
        ${trackSections.map(d => `<path class="gift-silver-rail" d="${d}" stroke="#687989" stroke-width="10"/><path d="${d}" fill="none" stroke="#c7d1d9" stroke-width="6"/><path d="${d}" fill="none" stroke="#f0f3f5" stroke-width="1.5" transform="translate(0 -2)"/>`).join('')}
        ${Array.from({ length: 9 }, (_, i) => `<g class="gift-silver-row" transform="translate(${30 - i * 2} 258)"><use href="#gift-silver-row"/>${i === 0 ? '<path d="M0 -8H11L15 -4L10 -1H0Z" fill="#293642" stroke="#b6c3d0" stroke-width="1"/><path d="M4 -5H10" stroke="#e0e8f1" stroke-width="1"/>' : ''}</g>`).join('')}
        <g class="gift-silver-bubble" aria-hidden="true">
          <path d="M425 42H625Q637 42 637 54V78Q637 90 625 90H469L443 107L451 90H425Q413 90 413 78V54Q413 42 425 42Z" fill="#fffdfd" stroke="#54718c" stroke-width="2"/>
          <text x="525" y="72" text-anchor="middle" fill="#293e54" font-size="21" font-family="system-ui, sans-serif">Aaaaaaaahhhhhhhh!</text>
        </g>
      </svg>`;
    const oldStage = coasterBody.querySelector('.theme-stage, .silver-star-stage, .silver-star-animation');
    if (oldStage && !oldStage.querySelector('img, picture, video, a, button, p')) oldStage.replaceWith(stage);
    else coasterBody.querySelector('h2')?.after(stage);

    const tracks = [...stage.querySelectorAll('.gift-silver-rail')];
    const rows = [...stage.querySelectorAll('.gift-silver-row')];
    const bubble = stage.querySelector('.gift-silver-bubble');
    let frame;
    function moveTrain(section, fraction) {
      rows.forEach((row, index) => {
        let pathIndex = section;
        let path = tracks[pathIndex];
        let length = path.getTotalLength();
        let distance = fraction * length - index * 10;
        while (distance < 0 && pathIndex > 0) {
          path = tracks[--pathIndex];
          length = path.getTotalLength();
          distance += length;
        }
        row.removeAttribute('visibility');
        if (distance < 0) {
          row.setAttribute('visibility', 'hidden');
          return;
        }
        const position = path.getPointAtLength(distance);
        const before = path.getPointAtLength(Math.max(0, distance - 1));
        const after = path.getPointAtLength(Math.min(length, distance + 1));
        const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
        row.setAttribute('transform', `translate(${position.x} ${position.y}) rotate(${angle})`);
      });
    }
    moveTrain(0, 0.24);
    coasterToggle.addEventListener('change', () => {
      cancelAnimationFrame(frame);
      bubble.removeAttribute('data-visible');
      moveTrain(0, 0.24);
      if (!coasterToggle.checked || reducedMotion.matches) return;
      let start;
      function animate(now) {
        start ??= now;
        const elapsed = now - start;
        if (elapsed < 3700) moveTrain(0, 0.24 + 0.76 * elapsed / 3700);
        else if (elapsed < 4700) moveTrain(1, ((elapsed - 3700) / 1000) ** 1.55);
        else moveTrain(2, Math.min(1, (elapsed - 4700) / 1200));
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


// The controls below deter casual copying; they do not prevent OS screenshots.
function installGiftCopyProtection() {
  if (document.getElementById('gift-copy-protection-style')) return;
  const style = document.createElement('style');
  style.id = 'gift-copy-protection-style';
  style.textContent = String.raw`
    img, picture, video, canvas {
      -webkit-touch-callout: none;
      -webkit-user-drag: none;
      -webkit-user-select: none;
      user-select: none;
    }
    #gift-copy-notice {
      position: fixed; inset: 0; margin: auto;
      box-sizing: border-box; width: min(90vw, 22rem); max-height: 85vh;
      overflow: auto; padding: 1.65rem; border: 1px solid #977761;
      border-radius: 1.2rem; background: #302426; color: #f1dcc5;
      box-shadow: 0 16px 70px #0008; text-align: center;
      font: 1rem/1.5 system-ui, sans-serif;
    }
    #gift-copy-notice::backdrop { background: #1b1018b3; }
    #gift-copy-notice .gift-copy-symbol {
      display: block; color: #dbb88d; width: 2rem; height: 2rem;
      margin: 0 auto .85rem;
    }
    #gift-copy-notice h2 {
      margin: 0 0 .8rem; color: #f1dcc5; font: 1.55rem/1.2 Georgia, serif;
    }
    #gift-copy-notice p { margin: .65rem 0; color: #e5d2c5; }
    #gift-copy-notice .gift-copy-signature {
      border-top: 1px solid #695147; margin: 1.1rem 0 .8rem;
      padding-top: .75rem; color: #c9ab93; font-size: .85rem;
    }
    #gift-copy-notice button {
      display: block; position: static; width: 100%; margin: .75rem 0 0;
      padding: .7rem 1rem; border-radius: .55rem; background: #d0b08d;
      color: #302221; border: 0; font: 600 1rem/1.4 system-ui, sans-serif;
      cursor: pointer; min-height: 44px;
    }
    #gift-copy-notice button:focus-visible { outline: 2px solid #fff3da; outline-offset: 3px; }
    @media print {
      img, picture, video, canvas, svg, object, embed, iframe,
      #gift-copy-notice { display: none !important; }
      *, *::before, *::after { background-image: none !important; }
    }
  `;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.id = 'gift-copy-notice';
  dialog.setAttribute('aria-labelledby', 'gift-copy-title');
  dialog.setAttribute('aria-describedby', 'gift-copy-description');
  dialog.innerHTML = '<svg class="gift-copy-symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="M12 8v5m0 3h.01"/></svg><h2 id="gift-copy-title">Geschützte Erinnerungen</h2><p id="gift-copy-description">Diese Webseite enthält persönliche und private Erinnerungen.</p><p>Das unerlaubte Kopieren, Speichern und Weitergeben der Bilder und Inhalte ist untersagt.</p><p class="gift-copy-signature">Für Dich, Engel ♡</p><button type="button" autofocus>Verstanden</button>';
  document.body.append(dialog);
  dialog.querySelector('button').addEventListener('click', () => dialog.close());

  document.addEventListener('contextmenu', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    // Keep password managers, accessibility and normal editing available.
    if (target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), #gift-copy-notice')) return;
    if (event.cancelable) event.preventDefault();
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else window.alert('Geschützte Erinnerungen: Das unerlaubte Kopieren, Speichern und Weitergeben der Bilder und Inhalte ist untersagt.');
    }
  }, { capture: true });
  document.addEventListener('dragstart', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (target?.closest('img, picture, video, canvas') ||
        target?.closest('a')?.querySelector('img, picture, video, canvas')) {
      event.preventDefault();
    }
  }, { capture: true });
}

installGiftCopyProtection();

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
    const dateInBerlin = () => new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Berlin',
    }).format(new Date());
    async function openGiftPage() {
      const html = new TextDecoder().decode(await decryptFile(base, revision, 'index.html', key));
      await controllerForGift();
      field.value = '';
      document.open();
      navigator.serviceWorker.addEventListener('message', event => {
        if (event.data !== 'gift-media-key') return;
        event.ports[0]?.postMessage({ key, revision: mediaRevision });
      });
      document.write(html);
      document.write('<link rel="stylesheet" href="seasonal.css?v=album5">');
      document.write('<link rel="stylesheet" href="album-layout.css?v=1">');
      if (typeof installSeasonalDecor === 'function') {
        const branchSource = new URL('winter-branch.webp?v=winter1', base).href;
        document.write(`<script>(${installSeasonalDecor.toString()})(${JSON.stringify(branchSource)});</script>`);
      }
      document.write(`<script>(${initializeGiftAnimationUpdates.toString()})();</script>`);
      document.write(`<script>(${initializeGiftMenuNavigation.toString()})();</script>`);
      document.close();
      initializeFuturePerformance();
      installMediaHydrator(document, key);
      // The private narration is split into individually sealed media chunks.
      const letterVoice = document.getElementById('letter-voice');
      if (letterVoice) {
        Promise.all(Array.from({ length: 8 }, (_, i) =>
          decryptFile(base, mediaRevision, 'assets/letter-voice-v2.part' + i, key)
        )).then(parts => {
          letterVoice.src = URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' }));
          letterVoice.dispatchEvent(new Event('gift-voice-ready'));
        }).catch(error => {
          console.error('Encrypted letter narration unavailable', error);
          letterVoice.dispatchEvent(new Event('gift-voice-error'));
        });
      }
      installGiftCopyProtection();
    }

    const today = dateInBerlin();
    if (today < '2026-12-01' || today > '2026-12-24') {
      await openGiftPage();
      return;
    }

    const calendar = new TextDecoder().decode(await decryptFile(base, revision, 'advent-2026-v8.html', key));
    field.value = '';
    document.open();
    document.write(calendar);
    document.close();
    installGiftCopyProtection();

    const gift = document.getElementById('gift');
    let openingGift = false;
    async function showGift(fromCalendarDoor) {
      if (openingGift) return;
      openingGift = true;
      if (fromCalendarDoor) gift.disabled = true;
      try {
        await openGiftPage();
      } catch (error) {
        console.error('Gift page unavailable:', error);
        if (fromCalendarDoor) {
          const message = document.getElementById('door-text');
          if (message) message.textContent = 'Das Geschenk konnte gerade nicht geladen werden. Versuch es noch einmal.';
          gift.disabled = false;
        }
        openingGift = false;
      }
    }

    gift.addEventListener('click', () => {
      if (dateInBerlin() >= '2026-12-24' && !gift.disabled) showGift(true);
    });

    const fourthLight = document.querySelector('.festive-lights > i:nth-child(4)');
    if (fourthLight) {
      const touchStyle = document.createElement('style');
      touchStyle.textContent = `
        .festive-lights > i:nth-child(4) { touch-action: manipulation; }
        .festive-lights > i:nth-child(4)::after {
          content: "";
          position: absolute;
          inset: -10px -8px;
        }
      `;
      document.head.append(touchStyle);
      let taps = 0;
      let lastTap = 0;
      fourthLight.addEventListener('click', event => {
        if (event.detail === 0 || openingGift) return;
        const now = performance.now();
        taps = now - lastTap > 650 ? 1 : taps + 1;
        lastTap = now;
        if (taps === 5) {
          taps = 0;
          showGift(false);
        }
      });
    }
  } catch (error) {
    console.error('Gift unlock failed:', error);
    status.textContent = error.name === 'OperationError'
      ? 'Das Passwort stimmt nicht. Versuch es noch einmal.'
      : 'Das Geschenk konnte nicht geladen werden. Öffne den Link direkt in Safari und versuche es erneut.';
    button.disabled = false;
  }
});
