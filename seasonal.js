function installSeasonalDecor(branchSource, previewMonth) {
  const month = previewMonth ?? Number(new Intl.DateTimeFormat('en', {
    month: 'numeric', timeZone: 'Europe/Berlin',
  }).format(new Date()));
  document.documentElement.toggleAttribute('data-gift-branch', month === 12);
  const season = month >= 3 && month <= 5 ? 'spring' : [12, 1, 2].includes(month) ? 'winter' : 'off';
  document.documentElement.dataset.giftSeason = season;
  document.querySelector('.gift-winter')?.remove();
  if (season !== 'winter') return;
  const decoration = document.createElement('div');
  decoration.className = 'gift-winter';
  decoration.setAttribute('aria-hidden', 'true');
  if (month === 12) {
    const branch = document.createElement('img');
    branch.className = 'gift-winter-branch';
    branch.src = branchSource;
    branch.alt = '';
    decoration.append(branch);
  }
  const count = matchMedia('(max-width: 600px)').matches ? 20 : 37;
  for (let index = 0; index < count; index += 1) {
    const flake = document.createElement('span');
    const depth = Math.random();
    const duration = 12 + (1 - depth) * 13 + Math.random() * 5;
    flake.className = 'gift-snowflake';
    flake.textContent = ['❄', '❅', '❆'][index % 3];
    flake.style.left = (index + Math.random()) * 100 / count + '%';
    flake.style.setProperty('--flake-size', (6 + depth * 14).toFixed(1) + 'px');
    flake.style.setProperty('--flake-opacity', (0.25 + depth * 0.65).toFixed(2));
    flake.style.setProperty('--fall-duration', duration + 's');
    flake.style.setProperty('--fall-delay', -Math.random() * duration + 's');
    flake.style.setProperty('--drift', Math.round((Math.random() - 0.5) * 110) + 'px');
    flake.style.setProperty('--still-y', Math.random() * 100 + 'vh');
    decoration.append(flake);
  }
  document.body.append(decoration);
}
