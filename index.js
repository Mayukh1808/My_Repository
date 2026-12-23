/* =========================================================
   Mayukh Bhattacharya — Portfolio interactions
   ========================================================= */

/* ---------- Mobile menu ---------- */
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navClose = document.getElementById('nav-close');

if (navToggle) {
  navToggle.addEventListener('click', () => navMenu.classList.add('show'));
}
if (navClose) {
  navClose.addEventListener('click', () => navMenu.classList.remove('show'));
}

// Close menu when a nav link is clicked
document.querySelectorAll('.nav__link').forEach((link) => {
  link.addEventListener('click', () => navMenu.classList.remove('show'));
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
      if (active) active.classList.add('active');
    }
  });
});

/* ---------- Typing effect ---------- */
const roles = [
  'Embedded Software Developer',
  'RC Hobbyist',
  'Data Engineer Intern',
  'Electronics Enthusiast',
];
const typedEl = document.getElementById('typed');

if (typedEl) {
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function type() {
    const current = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typedEl.textContent = current.substring(0, charIndex);

    let delay = deleting ? 40 : 90;

    if (!deleting && charIndex === current.length) {
      delay = 1800; // pause at the end of a word
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }
  type();
}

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
