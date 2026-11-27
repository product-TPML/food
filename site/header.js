/* Food section · the main header (every page) slides away while you scroll down and comes back when you scroll up, reach the top,
   or tab into it. The visible header height is published as --header-offset on <html> (0 while hidden) so anything pinned under the
   header follows it in CSS; scripts can read Food.header.offset() and listen for the 'food:header' event. */
(function () {
  const header = document.querySelector('.top');
  if (!header) return;
  const root = document.documentElement;
  const NUDGE = 6; // px of scroll ignored, so a trembling finger does not flicker the header
  let lastY = scrollY, hidden = false;

  const offset = () => (hidden ? 0 : header.offsetHeight);
  function publish() {
    root.style.setProperty('--header-offset', `${offset()}px`);
    dispatchEvent(new Event('food:header'));
  }
  function setHidden(value) {
    if (value === hidden) return;
    hidden = value;
    header.classList.toggle('is-hidden', hidden);
    publish();
  }

  addEventListener('scroll', () => {
    const y = scrollY;
    if (y <= header.offsetHeight) { setHidden(false); lastY = y; return; }
    if (Math.abs(y - lastY) < NUDGE) return;
    setHidden(y > lastY);
    lastY = y;
  }, { passive: true });
  addEventListener('resize', publish);
  header.addEventListener('focusin', () => setHidden(false));
  publish();

  window.Food.header = { offset };
})();
