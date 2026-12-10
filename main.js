// Small enhancements for the personal site. Without this file the page still renders in full.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Top bar gets a cream background and a hairline once the page is scrolled.
  const bar = document.querySelector('.topbar');
  if (bar) {
    let queued = false;
    const update = () => { queued = false; bar.classList.toggle('solid', scrollY > 8); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Fade elements up as they come into view. Elements that arrive together are staggered a little.
  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        const el = e.target;
        el.style.transitionDelay = `${Math.min(i, 4) * 80}ms`;
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => {
      // Drop the stagger once the fade ends so hover transitions are not delayed.
      const clear = e => { if (e.target === el && e.propertyName === 'opacity') el.style.transitionDelay = ''; };
      el.addEventListener('transitionend', clear);
      el.addEventListener('transitioncancel', clear);
      io.observe(el);
    });
  }

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Last step on purpose: if anything above throws, the inline safety net in index.html still reveals the page.
  document.documentElement.classList.add('ready');
})();
