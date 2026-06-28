const header = document.querySelector('.site-header');
const menuBtn = document.getElementById('menuBtn');
const nav = document.querySelector('.nav');

// Page load handled by transition.js

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => nav.classList.remove('open'));
});

// Scroll reveal with stagger
const fadeGroups = [
  { selector: '.hero', stagger: false },
  { selector: '.about-inner', stagger: false },
  { selector: '.section-head', stagger: false },
  { selector: '.skill-list', stagger: false },
  { selector: '.contact-inner', stagger: false },
];

fadeGroups.forEach(({ selector, stagger, step = 0.08 }) => {
  document.querySelectorAll(selector).forEach((el, i) => {
    if (!el.classList.contains('anim-in')) {
      el.classList.add('fade');
      if (stagger) el.style.setProperty('--delay', `${i * step}s`);
    }
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
);

document.querySelectorAll('.fade, .skill-list').forEach((el) => observer.observe(el));

// Smooth anchor offset for fixed header
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

function scrollToHash(delay = 700) {
  const hash = window.location.hash;
  if (!hash) return;
  setTimeout(() => {
    const target = document.querySelector(hash);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: 'smooth' });
  }, delay);
}

scrollToHash();
