const header = document.querySelector('.site-header');
const menuBtn = document.getElementById('menuBtn');
const nav = document.querySelector('.nav');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => nav.classList.remove('open'));
});

const fadeGroups = [
  { selector: '.portfolio-page-hero', stagger: false },
  { selector: '.section-head', stagger: false },
  { selector: '.work-card', stagger: true, step: 0.12 },
  { selector: '.skill-list', stagger: false },
  { selector: '.portfolio-page-bottom', stagger: false },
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
