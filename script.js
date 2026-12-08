/* =========================================================
   Romantic Monthsary Surprise — script.js
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (min, max) => Math.random() * (max - min) + min;

  const stage = $('#stage');
  const gift = $('#gift');
  const modal = $('#modal');
  const openLetterBtn = $('#openLetter');
  const letterSection = $('#letterSection');
  const bouquet = $('#bouquet');
  const photo = $('#photo');

  /* ---------- 1. Langit: bituin at lumulutang na hearts ---------- */
  (function buildSky() {
    const sky = $('#sky');
    const frag = document.createDocumentFragment();

    for (let i = 0; i < 50; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = rand(1.5, 3.5);
      s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 70)}%;width:${size}px;height:${size}px;` +
        `--dur:${rand(2.5, 5)}s;--delay:${rand(0, 4)}s`;
      frag.appendChild(s);
    }

    if (!reduceMotion) {
      for (let i = 0; i < 16; i++) {
        const h = document.createElement('span');
        h.className = 'float-heart';
        h.textContent = '♥';
        h.style.cssText = `left:${rand(2, 96)}%;font-size:${rand(12, 28)}px;` +
          `--dur:${rand(12, 22)}s;--delay:${rand(0, 14)}s;--drift:${rand(-40, 40)}px`;
        frag.appendChild(h);
      }
    }
    sky.appendChild(frag);
  })();

  /* ---------- 2. Confetti (hearts + bilog + ribbon) ---------- */
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  const COLORS = ['#c9a3ff', '#9b6bdc', '#ffc2dc', '#fff8fc', '#ffd98a', '#7a3fc4', '#f48fb9'];
  let particles = [];
  let rafId = null;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function drawHeart(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.6, -s * 0.1, -s * 0.35, -s * 0.6, 0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.35, -s * 0.6, s * 0.6, -s * 0.1, 0, s * 0.35);
    ctx.fill();
  }

  function burst(x, y, count = 100) {
    const n = reduceMotion ? Math.round(count / 4) : count;
    for (let i = 0; i < n; i++) {
      const angle = rand(-Math.PI, 0) + rand(-0.4, 0.4);
      const speed = rand(5, 15);
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: rand(8, 18),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.2, 0.2),
        color: COLORS[(Math.random() * COLORS.length) | 0],
        shape: ['heart', 'heart', 'circle', 'ribbon'][(Math.random() * 4) | 0],
        life: 1
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0 && p.y < window.innerHeight + 40);

    for (const p of particles) {
      p.vy += 0.28;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.0035;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(Math.min(p.life * 1.6, 1), 0);
      ctx.fillStyle = p.color;

      if (p.shape === 'heart') drawHeart(p.size);
      else if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.size / 2, -2, p.size, 4);

      ctx.restore();
    }

    if (particles.length) rafId = requestAnimationFrame(tick);
    else { rafId = null; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }

  /* ---------- 3. Regalo → popup ---------- */
  let opened = false;

  function showModal() {
    modal.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      modal.classList.add('show');
      openLetterBtn.focus({ preventScroll: true });
    }));
  }

  function hideModal() {
    modal.classList.remove('show');
    setTimeout(() => { modal.hidden = true; }, 320);
  }

  function openGift() {
    if (opened) { showModal(); return; }
    opened = true;
    stage.classList.add('opened');

    const r = gift.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.25, 130);
    setTimeout(showModal, 950);
  }

  gift.addEventListener('click', openGift);
  gift.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); }
  });

  /* ---------- 4. Popup → letter ---------- */
  function revealLetter() {
    hideModal();
    burst(window.innerWidth / 2, window.innerHeight * 0.6, 70);

    setTimeout(() => {
      letterSection.hidden = false;
      letterSection.classList.add('show');
      letterSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 350);
  }

  openLetterBtn.addEventListener('click', revealLetter);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) hideModal();
  });
  modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });

  /* ---------- 5. Photo fallback ---------- */
  function checkPhoto() {
    const polaroid = photo.closest('.polaroid');
    if (!photo.complete || photo.naturalWidth === 0) polaroid.classList.add('no-photo');
  }
  photo.addEventListener('error', () => photo.closest('.polaroid').classList.add('no-photo'));
  photo.addEventListener('load', () => photo.closest('.polaroid').classList.remove('no-photo'));
  checkPhoto();

  /* ---------- 6. Bouquet: mamumukadkad pag nakita ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        bouquet.classList.add('bloomed');
        const r = bouquet.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.3, 50);
        io.disconnect();
      }
    });
  }, { threshold: 0.45 });
  io.observe(bouquet);
})();
