(function () {
  const config = window.CHAT_CONFIG || {};
  const number = String(config.whatsappNumber || '62895411130808').replace(/\D/g, '');

  function buildMessage({ name, phone, note }) {
    const lines = [
      `Halo ${config.brandName || 'OneClick Studio'}! Saya ${name} ingin mulai proyek desain.`,
      '',
    ];
    if (phone) lines.push(`Nomor: ${phone}`);
    if (note) lines.push(`Kebutuhan: ${note}`);
    lines.push('', '— Dikirim dari website portofolio');
    return lines.join('\n');
  }

  function waUrl(text) {
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  }

  function openWhatsApp(text) {
    window.open(waUrl(text), '_blank', 'noopener,noreferrer');
  }

  const formEl = document.getElementById('waForm');
  const directEl = document.getElementById('waDirect');

  formEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(formEl);
    const name = data.get('name')?.trim();
    const phone = data.get('phone')?.trim();
    const note = data.get('note')?.trim();
    if (!name || !note) return;
    openWhatsApp(buildMessage({ name, phone, note }));
  });

  if (directEl) {
    directEl.href = waUrl(
      'Halo OneClick Studio! Saya ingin mulai proyek desain.'
    );
    directEl.target = '_blank';
    directEl.rel = 'noopener noreferrer';
  }

  document.body.classList.add('is-loaded');

  const header = document.querySelector('.site-header');
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.querySelector('.nav');

  if (header && menuBtn && nav) {
    window.addEventListener(
      'scroll',
      () => header.classList.toggle('scrolled', window.scrollY > 20),
      { passive: true }
    );
    menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => nav.classList.remove('open'));
    });
  }
})();
