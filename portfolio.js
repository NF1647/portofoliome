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
  { selector: '.portfolio-page-bottom', stagger: false },
  { selector: '.portfolio-item', stagger: true, step: 0.1 },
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

document.querySelectorAll('.fade').forEach((el) => observer.observe(el));

// Portfolio expand
const portfolioGrid = document.getElementById('portfolioGrid');
const portfolioItems = document.querySelectorAll('.portfolio-item');

if (portfolioGrid) {
  function closePortfolio() {
    portfolioGrid.classList.remove('has-active');
    portfolioItems.forEach((item) => item.classList.remove('is-active'));
  }

  function openPortfolio(item) {
    const isActive = item.classList.contains('is-active');
    closePortfolio();
    if (!isActive) {
      item.classList.add('is-active');
      portfolioGrid.classList.add('has-active');
      setTimeout(() => {
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 150);
    }
  }

  portfolioItems.forEach((item) => {
    const preview = item.querySelector('.portfolio-preview');
    const closeBtn = item.querySelector('.portfolio-close');

    preview.addEventListener('click', () => openPortfolio(item));
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePortfolio();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePortfolio();
  });
}
