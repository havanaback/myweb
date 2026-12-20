(function(){
  'use strict';
  function mount(host,options={}){
    const stage=document.createElement('div');
    stage.className='tactile-stage';
    stage.innerHTML='<button type="button" class="tactile-push"><span class="tactile-face"><span class="tactile-label">dark</span></span></button>';
    const button=stage.firstElementChild;
    const label=button.querySelector('.tactile-label');
    const state={};
    let dead=false;
    function update(next={}){
      if(dead)return;
      Object.assign(state,next);
      stage.style.setProperty('--tactile-height',typeof state.height==='number'?state.height+'px':state.height||'100svh');
      stage.toggleAttribute('data-static',!!state.reducedMotion);
      label.textContent=state.label||'dark';
    }
    function press(event){state.onPress?.(event)}
    button.addEventListener('click',press);
    host.append(stage);
    update(options);
    return {button,update,destroy(){
      if(dead)return;
      dead=true;button.removeEventListener('click',press);stage.remove();
    }};
  }
  if(typeof window!=='undefined')window.mountTactilePushButton=mount;
})();
