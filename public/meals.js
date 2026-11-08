const cartKey = 'success-gym-meal-bag-v1';
export let menuMeals = [];
const money = (value) => new Intl.NumberFormat('en-TH', { style: 'currency', currency: 'THB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(value);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const icon = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="34" cy="32" r="19"/><circle cx="34" cy="32" r="13"/><path d="M7 10v15m5-15v15M7 19h5m-2.5 6v29M59 10v44M59 10c-7 8-7 20 0 20"/></svg>';

export function readMeals(root) {
  return [...root.querySelectorAll('.menu-category')].flatMap((section) => {
    const category = section.querySelector('summary').textContent.trim();
    const note = section.querySelector('.menu-note')?.textContent.trim() || '';
    return [...section.querySelectorAll('.menu-item')].map((item, index) => {
      const heading = item.querySelector('strong').cloneNode(true);
      const code = heading.querySelector('.code')?.textContent.trim() || '';
      heading.querySelector('.code')?.remove();
      const name = heading.textContent.trim();
      const detail = item.querySelector('small')?.cloneNode(true);
      detail?.querySelectorAll('.macro').forEach((macro) => macro.remove());
      const description = detail?.textContent.trim() || '';
      const text = name + ' ' + description;
      const protein = [
        ['chicken', /\bchicken\b/i], ['beef', /\b(beef|steak)\b/i],
        ['fish', /\b(salmon|tuna|seabass)\b/i], ['seafood', /\bshrimp\b/i],
        ['tofu', /\btofu\b/i], ['eggs', /\beggs?\b/i],
      ].filter(([, pattern]) => pattern.test(text)).map(([key]) => key);
      const calorieText = item.querySelector('.macro-kcal')?.textContent;
      return {
        id: code || category.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + index,
        code, name, category, description, note, protein,
        price: Number(item.querySelector('.price').textContent.replace(/[^\d.]/g, '')),
        calories: calorieText ? Number(calorieText.match(/\d+/)?.[0]) : null,
        macros: [...item.querySelectorAll('.macro')].map((macro) => macro.textContent.trim()),
        order: 0,
        variable: /choice of protein/i.test(description) || / or /i.test(name),
      };
    });
  }).map((meal, order) => ({ ...meal, order }));
}

export function filterMeals(meals, filters) {
  return meals.filter((meal) => {
    const query = filters.query.trim().toLowerCase();
    const calorieBand = meal.calories === null ? 'unknown' : meal.calories < 400 ? 'under400' : meal.calories <= 500 ? '400to500' : 'over500';
    return (!query || (meal.name + ' ' + meal.code + ' ' + meal.description).toLowerCase().includes(query))
      && (!filters.protein.length || filters.protein.some((protein) => meal.protein.includes(protein)))
      && (!filters.calories.length || filters.calories.includes(calorieBand))
      && (!filters.category.length || filters.category.includes(meal.category));
  });
}

export function sortMeals(meals, sort) {
  return [...meals].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price || a.order - b.order;
    if (sort === 'price-desc') return b.price - a.price || a.order - b.order;
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'calories') return (a.calories ?? Infinity) - (b.calories ?? Infinity) || a.order - b.order;
    return a.order - b.order;
  });
}

export function normalizeCart(value, meals) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const allowed = new Set(meals.map((meal) => meal.id));
  return Object.fromEntries(Object.entries(value).filter(([id, quantity]) => allowed.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99));
}

export function orderText(meals, cart, notes) {
  const selected = meals.filter((meal) => cart[meal.id]);
  const total = selected.reduce((sum, meal) => sum + meal.price * cart[meal.id], 0);
  return [
    'Hi Muscle Bistro, I would like to enquire about this meal order:',
    ...selected.map((meal) => cart[meal.id] + ' × ' + (meal.code ? meal.code + ' · ' : '') + meal.name + ' — ' + money(meal.price * cart[meal.id]) + (meal.variable ? ' (please confirm options)' : '')),
    '', 'Estimated menu subtotal: ' + money(total),
    ...(notes.trim() ? ['', 'Notes: ' + notes.trim()] : []),
    '', 'Please confirm availability, protein choices, final price and collection details before placing my order.',
  ].join('\n');
}

export function initMeals(root) {
  if (!root || root.dataset.catalogReady) return;
  const meals = readMeals(root);
  menuMeals = meals;
  if (!meals.length) return;
  const categories = [...new Set(meals.map((meal) => meal.category))];
  const filters = { query: '', protein: [], calories: [], category: [] };
  let sort = 'menu';
  let cart = {};
  try { cart = normalizeCart(JSON.parse(localStorage.getItem(cartKey)), meals); } catch { /* Storage is optional. */ }
  const options = (group, values) => values.map(([value, label]) => '<label class="meal-filter-option"><input type="checkbox" name="' + group + '" value="' + escapeHTML(value) + '"><span>' + escapeHTML(label) + '</span></label>').join('');
  const app = document.createElement('div');
  app.className = 'meal-shop';
  app.innerHTML = `
    <header class="meal-shop-heading"><div><p class="eyebrow">Muscle Bistro · Success Gym</p><h2>Find your <span>fuel.</span></h2><p>Choose your meals. Build your bag. Confirm with our team.</p></div><span class="meal-heading-mark" aria-hidden="true">${icon}</span></header>
    <div class="meal-shop-layout">
      <details class="meal-filters" open>
        <summary>Filter meals <span class="meal-filter-count"></span><span aria-hidden="true">⌄</span></summary>
        <div class="meal-filter-body">
          <label class="meal-search-label" for="meal-search">Search the menu</label><input id="meal-search" class="meal-search" type="search" placeholder="Dish, ingredient or code" autocomplete="off">
          <fieldset><legend>Protein</legend>${options('protein', [['chicken','Chicken'],['beef','Beef'],['fish','Fish'],['seafood','Shrimp'],['tofu','Tofu'],['eggs','Eggs']])}</fieldset>
          <fieldset><legend>Calories</legend>${options('calories', [['under400','Less than 400'],['400to500','400–500'],['over500','Greater than 500'],['unknown','Not listed']])}</fieldset>
          <fieldset><legend>Category</legend>${options('category', categories.map((category) => [category, category]))}</fieldset>
          <button type="button" class="meal-reset">Clear filters</button>
          <p class="meal-filter-note">Filters use listed ingredients, not allergy or vegan certification. Calories are shown only where provided on our menu.</p>
        </div>
      </details>
      <section class="meal-results" aria-label="Meals">
        <div class="meal-toolbar"><p class="meal-results-count" role="status" aria-live="polite"></p><label for="meal-sort">Sort by <select id="meal-sort"><option value="menu">Menu order</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="calories">Calories: low to high</option><option value="name">Name: A–Z</option></select></label></div>
        <div class="meal-grid"></div>
        <div class="meal-category-notes"></div>
        <div class="meal-empty" hidden><h3>No meals found</h3><p>Try a different protein, calorie range or category.</p><button type="button" class="meal-reset">Clear filters</button></div>
        <p class="meal-menu-note">Menu prices in Thai baht. Protein choices, sauces, preparation and availability may change the final price. Ask the team about allergies.</p>
      </section>
    </div>
    <button type="button" class="meal-bag-toggle" aria-haspopup="dialog"><span aria-hidden="true">＋</span> Your bag <span class="meal-bag-count">0</span><span class="meal-bag-total"></span></button>
    <p class="meal-announcement" role="status" aria-live="polite"></p>
    <dialog class="meal-order" aria-labelledby="meal-order-title">
      <header><div><p class="eyebrow">Muscle Bistro</p><h3 id="meal-order-title">Your meal bag</h3></div><button type="button" class="meal-order-close" aria-label="Close meal bag">×</button></header>
      <div class="meal-bag-items"></div>
      <div class="meal-order-summary"><p>Estimated subtotal <strong class="meal-order-total"></strong></p><p class="meal-order-help">Prices and availability are confirmed by our team. This bag is saved on this device. It is not a placed order.</p><label for="meal-order-notes">Preferences or questions <span>(optional)</span></label><textarea id="meal-order-notes" maxlength="500" rows="3" placeholder="Protein choices, collection time or preparation preferences"></textarea><a class="meal-whatsapp" target="_blank" rel="noopener noreferrer">Review in WhatsApp <span aria-hidden="true">↗</span></a><small>Opens a message for you to review and send.</small><button type="button" class="meal-clear-bag">Empty bag</button></div>
    </dialog>`;

  const grid = app.querySelector('.meal-grid');
  const dialog = app.querySelector('dialog');
  const bagItems = app.querySelector('.meal-bag-items');
  const notes = app.querySelector('textarea');
  const whatsapp = app.querySelector('.meal-whatsapp');
  const announcement = app.querySelector('.meal-announcement');

  function renderMeals() {
    const visible = sortMeals(filterMeals(meals, filters), sort);
    app.querySelector('.meal-results-count').textContent = visible.length + (visible.length === 1 ? ' item' : ' items') + (visible.length !== meals.length ? ' of ' + meals.length : '');
    const categoryNotes = new Map(visible.filter((meal) => meal.note).map((meal) => [meal.category, meal.note]));
    app.querySelector('.meal-category-notes').innerHTML = [...categoryNotes].map(([category, note]) => '<p><strong>' + escapeHTML(category) + '</strong> ' + escapeHTML(note) + '</p>').join('');
    const active = filters.protein.length + filters.calories.length + filters.category.length + Number(Boolean(filters.query));
    app.querySelector('.meal-filter-count').textContent = active ? '(' + active + ')' : '';
    app.querySelector('.meal-empty').hidden = visible.length > 0;
    grid.innerHTML = visible.map((meal) => `
      <article class="meal-card">
        <div class="meal-card-top"><span>${escapeHTML(meal.category)}</span><span class="meal-card-code">${escapeHTML(meal.code)}</span></div>
        <div class="meal-card-body"><h3>${escapeHTML(meal.name)}</h3><p class="meal-description">${escapeHTML(meal.description || 'Ask the team for ingredients and preparation options.')}</p>
        <div class="meal-macros">${meal.macros.length ? meal.macros.map((macro) => '<span>' + escapeHTML(macro) + '</span>').join('') : '<span class="meal-calories-unlisted">Calories not listed</span>'}</div>
        <div class="meal-card-bottom"><span class="meal-price">${meal.variable ? '<small>From </small>' : ''}${money(meal.price)}</span><button type="button" data-add="${escapeHTML(meal.id)}" aria-label="Add ${escapeHTML(meal.name)} to bag">Add <span aria-hidden="true">+</span></button></div></div>
      </article>`).join('');
  }

  function persist() {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Continue with an in-memory bag when storage is unavailable. */ }
  }

  function updateLink() { whatsapp.href = 'https://wa.me/66915822001?text=' + encodeURIComponent(orderText(meals, cart, notes.value)); }

  function renderBag() {
    const selected = meals.filter((meal) => cart[meal.id]);
    const count = selected.reduce((sum, meal) => sum + cart[meal.id], 0);
    const total = selected.reduce((sum, meal) => sum + meal.price * cart[meal.id], 0);
    app.querySelector('.meal-bag-count').textContent = String(count);
    app.querySelector('.meal-bag-total').textContent = count ? money(total) : '';
    app.querySelector('.meal-bag-toggle').setAttribute('aria-label', 'Open meal bag, ' + count + ' items, estimated subtotal ' + money(total));
    app.querySelector('.meal-order-total').textContent = money(total);
    app.querySelector('.meal-order-summary').hidden = !count;
    bagItems.innerHTML = selected.length ? selected.map((meal) => `
      <div class="meal-bag-item"><div><h4>${escapeHTML(meal.name)}</h4><p>${escapeHTML(meal.code)} · ${money(meal.price)} each</p><button type="button" data-remove="${escapeHTML(meal.id)}" aria-label="Remove ${escapeHTML(meal.name)}">Remove</button></div>
      <div class="meal-bag-quantity"><div><button type="button" data-quantity="${escapeHTML(meal.id)}" data-change="-1" aria-label="Decrease ${escapeHTML(meal.name)} quantity">−</button><span aria-label="Quantity">${cart[meal.id]}</span><button type="button" data-quantity="${escapeHTML(meal.id)}" data-change="1" aria-label="Increase ${escapeHTML(meal.name)} quantity" ${cart[meal.id] >= 99 ? 'disabled' : ''}>+</button></div><strong>${money(meal.price * cart[meal.id])}</strong></div></div>`).join('') : '<div class="meal-bag-empty"><h4>Your bag is empty</h4><p>Add something from the menu to get started.</p><button type="button" class="meal-order-close">Browse meals</button></div>';
    updateLink();
  }

  function closeBag() { if (dialog.open) dialog.close(); }
  app.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    if (add) {
      const meal = meals.find((item) => item.id === add.dataset.add);
      cart[meal.id] = Math.min(99, (cart[meal.id] || 0) + 1);
      persist(); renderBag();
      announcement.textContent = meal.name + ' added. ' + cart[meal.id] + ' in your bag.';
      add.textContent = 'Added ✓';
      window.setTimeout(() => { if (add.isConnected) add.innerHTML = 'Add <span aria-hidden="true">+</span>'; }, 900);
    }
    if (event.target.closest('.meal-bag-toggle')) { renderBag(); dialog.showModal(); }
    if (event.target.closest('.meal-order-close')) closeBag();
    const quantity = event.target.closest('[data-quantity]');
    const remove = event.target.closest('[data-remove]');
    if (quantity || remove) {
      const id = quantity?.dataset.quantity || remove.dataset.remove;
      const next = remove ? 0 : Math.min(99, cart[id] + Number(quantity.dataset.change));
      if (next <= 0) delete cart[id]; else cart[id] = next;
      persist(); renderBag();
      const nextFocus = quantity && [...bagItems.querySelectorAll('[data-quantity]')].find((button) => button.dataset.quantity === id && button.dataset.change === quantity.dataset.change && !button.disabled);
      (nextFocus || app.querySelector('.meal-order-close')).focus();
    }
    if (event.target.closest('.meal-clear-bag')) { cart = {}; persist(); renderBag(); app.querySelector('.meal-order-close').focus(); }
    if (event.target.closest('.meal-reset')) {
      filters.query = ''; filters.protein = []; filters.calories = []; filters.category = [];
      app.querySelector('.meal-search').value = '';
      app.querySelectorAll('.meal-filters input[type="checkbox"]').forEach((input) => { input.checked = false; });
      renderMeals();
    }
  });
  app.addEventListener('change', (event) => {
    if (event.target.matches('.meal-filters input[type="checkbox"]')) {
      const group = event.target.name;
      filters[group] = [...app.querySelectorAll('input[name="' + group + '"]:checked')].map((input) => input.value);
      renderMeals();
    }
    if (event.target.matches('#meal-sort')) { sort = event.target.value; renderMeals(); }
  });
  app.querySelector('.meal-search').addEventListener('input', (event) => { filters.query = event.target.value; renderMeals(); });
  notes.addEventListener('input', updateLink);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeBag(); } });
  window.addEventListener('hashchange', closeBag);
  document.querySelectorAll('[data-food-menu]').forEach((button) => button.addEventListener('click', closeBag));
  window.addEventListener('storage', (event) => { if (event.key === cartKey) { try { cart = normalizeCart(JSON.parse(event.newValue), meals); } catch { cart = {}; } renderBag(); } });
  renderMeals(); renderBag();
  root.replaceChildren(app);
  root.classList.add('meal-catalog');
  root.dataset.catalogReady = 'true';
  if (window.matchMedia('(max-width: 700px)').matches) app.querySelector('.meal-filters').open = false;
}

if (typeof document !== 'undefined') initMeals(document.querySelector('#food'));
