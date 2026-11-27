/* Food section · scroll parallax, shared by every page. Photos (.art.has-img) are drawn oversize (see .art img in style.css) so they can move
   inside their frames. Layers: (1) vertical drift against the page scroll; (2) sideways drift while a carousel (.rail) scrolls;
   (3) the masthead photo. Cards themselves never move. Skipped for prefers-reduced-motion.
   Where the browser has CSS scroll-driven animations, style.css runs (1) and (2) itself, in step with the scroll, and this script only
   does (3). Otherwise it sets --py / --px, reading every frame's position first and then writing, so each update costs one layout. */
(function () {
  function init() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cssDrift = CSS.supports('animation-timeline: view()');
    const SHIFT = 0.16;     // vertical photo drift, as a share of the frame height (spare image is 16% per side)
    const SHIFT_X = 0.16;   // sideways drift, as a share of the frame width

    const masthead = document.querySelector('.masthead');
    const visible = new Set();
    let queued = false;
    const progressOf = (box, viewport) => Math.max(-1, Math.min(1, (box.top + box.height / 2 - viewport / 2) / (viewport / 2 + box.height / 2)));
    function update() {
      queued = false;
      if (masthead) masthead.style.backgroundPositionY = `${50 + Math.min(scrollY, 300) * 0.05}%`;
      if (cssDrift) return;
      const viewport = innerHeight;
      const moves = [];
      for (const frame of visible) {
        const img = frame.querySelector('img');
        const box = frame.getBoundingClientRect();
        if (box.height && img) moves.push([img, -progressOf(box, viewport) * SHIFT * box.height]);
      }
      for (const [img, y] of moves) img.style.setProperty('--py', `${y.toFixed(1)}px`);
    }
    function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    schedule();
    if (cssDrift) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
      schedule();
    }, { rootMargin: '160px 0px' });
    document.querySelectorAll('.art.has-img').forEach(frame => { if (!frame.closest('[data-static]')) observer.observe(frame); }); // [data-static] = photo that must not move

    // Sideways drift depends only on the carousel's own scroll, so it updates on that scroll, on resize, and when the carousel comes into
    // view (e.g. its tab is opened), never on page scroll.
    const railObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) entry.target.dispatchEvent(new Event('scroll')); }));
    function updateRail(rail) {
      const overflowing = rail.scrollWidth > rail.clientWidth + 1;
      const railBox = rail.getBoundingClientRect();
      const moves = [];
      rail.querySelectorAll('.art.has-img').forEach(frame => {
        const img = frame.querySelector('img');
        const box = frame.getBoundingClientRect();
        if (!img || !box.width) return;
        const progress = Math.max(-1, Math.min(1, (box.left + box.width / 2 - (railBox.left + railBox.width / 2)) / (railBox.width / 2 + box.width / 2)));
        moves.push([img, overflowing ? -progress * SHIFT_X * box.width : 0]);
      });
      for (const [img, x] of moves) img.style.setProperty('--px', `${x.toFixed(1)}px`);
    }
    document.querySelectorAll('.rail').forEach(rail => {
      let railQueued = false;
      const scheduleRail = () => { if (!railQueued) { railQueued = true; requestAnimationFrame(() => { railQueued = false; updateRail(rail); }); } };
      rail.addEventListener('scroll', scheduleRail, { passive: true });
      addEventListener('resize', scheduleRail);
      railObserver.observe(rail);
    });
  }

  window.Parallax = { init };
})();
