// Motion for the personal site. Without this file the page still renders flat and readable.
(() => {
  document.documentElement.classList.add('ready'); // tells the inline safety net in index.html that motion loaded
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = v => Math.min(1, Math.max(0, v));

  // Hero: words blur in one after another.
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.querySelectorAll('.w').forEach((w, i) => { w.style.transitionDelay = `${i * 90}ms`; });
    requestAnimationFrame(() => setTimeout(() => hero.classList.add('play'), 60));
  }

  // Top bar turns solid once the hero is scrolled past a little.
  const bar = document.querySelector('.topbar');

  // Scenes: --p is 0 when a scene's top reaches the bottom of the viewport, and 1 when the stage
  // has finished pinning. --c fades the caption in over the last part of the tilt-up.
  const scenes = [...document.querySelectorAll('.scene')];
  function update() {
    const vh = innerHeight;
    if (bar) bar.classList.toggle('solid', scrollY > 40);
    if (reduce) return;
    const rects = scenes.map(s => s.getBoundingClientRect());   // read everything first, then write
    scenes.forEach((s, i) => {
      const r = rects[i];
      if (r.bottom < -vh || r.top > vh * 1.5) return;            // off screen: skip the work
      const p = clamp01((vh - r.top) / (r.height));              // 0 → 1 across the stage
      const c = clamp01((p - .5) / .12);
      s.style.setProperty('--p', p.toFixed(4));
      s.style.setProperty('--c', c.toFixed(3));
      s.classList.toggle('cap-hidden', c < 0.05);
    });
  }
  let queued = false;
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();

  // Reveal-on-scroll for the tools strip, About and footer.
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    // Clear the stagger once the reveal finishes so later hover transitions aren't delayed.
    el.addEventListener('transitionend', e => { if (e.target === el && e.propertyName === 'opacity') el.style.transitionDelay = ''; });
    io.observe(el);
  });

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
