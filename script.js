(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Split hero headline into lines for the load reveal
  const h1 = $('.hero-copy h1');
  h1.innerHTML = h1.innerHTML.split(/<br\s*\/?>/i)
    .map(l => `<span class="ln"><span>${l.trim()}</span></span>`).join('');
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  // Arch opens into the full wall as the hero scrolls
  const hero = $('#hero'), arch = $('#arch'), copy = $('#heroCopy'), nav = $('#nav');
  const wide = matchMedia('(min-width: 901px)');
  const onScroll = () => {
    nav.classList.toggle('is-solid', scrollY > 40);
    if (!wide.matches || reduce) { arch.style.setProperty('--p', 0); copy.style.opacity = 1; return; }
    const range = hero.offsetHeight - innerHeight;
    const p = Math.min(Math.max(scrollY / range, 0), 1);
    const eased = p * p * (3 - 2 * p);
    arch.style.setProperty('--p', eased.toFixed(4));
    copy.style.opacity = Math.max(0, 1 - p * 2.2);
    copy.style.transform = `translateY(${-p * 60}px)`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Process line draws once when it comes into view
  const steps = $('.steps');
  new IntersectionObserver((es, o) => {
    es.forEach(e => { if (e.isIntersecting) { steps.style.setProperty('--line', 1); o.disconnect(); } });
  }, { threshold: .4 }).observe(steps);

  // Gallery filter
  const figs = $$('#gallery figure');
  $$('.chip').forEach(btn => btn.addEventListener('click', () => {
    $$('.chip').forEach(b => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', b === btn); });
    const f = btn.dataset.f;
    figs.forEach(fig => fig.classList.toggle('is-hidden', f !== 'all' && fig.dataset.c !== f));
  }));

  // Lightbox
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let idx = 0;
  const visible = () => figs.filter(f => !f.classList.contains('is-hidden'));
  const show = i => {
    const list = visible(); idx = (i + list.length) % list.length;
    const img = $('img', list[idx]);
    lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = $('figcaption', list[idx]).textContent;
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

  // Enquiry form: opens an email to the shop with the details filled in
  const SHOP_WHATSAPP = "919666113105";
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = $('#formNote');
    if (!f.name.value.trim() || f.phone.value.replace(/\D/g, '').length < 10) {
      note.textContent = 'Enter your name and a 10-digit phone number so we can call you back.';
      return;
    }
    const body = `Name: ${f.name.value}\nPhone: ${f.phone.value}\nRoom: ${f.room.value}\nDetails: ${f.msg.value}`;
    window.open(`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent("Hello SP Wallpapers, I would like a free visit.\n" + body)}`, "_blank", "noopener");
    note.textContent = 'WhatsApp is opening with your enquiry ready to send.';
  });

  $('#yr').textContent = new Date().getFullYear();
})();
