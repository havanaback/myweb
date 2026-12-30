(() => {
  const base = new URL('assets/3d/', document.baseURI);
  const urls = {
    chunk: new URL('three-shared.js', base).href,
    island: new URL('island.js', base).href,
    jelly: new URL('jelly.js', base).href
  };
  let warmed = false;
  const pending = new Map();

  function warmLinks() {
    if (warmed) return;
    warmed = true;
    for (const href of [urls.chunk, urls.island, urls.jelly]) {
      const link = document.createElement('link');
      link.rel = 'modulepreload';
      link.href = href;
      document.head.append(link);
    }
  }

  function load(kind) {
    if (!pending.has(kind)) {
      const promise = import(urls[kind]).catch(err => {
        pending.delete(kind);
        throw err;
      });
      pending.set(kind, promise);
    }
    return pending.get(kind);
  }

  const islandBox = document.querySelector('#dream .lagoon');
  const jellyRoot = document.querySelector('#jelly');
  if (!islandBox && !jellyRoot) return;

  let islandFailed = false;
  function startIsland() {
    if (pending.has('island') && !islandFailed) return;
    islandFailed = false;
    warmLinks();
    load('island').catch(() => {
      islandFailed = true;
      const label = islandBox && islandBox.querySelector('.lagoon-loading span');
      if (label) label.textContent = '3D 岛屿加载失败，点此重试';
      islandBox?.classList.add('load-failed');
    });
  }

  function startJelly() {
    warmLinks();
    load('jelly').catch(() => {});
  }

  if (islandBox) {
    new IntersectionObserver(([entry], observer) => {
      if (entry.isIntersecting) { observer.disconnect(); startIsland(); }
    }, { rootMargin: '1600px' }).observe(islandBox);
    islandBox.addEventListener('click', () => { if (islandFailed) startIsland(); });
    islandBox.querySelector('.expand')?.addEventListener('click', startIsland);
  }
  if (jellyRoot) {
    new IntersectionObserver(([entry], observer) => {
      if (entry.isIntersecting) { observer.disconnect(); startJelly(); }
    }, { rootMargin: '1200px' }).observe(jellyRoot);
  }

  // After initial page load, fetch & parse the shared 3D modules during idle time.
  // Heavy scene construction still waits for each module's own viewport observer.
  function warmIdle() {
    const run = cb => window.requestIdleCallback ? requestIdleCallback(cb, { timeout: 4000 }) : setTimeout(cb, 800);
    run(() => {
      startIsland();
      run(() => startJelly());
    });
  }
  if (document.readyState === 'complete') warmIdle();
  else window.addEventListener('load', warmIdle, { once: true });

  // Scrolling toward the lower half of the page is a strong intent signal:
  // start fetching/parsing the shared 3D code immediately while user scrolls.
  function onScrollIntent() {
    if (location.hash === '#jelly') startJelly();
    else { startIsland(); startJelly(); }
  }
  window.addEventListener('scroll', onScrollIntent, { passive: true, once: true });
  if (location.hash === '#dream' || location.hash === '#jelly') startIsland();
  if (location.hash === '#jelly') startJelly();
})();
