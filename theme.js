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
    button.addEventListener('click',()=>{
      html.dataset.theme=html.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem(key,html.dataset.theme)}catch{}
      sync();
    });
    sync();
  },{once:true});
})();
