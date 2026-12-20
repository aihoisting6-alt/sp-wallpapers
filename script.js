(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover)').matches;
  const WA = '919666113105';

  /* ---------- Preloader, then hero entrance ---------- */
  const loader = $('#loader');
  const start = () => {
    loader.classList.add('done');
    setTimeout(() => document.body.classList.add('ready'), 300);
    setTimeout(() => loader.remove(), 1400);
  };
  if (reduce) { loader.remove(); document.body.classList.add('ready'); }
  else { let ran = false; const go = () => { if (!ran) { ran = true; setTimeout(start, 1300); } };
    addEventListener('load', go); setTimeout(go, 2600); }

  /* ---------- Scroll: nav, progress bar, back-to-top ---------- */
  const nav = $('#nav'), bar = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-solid', y > 40);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle('show', y > innerHeight);
    reveal();
  };

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1600;
    const iv = setInterval(() => { const k = Math.min((performance.now() - t0) / dur, 1), v = to * (1 - Math.pow(1 - k, 3));
      el.textContent = v.toFixed(dec); if (k >= 1) { clearInterval(iv); el.textContent = to.toFixed(dec); } }, 30);
  };
  let pending = $$('.reveal, .masonry figure, .card, #steps');
  function reveal() {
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
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  const safety = setInterval(() => { reveal(); if (!pending.length) clearInterval(safety); }, 500);
  if (reduce) $$('.count').forEach(el => el.textContent = (+el.dataset.to).toFixed(+el.dataset.dec || 0));

  /* ---------- Gold dust in the hero ---------- */
  const cv = $('#dust');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d'); let W, H, dots = [];
    const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio;
      dots = Array.from({ length: Math.round(W * H / 36000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .4) * devicePixelRatio, s: Math.random() * .35 + .1, a: Math.random() * 7 })); };
    size(); addEventListener('resize', size);
    const draw = () => {
      if (scrollY < innerHeight * 1.2) {
        ctx.clearRect(0, 0, W, H);
        for (const d of dots) {
          d.y -= d.s; d.a += .02; d.x += Math.sin(d.a) * .25;
          if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
          ctx.globalAlpha = .35 + Math.sin(d.a) * .3; ctx.fillStyle = '#F0D9A6';
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- Cursor glow, magnetic buttons, 3D tilt cards ---------- */
  if (hoverable && !reduce) {
    const glow = $('#glow');
    addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, { passive: true });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    $$('.card, .ccard, .why-tile').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`; });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
    // hero visual follows the mouse slightly
    const hv = $('.hero-visual');
    $('#hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      hv.style.transform = `translate(${x * -18}px, ${y * -14}px)`;
    });
  }

  /* ---------- Instagram reels: load + play only when visible ---------- */
  const reels = $$('.reel');
  const play = r => { const v = $('video', r); if (!v.src) v.src = r.dataset.v; v.play().then(() => r.classList.add('playing')).catch(() => {}); };
  const stop = r => { const v = $('video', r); v.pause(); r.classList.remove('playing'); };
  if (hoverable) {
    reels.forEach(r => { r.addEventListener('pointerenter', () => play(r)); r.addEventListener('pointerleave', () => stop(r)); });
  } else if (!reduce && 'IntersectionObserver' in window) {
    // on phones, play the reel nearest the middle of the screen
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play(e.target) : stop(e.target)), { rootMargin: '-35% 0px -35% 0px' });
    reels.forEach(r => io.observe(r));
  }

  /* ---------- Gallery filter ---------- */
  const figs = $$('#gallery figure');
  $$('.chip').forEach(btn => btn.addEventListener('click', () => {
    $$('.chip').forEach(b => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const f = btn.dataset.f;
    figs.forEach(fig => { const hide = f !== 'all' && fig.dataset.c !== f; fig.classList.toggle('is-hidden', hide); if (!hide) fig.classList.add('in'); });
  }));

  /* ---------- Lightbox for photos and reels ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbVid = $('#lbVid'), lbCap = $('#lbCap'), lbCta = $('#lbCta');
  let list = [], idx = 0;
  const setCta = (cap, url) => { lbCta.href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi SP Wallpapers, I liked the "${cap}" design on your website. Please share a quote for my wall.\nDesign: ${new URL(url, location.href).href}`)}`; };
  const show = i => {
    idx = (i + list.length) % list.length;
    const it = list[idx];
    lbCap.textContent = it.cap; setCta(it.cap, it.video ? it.poster : it.src);
    if (it.video) { lbImg.hidden = true; lbVid.hidden = false; lbVid.src = it.video; lbVid.poster = it.poster; lbVid.muted = false; lbVid.play().catch(() => {}); }
    else { lbVid.pause(); lbVid.removeAttribute('src'); lbVid.hidden = true; lbImg.hidden = false; lbImg.src = it.src; lbImg.alt = it.alt; lbImg.style.animation = 'none'; lbImg.offsetHeight; lbImg.style.animation = ''; }
  };
  const openList = (items, i) => { list = items; show(i); lb.showModal(); };
  const photoItems = () => figs.filter(f => !f.classList.contains('is-hidden')).map(f => ({ src: $('img', f).src, alt: $('img', f).alt, cap: $('figcaption', f).textContent }));
  figs.forEach(fig => {
    fig.tabIndex = 0;
    const open = () => { const vis = figs.filter(f => !f.classList.contains('is-hidden')); openList(photoItems(), vis.indexOf(fig)); };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  const reelItems = reels.map(r => ({ video: r.dataset.v, poster: $('video', r).poster, cap: $('h3', r).textContent }));
  reels.forEach((r, i) => {
    r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-label', 'Watch ' + $('h3', r).textContent);
    const open = () => { stop(r); openList(reelItems, i); };
    r.addEventListener('click', open);
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  const close = () => { lbVid.pause(); lb.close(); };
  $('#lbClose').onclick = close;
  $('#lbPrev').onclick = () => show(idx - 1);
  $('#lbNext').onclick = () => show(idx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  lb.addEventListener('close', () => lbVid.pause());
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });

  /* ---------- Product cards: WhatsApp price link ---------- */
  $$('.card').forEach(c => {
    const name = $('h3', c).textContent, a = $('.card-wa', c), img = $('img', c).src;
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi SP Wallpapers, please share the price for ${name}.\nDesign I liked: ${img}`)}`;
    a.setAttribute('aria-label', `Ask price for ${name} on WhatsApp`);
  });

  /* ---------- Before / after slider ---------- */
  const ba = $('#ba'), baR = $('#baRange');
  if (ba) {
    const set = v => ba.style.setProperty('--pos', v + '%');
    baR.addEventListener('input', () => set(baR.value));
    let hinted = false;
    const hint = () => { if (hinted || reduce) return; const r = ba.getBoundingClientRect();
      if (r.top < innerHeight * .7 && r.bottom > 0) { hinted = true; let t = 0;
        const iv = setInterval(() => { t += .05; const v = 50 + Math.sin(t * Math.PI) * 25; set(v); baR.value = v;
          if (t >= 2) { clearInterval(iv); set(50); baR.value = 50; } }, 30); } };
    addEventListener('scroll', hint, { passive: true }); setTimeout(hint, 800);
  }

  /* ---------- Reviews carousel ---------- */
  const track = $('#revTrack'), dotsBox = $('#revDots');
  if (track) {
    const slides = $$('blockquote', track);
    let pos = 0, timer;
    const per = () => innerWidth <= 1000 ? 1 : 2;
    const stops = () => slides.length - per() + 1;
    const go = i => {
      pos = (i + stops()) % stops();
      track.style.transform = `translateX(calc(${-pos} * (100% + 1.4rem) / ${per()}))`;
      slides.forEach((s, k) => s.classList.toggle('on', k >= pos && k < pos + per()));
      $$('button', dotsBox).forEach((d, k) => { d.classList.toggle('on', k === pos); d.setAttribute('aria-selected', k === pos); });
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(pos + 1), 5000); };
    const build = () => {
      dotsBox.innerHTML = '';
      for (let k = 0; k < stops(); k++) { const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Review ${k + 1}`);
        b.onclick = () => { go(k); restart(); }; dotsBox.append(b); }
      go(Math.min(pos, stops() - 1));
    };
    $('#carousel').addEventListener('pointerenter', () => clearInterval(timer));
    $('#carousel').addEventListener('pointerleave', restart);
    let sx = null;
    track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { go(pos + (dx < 0 ? 1 : -1)); restart(); } sx = null; });
    addEventListener('resize', build);
    build(); restart();
  }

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
