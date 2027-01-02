(() => {
  const base = new URL('assets/3d/', document.baseURI);
  const urls = {
    chunk: new URL('three-shared.js?v=7', base).href,
    island: new URL('island.js?v=7', base).href,
    jelly: new URL('jelly.js?v=7', base).href,
    gummy: new URL('gummy.js?v=7', base).href
  };
  let warmed = false;
  const pending = new Map();

  function warmLinks() {
    if (warmed) return;
    warmed = true;
    for (const href of [urls.chunk, urls.island, urls.jelly, urls.gummy]) {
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
  const gummyStage = document.querySelector('#gummy .gummy-stage');
  if (!islandBox && !jellyRoot && !gummyStage) return;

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

  let gummyState = 'idle';
  function startGummy() {
    if (!gummyStage || gummyState === 'ready' || gummyState === 'loading') return;
    gummyState = 'loading';
    gummyStage.classList.remove('load-failed');
    const status = gummyStage.querySelector('.gummy-status');
    const retry = gummyStage.querySelector('.gummy-retry');
    if (status) status.textContent = '正在加载 3D 软糖…';
    if (retry) { retry.hidden = true; retry.textContent = '重试'; }
    warmLinks();
    Promise.resolve()
      .then(() => import(urls.gummy))
      .then(mod => {
        if (typeof mod.mountGummy !== 'function') throw new Error('gummy module missing mountGummy');
        mod.mountGummy(gummyStage);
        gummyState = 'ready';
        gummyStage.classList.add('is-ready');
      })
      .catch(() => {
        gummyState = 'error';
        gummyStage.classList.remove('is-ready');
        gummyStage.classList.add('load-failed');
        if (status) status.textContent = '3D 软糖加载失败，请检查网络后重试';
        if (retry) retry.hidden = false;
      });
  }
  if (gummyStage) {
    const retryBtn = gummyStage.querySelector('.gummy-retry');
    retryBtn?.addEventListener('click', () => {
      if (retryBtn.dataset.reload === '1') { location.reload(); return; }
      startGummy();
    });
    gummyStage.addEventListener('gummycontextlost', () => {
      gummyState = 'error';
      gummyStage.classList.remove('is-ready');
      gummyStage.classList.add('load-failed');
      const status = gummyStage.querySelector('.gummy-status');
      const retry = gummyStage.querySelector('.gummy-retry');
      if (status) status.textContent = '3D 画面渲染中断，刷新即可恢复';
      if (retry) { retry.hidden = false; retry.dataset.reload = '1'; retry.textContent = '刷新恢复'; }
    });
    new IntersectionObserver((entries, observer) => {
      const entry = entries[entries.length - 1];
      if (entry.isIntersecting) { observer.disconnect(); startGummy(); }
    }, { rootMargin: '1100px' }).observe(gummyStage);
    if (location.hash === '#gummy') startGummy();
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
      run(() => {
        startJelly();
        startGummy();
      });
    });
  }
  if (window.compactHome) return; // The section observers above load scenes as needed.
  if (document.readyState === 'complete') warmIdle();
  else window.addEventListener('load', warmIdle, { once: true });

  // Scrolling toward the lower half of the page is a strong intent signal:
  // start fetching/parsing the shared 3D code immediately while user scrolls.
  function onScrollIntent() {
    if (location.hash === '#jelly') startJelly();
    else { startIsland(); startJelly(); startGummy(); }
  }
  window.addEventListener('scroll', onScrollIntent, { passive: true, once: true });
  if (location.hash === '#dream' || location.hash === '#jelly') startIsland();
  if (location.hash === '#jelly') startJelly();
})();
