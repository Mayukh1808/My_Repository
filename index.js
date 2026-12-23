/* =========================================================
   Mayukh Bhattacharya — Portfolio interactions
   ========================================================= */

/* ---------- Mobile menu ---------- */
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
function setMenu(open) {
  navMenu.classList.toggle('show', open);
  navToggle.setAttribute('aria-expanded', String(open));
}
navToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('show')));
navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  if (navMenu.classList.contains('show')) navToggle.focus();
  setMenu(false);
}));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navMenu.classList.contains('show')) {
    setMenu(false);
    navToggle.focus();
  }
});

/* ---------- Header background on scroll ---------- */
const header = document.getElementById('header');
const backToTop = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
  backToTop.classList.toggle('show', window.scrollY > 500);
});

/* ---------- Active nav link on scroll ---------- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  sections.forEach((section) => {
    const top = section.offsetTop - 100;
    const bottom = top + section.offsetHeight;
    const id = section.getAttribute('id');
    if (scrollY >= top && scrollY < bottom) {
      navLinks.forEach((l) => l.classList.remove('active'));
      const active = document.querySelector(`.nav__link[href="#${id}"]`);
      navLinks.forEach((link) => link.removeAttribute('aria-current'));
      if (active) {
        active.classList.add('active');
        active.setAttribute('aria-current', 'location');
      }
    }
  });
});

/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll(
  '.about__container, .skills__group, .skills__tags, .timeline__item, .project-card, .contact__card, .contact__form'
);
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach((el) => {
  el.classList.add('reveal');
  observer.observe(el);
});

/* ---------- Skill bars animate on scroll ---------- */
const skillBars = document.querySelectorAll('.skills__bar');
const barsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.skills__bar-fill');
        fill.style.width = entry.target.dataset.width + '%';
        barsObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.4 }
);
skillBars.forEach((bar) => barsObserver.observe(bar));

/* ---------- Contact form (Web3Forms) ---------- */
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');
const contactButton = contactForm.querySelector('[type="submit"]');
const contactLabel = contactButton.querySelector('span');

function setContactStatus(message, state) {
  contactStatus.textContent = message;
  contactStatus.dataset.state = state;
}

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (contactButton.disabled) return;

  const formData = new FormData(contactForm);
  for (const field of ['name', 'message']) {
    const value = formData.get(field).trim();
    if (!value) {
      setContactStatus(`Please enter your ${field}.`, 'error');
      contactForm.elements.namedItem(field).focus();
      return;
    }
    formData.set(field, value);
  }
  formData.set('subject', formData.get('subject').trim() || 'Portfolio inquiry');
  contactButton.disabled = true;
  contactLabel.textContent = 'Sending…';
  setContactStatus('Sending your message…', 'pending');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData)),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error('Submission not accepted');
    contactForm.reset();
    setContactStatus('Message sent. Thanks for reaching out!', 'success');
  } catch {
    setContactStatus('Couldn’t confirm delivery. Try again or use the email link beside the form.', 'error');
  } finally {
    clearTimeout(timeout);
    contactButton.disabled = false;
    contactLabel.textContent = 'Send Message';
  }
});
/* ---------- Project filtering ---------- */
const projectFilters = document.getElementById('project-filters');
const projectStatus = document.getElementById('project-status');
const projectCards = [...document.querySelectorAll('#project-grid [data-category]')];
const filterButtons = [...projectFilters.querySelectorAll('button[data-filter]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const projectAnimations = new Map();

function cancelProjectAnimations() {
  projectAnimations.forEach((animation) => animation.cancel());
  projectAnimations.clear();
}
reducedMotion.addEventListener('change', cancelProjectAnimations);

function filterProjects(selected, animate = false) {
  const filter = selected.dataset.filter;
  let visibleCount = 0;
  cancelProjectAnimations();
  filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
  projectCards.forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.category !== filter;
    if (card.hidden) return;
    const position = visibleCount++;
    if (animate && !reducedMotion.matches && typeof card.animate === 'function') {
      card.classList.add('visible');
      observer.unobserve(card);
      const animation = card.animate(
        [{ opacity: .25, translate: '0 9px' }, { opacity: 1, translate: '0 0' }],
        { duration: 260, delay: position * 30, easing: 'ease-out', fill: 'backwards' }
      );
      projectAnimations.set(card, animation);
      animation.onfinish = () => projectAnimations.delete(card);
    }
  });
  const category = filter === 'all' ? '' : `${selected.textContent.toLowerCase()} `;
  projectStatus.textContent = `Showing ${visibleCount} ${category}${visibleCount === 1 ? 'project' : 'projects'}`;
}

filterButtons.forEach((button) => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') !== 'true') filterProjects(button, true);
}));
projectFilters.hidden = false;
filterProjects(filterButtons[0]);

/* ---------- Portfolio console: fixed, local responses ---------- */
const terminalPanel = document.getElementById('hero-terminal');
const terminalCommand = document.getElementById('terminal-command');
const terminalScreen = document.getElementById('terminal-screen');
const terminalStatus = document.getElementById('terminal-status');
const terminalButtons = [...terminalPanel.querySelectorAll('[data-terminal]')];
const terminalResponses = {
  whoami: 'Mayukh Bhattacharya / Software Engineer at CGI',
  stack: 'Java / Spring Boot / Spring Batch / Oracle SQL / MySQL',
  work: 'Fund accounting systems / REST APIs / batch workflows',
};
const decodeParts = [...document.querySelectorAll('#hero-title .hero-decode > [aria-hidden]')].map((overlay) => ({
  overlay,
  letters: [...overlay.previousElementSibling.textContent],
}));
const decodeAlphabet = '01#%+?';
let decodeFrame = 0;
let terminalFrame = 0;
let terminalText = terminalResponses.whoami;

function revealHeadline() {
  cancelAnimationFrame(decodeFrame);
  decodeParts.forEach(({ overlay }) => {
    overlay.textContent = '';
    overlay.parentElement.classList.remove('is-decoding');
  });
}

function decodeHeadline() {
  if (reducedMotion.matches || !decodeParts.length) return;
  let start;
  const total = decodeParts.reduce((sum, { letters }) => sum + letters.length, 0);
  let lastStep = -1;
  function update(now) {
    start ??= now;
    const step = Math.floor((now - start) / 42);
    if (step >= total) return revealHeadline();
    if (step !== lastStep) {
      let offset = 0;
      decodeParts.forEach(({ overlay, letters }) => {
        const pending = step < offset + letters.length;
        overlay.textContent = pending ? letters.map((letter, index) => {
          const position = index + offset;
          return position < step || letter === '.' ? letter : decodeAlphabet[(step + position * 5) % decodeAlphabet.length];
        }).join('') : '';
        overlay.parentElement.classList.toggle('is-decoding', pending);
        offset += letters.length;
      });
      lastStep = step;
    }
    decodeFrame = requestAnimationFrame(update);
  }
  decodeFrame = requestAnimationFrame(update);
}

function finishTerminal() {
  cancelAnimationFrame(terminalFrame);
  terminalScreen.textContent = terminalText;
  terminalScreen.classList.remove('is-typing');
}

function runPortfolioCommand(button) {
  cancelAnimationFrame(terminalFrame);
  const command = button.dataset.terminal;
  terminalText = terminalResponses[command];
  terminalCommand.textContent = command;
  terminalButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  terminalStatus.textContent = terminalText;
  if (reducedMotion.matches) return finishTerminal();
  terminalScreen.classList.add('is-typing');
  const start = performance.now();
  function type(now) {
    const size = Math.min(terminalText.length, Math.floor((now - start) / 12));
    if (size >= terminalText.length) return finishTerminal();
    terminalScreen.textContent = terminalText.slice(0, size);
    terminalFrame = requestAnimationFrame(type);
  }
  terminalScreen.textContent = '';
  terminalFrame = requestAnimationFrame(type);
}

reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  revealHeadline();
  finishTerminal();
});
terminalButtons.forEach((button) => button.addEventListener('click', () => runPortfolioCommand(button)));
terminalPanel.hidden = false;
finishTerminal();

/* Replay the headline only on a fresh return to view. */
if ('IntersectionObserver' in window) {
  let headlineInView = false;
  const headlineObserver = new IntersectionObserver(([entry]) => {
    const isVisible = entry.isIntersecting && entry.intersectionRatio >= .15;
    if (isVisible === headlineInView) return;
    headlineInView = isVisible;
    if (isVisible) decodeHeadline();
    else revealHeadline();
  }, { rootMargin: '-68px 0px 0px', threshold: .15 });
  headlineObserver.observe(document.getElementById('hero-title'));
} else {
  decodeHeadline();
}
/* Type the hero bio on entry, keeping the full text available to screen readers. */
const heroBio = document.querySelector('.home__description');
const heroBioText = [...heroBio.querySelector('.hero-bio-source').textContent];
const heroBioTyped = heroBio.querySelector('.hero-bio-typed');
const heroBioRest = heroBio.querySelector('.hero-bio-rest');
let heroBioFrame;

function finishHeroBio() {
  cancelAnimationFrame(heroBioFrame);
  heroBio.classList.remove('is-typing');
  heroBioTyped.textContent = '';
  heroBioRest.textContent = '';
}

function typeHeroBio() {
  if (reducedMotion.matches) return;
  finishHeroBio();
  heroBioRest.textContent = heroBioText.join('');
  heroBio.classList.add('is-typing');
  let start;
  let previousCount = 0;
  function type(now) {
    start ??= now;
    const count = Math.max(0, Math.floor((now - start - 180) / 15));
    if (count >= heroBioText.length) return finishHeroBio();
    if (count !== previousCount) {
      heroBioTyped.textContent = heroBioText.slice(0, count).join('');
      heroBioRest.textContent = heroBioText.slice(count).join('');
      previousCount = count;
    }
    heroBioFrame = requestAnimationFrame(type);
  }
  heroBioFrame = requestAnimationFrame(type);
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finishHeroBio();
});
if ('IntersectionObserver' in window) {
  let bioInView = false;
  const bioObserver = new IntersectionObserver(([entry]) => {
    const isVisible = entry.isIntersecting && entry.intersectionRatio >= .25;
    if (isVisible === bioInView) return;
    bioInView = isVisible;
    if (isVisible) typeHeroBio();
    else finishHeroBio();
  }, { rootMargin: '-68px 0px 0px', threshold: .25 });
  bioObserver.observe(heroBio);
}

/* ---------- Pointer-reactive portrait and replayable scan ---------- */
const portraitCard = document.querySelector('.profile-panel');
const portraitBeam = portraitCard.querySelector('.portrait-beam');
const portraitButton = portraitCard.querySelector('.portrait-scan-button');
const portraitStatus = portraitCard.querySelector('.portrait-scan-status');
const portraitPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const clampUnit = (value) => Math.max(0, Math.min(1, value));
let portraitFrame;

function resetPortrait() {
  cancelAnimationFrame(portraitFrame);
  portraitCard.classList.remove('is-tracking');
  portraitCard.style.removeProperty('--portrait-rotation');
}

portraitCard.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || !portraitPointer.matches || reducedMotion.matches) return;
  cancelAnimationFrame(portraitFrame);
  portraitFrame = requestAnimationFrame(() => {
    const rect = portraitCard.getBoundingClientRect();
    const x = clampUnit((event.clientX - rect.left) / rect.width);
    const y = clampUnit((event.clientY - rect.top) / rect.height);
    const axisX = .5 - y;
    const axisY = x - .5;
    const angle = Math.min(18, Math.hypot(axisX, axisY) * 32);
    portraitCard.style.setProperty('--portrait-rotation', angle > 0 ? `${axisX} ${axisY} 0 ${angle}deg` : '0deg');
    portraitCard.style.setProperty('--light-x', `${x * 100}%`);
    portraitCard.style.setProperty('--light-y', `${y * 100}%`);
    portraitCard.classList.add('is-tracking');
  });
}, { passive: true });
portraitCard.addEventListener('pointerleave', resetPortrait);
portraitCard.addEventListener('pointercancel', resetPortrait);
portraitPointer.addEventListener('change', resetPortrait);
reducedMotion.addEventListener('change', resetPortrait);
const portraitFile = portraitCard.querySelector('#portrait-file');
const portraitLabel = portraitCard.querySelector('.portrait-scan-label');
const portraitEntryButtons = [...portraitFile.querySelectorAll('[data-portrait-entry]')];
const portraitEntries = [...portraitFile.querySelectorAll('[data-entry]')];
let portraitScanTimer;
let portraitIsScanning = false;

function unlockPortrait() {
  if (!portraitIsScanning) return;
  portraitIsScanning = false;
  clearTimeout(portraitScanTimer);
  portraitCard.classList.add('is-scanned');
  portraitFile.hidden = false;
  portraitButton.setAttribute('aria-expanded', 'true');
  portraitButton.removeAttribute('aria-busy');
  portraitLabel.textContent = 'Scan again';
  portraitStatus.textContent = 'Profile unlocked. Choose Off-duty or Home base.';
}

portraitEntryButtons.forEach((button) => button.addEventListener('click', () => {
  const selected = button.dataset.portraitEntry;
  portraitEntryButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  portraitEntries.forEach((entry) => {
    entry.hidden = entry.dataset.entry !== selected;
    if (!entry.hidden) portraitStatus.textContent = (entry.querySelector('[data-entry-summary]') || entry).textContent;
  });
}));
portraitBeam.addEventListener('animationend', (event) => {
  if (event.animationName === 'portrait-scan' && portraitBeam.classList.contains('is-replaying')) unlockPortrait();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) unlockPortrait();
});
portraitButton.addEventListener('click', () => {
  clearTimeout(portraitScanTimer);
  portraitIsScanning = true;
  if (reducedMotion.matches) return unlockPortrait();
  portraitButton.setAttribute('aria-busy', 'true');
  portraitLabel.textContent = 'Scanning…';
  portraitStatus.textContent = 'Scanning portrait.';
  portraitBeam.classList.add('is-resetting');
  void portraitBeam.offsetWidth; // Commit the reset so rapid taps restart the sweep.
  portraitBeam.classList.remove('is-resetting');
  portraitBeam.classList.add('is-replaying');
  portraitScanTimer = setTimeout(unlockPortrait, 1100);
});
portraitButton.hidden = false;
/* ---------- Glitch Hunt arcade ---------- */
const arcade = document.querySelector('.glitch-arcade');
const arcadeTiles = [...arcade.querySelectorAll('[data-tile]')];
const arcadeModes = [...arcade.querySelectorAll('[data-arcade-mode]')];
const arcadeScore = arcade.querySelector('#arcade-score');
const arcadeTime = arcade.querySelector('#arcade-time');
const arcadeClock = arcade.querySelector('#arcade-clock');
const arcadeStatus = arcade.querySelector('#arcade-status');
const arcadeGoal = 10;
const arcadeDuration = 15;
let arcadeHits = 0;
let arcadeTarget = -1;
let arcadeDeadline = null;
let arcadeTimer;
let arcadeModeButton;

function moveGlitch(next) {
  arcadeTarget = next;
  arcadeTiles.forEach((tile, index) => {
    const target = index === next;
    tile.classList.toggle('is-target', target);
    tile.setAttribute('aria-label', target ? `Tile ${index + 1}, glitch` : `Tile ${index + 1}`);
  });
}

function pickGlitch() {
  const choices = arcadeTiles.map((_, index) => index).filter((index) => index !== arcadeTarget);
  moveGlitch(choices[Math.floor(Math.random() * choices.length)]);
}

function finishArcade(won) {
  window.clearInterval(arcadeTimer);
  arcade.dataset.state = won ? 'cleared' : 'expired';
  moveGlitch(-1);
  if (arcadeTiles.includes(document.activeElement)) arcadeModeButton.focus({ preventScroll: true });
  arcadeTiles.forEach((tile) => { tile.disabled = true; });
  arcadeStatus.textContent = won ? 'Grid cleared! All 10 glitches caught.' : `Time’s up! You caught ${arcadeHits} of ${arcadeGoal}.`;
}

function tickArcade() {
  const remaining = Math.max(0, (arcadeDeadline - performance.now()) / 1000);
  arcadeClock.value = remaining;
  arcadeTime.textContent = `${Math.ceil(remaining)}s`;
  if (remaining === 0) finishArcade(false);
}

function startArcade(button) {
  window.clearInterval(arcadeTimer);
  arcadeModeButton = button;
  const timed = button.dataset.arcadeMode === 'timed';
  arcade.dataset.state = 'playing';
  arcadeHits = 0;
  arcadeScore.textContent = `0 / ${arcadeGoal}`;
  arcadeDeadline = timed ? performance.now() + arcadeDuration * 1000 : null;
  arcadeClock.hidden = !timed;
  arcadeTime.textContent = timed ? `${arcadeDuration}s` : 'Untimed';
  if (timed) arcadeClock.value = arcadeDuration;
  arcadeTiles.forEach((tile) => { tile.disabled = false; tile.classList.remove('is-hit', 'is-miss'); });
  pickGlitch();
  arcadeStatus.textContent = `Glitch at tile ${arcadeTarget + 1}.`;
  arcadeTiles[arcadeTarget].focus({ preventScroll: true });
  if (timed) arcadeTimer = window.setInterval(tickArcade, 100);
}

arcadeModes.forEach((button) => button.addEventListener('click', () => startArcade(button)));
arcadeTiles.forEach((tile, index) => {
  tile.addEventListener('animationend', (event) => {
    if (event.animationName === 'glitch-burst') tile.classList.remove('is-hit');
    if (event.animationName === 'glitch-miss') tile.classList.remove('is-miss');
  });
  tile.addEventListener('click', () => {
    if (arcade.dataset.state !== 'playing') return;
    if (arcadeDeadline !== null && performance.now() >= arcadeDeadline) return tickArcade();
    arcadeTiles.forEach((item) => item.classList.remove('is-hit', 'is-miss'));
    if (index !== arcadeTarget) {
      tile.classList.add('is-miss');
      arcadeStatus.textContent = `Miss! Glitch is at tile ${arcadeTarget + 1}.`;
      return;
    }
    tile.classList.add('is-hit');
    arcadeHits += 1;
    arcadeScore.textContent = `${arcadeHits} / ${arcadeGoal}`;
    if (arcadeHits === arcadeGoal) return finishArcade(true);
    pickGlitch();
    arcadeStatus.textContent = `${arcadeHits} caught. Next glitch: tile ${arcadeTarget + 1}.`;
  });
});
arcade.addEventListener('keydown', (event) => {
  if (arcade.dataset.state !== 'playing' || event.ctrlKey || event.altKey || event.metaKey || !/^[1-6]$/.test(event.key)) return;
  event.preventDefault();
  if (!event.repeat) arcadeTiles[Number(event.key) - 1].click();
});
arcade.hidden = false;
/* ---------- One-time Bronze Award reveal ---------- */
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const awardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-awarded');
      awardObserver.unobserve(entry.target);
    });
  }, { threshold: .35 });
  document.querySelectorAll('[data-bronze-awards]').forEach((card) => awardObserver.observe(card));
}
/* ---------- Photography lightbox ---------- */
const photoGrid = document.getElementById('photo-grid');
const photoViewer = document.getElementById('photo-viewer');
const photoImage = document.getElementById('photo-large');
const photoCaption = document.getElementById('photo-caption');
const photoIndex = document.getElementById('photo-index');
const photoSource = document.getElementById('photo-source');
const photoFilmstrip = document.getElementById('photo-filmstrip');
const photoClose = photoViewer.querySelector('[data-photo-close]');
const photoPrev = photoViewer.querySelector('[data-photo-prev]');
const photoNext = photoViewer.querySelector('[data-photo-next]');
let photoFrames = [];
let photoPosition = 0;
let photoOpener;

function showPhoto(index) {
  photoPosition = (index + photoFrames.length) % photoFrames.length;
  const frame = photoFrames[photoPosition];
  const thumb = frame.querySelector('img');
  photoImage.src = frame.href;
  photoImage.alt = thumb?.alt || frame.dataset.photoAlt || '';
  photoCaption.textContent = frame.dataset.photoCaption || photoImage.alt;
  photoIndex.textContent = `Frame ${photoPosition + 1} / ${photoFrames.length}`;
  [...photoFilmstrip.children].forEach((button, index) => {
    if (index === photoPosition) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  const source = frame.closest('[data-photo-series]')?.dataset.photoSource;
  photoSource.hidden = !source;
  if (source) photoSource.href = source;
  else photoSource.removeAttribute('href');
  photoPrev.disabled = photoNext.disabled = photoFrames.length < 2;
}

function openPhotoRoll(frame, opener = frame) {
  if (!frame || typeof photoViewer.showModal !== 'function') return false;
  const series = frame.closest('[data-photo-series]');
  if (!series) return false;
  const frames = [...series.querySelectorAll('a[data-photo-frame][href]')];
  const index = frames.indexOf(frame);
  if (index < 0) return false;
  photoFrames = frames;
  photoOpener = opener;
  photoFilmstrip.replaceChildren(...frames.map((_, number) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-viewer__button';
    button.textContent = String(number + 1).padStart(2, '0');
    button.setAttribute('aria-label', `Frame ${number + 1}`);
    button.addEventListener('click', () => showPhoto(number));
    return button;
  }));
  photoFilmstrip.hidden = frames.length < 2;
  showPhoto(index);
  photoViewer.showModal();
  photoClose.focus();
  return true;
}

function isModifiedPhotoClick(event) {
  return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
}

photoGrid.addEventListener('click', (event) => {
  if (isModifiedPhotoClick(event)) return;
  if (openPhotoRoll(event.target.closest('a[data-photo-frame]'))) event.preventDefault();
});
photoPrev.addEventListener('click', () => showPhoto(photoPosition - 1));
photoNext.addEventListener('click', () => showPhoto(photoPosition + 1));
photoClose.addEventListener('click', () => photoViewer.close());
photoViewer.addEventListener('close', () => photoOpener?.focus({ preventScroll: true }));
photoViewer.addEventListener('keydown', (event) => {
  if (photoFrames.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showPhoto(photoPosition + (event.key === 'ArrowLeft' ? -1 : 1));
});
/* ---------- Off-duty pocket darkroom ---------- */
const pocketRoll = document.getElementById('pocket-roll');
const pocketImage = document.getElementById('pocket-photo');
const pocketCaption = document.getElementById('pocket-caption');
const pocketOpen = document.getElementById('pocket-open');
const pocketCovers = ['sandakphu', 'dear-kochi', 'lava-diaries'].map((slug) => {
  const heading = document.getElementById(`roll-${slug}`);
  const cover = heading?.closest('[data-photo-series]')?.querySelector('.photo-roll__cover');
  return cover ? { heading, cover } : null;
}).filter(Boolean);
let pocketPosition = 0;

function showPocketPhoto(index) {
  pocketPosition = (index + pocketCovers.length) % pocketCovers.length;
  const { heading, cover } = pocketCovers[pocketPosition];
  const image = cover.querySelector('img');
  pocketImage.src = image.getAttribute('src');
  pocketImage.alt = image.alt;
  pocketCaption.textContent = `${pocketPosition + 1}/${pocketCovers.length} · ${heading.textContent}`;
  pocketOpen.href = `#${heading.id}`;
}

if (pocketCovers.length) {
  showPocketPhoto(0);
  pocketRoll.hidden = false;
  const pocketPrev = document.getElementById('pocket-prev');
  const pocketNext = document.getElementById('pocket-next');
  pocketPrev.disabled = pocketNext.disabled = pocketCovers.length < 2;
  pocketPrev.addEventListener('click', () => showPocketPhoto(pocketPosition - 1));
  pocketNext.addEventListener('click', () => showPocketPhoto(pocketPosition + 1));
  pocketOpen.addEventListener('click', (event) => {
    if (isModifiedPhotoClick(event)) return;
    if (openPhotoRoll(pocketCovers[pocketPosition].cover, pocketOpen)) event.preventDefault();
  });
}