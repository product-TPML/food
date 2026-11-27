/* Food section · shared helpers. Plain script; exposes window.Food. */
(function () {
  const IMG_HOST = 'https://cf-images.assettype.com/';

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.filter(child => child != null));
    return node;
  }

  // Captions arrive as small HTML snippets; keep the text only.
  function plainText(html) {
    if (!html) return '';
    return (new DOMParser().parseFromString(html, 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function imageUrl(key, width, ratio) {
    // Local files (site/assets/...) are served as-is; the card's CSS crops them. Everything else is a CDN key.
    if (key.startsWith('site/assets/')) return key;
    // No ratio = the whole photo, uncropped.
    return ratio ? `${IMG_HOST}${key}?w=${width}&ar=${ratio}&auto=format` : `${IMG_HOST}${key}?w=${width}&auto=format`;
  }

  function picture(story, { ratio = '3:2', widths = [400, 640, 960, 1280], sizes, eager = false, width = 640, height = 427 } = {}) {
    if (!story.imageKey) return null;
    const img = el('img', {
      alt: '', width, height, decoding: 'async',
      loading: eager ? 'eager' : 'lazy', fetchpriority: eager ? 'high' : null,
      src: imageUrl(story.imageKey, widths[1] || widths[0], ratio),
      srcset: widths.map(w => `${imageUrl(story.imageKey, w, ratio)} ${w}w`).join(', '),
      sizes
    });
    img.addEventListener('error', () => img.remove()); // the tinted placeholder underneath stays
    return img;
  }

  // Header wordmark: one span per letter (grapheme, so Kannada conjuncts stay whole); CSS colours each in turn.
  function wordmark(node, text) {
    const letters = typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(p => p.segment) : [...text];
    node.setAttribute('aria-label', text);
    node.replaceChildren(...letters.map(ch => el('span', { 'aria-hidden': 'true', text: ch })));
  }

  function formatDate(ms, locale) {
    if (!ms) return '';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(ms));
  }

  function authorLine(story, strings) {
    const names = (story.authors || []).map(a => (a.name || '').replace(/[​\s]+/g, ' ').trim()).filter(Boolean);
    return names.length ? `${strings.by} ${names.slice(0, 2).join(', ')}` : '';
  }

  async function loadJson(path) {
    const response = await fetch(path, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.json();
  }

  // Every recipe draft listed in content/recipe-index.json, with any translations attached as recipe.i18n[lang].
  // A missing or broken file is skipped, not fatal. Translations live in separate files so source drafts stay untouched.
  async function loadRecipes() {
    const index = await loadJson('content/recipe-index.json');
    const skip = file => error => { console.warn(`Recipe file skipped: ${file}`, error); return null; };
    const [files, translations] = await Promise.all([
      Promise.all(index.files.map(file => loadJson(`content/${file}`).catch(skip(file)))),
      Promise.all((index.translations || []).map(file => loadJson(`content/${file}`).catch(skip(file))))
    ]);
    const recipes = files.flatMap(file => (file && file.recipes) || []);
    const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
    for (const file of translations.filter(Boolean)) {
      for (const [id, tr] of Object.entries(file)) {
        const recipe = byId.get(id);
        if (recipe && tr && tr.lang) (recipe.i18n = recipe.i18n || {})[tr.lang] = tr;
      }
    }
    return recipes;
  }

  // The recipe as shown in `lang`: the original when the language matches, a translated copy when one exists, otherwise null.
  // A translation must cover every ingredient and step; if any is missing the recipe is treated as untranslated.
  function localise(recipe, lang) {
    if (lang === recipe.language) return recipe;
    const tr = recipe.i18n && recipe.i18n[lang];
    if (!tr || !recipe.ingredients.every(([key]) => tr.ingredients && tr.ingredients[key]) || !recipe.operations.every(op => tr.actions && tr.actions[op.id])) return null;
    return { ...recipe, language: lang, originalLanguage: recipe.language, translated: true, title: tr.title,
      ingredients: recipe.ingredients.map(([key]) => [key, tr.ingredients[key]]),
      operations: recipe.operations.map(op => ({ ...op, action: tr.actions[op.id] })) };
  }

  window.Food = { el, wordmark, plainText, imageUrl, picture, formatDate, authorLine, loadJson, loadRecipes, localise };
})();
