/* Preview-only floating switch between the DH and PV versions of the current page. Plain script, no dependencies. */
(function () {
  const page = location.pathname.split('/').pop() || 'index.html';

  // The same page for the other brand. Stories and sections share ids across brands, so only the b= parameter changes.
  // Recipes are brand-specific (separate ids and languages), so they switch to the other brand's landing page.
  function target(brand) {
    const landing = brand === 'pv' ? 'index.pv.html' : 'index.html';
    if (page === 'story.html' || page === 'section.html') {
      const params = new URLSearchParams(location.search);
      params.set('b', brand);
      return `${page}?${params}${location.hash}`;
    }
    return landing;
  }

  const link = (brand, label, lang) => {
    const a = document.createElement('a');
    a.textContent = label; a.lang = lang; a.dataset.brand = brand;
    return a;
  };
  const widget = document.createElement('nav');
  widget.className = 'brand-switch no-print';
  widget.setAttribute('aria-label', 'Switch preview between Deccan Herald and Prajavani');
  widget.append(link('dh', 'DH', 'en'), link('pv', 'PV', 'en'));

  // The page scripts set the brand class on <body> (some after loading data), so re-read it whenever it changes.
  function update() {
    const current = document.body.classList.contains('brand-pv') ? 'pv' : 'dh';
    widget.querySelectorAll('a').forEach(a => {
      const active = a.dataset.brand === current;
      a.href = target(a.dataset.brand);
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  document.body.append(widget);
  update();
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
