(() => {
  for(const root of document.querySelectorAll('#lookbook,#demo-lookbook')){
  const stage=root.querySelector('.looks');
  const caption=root.querySelector('.look-caption');
  const modes=[...root.querySelectorAll('[data-mode]')];
  const names=['Do Not Disturb','Shuffle','Repeat One','Signal Lost','Off Grid','Side A'];
  const n=names.length, angle=2*Math.PI/n;
  const wrap=x=>((x%n)+n)%n;
  const delta=x=>wrap(x+n/2)-n/2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const items=names.map((name,i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.className='look-item';
    btn.setAttribute('aria-label',name);
    const img=new Image();
    img.alt='';img.draggable=false;img.loading='lazy';img.decoding='async';
    img.src='./looks/'+(i+1)+'.png';
    const label=document.createElement('span');
    label.textContent=name;
    btn.style.setProperty('--lag',(900+50*i)+'ms');
    btn.append(img,label);stage.append(btn);
    btn.onclick=e=>{
      if(e.detail&&performance.now()<ignoreUntil)return;
      if(grid)changeView(false,i);
      else go(pos+delta(i-pos));
    };
    return btn;
  });

  let pos=0,goal=0,velocity=0,raf=0,last=0,grid=false,drag=null,ignoreUntil=0;
  let W,H,M,mobile,front=-1,visible=false;
  function updateSize(){
    W=root.clientWidth;H=root.clientHeight;
    if(!W||!H)return;
    mobile=W<810;
    M=Math.max(200,Math.round((H-(mobile?168:120)-154)/1.12));
    stage.style.setProperty('--figure-h',M+'px');
    stage.style.setProperty('--figure-w',M*4/7+'px');
    for(const item of items)item.getAnimations().forEach(a=>a.cancel());
    draw();
  }
  function draw(switching=false){
    if(!W||!H)return;
    const active=wrap(Math.round(pos));
    if(active!==front){
      front=active;
      caption.textContent=names[front];
      caption.dataset.count=String(front+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
    }
    const R=W*(mobile?.54:.45),P=W*(mobile?.82:.8);
    const yf=H-(mobile?155:140),yb=78+(H-136)*.06;
    const cellW=W/3,top=mobile?80:88,cellH=(H-top-(mobile?42:56))/Math.ceil(n/3);
    const previous=switching?items.map(item=>{
      const css=getComputedStyle(item);
      return {transform:css.transform,filter:css.filter,interrupted:item.getAnimations().length>0};
    }):null;
    items.forEach((item,i)=>{
      const u=Math.abs(delta(i-pos)),theta=delta(i-pos)*angle;
      const d=P/(P+R*(1-Math.cos(theta))),f=Math.max(0,1-u);
      // Leave a clear sightline to the leading figure on narrow screens.
      const rear=Math.max(0,-Math.cos(theta))**4;
      let x=W/2+Math.sin(theta)*R*d,y=yb+(yf-yb)*d+(mobile?H*.075*rear:H*.03*f);
      let scale=d*(1+(mobile?.12:.165)*f),blur=u<=1?1.8*u:Math.min(1.8+2*(u-1),6.5);
      if(grid){
        x=cellW*(i%3+.5);y=top+cellH*(1+Math.floor(i/3))-32;
        scale=Math.min(cellH-40,cellW*1.69)/M;
        blur=0;
        item.style.setProperty('--label',(W<460?11:14)/scale+'px');
        item.style.setProperty('--gap',8/scale+'px');
      }
      const transform='translate3d('+x+'px,'+(y-H)+'px,0) translateX(-50%) scale('+scale+')';
      const filter='blur('+blur/scale+'px)';
      item.style.transform=transform;item.style.filter=filter;
      item.style.zIndex=String(Math.round(scale*1000));
      item.tabIndex=grid||i===active?0:-1;
      item.setAttribute('aria-pressed',String(!grid&&i===active));
      if(switching){
        const old=previous[i];
        item.getAnimations().forEach(a=>a.cancel());
        const depth=Math.round(u);
        const delay=old.interrupted?0:depth*(grid?320:240);
        item.animate([{transform:old.transform},{transform}],{duration:1250,delay,fill:'backwards',easing:'cubic-bezier(.7,0,.15,1)'});
        item.animate([{filter:old.filter},{filter}],{duration:800,delay,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});
      }
    });
  }
  function stop(){
    cancelAnimationFrame(raf);last=raf=0;
  }
  function tick(t){
    raf=0;
    const dt=Math.min(.034,last?(t-last)/1000:.016)/3;
    last=t;
    for(let j=0;j<3;j++){
      velocity+=((goal-pos)*95-2*Math.sqrt(95)*velocity)*dt;
      pos+=velocity*dt;
    }
    if(Math.abs(goal-pos)<.0005&&Math.abs(velocity)<.0005){
      pos=goal;velocity=last=0;
    }else raf=requestAnimationFrame(tick);
    draw();
  }
  function go(value,free=false){
    goal=free?value:Math.round(value);
    if(reduced.matches||!visible||document.hidden){
      stop();pos=goal;velocity=0;draw();
    }else if(!raf)raf=requestAnimationFrame(tick);
  }
  function changeView(next,index=Math.round(goal)){
    if(grid===next)return;
    stop();drag=null;velocity=0;grid=next;
    stage.classList.remove('dragging');
    pos=goal=index;
    root.dataset.view=grid?'grid':'ring';
    modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===root.dataset.view)));
    draw(!reduced.matches);
  }
  modes.forEach(btn=>btn.onclick=()=>changeView(btn.dataset.mode==='grid'));
  stage.addEventListener('pointerdown',e=>{
    if(grid||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,samples:[[e.clientX,e.timeStamp]],live:false};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.live){
      if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<8||Math.abs(dx)<1.2*Math.abs(dy))return;
      stage.setPointerCapture(e.pointerId);drag.live=true;
      stage.classList.add('dragging');
      items.forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
    }
    drag.samples.push([e.clientX,e.timeStamp]);
    if(drag.samples.length>6)drag.samples.shift();
    go(drag.start-dx/Math.max(W*.3,mobile?90:120),true);
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(!d.live)return;
    stage.classList.remove('dragging');
    ignoreUntil=performance.now()+100;
    const [x,t]=d.samples[0],v=(e.clientX-x)/Math.max(1,e.timeStamp-t);
    const dx=e.clientX-d.x;
    let target=Math.round(goal-v*160/Math.max(W*.3,mobile?90:120));
    if(mobile&&(Math.abs(dx)>=30||Math.abs(v)>=.3))target=Math.round(d.start)-Math.sign(dx||v);
    go(e.type==='pointercancel'?Math.round(goal):Math.max(Math.round(d.start)-2,Math.min(Math.round(d.start)+2,target)));
  }
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,release);
  let travel=0,wheelAt=0;
  stage.addEventListener('wheel',e=>{
    if(grid||Math.abs(e.deltaX)<=Math.abs(e.deltaY)||e.ctrlKey)return;
    e.preventDefault();
    if(performance.now()-wheelAt<520)return;
    travel+=e.deltaX;
    if(Math.abs(travel)>45){go(goal+Math.sign(travel));travel=0;wheelAt=performance.now()}
  },{passive:false});
  stage.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const i=grid?items.indexOf(e.target):Math.round(goal);
    const map={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:n-1};
    if(grid){map.ArrowUp=i-3;map.ArrowDown=i+3}
    if(!(e.key in map))return;
    e.preventDefault();
    const index=wrap(map[e.key]);
    if(!grid)go(i+delta(index-i));
    items[index].focus({preventScroll:true});
  });
  function pause(){
    if(!visible||document.hidden||reduced.matches){
      stop();velocity=0;pos=goal=Math.round(goal);updateSize();
    }
  }
  new ResizeObserver(updateSize).observe(root);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;pause()}).observe(root);
  document.addEventListener('visibilitychange',pause);
  reduced.addEventListener('change',pause);
  updateSize();
  }
})();
