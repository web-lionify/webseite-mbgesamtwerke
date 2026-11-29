(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- Kopf: einblenden/ausblenden, Hintergrund ----------
  const header = document.querySelector('.site-header');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('solid', y > 40);
    if (!document.body.classList.contains('menu-open')) {
      header.classList.toggle('hide', y > 400 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('hide');
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Menue ----------
  const toggle = document.querySelector('.menu-toggle');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  };
  toggle?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // ---------- Einblenden ----------
  const revealEls = document.querySelectorAll('[data-reveal], [data-wipe]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // ---------- Statement: Woerter erscheinen beim Scrollen ----------
  const statement = document.querySelector('[data-words]');
  if (statement) {
    const words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const spans = statement.querySelectorAll('.w');
    const update = () => {
      const r = statement.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---------- Leistungen: Bild folgt der Maus ----------
  const floatBox = document.querySelector('.float-img');
  if (floatBox && finePointer) {
    const img = floatBox.querySelector('img');
    let x = 0, y = 0, tx = 0, ty = 0, running = false;
    const tick = () => {
      x = lerp(x, tx, 0.18); y = lerp(y, ty, 0.18);
      floatBox.style.left = `${x}px`; floatBox.style.top = `${y}px`;
      if (running) requestAnimationFrame(tick);
    };
    document.querySelectorAll('.svc[data-img]').forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        img.src = row.dataset.img; tx = x = e.clientX + 180; ty = y = e.clientY;
        floatBox.classList.add('show');
        if (!running) { running = true; tick(); }
      });
      row.addEventListener('mousemove', (e) => { tx = e.clientX + 180; ty = e.clientY; });
      row.addEventListener('mouseleave', () => { floatBox.classList.remove('show'); running = false; });
    });
  }

  // ---------- Horizontaler Bildstreifen ----------
  const hs = document.querySelector('.hscroll');
  if (hs) {
    const track = hs.querySelector('.hscroll-track');
    const bar = hs.querySelector('.hscroll-progress i');
    const mq = matchMedia('(max-width: 860px)');
    let dist = 0;
    const size = () => {
      if (mq.matches || reduce) { hs.style.height = ''; track.style.transform = ''; return; }
      dist = Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft));
      hs.style.height = `${innerHeight + dist}px`;
      move();
    };
    const move = () => {
      if (mq.matches || reduce) return;
      const r = hs.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar) bar.style.width = `${p * 100}%`;
    };
    addEventListener('resize', size);
    addEventListener('scroll', move, { passive: true });
    addEventListener('load', size);
    size();
  }

  // ---------- Fadenkreuz-Cursor mit Koordinaten ----------
  const cursor = document.querySelector('.cursor');
  if (cursor && finePointer && !reduce) {
    root.classList.add('has-cursor');
    const ring = cursor.querySelector('.ring');
    const dot = cursor.querySelector('.dot');
    const xy = cursor.querySelector('.xy');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
      xy.style.transform = `translate(${mx}px,${my}px)`;
      xy.textContent = `X ${String(Math.round(mx)).padStart(4, '0')}  Y ${String(Math.round(my + scrollY)).padStart(4, '0')}`;
    });
    const loop = () => {
      rx = lerp(rx, mx, 0.2); ry = lerp(ry, my, 0.2);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', (e) => cursor.classList.toggle('hover', !!e.target.closest('a, button, .svc')));
    document.addEventListener('mouseleave', () => (cursor.style.opacity = '0'));
    document.addEventListener('mouseenter', () => (cursor.style.opacity = '1'));
  }

  // ---------- Team-Filter ----------
  const filter = document.querySelector('.team-filter');
  if (filter) {
    const groups = document.querySelectorAll('.team-group');
    filter.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      filter.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      groups.forEach((g) => { g.hidden = btn.dataset.group !== 'alle' && g.dataset.group !== btn.dataset.group; });
    });
  }

  // ---------- Videos erst nach Klick laden ----------
  document.querySelectorAll('.video button[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.video)}?autoplay=1&rel=0`;
      f.title = btn.dataset.title || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.replaceWith(f);
    });
  });
})();
