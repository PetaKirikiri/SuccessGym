/* Progressive motion for the root gym site. Layout and content work without it. */
(() => {
  const standaloneBistro = /^\/(?:bistro|musclebistro)\/?$/.test(location.pathname)
    || new URLSearchParams(location.search).has('bistro')
    || new URLSearchParams(location.search).get('menu') === 'builder';
  if (standaloneBistro || !window.matchMedia) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopPointer = window.matchMedia('(min-width: 801px) and (pointer: fine)');
  const root = document.documentElement;
  const main = document.querySelector('main') || document.body;
  const hero = main.querySelector('.hero');
  const canvas = hero?.querySelector('.hero-plate');
  const services = main.querySelector('.home-services');
  const lightTargets = [
    '.price-panel', '.home-links a', '.coach-grid .cp-card', '.contact-card',
    '.contact-community', '.class-feature', '.club-link', '.faq-item',
    '.meal-grid .meal-card', '.gallery-grid button', '.facility-strip figure',
  ].join(',');
  const revealElements = new Set();
  const parallaxElements = new Set();
  const softRevealSelectors = [
    '[data-page="coaches"] .coach-grid > .cp-card',
    '[data-page="gallery"] .gallery-grid > button',
    '[data-page="gallery"] .gallery-filters',
    '[data-page="food"] .meal-grid > .meal-card',
    '[data-page="food"] .meal-filters',
    '[data-page="food"] .meal-toolbar',
    '.cafe-photo', '.faq-item', '.membership-pass', '.contact-community',
  ].join(',');
  const supported = typeof window.IntersectionObserver === 'function';
  let observer;
  let frame = 0;
  let pageChanged = true;
  let contentChanged = true;
  let activePages = new Set();
  let pointer = null;
  let litCard = null;
  let plate;
  let requestedPlate = false;

  // A shared image plane and an independently moving strip for every section.
  main.querySelectorAll('.section.page-view :is(.intro, .map-heading)').forEach(intro => {
    const plane = document.createElement('div');
    plane.className = 'scene';
    plane.setAttribute('aria-hidden', 'true');
    plane.innerHTML = '<div class="scene-photo" data-parallax="0.16"></div><div class="scene-edge"></div>';
    intro.prepend(plane);
  });

  const pageFor = element => element.closest('.page-view');
  const eligiblePage = page => page?.classList.contains('is-active');
  const isVisible = element => !element.closest('[hidden]') && element.getClientRects().length > 0;
  const canEnhance = element => pageFor(element) && !element.closest('success-meal-builder, dialog');
  const reveal = element => {
    element.classList.add('is-revealed');
    observer?.unobserve(element);
  };

  function collectElements() {
    // Renderers keep ownership of their cards, controls, data and event handlers.
    // Soft reveals never hide a card, including results replaced by a filter.
    main.querySelectorAll(softRevealSelectors).forEach(element => {
      if (canEnhance(element) && !element.hasAttribute('data-reveal')) {
        element.dataset.reveal = 'soft';
      }
    });
    main.querySelectorAll('[data-reveal]').forEach(element => {
      if (canEnhance(element)) revealElements.add(element);
    });
    main.querySelectorAll('[data-parallax]').forEach(element => {
      if (canEnhance(element)) parallaxElements.add(element);
    });
    for (const element of revealElements) {
      if (!element.isConnected) {
        observer?.unobserve(element);
        revealElements.delete(element);
      }
    }
    for (const element of parallaxElements) {
      if (!element.isConnected) parallaxElements.delete(element);
    }
  }

  function refreshReveals() {
    const nextPages = new Set([...document.querySelectorAll('.page-view.is-active')].filter(eligiblePage));
    observer?.disconnect();
    revealElements.forEach(element => {
      const page = pageFor(element);
      if (!eligiblePage(page) || !isVisible(element)) return;
      if (reducedMotion.matches || !supported) {
        reveal(element);
        return;
      }
      if (!activePages.has(page)) element.classList.remove('is-revealed', 'is-focus-revealed');
      if (element.contains(document.activeElement)) {
        element.classList.add('is-focus-revealed');
        reveal(element);
      }
      else if (!element.classList.contains('is-revealed')) observer.observe(element);
    });
    activePages = nextPages;
  }

  function updateMotion() {
    const animate = supported && !reducedMotion.matches;
    const enabled = animate && desktopPointer.matches;
    const onHome = activePages.has(hero);
    const bounds = onHome && animate ? hero.getBoundingClientRect() : null;
    const card = enabled && pointer?.card?.isConnected && eligiblePage(pageFor(pointer.card)) ? pointer.card : null;
    const cardBounds = card?.getBoundingClientRect();
    // Measure stable frames, never the transformed image itself.
    const updates = [...parallaxElements].map(element => {
      if (!eligiblePage(pageFor(element))) return null;
      if (!enabled) return [element, 0];
      const container = element.closest('[data-parallax-frame]') || element.parentElement;
      const rect = container.getBoundingClientRect();
      if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) return null;
      const requestedSpeed = Number(element.dataset.parallax);
      const speed = Number.isFinite(requestedSpeed) ? Math.max(-0.2, Math.min(0.2, requestedSpeed)) : 0.08;
      const distance = (innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
      return [element, Math.max(-36, Math.min(36, distance))];
    });
    if (onHome) {
      // Use the untransformed section so scrolling back retraces exactly the same path.
      const travel = bounds?.height ? Math.max(0, Math.min(1, -bounds.top / bounds.height)) : 0;
      hero.style.setProperty('--travel', travel.toFixed(4));
      const sweep = Math.min(1, travel / 0.72);
      services?.style.setProperty('--beam-x', `${(sweep * 300 - 100).toFixed(2)}%`);
      if (animate && canvas && !requestedPlate) {
        requestedPlate = true;
        import('./site-plate.js').then(module => module.createPlate(canvas, schedule))
          .then(draw => { plate = draw; schedule(); })
          .catch(() => { /* The original photograph is the fallback. */ });
      }
    }
    plate?.(onHome && animate);
    updates.forEach(update => {
      if (update) update[0].style.setProperty('--parallax-y', `${update[1].toFixed(2)}px`);
    });

    if (litCard !== card) {
      litCard?.classList.remove('is-lit');
      card?.classList.add('is-lit');
      litCard = card;
    }
    if (card) {
      card.style.setProperty('--light-x', `${Math.round(pointer.x - cardBounds.left)}px`);
      card.style.setProperty('--light-y', `${Math.round(pointer.y - cardBounds.top)}px`);
      const x = cardBounds.width ? (pointer.x - cardBounds.left) / cardBounds.width - .5 : 0;
      const y = cardBounds.height ? (pointer.y - cardBounds.top) / cardBounds.height - .5 : 0;
      card.style.setProperty('--yaw', `${(x * 6).toFixed(2)}deg`);
      card.style.setProperty('--pitch', `${(-y * 6).toFixed(2)}deg`);
    }
  }

  function render() {
    frame = 0;
    if (document.hidden) return;
    if (contentChanged) {
      collectElements();
      contentChanged = false;
    }
    if (pageChanged) {
      refreshReveals();
      pageChanged = false;
    }
    updateMotion();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = window.requestAnimationFrame(render);
  }

  function refreshMotionPreference() {
    pointer = null;
    observer?.disconnect();
    root.classList.toggle('motion-ready', supported && !reducedMotion.matches);
    if (reducedMotion.matches || !supported) revealElements.forEach(reveal);
    activePages.clear();
    pageChanged = true;
    schedule();
  }

  if (supported) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && eligiblePage(pageFor(entry.target))) reveal(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  }

  if (typeof window.MutationObserver === 'function') {
    const contentObserver = new window.MutationObserver(records => {
      const changed = records.some(record => record.type === 'attributes'
        || [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1));
      if (!changed) return;
      contentChanged = true;
      pageChanged = true;
      schedule();
    });
    // Deliberately do not observe class/style: our own animation updates do not
    // create another update cycle. `hidden` covers Food/Coffee panel switches.
    contentObserver.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }

  // Share the scroll frame with pointer lighting. Touch and keyboard interaction
  // never need a cursor position, and leaving a card stops tracking it.
  function clearLight() {
    if (!pointer) return;
    pointer = null;
    schedule();
  }
  main.addEventListener('pointermove', event => {
    if (!supported || reducedMotion.matches || !desktopPointer.matches || event.pointerType === 'touch') return;
    const card = event.target.closest(lightTargets);
    if (!card) return clearLight();
    pointer = { card, x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  main.addEventListener('pointerleave', clearLight);
  main.addEventListener('pointerout', event => {
    if (pointer && !pointer.card.contains(event.relatedTarget)) clearLight();
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', () => {
    pointer = null;
    contentChanged = true;
    pageChanged = true;
    schedule();
  });
  reducedMotion.addEventListener('change', refreshMotionPreference);
  desktopPointer.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  });
  document.addEventListener('focusin', event => {
    // Keyboard navigation must never land inside an invisible reveal group.
    let element = event.target.closest?.('[data-reveal]');
    while (element) {
      element.classList.add('is-focus-revealed');
      reveal(element);
      element = element.parentElement?.closest('[data-reveal]');
    }
  });
  collectElements();
  contentChanged = false;
  refreshMotionPreference();
})();
