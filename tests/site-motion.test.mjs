import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { Window } from 'happy-dom';

const source = readFileSync(new URL('../public/site-motion.js', import.meta.url), 'utf8');

function setup({ reduced = false, desktop = true, intersection = true, url = 'http://localhost:8092/' } = {}) {
  const window = new Window({ url });
  const { document } = window;
  document.body.innerHTML = `
    <section class="page-view hero is-active" data-page="home">
      <div data-parallax-frame id="frame"><img data-parallax="0.2" id="photo"></div>
      <h1 data-reveal id="hero">Success Gym</h1>
      <div data-reveal id="group"><a href="#prices" id="link">Prices</a></div>
      <div hidden><span data-reveal id="hidden">Hidden</span></div>
    </section>
    <section class="page-view home-services is-active" data-page="home"></section>
    <section class="page-view" data-page="prices"><h2 data-reveal id="prices">Prices</h2>
      <article class="price-panel"><span id="pass">Day</span></article>
    </section>
    <section class="page-view" data-page="food"><h2 data-reveal id="food">Food</h2></section>`;
  const byId = id => document.getElementById(id);
  const rect = { top: -500, bottom: 500, width: 1000, height: 1000 };
  byId('frame').getBoundingClientRect = () => rect;
  document.querySelectorAll('[data-reveal]').forEach(element => {
    element.getClientRects = () => [rect];
  });
  Object.defineProperty(document, 'hidden', { configurable: true, value: false, writable: true });

  const media = new Map();
  window.matchMedia = query => {
    if (!media.has(query)) {
      const value = new window.EventTarget();
      value.matches = query.includes('reduced-motion') ? reduced : desktop;
      value.update = next => {
        value.matches = next;
        value.dispatchEvent(new window.Event('change'));
      };
      media.set(query, value);
    }
    return media.get(query);
  };
  let frameId = 0;
  const frames = new Map();
  window.requestAnimationFrame = callback => {
    const id = ++frameId;
    frames.set(id, callback);
    return id;
  };
  window.cancelAnimationFrame = id => frames.delete(id);
  const observers = [];
  class Observer {
    targets = new Set();
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe(element) { this.targets.add(element); }
    unobserve(element) { this.targets.delete(element); }
    disconnect() { this.targets.clear(); }
    intersect(element) { this.callback([{ target: element, isIntersecting: true }]); }
  }
  window.IntersectionObserver = intersection ? Observer : undefined;
  runInNewContext(source, {
    window, document, location: window.location, URLSearchParams,
    IntersectionObserver: window.IntersectionObserver, innerHeight: 800,
  });
  const flush = () => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback());
  };
  const route = page => {
    document.querySelectorAll('.page-view').forEach(element => {
      element.classList.toggle('is-active', element.dataset.page === page);
    });
    window.dispatchEvent(new window.Event('hashchange'));
    flush();
  };
  return { window, document, byId, media, frames, observers, rect, flush, route };
}

test('unsupported observers and reduced-motion startup leave all content readable', () => {
  for (const options of [{ intersection: false }, { reduced: true }]) {
    const app = setup(options);
    app.flush();
    assert.equal(app.document.documentElement.classList.contains('motion-ready'), false);
    assert.equal(app.byId('hero').classList.contains('is-revealed'), true);
    assert.equal(app.byId('prices').classList.contains('is-revealed'), true);
    if (options.reduced) assert.equal(app.byId('photo').style.getPropertyValue('--parallax-y'), '0.00px');
    app.window.happyDOM.abort();
  }
});

test('reveals observe active content only, complete once, and restart on page reentry', () => {
  const app = setup();
  app.flush();
  const observer = app.observers[0];
  assert.deepEqual([...observer.targets].map(element => element.id), ['hero', 'group']);
  observer.intersect(app.byId('hero'));
  assert.equal(app.byId('hero').classList.contains('is-revealed'), true);
  assert.equal(observer.targets.has(app.byId('hero')), false);
  app.window.dispatchEvent(new app.window.Event('scroll'));
  app.flush();
  assert.equal(app.byId('hero').classList.contains('is-revealed'), true);
  app.route('prices');
  assert.deepEqual([...observer.targets].map(element => element.id), ['prices']);
  app.route('home');
  assert.equal(app.byId('hero').classList.contains('is-revealed'), false);
  assert.equal(observer.targets.has(app.byId('hero')), true);
  app.route('food');
  assert.deepEqual([...observer.targets].map(element => element.id), ['food']);
  app.window.happyDOM.abort();
});

test('keyboard focus immediately reveals its containing group', () => {
  const app = setup();
  app.flush();
  app.byId('link').dispatchEvent(new app.window.FocusEvent('focusin', { bubbles: true }));
  assert.equal(app.byId('group').classList.contains('is-revealed'), true);
  assert.equal(app.byId('group').classList.contains('is-focus-revealed'), true);
  assert.equal(app.observers[0].targets.has(app.byId('group')), false);
  app.window.happyDOM.abort();
});

test('parallax is bounded, stops on touch layouts, and responds to reduced motion', () => {
  const app = setup();
  app.flush();
  assert.equal(app.byId('photo').style.getPropertyValue('--parallax-y'), '36.00px');
  assert.equal(app.frames.size, 0, 'no idle animation loop');
  app.media.get('(min-width: 801px) and (pointer: fine)').update(false);
  app.flush();
  assert.equal(app.byId('photo').style.getPropertyValue('--parallax-y'), '0.00px');
  app.media.get('(min-width: 801px) and (pointer: fine)').update(true);
  app.flush();
  app.media.get('(prefers-reduced-motion: reduce)').update(true);
  app.flush();
  assert.equal(app.byId('photo').style.getPropertyValue('--parallax-y'), '0.00px');
  assert.equal(app.document.documentElement.classList.contains('motion-ready'), false);
  assert.equal(app.byId('hero').classList.contains('is-revealed'), true);
  app.window.happyDOM.abort();
});

test('hidden documents cancel pending work and resume when visible', () => {
  const app = setup();
  assert.equal(app.frames.size, 1);
  app.document.hidden = true;
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));
  assert.equal(app.frames.size, 0);
  app.window.dispatchEvent(new app.window.Event('scroll'));
  assert.equal(app.frames.size, 0);
  app.document.hidden = false;
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));
  assert.equal(app.frames.size, 1);
  app.flush();
  assert.equal(app.frames.size, 0);
  app.window.happyDOM.abort();
});

test('the opening and service light track scroll in both directions and reset for reduced motion', () => {
  const app = setup();
  const hero = app.document.querySelector('.hero');
  const services = app.document.querySelector('.home-services');
  hero.getBoundingClientRect = () => app.rect;
  function scrollTo(top) {
    app.rect.top = top;
    app.window.dispatchEvent(new app.window.Event('scroll'));
    app.flush();
    return [
      Number(hero.style.getPropertyValue('--travel')),
      parseFloat(services.style.getPropertyValue('--beam-x')),
    ];
  }
  assert.deepEqual(scrollTo(68), [0, -100]);
  assert.deepEqual(scrollTo(-360), [.36, 50]);
  assert.deepEqual(scrollTo(-1200), [1, 200]);
  assert.deepEqual(scrollTo(-360), [.36, 50]);
  app.media.get('(prefers-reduced-motion: reduce)').update(true);
  assert.deepEqual(scrollTo(-360), [0, -100]);
  assert.equal(app.frames.size, 0);
  app.window.happyDOM.abort();
});

test('card lighting follows a fine pointer only and clears on exit or navigation', () => {
  const app = setup();
  app.route('prices');
  const pass = app.byId('pass');
  const card = pass.parentElement;
  card.getBoundingClientRect = () => ({ left: 80, top: 20 });
  function move(pointerType) {
    pass.dispatchEvent(new app.window.PointerEvent('pointermove', {
      bubbles: true, pointerType, clientX: 150, clientY: 60,
    }));
    app.flush();
    return card.classList.contains('is-lit');
  }
  assert.equal(move('touch'), false);
  assert.equal(move('mouse'), true);
  assert.equal(card.style.getPropertyValue('--light-x'), '70px');
  assert.equal(card.style.getPropertyValue('--light-y'), '40px');
  pass.dispatchEvent(new app.window.PointerEvent('pointerout', { bubbles: true }));
  app.flush();
  assert.equal(card.classList.contains('is-lit'), false);
  assert.equal(move('mouse'), true);
  app.route('home');
  assert.equal(card.classList.contains('is-lit'), false);
  app.route('prices');
  app.media.get('(prefers-reduced-motion: reduce)').update(true);
  assert.equal(move('mouse'), false);
  app.window.happyDOM.abort();
});

test('standalone Bistro routes do not initialize the gym effects', () => {
  for (const path of ['musclebistro', 'bistro', '?bistro', '?menu=builder']) {
    const app = setup({ url: `http://localhost:8092/${path}` });
    assert.equal(app.frames.size, 0);
    assert.equal(app.observers.length, 0);
    assert.equal(app.document.documentElement.classList.contains('motion-ready'), false);
    app.window.happyDOM.abort();
  }
});

test('asynchronous coach and gallery cards receive soft reveals without changing handlers', async () => {
  const app = setup();
  app.flush();
  const page = app.document.createElement('section');
  page.className = 'page-view';
  page.dataset.page = 'gallery';
  page.innerHTML = '<div class="gallery-filters"><button>Gym</button></div><div class="gallery-grid"><button id="photo-tile"><img alt="Gym"></button></div>';
  page.querySelectorAll('.gallery-filters, .gallery-grid > button').forEach(element => {
    element.getClientRects = () => [app.rect];
  });
  let clicked = 0;
  app.document.body.append(page);
  const tile = page.querySelector('#photo-tile');
  tile.addEventListener('click', () => clicked++);
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  app.route('gallery');
  assert.equal(tile.dataset.reveal, 'soft');
  assert.equal(app.observers[0].targets.has(tile), true);
  app.observers[0].intersect(tile);
  tile.click();
  assert.equal(clicked, 1);
  assert.equal(tile.classList.contains('is-revealed'), true);
  app.route('home');
  app.route('gallery');
  assert.equal(tile.classList.contains('is-revealed'), false);
  assert.equal(app.observers[0].targets.has(tile), true);

  const coachPage = app.document.createElement('section');
  coachPage.className = 'page-view';
  coachPage.dataset.page = 'coaches';
  coachPage.innerHTML = '<div class="coach-grid"><article class="cp-card"></article></div>';
  app.document.body.append(coachPage);
  const coach = coachPage.querySelector('.cp-card');
  coach.getClientRects = () => [app.rect];
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  app.route('coaches');
  assert.equal(coach.dataset.reveal, 'soft');
  assert.equal(app.observers[0].targets.has(coach), true);
  app.window.happyDOM.abort();
});

test('late cards remain readable when observers are unavailable or motion is reduced', async () => {
  for (const options of [{ intersection: false }, { reduced: true }]) {
    const app = setup(options);
    app.flush();
    const food = app.document.querySelector('[data-page="food"]');
    food.insertAdjacentHTML('beforeend', '<div class="meal-grid"><article class="meal-card"></article></div>');
    const card = food.querySelector('.meal-card');
    card.getClientRects = () => [app.rect];
    await app.window.happyDOM.waitUntilComplete();
    app.flush();
    app.route('food');
    assert.equal(app.document.documentElement.classList.contains('motion-ready'), false);
    assert.equal(card.dataset.reveal, 'soft');
    assert.equal(card.classList.contains('is-revealed'), true);
    app.window.happyDOM.abort();
  }
});

test('filtered meal replacements and hidden panel switches are discovered without touching builder', async () => {
  const app = setup();
  const food = app.document.querySelector('[data-page="food"]');
  food.insertAdjacentHTML('beforeend', '<section hidden id="catalog"><div class="meal-grid"><article class="meal-card" id="old-meal"></article></div></section><success-meal-builder><div class="meal-grid"><article class="meal-card" id="builder-meal"></article></div></success-meal-builder>');
  const oldMeal = app.byId('old-meal');
  oldMeal.getClientRects = () => [app.rect];
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  app.route('food');
  assert.equal(oldMeal.dataset.reveal, 'soft');
  assert.equal(app.observers[0].targets.has(oldMeal), false, 'hidden panels are not armed');
  assert.equal(app.byId('builder-meal').hasAttribute('data-reveal'), false);

  app.byId('catalog').hidden = false;
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  assert.equal(app.observers[0].targets.has(oldMeal), true);
  app.observers[0].intersect(oldMeal);
  const replacement = app.document.createElement('article');
  replacement.className = 'meal-card';
  replacement.getClientRects = () => [app.rect];
  oldMeal.replaceWith(replacement);
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  assert.equal(replacement.dataset.reveal, 'soft');
  assert.equal(app.observers[0].targets.has(replacement), true);
  assert.equal(app.observers[0].targets.has(oldMeal), false);
  assert.equal(app.byId('food').classList.contains('is-revealed'), false, 'content updates do not re-reveal unrelated headings');
  app.observers[0].intersect(app.byId('food'));
  replacement.replaceChildren(app.document.createElement('span'));
  await app.window.happyDOM.waitUntilComplete();
  app.flush();
  assert.equal(app.byId('food').classList.contains('is-revealed'), true);
  assert.equal(app.frames.size, 0, 'own class/style writes do not create update loops');
  app.window.happyDOM.abort();
});
