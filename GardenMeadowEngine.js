// 风吹花甸 · 视觉参考 雷师傅。独立 Canvas 实现。
globalThis.GardenMeadowEngine=function mount(host,options={}){
  const root=document.createElement('div');
  root.innerHTML='<canvas aria-hidden="true"></canvas><div><input type="range" aria-label="用量" min="0" max="100"><output></output><button type="button">压缩</button><button type="button">明暗切换</button></div>';
  const [canvas,bar]=root.children,[slider,label,compress,theme]=bar.children;
  host.append(root);
  root.style.cssText='margin:auto;position:relative;width:100%;font:14px system-ui';
  canvas.style.cssText='position:relative;display:block;width:calc(100% - 16px);height:48px;margin:auto;image-rendering:auto;pointer-events:auto;touch-action:pan-y';
  bar.style.cssText='align-items:center;flex-wrap:wrap;gap:10px;border:1px solid #8885;border-radius:22px;padding:16px';
  slider.style.cssText='min-width:55px;flex:1';
  const c=canvas.getContext('2d'),media=matchMedia('(prefers-reduced-motion:reduce)');
  const {sin,cos,min,max,PI}=Math;
  const clamp=x=>max(0,min(1,x)),rand=n=>Math.abs(sin(n*34.56)*4523.31)%1;
  let opt={percent:87,...options},w=0,plants=[],goal=0,value=0,start=0,duration=0,elapsed=0;
  let raf=0,last=0,inView=false,clock=0;
  const reduced=()=>opt.reducedMotion??media.matches;
  function resize(){
    const dpr=min(2,max(1,devicePixelRatio)),width=canvas.clientWidth;
    w=width*78/48;canvas.width=width*dpr;canvas.height=48*dpr;
    c.setTransform(dpr*48/78,0,0,dpr*48/78,0,0);
    plants=Array.from({length:max(0,Math.floor((w-36)/3))},(_,i)=>({
      x:18+i*3,h:12+rand(i+1)*43,lean:rand(i+55)*16-8,bend:0,v:0,
      flower:rand(i+64)>.81,color:['#ff8b64','#fffaf0','#ee86bc','#9e94ee','#ffcd52'][i%5]
    }));
    paint(0)
  }
  function oval(x,y,a,b,r,color){
    c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=color;c.fill()
  }
  function paint(dt){
    c.clearRect(0,0,w,78);
    if(reduced()){value=goal;clock=0}
    else{
      clock+=dt;elapsed+=dt*1000;
      const f=duration?clamp(elapsed/duration):1;
      value=start+(goal-start)*f*f*(3-2*f)
    }
    const blooms=[];
    for(const p of plants){
      const k=clamp((value/100*(w-12)-p.x+18)/24);
      if(!k)continue;
      p.v+=(-125*p.bend-14*p.v)*dt;p.bend+=p.v*dt;
      const dx=(p.lean+p.bend+(reduced()?0:sin(clock*2+p.x*.021)*4))*k;
      const x=p.x+dx,y=77-p.h*k+min(p.h*.5,dx*dx*.015);
      c.strokeStyle=opt.dark?'#77b98a':'#548846';c.lineWidth=p.flower?1.7:1.25;
      c.beginPath();c.moveTo(p.x,77);c.quadraticCurveTo(p.x,77-p.h*k*.63,x,y);c.stroke();
      oval(p.x+dx*.48+3,y+(77-y)*.44,6*k,1.9*k,-.65,'#86ae48');
      if(p.flower)blooms.push([p,x,y,clamp(3*k-2)])
    }
    for(const [p,x,y,k] of blooms){
      for(let i=0;i<5;i++){
        const a=i*PI*.4+p.lean;
        oval(x+3*k*cos(a),y+3*k*sin(a),3.2*k,2.3*k,a,p.color)
      }
      oval(x,y,2*k,2*k,0,'#de9324')
    }
    if(value>10){
      const a=clock*2*PI/13;
      const x=15+(w-30)*value*.01*(.5-.41*cos(a)),y=15+sin(a*4)*6;
      for(const s of [-1,1])oval(x+4*s,y,3.9+2*sin(a*54),7,s*.48,'#eb8637');
      oval(x,y,1.4,6,0,'#4c3726')
    }
  }
  function tick(t){
    paint(last?min(.035,(t-last)*.001):0);last=t;
    if(value||goal)raf=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    if(!inView||document.hidden||opt.paused)return;
    if(reduced())paint(0);else raf=requestAnimationFrame(tick)
  }
  function update(next){
    Object.assign(opt,next);
    root.style.minHeight=Math.max(0,Number(opt.height)||0)+'px';
    root.style.display='grid';root.style.alignContent='end';
    root.style.gridTemplateColumns='minmax(0,1fr)';
    bar.style.display=opt.stripOnly?'none':'flex';
    root.style.maxWidth=opt.stripOnly?'none':'560px';
    bar.style.background=opt.dark?'#202123':'white';bar.style.color=opt.dark?'white':'#222';
    const n=100*clamp((Number(opt.percent)||0)/100);
    if(goal!==n){
      start=value;goal=n;elapsed=0;
      duration=n>start?min(2200,540+18*(n-start)):min(3100,630+32*(start-n));
    }
    label.value=Math.round(n)+'%';slider.value=n;sync()
  }
  function change(n){update({percent:n});opt.onChange?.(n)}
  slider.oninput=()=>change(slider.valueAsNumber);
  compress.onclick=()=>change(Math.round(goal/3));
  theme.onclick=()=>update({dark:!opt.dark});
  canvas.onpointermove=e=>{
    if(reduced()||opt.paused)return;
    const x=(e.clientX-canvas.getBoundingClientRect().left)*78/48;
    for(const p of plants)if(Math.abs(p.x-x)<36)p.v=max(-240,min(240,p.v+(p.x>x?85:-85)))
  };
  const io=new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()});
  const ro=new ResizeObserver(resize);
  io.observe(root);ro.observe(canvas);
  document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync);
  update(options);resize();
  return {update,destroy(){
    cancelAnimationFrame(raf);io.disconnect();ro.disconnect();media.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    canvas.onpointermove=slider.oninput=compress.onclick=theme.onclick=null;root.remove()
  }}
}
