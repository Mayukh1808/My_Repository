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

/* ---------- Contact form (mailto) ---------- */
const contactForm = document.getElementById('contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const subject = contactForm.subject.value.trim() || 'Portfolio inquiry';
    const message = contactForm.message.value.trim();

    const body = `Hi Mayukh,\n\n${message}\n\n— ${name}\n${email}`;
    const mailto = `mailto:mayukh1978@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
  });
}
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
