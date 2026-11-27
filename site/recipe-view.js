/* Food section · recipe rendering shared by recipe.html and the story pages. RecipeView.method(recipe, t) builds the ingredient grid
   (desktop table / phone nested boxes) with a list view and print button; RecipeView.card(...) wraps it as an inline recipe card.
   Nothing is invented: absent yield/time are omitted. A recipe is a tree of ingredients and operations (see architechture.md). */
(function () {
  const { el } = window.Food;

  const STRINGS = {
    en: {
      back: '← Back to Food', draft: 'Draft recipe notation. Not cooking-tested and not approved for publication.',
      ingredients: 'Ingredients', method: 'Method', grid: 'Grid view', list: 'List view', print: 'Print',
      source: 'Read the original story', serves: 'Yield', time: 'Total time',
      resultOf: n => `Result of step ${n}`, discard: 'Remove and discard', using: 'Using', notes: 'Editorial notes (preview only)',
      viewLabel: 'Recipe layout', notFound: 'This recipe could not be found.', chooser: 'Step-by-step recipes', allRecipes: 'All recipes',
      gridCaption: 'Recipe grid: each operation spans the ingredients it combines, left to right in order. Use List view for a linear method.',
      scrollHint: 'This recipe is wide: scroll sideways to follow every step, or switch to List view.',
      translated: from => `Translated working copy of the ${from} original; the translation is not approved.`, langLabel: 'Language',
      langNames: { en: 'English', kn: 'Kannada' }, fullPage: 'Open the full recipe page',
      stepOf: (n, total) => `Step ${n} of ${total}`, startCooking: 'Start cooking', prevStep: 'Previous step', nextStep: 'Next step', completed: 'Completed. Please enjoy!',
      allSteps: 'All steps', searchSteps: 'Search steps or ingredients', close: 'Close', noMatch: 'No step matches that.'
    },
    kn: {
      back: '← ಆಹಾರ ಪುಟಕ್ಕೆ', draft: 'ರೆಸಿಪಿ ಸಂಕೇತ ಕರಡು. ಅಡುಗೆ ಪರೀಕ್ಷೆ ಮತ್ತು ಪ್ರಕಟಣೆಗೆ ಅನುಮೋದನೆ ಆಗಿಲ್ಲ.',
      ingredients: 'ಪದಾರ್ಥಗಳು', method: 'ವಿಧಾನ', grid: 'ಕೋಷ್ಟಕ ನೋಟ', list: 'ಪಟ್ಟಿ ನೋಟ', print: 'ಮುದ್ರಿಸಿ',
      source: 'ಮೂಲ ಬರಹ ಓದಿ', serves: 'ಪ್ರಮಾಣ', time: 'ಒಟ್ಟು ಸಮಯ',
      resultOf: n => `ಹಂತ ${n}ರ ಫಲಿತಾಂಶ`, discard: 'ತೆಗೆದು ಬಿಡಿ', using: 'ಬಳಕೆ', notes: 'ಸಂಪಾದಕೀಯ ಟಿಪ್ಪಣಿಗಳು (ಪೂರ್ವನೋಟ ಮಾತ್ರ)',
      viewLabel: 'ರೆಸಿಪಿ ವಿನ್ಯಾಸ', notFound: 'ಈ ರೆಸಿಪಿ ಸಿಗಲಿಲ್ಲ.', chooser: 'ಹಂತ ಹಂತದ ರೆಸಿಪಿಗಳು', allRecipes: 'ಎಲ್ಲ ರೆಸಿಪಿಗಳು',
      gridCaption: 'ರೆಸಿಪಿ ಕೋಷ್ಟಕ: ಪ್ರತಿ ಕ್ರಿಯೆ ತಾನು ಸೇರಿಸುವ ಪದಾರ್ಥಗಳನ್ನು ಒಳಗೊಂಡಿದೆ, ಎಡದಿಂದ ಬಲಕ್ಕೆ ಕ್ರಮವಾಗಿ. ಸಾಲಾಗಿ ವಿಧಾನಕ್ಕೆ ಪಟ್ಟಿ ನೋಟ ಬಳಸಿ.',
      scrollHint: 'ಈ ಕೋಷ್ಟಕ ಅಗಲವಾಗಿದೆ: ಎಲ್ಲ ಹಂತಗಳಿಗೆ ಅಡ್ಡಲಾಗಿ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ, ಅಥವಾ ಪಟ್ಟಿ ನೋಟಕ್ಕೆ ಬದಲಿಸಿ.',
      translated: from => `${from} ಮೂಲದ ಅನುವಾದಿತ ಕರಡು; ಈ ಅನುವಾದಕ್ಕೆ ಅನುಮೋದನೆ ಆಗಿಲ್ಲ.`, langLabel: 'ಭಾಷೆ',
      langNames: { en: 'ಇಂಗ್ಲಿಷ್', kn: 'ಕನ್ನಡ' }, fullPage: 'ಪೂರ್ಣ ರೆಸಿಪಿ ಪುಟ ತೆರೆಯಿರಿ',
      stepOf: (n, total) => `ಹಂತ ${n} / ${total}`, startCooking: 'ಅಡುಗೆ ಶುರು ಮಾಡಿ', prevStep: 'ಹಿಂದಿನ ಹಂತ', nextStep: 'ಮುಂದಿನ ಹಂತ', completed: 'ಮುಗಿಯಿತು. ಸವಿದು ಆನಂದಿಸಿ!',
      allSteps: 'ಎಲ್ಲ ಹಂತಗಳು', searchSteps: 'ಹಂತ ಅಥವಾ ಪದಾರ್ಥ ಹುಡುಕಿ', close: 'ಮುಚ್ಚಿ', noMatch: 'ಯಾವ ಹಂತವೂ ಹೊಂದಿಕೆಯಾಗಲಿಲ್ಲ.'
    }
  };

  const ingredientText = (recipe, key) => new Map(recipe.ingredients).get(key) || key;

  // Lay the operation tree out on a grid. Rows are ingredients in depth-first order; each operation covers the
  // contiguous rows of its leaves and sits in the column equal to its height (1 + the tallest operation it consumes).
  // Returns null when the recipe is not a tree (an input used twice), so the caller can fall back to the list.
  function layoutGrid(recipe) {
    const ops = new Map(recipe.operations.map(op => [op.id, op]));
    const ingredientKeys = new Set(recipe.ingredients.map(([key]) => key));
    const consumed = new Set(recipe.operations.flatMap(op => op.inputs));
    const uses = new Map();
    for (const op of recipe.operations) for (const key of op.inputs) uses.set(key, (uses.get(key) || 0) + 1);
    if ([...uses.values()].some(count => count > 1)) return null;

    const order = [];
    const leaves = new Map();
    const height = new Map();
    function visit(id) {
      if (ingredientKeys.has(id)) { order.push(id); return { rows: [id], height: 0 }; }
      const op = ops.get(id);
      if (!op) return { rows: [], height: 0 };
      const rows = []; let tallest = 0;
      for (const input of op.inputs) { const child = visit(input); rows.push(...child.rows); tallest = Math.max(tallest, child.height); }
      leaves.set(id, rows); height.set(id, tallest + 1);
      return { rows, height: tallest + 1 };
    }
    const roots = recipe.operations.filter(op => !consumed.has(op.id));
    for (const root of roots) visit(root.id);
    for (const [key] of recipe.ingredients) if (!order.includes(key)) { console.warn(`Recipe ${recipe.id}: ingredient "${key}" is not used by any step`); order.push(key); }

    const rowOf = new Map(order.map((key, index) => [key, index]));
    const cells = [];
    for (const op of recipe.operations) {
      const rows = (leaves.get(op.id) || []).map(key => rowOf.get(key));
      if (!rows.length) continue;
      const start = Math.min(...rows), end = Math.max(...rows);
      if (end - start + 1 !== rows.length) { console.warn(`Recipe ${recipe.id}: step "${op.id}" is not contiguous`); return null; }
      cells.push({ op, row: start, span: rows.length, column: height.get(op.id) });
    }
    return { order, cells, columns: Math.max(...cells.map(cell => cell.column)) };
  }

  function tableGrid(recipe, t, layout) {
    const taken = new Set(); // "row:column" slots covered by a spanning cell
    const starts = new Map(layout.cells.map(cell => [`${cell.row}:${cell.column}`, cell]));
    for (const cell of layout.cells) for (let r = cell.row; r < cell.row + cell.span; r++) taken.add(`${r}:${cell.column}`);

    const rows = layout.order.map((key, row) => {
      const tr = el('tr', {}, el('th', { scope: 'row', class: 'g-ingredient', text: ingredientText(recipe, key) }));
      for (let column = 1; column <= layout.columns; column++) {
        const cell = starts.get(`${row}:${column}`);
        if (cell) {
          const discarded = (cell.op.discarded || []).map(k => ingredientText(recipe, k));
          tr.append(el('td', { class: 'g-op', rowspan: cell.span },
            el('span', { text: cell.op.action }),
            discarded.length ? el('span', { class: 'discard', text: `${t.discard}: ${discarded.join('; ')}` }) : null));
        } else if (!taken.has(`${row}:${column}`)) {
          tr.append(el('td', { class: 'g-empty' }));
        }
      }
      return tr;
    });
    return el('div', { class: 'table-wrap' },
      el('table', { class: 'recipe-grid' }, el('caption', { class: 'visually-hidden', text: t.gridCaption }), el('tbody', {}, ...rows)));
  }

  // The grid for phones, as a cooking flow. It starts as a plain ingredient list in the page (every ingredient, grouped by the step that
  // first uses it) with a "Start cooking" button under it; nothing is pinned. The button starts cooking mode: the list becomes a panel
  // pinned under the page header and scrolling drives the steps, each step owning a stretch of scroll. The current step's group is
  // highlighted and holds the step card right under its ingredients, earlier groups are struck through, and the list moves so the current
  // group stays centred in the panel. The step card carries the step count (tap it for the list of every step), previous / next buttons,
  // the instruction, and a progress bar that fills as you scroll through the step.
  function flowView(recipe, t) {
    const ingredients = new Map(recipe.ingredients);
    const total = recipe.operations.length;
    const stepNo = new Map(recipe.operations.map((op, index) => [op.id, index + 1]));
    const list = el('ol', { class: 'flow-list' }, el('li', { class: 'flow-intro', text: t.ingredients }));
    const stage = el('div', { class: 'flow-stage', tabindex: '-1' }, list);
    const startButton = el('button', { type: 'button', class: 'flow-start', text: t.startCooking });
    const wrap = el('div', { class: 'g-flow' }, stage, startButton);

    const steps = recipe.operations.map((op, index) => {
      const n = index + 1;
      // Only new ingredients are listed (results carried over from earlier steps are not), each with its step number on the side.
      const rowTexts = op.inputs.filter(key => !stepNo.has(key)).map(key => ingredients.get(key) || key);
      const rows = rowTexts.map(text => el('li', { class: 'flow-row' }, el('span', { class: 'flow-text', text }), el('span', { class: 'flow-no', 'aria-hidden': 'true', text: String(n) })));
      const discarded = (op.discarded || []).map(key => ingredients.get(key) || key);
      const group = el('li', { class: 'flow-group' }, rows.length ? el('ul', { class: 'flow-rows' }, ...rows) : null);
      list.append(group);
      return { n, group, rows: rows.length, S: 0, D: 0, action: op.action, note: discarded.length ? `${t.discard}: ${discarded.join('; ')}` : '',
        haystack: `${op.action} ${rowTexts.join(' ')}`.toLowerCase() };
    });

    // One step card, moved into the current step's group under its ingredients.
    const stepLabel = el('span');
    const listButton = el('button', { type: 'button', class: 'flow-step-no', 'aria-haspopup': 'dialog' }, stepLabel, el('span', { 'aria-hidden': 'true', text: ' ▾' }));
    const prevButton = el('button', { type: 'button', class: 'flow-nav', 'aria-label': t.prevStep, text: '‹' });
    const nextButton = el('button', { type: 'button', class: 'flow-nav', 'aria-label': t.nextStep, text: '›' });
    const actionText = el('p', { class: 'flow-action' });
    const noteText = el('p', { class: 'discard' });
    const fill = el('div', { class: 'flow-fill' });
    const progress = el('div', { class: 'flow-progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, fill);
    const card = el('div', { class: 'flow-step' },
      el('div', { class: 'flow-step-head' }, listButton, el('div', { class: 'flow-navs' }, prevButton, nextButton)),
      actionText, noteText, progress);
    let shownStep = null;

    // The finish: a tick with a burst of confetti and "Completed" over the panel. It plays once, the first time you scroll past the last
    // step, then fades away on its own.
    const burst = el('span', { class: 'flow-done-burst', 'aria-hidden': 'true' },
      ...Array.from({ length: 12 }, (_, i) => el('span', { style: `--i:${i}` })));
    const flair = el('div', { class: 'flow-done', role: 'status', hidden: true },
      el('span', { class: 'flow-done-mark' }, burst, el('span', { class: 'flow-done-tick', 'aria-hidden': 'true', text: '✓' })),
      el('p', { class: 'flow-done-text', text: t.completed }));
    stage.append(flair);
    let celebrated = false;
    function celebrate() {
      celebrated = true;
      flair.hidden = false;
      setTimeout(() => flair.classList.add('is-leaving'), 2200);
      setTimeout(() => { flair.hidden = true; }, 2700);
    }

    // The header (header.js) slides away while scrolling down; the panel follows it in CSS through --header-offset.
    const headerOffset = () => (window.Food.header ? window.Food.header.offset() : 0);
    let cooking = false, stageH = 0, totalD = 0;

    // Cooking-mode sizes: the panel fills the screen below the header; each step gets scroll proportional to its ingredient rows.
    // The flow is as tall as the screen plus all that scroll, so the panel stays pinned for the whole recipe.
    function layout() {
      if (!cooking) return;
      const viewH = innerHeight;
      stageH = viewH - headerOffset();
      let S = 0;
      for (const s of steps) { s.S = S; s.D = Math.round(viewH * 0.45 + s.rows * 40); S += s.D; }
      totalD = S;
      wrap.style.height = `${viewH + totalD + Math.round(viewH * 0.6)}px`; // plus a stretch after the last step for the finish
    }

    function measure() {
      if (!wrap.isConnected) { removeEventListener('scroll', schedule); removeEventListener('resize', onResize); removeEventListener('food:header', onResize); return; }
      if (!cooking || !wrap.offsetParent) return; // still the plain list, or not shown (desktop)
      // Scroll travelled since the flow reached the top of the screen; measured from the screen, not the header, so the header
      // sliding in or out never changes the step.
      const offset = -wrap.getBoundingClientRect().top;
      const finished = offset >= totalD;
      let current = steps[0];
      for (const s of steps) if (offset >= s.S) current = s;
      const p = finished ? 1 : Math.max(0, Math.min(1, (offset - current.S) / current.D));

      // The current group is highlighted and holds the step card; earlier groups are done. After the last step the card stays on it.
      for (const s of steps) {
        s.group.classList.toggle('is-current', s === current);
        s.group.classList.toggle('is-done', s.n < current.n);
      }
      if (shownStep !== current) {
        shownStep = current;
        const focused = card.contains(document.activeElement) ? document.activeElement : null; // moving the card drops focus; restore it
        current.group.append(card);
        if (focused) focused.focus({ preventScroll: true });
        actionText.textContent = current.action;
        prevButton.disabled = current.n === 1;
        nextButton.disabled = current.n === total;
        listButton.setAttribute('aria-label', `${t.stepOf(current.n, total)} · ${t.allSteps}`);
      }
      stepLabel.textContent = `${t.stepOf(current.n, total)}${finished ? ' ✓' : ''}`;
      noteText.textContent = current.note;
      noteText.hidden = !noteText.textContent;
      if (finished && !celebrated) celebrate();
      fill.style.transform = `scaleX(${p})`;
      progress.setAttribute('aria-valuenow', String(Math.round(p * 100)));

      // The current group is centred in the panel once it is far enough down the list; until then (step 1) the list starts at the top.
      // The list holds still while you scroll through a step and slides once (CSS transition) when the step changes. It may move past
      // the end of the list. A group taller than the panel keeps its step card in view.
      const { offsetTop: top, offsetHeight: height } = current.group;
      const shift = height > stageH ? top + height - stageH : top + height / 2 - stageH / 2;
      list.style.transform = `translateY(${-Math.max(0, Math.round(shift))}px)`;
    }
    let queued = false;
    function schedule() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; measure(); }); } }
    function onResize() { layout(); schedule(); }
    addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', onResize); addEventListener('food:header', onResize);

    // Going to a step scrolls to where that step starts.
    // While that smooth scroll runs, previous / next count from the step being headed to, so quick repeated taps each move one step.
    let headingTo = null, headingTimer = 0;
    function goTo(s) {
      headingTo = s;
      clearTimeout(headingTimer); headingTimer = setTimeout(() => { headingTo = null; }, 1200);
      window.scrollTo({ top: scrollY + wrap.getBoundingClientRect().top + s.S + 2, behavior: 'smooth' });
    }
    const from = () => headingTo || shownStep;
    prevButton.addEventListener('click', () => { if (from() && from().n > 1) goTo(steps[from().n - 2]); });
    nextButton.addEventListener('click', () => { if (from() && from().n < total) goTo(steps[from().n]); });

    // The step count opens a bottom sheet with every step and a search box.
    const sheet = el('dialog', { class: 'flow-sheet', 'aria-label': t.allSteps });
    const search = el('input', { type: 'search', class: 'flow-search', placeholder: t.searchSteps, 'aria-label': t.searchSteps });
    const empty = el('p', { class: 'flow-empty', text: t.noMatch, hidden: true });
    const items = steps.map(s => {
      const button = el('button', { type: 'button', class: 'flow-item' }, el('span', { class: 'flow-item-no', text: String(s.n) }), el('span', { class: 'flow-item-text', text: s.action }));
      button.addEventListener('click', () => { sheet.close(); goTo(s); });
      return { s, li: el('li', {}, button) };
    });
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let count = 0;
      for (const { s, li } of items) { const match = !q || s.haystack.includes(q); li.hidden = !match; if (match) count += 1; }
      empty.hidden = count > 0;
    });
    const close = el('button', { type: 'button', class: 'flow-close', text: t.close });
    close.addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', event => { if (event.target === sheet) sheet.close(); }); // tap the dim area to close
    sheet.append(el('div', { class: 'flow-sheet-head' }, el('h3', { text: t.allSteps }), close), search, el('ul', { class: 'flow-items' }, ...items.map(i => i.li)), empty);
    listButton.addEventListener('click', () => { search.value = ''; search.dispatchEvent(new Event('input')); sheet.showModal(); });
    wrap.append(sheet);
    // Re-measure when the recipe comes on screen (it may have been hidden, e.g. behind the list view).
    new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { layout(); schedule(); } }, { threshold: 0 }).observe(wrap);

    // "Start cooking": pin the panel and scroll to where step 1 begins.
    startButton.addEventListener('click', () => {
      cooking = true;
      wrap.classList.add('is-cooking');
      layout();
      stage.focus({ preventScroll: true }); // the button is gone; keep focus in the recipe
      window.scrollTo({ top: scrollY + wrap.getBoundingClientRect().top + 1, behavior: 'smooth' });
      measure();
    });
    return wrap;
  }

  function gridView(recipe, t, layout) {
    const table = tableGrid(recipe, t, layout);
    // Long chains of steps make a wide grid. Say so, but only while the table is shown and actually overflows.
    const hint = el('p', { class: 'scroll-hint', text: t.scrollHint, hidden: true });
    new ResizeObserver(() => { hint.hidden = !(table.clientWidth > 0 && table.scrollWidth > table.clientWidth + 1); }).observe(table);
    return el('div', { class: 'grid-view' }, table, hint, flowView(recipe, t));
  }

  function listView(recipe, t) {
    const stepNumbers = new Map(recipe.operations.map((op, index) => [op.id, index + 1]));
    const describe = op => op.inputs.map(key => stepNumbers.has(key) ? t.resultOf(stepNumbers.get(key)) : ingredientText(recipe, key));
    const steps = recipe.operations.map(op => {
      const discarded = (op.discarded || []).map(key => ingredientText(recipe, key));
      return el('li', {},
        el('span', { class: 'method-action', text: op.action }),
        el('span', { class: 'method-using', text: `${t.using}: ${describe(op).join('; ')}` }),
        discarded.length ? el('span', { class: 'discard', text: `${t.discard}: ${discarded.join('; ')}` }) : null);
    });
    return el('div', { class: 'list-view' },
      el('h3', { text: t.ingredients }),
      el('ul', { class: 'ingredient-list' }, ...recipe.ingredients.map(([, text]) => el('li', { text }))),
      el('h3', { text: t.method }),
      el('ol', { class: 'method-list' }, ...steps));
  }

  // The "Ingredients · Method" section: grid view (default) and list view with a toggle and a print button.
  function method(recipe, t, idPrefix = 'method') {
    const layout = layoutGrid(recipe);
    const views = { list: listView(recipe, t) };
    if (layout) views.grid = gridView(recipe, t, layout);

    const toggle = el('div', { class: 'toggle no-print', role: 'group', 'aria-label': t.viewLabel });
    const buttons = {};
    const labels = { grid: t.grid, list: t.list };
    function show(which) {
      for (const [name, view] of Object.entries(views)) { view.hidden = name !== which; buttons[name].setAttribute('aria-pressed', String(name === which)); }
    }
    for (const name of Object.keys(views).sort()) { // alphabetical puts grid before list
      buttons[name] = el('button', { type: 'button', 'aria-pressed': 'false', text: labels[name] });
      buttons[name].addEventListener('click', () => show(name));
      toggle.append(buttons[name]);
    }
    const printBtn = el('button', { type: 'button', class: 'print-btn', text: t.print });
    printBtn.addEventListener('click', () => { show('list'); window.print(); });
    toggle.append(printBtn);

    const section = el('section', { class: 'method', 'aria-labelledby': `${idPrefix}-title` },
      el('div', { class: 'method-head' }, el('h2', { id: `${idPrefix}-title`, text: `${t.ingredients} · ${t.method}` }), toggle),
      ...Object.values(views));
    // Grid view adapts by width (table on larger screens, nested boxes on phones), so it is the default everywhere.
    show(views.grid ? 'grid' : 'list');
    return section;
  }

  // An inline recipe card for story pages: kicker, title, facts, draft note, the method, and a link to the full recipe page.
  function card(recipe, t, { href, kicker, idPrefix = 'story-method' } = {}) {
    const facts = [recipe.yield && [t.serves, recipe.yield], recipe.totalTime && [t.time, recipe.totalTime]].filter(Boolean);
    const note = recipe.translated ? `${t.draft} ${t.translated(t.langNames[recipe.originalLanguage])}` : t.draft;
    return el('section', { class: 'recipe-card', id: 'recipe', lang: recipe.language, 'aria-labelledby': `${idPrefix}-recipe-title` },
      kicker ? el('p', { class: 'tags' }, el('span', { class: 'tag tag-recipe', text: kicker })) : null,
      el('h2', { id: `${idPrefix}-recipe-title`, class: 'recipe-card-title', text: recipe.title }),
      facts.length ? el('dl', { class: 'facts' }, ...facts.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })])) : null,
      el('p', { class: 'draft-note', text: note }),
      method(recipe, t, idPrefix),
      href ? el('p', { class: 'recipe-card-link no-print' }, el('a', { class: 'text-link', href, text: `${t.fullPage} →` })) : null);
  }

  window.RecipeView = { STRINGS, method, card };
})();
