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
  const revealElements = new Set();
  const parallaxElements = new Set();
  const softRevealSelectors = [
    '[data-page="coaches"] .coach-grid > .cp-card',
    '[data-page="gallery"] .gallery-grid > button',
    '[data-page="gallery"] .gallery-filters',
    '[data-page="food"] .meal-grid > .meal-card',
    '[data-page="food"] .meal-filters',
    '[data-page="food"] .meal-toolbar',
  ].join(',');
  const supported = typeof window.IntersectionObserver === 'function';
  let observer;
  let frame = 0;
  let pageChanged = true;
  let contentChanged = true;
  let activePages = new Set();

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

  function updateParallax() {
    const enabled = !reducedMotion.matches && desktopPointer.matches;
    // Measure stable frames, never the transformed image itself.
    const updates = [...parallaxElements].map(element => {
      if (!enabled || !eligiblePage(pageFor(element))) return [element, 0];
      const container = element.closest('[data-parallax-frame]') || element.parentElement;
      const rect = container.getBoundingClientRect();
      if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) return null;
      const requestedSpeed = Number(element.dataset.parallax);
      const speed = Number.isFinite(requestedSpeed) ? Math.max(-0.2, Math.min(0.2, requestedSpeed)) : 0.08;
      const distance = (innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
      return [element, Math.max(-36, Math.min(36, distance))];
    });
    updates.forEach(update => {
      if (update) update[0].style.setProperty('--parallax-y', `${update[1].toFixed(2)}px`);
    });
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
    updateParallax();
  }

  function schedule() {
    if (!frame && !document.hidden) frame = window.requestAnimationFrame(render);
  }

  function refreshMotionPreference() {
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

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', () => {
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
