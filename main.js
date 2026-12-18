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

  // Demo videos play while on screen and pause when scrolled away. With reduced motion they stay
  // still on their poster frame and get controls, so nothing moves unless the visitor asks.
  const videos = document.querySelectorAll('.media video');
  if (reduce || !('IntersectionObserver' in window)) {
    videos.forEach(v => { v.controls = true; });
  } else {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) v.play().catch(() => { v.controls = true; });
        else v.pause();
      });
    }, { threshold: 0.35 });
    videos.forEach(v => vio.observe(v));
  }

  // Desktop / Mobile switch on each demo. CSS shows the view named by data-view; the hidden
  // video drops out of view, so the observer above pauses it and plays the one now showing.
  document.querySelectorAll('.media').forEach(media => {
    const buttons = media.querySelectorAll('.view-toggle button');
    buttons.forEach(btn => btn.addEventListener('click', () => {
      media.dataset.view = btn.dataset.show;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    }));
  });

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Last step on purpose: if anything above throws, the inline safety net in index.html still reveals the page.
  document.documentElement.classList.add('ready');
})();
