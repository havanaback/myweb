(() => {
  const html=document.documentElement;
  const key='introduce.theme';
  try {
    if(localStorage.getItem(key)==='dark')html.dataset.theme='dark';
  } catch { /* A blocked local storage area should not disable the switch. */ }
  document.addEventListener('DOMContentLoaded',()=>{
    const button=document.querySelector('#theme-switch');
    const label=button.querySelector('.tactile-label');
    function sync(){
      const dark=html.dataset.theme==='dark';
      label.textContent=dark?'light':'dark';
      button.setAttribute('aria-pressed',String(dark));
      button.title=dark?'切换浅色模式':'切换深色模式';
      document.dispatchEvent(new Event('themechange'));
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    // Precompile both shaders without capturing the moving rain or entrance.
    function prepare(){
      if(reduced.matches||document.hidden||!document.startViewTransition)return;
      try{window.prepareThemeSweep?.()}catch{/* Keep the normal click fallback. */}
    }
    if(window.compactHome)button.addEventListener('pointerdown',prepare,{once:true,passive:true});
    else if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:2200});
    else setTimeout(prepare,900);
    let desired=html.dataset.theme==='dark';
    function apply(){
      const theme=desired?'dark':'light';
      if(html.dataset.theme===theme)return;
      html.dataset.theme=theme;
      try{localStorage.setItem(key,theme)}catch{}
      sync();
    }
    button.addEventListener('click',()=>{
      desired=!desired;
      if(!reduced.matches&&window.runThemeSweep){
        try{if(window.runThemeSweep(button,desired,apply))return}
        catch(error){console.warn('Theme animation unavailable',error)}
      }
      apply();
    });
    sync();
  },{once:true});
})();
