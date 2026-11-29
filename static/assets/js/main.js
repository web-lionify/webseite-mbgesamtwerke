(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Kopf ----------
  const header = document.querySelector('.site-header');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('solid', y > 30);
    if (!document.body.classList.contains('menu-open')) {
      if (y > 500 && y > lastY + 4) header.classList.add('hide');
      else if (y < lastY - 4) header.classList.remove('hide');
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
  const els = document.querySelectorAll('[data-reveal], [data-mask]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }

  // ---------- Bildwechsel im Bogenfenster ----------
  const slides = document.querySelectorAll('.slides img');
  if (slides.length > 1 && !reduce) {
    let i = 0;
    setInterval(() => {
      slides[i].classList.remove('on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('on');
    }, 5000);
  }

  // ---------- Statement: Woerter erscheinen beim Scrollen ----------
  const statement = document.querySelector('[data-words]');
  if (statement) {
    const words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const spans = statement.querySelectorAll('.w');
    const update = () => {
      const r = statement.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, k) => s.classList.toggle('on', k < n));
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---------- Parallax und gestapelte Karten ----------
  const para = [...document.querySelectorAll('[data-parallax]')];
  const cards = [...document.querySelectorAll('.stack-card')];
  const wide = matchMedia('(min-width: 861px)');
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    para.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1
      img.style.transform = `translate3d(0, ${(-p * 8).toFixed(2)}%, 0)`;
    });
    if (wide.matches) {
      cards.forEach((card, k) => {
        const next = cards[k + 1];
        if (!next) { card.style.transform = ''; return; }
        const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, 1 - gap / card.offsetHeight));
        card.style.transform = `scale(${(1 - p * 0.05).toFixed(4)})`;
        card.style.filter = `brightness(${(1 - p * 0.08).toFixed(3)})`;
      });
    }
  };
  if (!reduce && (para.length || cards.length)) {
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    addEventListener('resize', frame);
    frame();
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
