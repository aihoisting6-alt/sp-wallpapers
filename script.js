(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '919666113105';

  /* ---------- Preloader, then hero entrance ---------- */
  const h1 = $('.hero-copy h1');
  h1.innerHTML = h1.innerHTML.split(/<br\s*\/?>/i).map(l => `<span class="ln"><span>${l.trim()}</span></span>`).join('');
  const loader = $('#loader');
  const start = () => {
    loader.classList.add('done');
    setTimeout(() => document.body.classList.add('ready'), 350);
    setTimeout(() => loader.remove(), 1400);
  };
  if (reduce) { loader.remove(); document.body.classList.add('ready'); }
  else { let ran = false; const go = () => { if (!ran) { ran = true; setTimeout(start, 1300); } };
    addEventListener('load', go); setTimeout(go, 2500); }

  /* ---------- Scroll-driven effects ---------- */
  const nav = $('#nav'), hero = $('#hero'), arch = $('#arch'), copy = $('#heroCopy');
  const col = $('#collection'), track = $('#colTrack');
  const wide = matchMedia('(min-width: 901px)');
  let ticking = false;
  const frame = () => {
    ticking = false;
    nav.classList.toggle('is-solid', scrollY > 40);
    if (reduce || !wide.matches) { arch.style.setProperty('--p', 0); copy.style.opacity = ''; copy.style.transform = ''; track.style.transform = ''; return; }
    // Hero: arch opens to a full wall
    const hr = hero.offsetHeight - innerHeight;
    const p = Math.min(Math.max(scrollY / hr, 0), 1);
    const e = p * p * (3 - 2 * p);
    arch.style.setProperty('--p', e.toFixed(4));
    copy.style.opacity = Math.max(0, 1 - p * 2);
    copy.style.transform = `translateY(${-p * 80}px)`;
    // Collection: vertical scroll moves cards sideways
    const r = col.getBoundingClientRect();
    const span = col.offsetHeight - innerHeight;
    const cp = Math.min(Math.max(-r.top / span, 0), 1);
    const max = track.scrollWidth - innerWidth;
    track.style.transform = `translateX(${-cp * Math.max(max, 0)}px)`;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1600;
    const step = t => { const k = Math.min((t - t0) / dur, 1), v = to * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  // Checked on every scroll (and once at start) so nothing stays hidden, even after a fast jump
  let pending = $$('.reveal, .masonry figure, #steps');
  const reveal = () => {
    const vh = innerHeight;
    pending = pending.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * .92 && (r.bottom > 0 || r.top < 0)) {
        el.classList.add('in');
        $$('.count', el).forEach(countUp);
        if (el.id === 'steps') el.style.setProperty('--line-p', 1);
        return false;
      }
      return true;
    });
  };
  addEventListener('scroll', reveal, { passive: true });
  addEventListener('resize', reveal);
  reveal();
  const safety = setInterval(() => { reveal(); if (!pending.length) clearInterval(safety); }, 500);
  if (reduce) $$('.count').forEach(el => el.textContent = (+el.dataset.to).toFixed(+el.dataset.dec || 0));

  /* ---------- Gold dust in the hero ---------- */
  const cv = $('#dust');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d'); let W, H, dots = [];
    const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio;
      dots = Array.from({ length: Math.round(W * H / 38000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .4) * devicePixelRatio, s: Math.random() * .35 + .1, a: Math.random() * Math.PI * 2 })); };
    size(); addEventListener('resize', size);
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.y -= d.s; d.a += .02; d.x += Math.sin(d.a) * .25;
        if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
        ctx.globalAlpha = .35 + Math.sin(d.a) * .3;
        ctx.fillStyle = '#EDD39C'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
      }
      if (scrollY < innerHeight * 2.5) requestAnimationFrame(draw); else setTimeout(() => requestAnimationFrame(draw), 400);
    };
    draw();
  }

  /* ---------- Cursor glow + magnetic buttons (mouse only) ---------- */
  if (matchMedia('(hover: hover)').matches && !reduce) {
    const glow = $('#glow');
    addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Gallery filter ---------- */
  const figs = $$('#gallery figure');
  $$('.chip').forEach(btn => btn.addEventListener('click', () => {
    $$('.chip').forEach(b => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const f = btn.dataset.f;
    figs.forEach(fig => { const hide = f !== 'all' && fig.dataset.c !== f; fig.classList.toggle('is-hidden', hide); if (!hide) fig.classList.add('in'); });
  }));

  /* ---------- Lightbox with "I want this design" lead button ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCta = $('#lbCta');
  let idx = 0;
  const visible = () => figs.filter(f => !f.classList.contains('is-hidden'));
  const show = i => {
    const list = visible(); idx = (i + list.length) % list.length;
    const img = $('img', list[idx]), cap = $('figcaption', list[idx]).textContent;
    lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = cap;
    lbImg.style.animation = 'none'; lbImg.offsetHeight; lbImg.style.animation = '';
    lbCta.href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi SP Wallpapers, I liked the "${cap}" design on your website. Please share a quote for my wall.`)}`;
  };
  figs.forEach(fig => {
    fig.tabIndex = 0;
    const open = () => { show(visible().indexOf(fig)); lb.showModal(); };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('#lbClose').onclick = () => lb.close();
  $('#lbPrev').onclick = () => show(idx - 1);
  $('#lbNext').onclick = () => show(idx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });

  /* ---------- FAQ: one open at a time ---------- */
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) $$('.faq details').forEach(o => { if (o !== d) o.open = false; });
  }));

  /* ---------- Lead form: sends to WhatsApp ---------- */
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = $('#formNote');
    if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 10) {
      note.textContent = 'Enter your name and a 10-digit phone number so we can reach you.';
      (f.name.value.trim() ? f.phone : f.name).focus();
      return;
    }
    const msg = `Hi SP Wallpapers, I'd like a free quote.\nName: ${f.name.value}\nPhone: ${f.phone.value}\nCity: ${f.city.value}\nNeed: ${f.need.value}\nDetails: ${f.msg.value || '-'}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    note.textContent = 'WhatsApp is opening with your request. Press send and we will reply shortly.';
  });

  $('#yr').textContent = new Date().getFullYear();
})();
