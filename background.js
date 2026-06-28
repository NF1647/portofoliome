/**
 * Interactive mesh background — mouse & touch responsive
 */
(function () {
  const canvas = document.getElementById('bgCanvas');
  const cursorGlow = document.getElementById('cursorGlow');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0;
  let h = 0;
  let dpr = 1;
  let frame = 0;

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
  const ripples = [];

  const orbs = [
    { ox: 0.2, oy: 0.25, r: 0.45, color: [0, 113, 227], speed: 0.12, amp: 0.04 },
    { ox: 0.75, oy: 0.2, r: 0.38, color: [88, 86, 214], speed: 0.15, amp: 0.035 },
    { ox: 0.55, oy: 0.7, r: 0.42, color: [255, 149, 0], speed: 0.1, amp: 0.045 },
    { ox: 0.15, oy: 0.75, r: 0.35, color: [52, 199, 89], speed: 0.13, amp: 0.035 },
    { ox: 0.85, oy: 0.55, r: 0.3, color: [175, 82, 222], speed: 0.11, amp: 0.03 },
  ];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setPointer(clientX, clientY) {
    pointer.tx = clientX / w;
    pointer.ty = clientY / h;
    pointer.active = true;

    if (cursorGlow) {
      cursorGlow.style.left = `${clientX}px`;
      cursorGlow.style.top = `${clientY}px`;
    }
  }

  function addRipple(x, y) {
    ripples.push({ x, y, r: 0, max: Math.min(w, h) * 0.35, alpha: 0.12 });
    if (ripples.length > 4) ripples.shift();
  }

  window.addEventListener('mousemove', (e) => setPointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches[0]) {
        setPointer(e.touches[0].clientX, e.touches[0].clientY);
        addRipple(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );
  window.addEventListener('click', (e) => addRipple(e.clientX, e.clientY));

  window.addEventListener('resize', resize);
  resize();

  function drawOrb(orb, time) {
    const t = time * 0.001;
    const driftX = Math.sin(t * orb.speed + orb.ox * 10) * orb.amp;
    const driftY = Math.cos(t * orb.speed * 0.85 + orb.oy * 8) * orb.amp;

    const pull = pointer.active ? 0.05 : 0;
    const px = lerp(orb.ox + driftX, pointer.tx, pull);
    const py = lerp(orb.oy + driftY, pointer.ty, pull * 0.8);

    const x = px * w;
    const y = py * h;
    const radius = orb.r * Math.min(w, h);

    const [r, g, b] = orb.color;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.18)`);
    grad.addColorStop(0.4, `rgba(${r},${g},${b},0.08)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRipples() {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rip = ripples[i];
      rip.r += 1.2;
      rip.alpha *= 0.982;

      if (rip.alpha < 0.005) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(0, 113, 227, ${rip.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawParticles(time) {
    const count = prefersReduced ? 0 : 28;
    const t = time * 0.001;
    for (let i = 0; i < count; i++) {
      const seed = i * 137.5;
      const bx = ((seed * 0.013 + t * 0.004 * (i % 3 + 1)) % 1) * w;
      const by = ((seed * 0.019 + t * 0.003 * (i % 2 + 1)) % 1) * h;

      const dx = pointer.tx * w - bx;
      const dy = pointer.ty * h - by;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist / 300);

      const size = 1.5 + influence * 2;
      const alpha = 0.08 + influence * 0.2;

      ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
      ctx.beginPath();
      ctx.arc(bx + dx * influence * 0.04, by + dy * influence * 0.04, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate(time) {
    frame = time;
    pointer.x = lerp(pointer.x, pointer.tx, 0.022);
    pointer.y = lerp(pointer.y, pointer.ty, 0.022);

    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, w, h);

    if (!prefersReduced) {
      orbs.forEach((orb) => drawOrb(orb, time));
      drawParticles(time);
      drawRipples();
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();
