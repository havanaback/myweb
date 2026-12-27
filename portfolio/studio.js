(() => {
  const box=document.querySelector('.studio'),q=s=>box.querySelector(s);
  const pages=[...box.querySelectorAll('.studio-screen>section')];
  const dock=[...box.querySelectorAll('.mac-dock button')];
  const cursor=q('.studio-pointer'),press=q('.pointer-press'),win=q('.mac-window');
  const agent=q('.mac-agent'),screen=q('.studio-screen');
  const input=q('.mac-text'),send=q('.mac-send'),result=q('.mac-result');
  dock.forEach(button=>{
    button.tabIndex=-1;
    button.dataset.name=button.title;
    button.removeAttribute('title');
  });
  const faces=q('#demo-faces');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const works=[
    ['捏捏','做一个捏脸编辑器。试试不同的发型、眼睛和配饰，再给头像挑一个底色。','自由搭配五官与配色','头像图层','实时捏脸预览'],
    ['穿搭轮播','把六个人物排成环形，支持拖动旋转，并能平滑切换到网格。','切换 RING 和 GRID，重新排列人物','人物与环形布局','环形与网格过渡'],
    ['复古电脑','做一台可以拖动的复古电脑。轻点屏幕换色，拖远时拔掉电源，再连上就亮屏。','轻点屏幕换色，拖远电脑拔掉电源','电脑与插座','电源线回弹与屏幕换色'],
    ['思考粒子','让粒子跟着思考步骤切换形状，并支持拖动模型观察不同角度。','拖动粒子模型，换个角度看它变形','粒子模型','模型旋转与步骤动画']
  ];
  const order=[1,2,3,0];
  let index=order[0],app=1,session,visited=false,turn;
  function view(panel,title,origin){
    turn?.cancel();turn=null;
    for(const el of [screen,agent])el.hidden=panel!==el;
    pages.forEach((el,i)=>el.hidden=panel!==screen||i!==index);
    q('.mac-space').scrollTop=0;
    win.classList.toggle('in-chat',panel===agent);
    q('.mac-title').textContent=title;
    dock.forEach((b,i)=>b.setAttribute('aria-pressed',String(app===i)));
    if(!motion.matches&&origin!==undefined){
      win.style.transformOrigin=(50+(origin-1.5)*7)+'% 107%';
      turn=win.animate([{opacity:0,transform:'translateY(7%) scale(.4)',filter:'blur(5px)'},
        {opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0px)'}],
        {duration:580,easing:'cubic-bezier(.19,.84,.23,1)'});

    }
  }
  function preview(){
    app=1;
    view(screen,works[index][0],1);
  }
  function chat(id,typing=false,initial=false){
    app=id;
    const name=dock[id].dataset.name;
    const icon=dock[id].firstElementChild.cloneNode(true);
    icon.querySelector('defs')?.remove();
    if(id===2)q('.mac-logo').innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"><path d="M16 49C7 46 4 34 11 27C9 17 20 9 29 12C37 5 50 13 50 22C60 27 59 41 50 45C47 56 35 59 28 53Q20 55 16 49Z"/><path d="m23 27 4 6-4 6m11 0h8"/></svg>';
    else q('.mac-logo').replaceChildren(icon);
    q('.mac-file').textContent='▧  '+works[index][0]+' · 交互说明';
    const cover=index===0?document.createElement('div'):new Image();
    if(index===0){
      cover.dataset.faceCover='';
      cover.innerHTML=faces.querySelector('.portrait')?.innerHTML || '';
    }else{cover.src='portfolio/'+pages[index].id.slice(5)+'.png';cover.alt=''}
    result.replaceChildren(cover,works[index][0]+'　打开预览 ↗');
    win.classList.toggle('is-codex',id===2);
    q('.mac-agent strong').textContent=name;
    q('.mac-tool').textContent=id===2?'GPT-6.3 Astra  High':'Claude';
    q('.mac-history').textContent=['制作捏脸编辑器','制作穿搭轮播','制作复古电脑','制作思考粒子动画'][index];
    q('.mac-empty').hidden=false;
    q('.mac-thread').hidden=result.hidden=true;
    input.textContent=typing?'':works[index][1];
    send.disabled=false;
    view(agent,name+' · '+works[index][0],initial?undefined:id);
  }
  function stop(){
    session?.abort();session=null;
    cursor.getAnimations({subtree:true}).forEach(a=>a.cancel());
    cursor.style.opacity=0;
    cursor.classList.remove('is-text');
    input.classList.remove('typing');
    dock.forEach(b=>b.classList.remove('near'));

    if(!agent.hidden&&!q('.mac-empty').hidden)input.textContent=works[index][1];
    if(!agent.hidden&&!q('.mac-thread').hidden)result.hidden=false;
  }
  async function play(){
    stop();visited=true;
    const signal=(session=new AbortController()).signal;

    function wait(ms){
      signal.throwIfAborted();
      return new Promise((resolve,reject)=>{
        const id=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve()},ms);
        function cancel(){clearTimeout(id);reject(signal.reason)}
        signal.addEventListener('abort',cancel,{once:true});
      });
    }
    async function point(el,action,fx=.5,fy=.5,hold=730){
      signal.throwIfAborted();
      await turn?.finished;
      signal.throwIfAborted();
      cursor.classList.remove('is-text');
      const r=el.getBoundingClientRect(),base=box.getBoundingClientRect();
      const dx=r.left-base.left+r.width*fx-4,dy=r.top-base.top+r.height*fy-4;
      const start=new DOMMatrix(cursor.style.transform);
      const distance=Math.hypot(dx-start.e,dy-start.f);
      const duration=Math.min(1380,Math.max(650,450+distance*1.24));
      const end='translate3d('+dx+'px,'+dy+'px,0)';
      const fly=cursor.animate([{transform:cursor.style.transform},{transform:end}],{
        duration,easing:'cubic-bezier(.4,0,.25,1)',fill:'both'
      });
      await fly.finished;
      cursor.style.transform=end;
      fly.cancel();
      signal.throwIfAborted();
      cursor.classList.toggle('is-text',el===input);
      el.classList.add('near');
      try{
        await wait(220);
        press.animate([{scale:1},{scale:.84},{scale:1}],{duration:290});
        action();
        await wait(hold);
      }finally{el.classList.remove('near')}
    }
    async function build(){
      const [name,prompt,,model,animation]=works[index];
      q('.mac-empty').hidden=true;q('.mac-thread').hidden=false;
      input.textContent='';input.classList.remove('typing');
      send.disabled=true;
      const question=q('.mac-question');
      question.textContent=prompt;
      if(!motion.matches)question.animate([{opacity:0,transform:'translateY(130px) scale(.93)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.18,.74,.2,1)'});
      const answer=q('.mac-response');
      answer.textContent='正在准备预览…';
      const lines=['✓　载入'+model,'✓　连接'+animation,'✓　'+name+'已准备好'];
      for(let i=0;i<lines.length;i++){
        if(!motion.matches)await wait(660);
        signal.throwIfAborted();
        answer.textContent=lines.slice(0,i+1).join('\n');
      }
      result.hidden=false;
      if(!motion.matches)result.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340});
    }
    async function perform(){
      if(index===0){
        for(const [tab,choice] of [[0,4],[2,3],[5,2],[6,3]]){
          await point(q('.face-tabs').children[tab],()=>q('.face-tabs').children[tab].click(),.5,.5,350);
          const option=q('.face-options').children[choice];
          await point(option,()=>option.click());
        }
      }
      if(index===1)for(const v of ['grid','ring']){
        const b=q('[data-mode="'+v+'"]');await point(b,()=>b.click());await wait(580);
      }
      if(index===2){
        const pc=q('.rc-computer');await point(pc,()=>pc.click(),.48,.35);
        const socket=q('.rc-socket');
        await point(socket,()=>socket.click());await point(socket,()=>socket.click());
      }
      if(index===3){
        const model=q('#demo-game-thought canvas');
        await point(model,()=>model.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'})));
        await wait(3200);
      }
    }
    try{
      cursor.style.transform='translate3d('+box.clientWidth*.63+'px,270px,0)';
      cursor.style.opacity=1;
      for(const i of order){
        if(i===0)faces.resetDemo();
        const id=i===0?3:2;
        if(i===order[0])chat(2,true,true);
        else await point(dock[id],()=>{index=i;chat(id,true)},.5,.5,850);
        await point(input,()=>input.classList.add('typing'),.24);
        for(const ch of works[i][1]){await wait(45);input.textContent+=ch}
        await wait(480);
        await point(send,()=>{},.5,.5,180);
        await build();
        await wait(850);
        await point(result,preview);
        await perform();
        await wait(1100);
      }
    }catch(e){if(!signal.aborted)throw e}
    finally{if(!signal.aborted)stop()}
  }
  let previousWidth=box.clientWidth;
  new ResizeObserver(()=>{
    if(previousWidth!==box.clientWidth&&session)stop();
    previousWidth=box.clientWidth;
  }).observe(box);
  motion.addEventListener('change',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  index=order[0];chat(2,false,true);stop();
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){visited=false;stop();index=order[0];chat(2,false,true);return}
    if(entry.intersectionRatio>=.5&&!visited&&!motion.matches)play();
  },{threshold:[0,.5]}).observe(box);
})();

