/**
 * Halaman transisi antar page — curtain slide elegan
 */
(function () {
  const TRANSITION_MS = 650;
  const curtain = document.createElement('div');
  curtain.className = 'page-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(curtain);

  function isInternal(href) {
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:'))
      return false;
    if (href.startsWith('#')) return false;
    try {
      const url = new URL(href, window.location.href);
      return url.origin === window.location.origin;
    } catch {
      return false;
    }
  }

  function navigate(href) {
    document.body.classList.add('page-leaving');
    curtain.classList.remove('is-above');
    setTimeout(() => {
      window.location.href = href;
    }, TRANSITION_MS);
  }

  document.querySelectorAll('a[data-transition]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!isInternal(href)) return;
      e.preventDefault();
      navigate(href);
    });
  });

  // Enter: curtain turun lalu naik halus
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add('is-loaded');
      curtain.classList.add('is-above');
    });
  });
})();
