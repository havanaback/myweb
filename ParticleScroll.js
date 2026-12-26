// The DOM stays in place. Only glyph pixels below the reading line become grains.
(() => {
  const page = document.querySelector('.page');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!page || !window.IntersectionObserver || !CSS.supports('mask-image','linear-gradient(black,transparent)')) return;
  const layer = document.createElement('canvas');
  layer.className = 'text-sand';
  layer.setAttribute('aria-hidden','true');
  const ctx = layer.getContext('2d');
  const tile = document.createElement('canvas');
  const ink = tile.getContext('2d',{willReadFrequently:true});
  if (!ctx || !ink) return;
  document.body.append(layer);

  const blocks = page.querySelectorAll('h2,h3,h4,p,dd,dt,li,time,b');
  const cache = new WeakMap(), masked = new Set(), edges=new WeakMap();
  const range = document.createRange();
  const clamp = n => Math.min(1,Math.max(0,n));
  const smooth = n => n*n*(3-2*n);
  const config = {point:.68,band:420,density:2,size:1.25,fade:.85,spread:220,
    gravity:.35,drift:.7,swirl:60,stagger:.7,settle:1.2,smoothing:.6};

  // Measure real line breaks, including mixed Chinese and Latin text, once per layout.
  function sample(el,rect) {
    const cached=cache.get(el);
    if(cached && cached.w===rect.width && cached.h===rect.height)return cached;
    tile.width=Math.ceil(rect.width);
    tile.height=Math.ceil(rect.height);
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    ink.fillStyle='#000';
    while(walker.nextNode()){
      const node=walker.currentNode;
      const style=getComputedStyle(node.parentElement);
      ink.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      for(let i=0;i<node.length;){
        const start=i, ch=String.fromCodePoint(node.data.codePointAt(i));
        i+=ch.length;
        if(!ch.trim())continue;
        range.setStart(node,start);range.setEnd(node,i);
        const r=range.getBoundingClientRect();
        if(!r.width)continue;
        const m=ink.measureText(ch);
        const baseline=r.top-rect.top+(r.height+(m.fontBoundingBoxAscent??m.actualBoundingBoxAscent)
          -(m.fontBoundingBoxDescent??m.actualBoundingBoxDescent))/2;
        ink.fillText(ch,r.left-rect.left,baseline);
      }
    }
    const {width,height}=tile;
    const pixels=ink.getImageData(0,0,width,height).data;
    const rows=[];
    let seed=(el.textContent.length+1)*7919;
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    for(let y=0;y<height;y+=config.density){
      const grains=[];
      for(let x=0;x<width;x+=config.density){
        const i=(y*width+x)*4+3;
        const alpha=(pixels[i]+(x+1<width?pixels[i+4]:0)+
          (pixels[i+width*4]||0)+(x+1<width?pixels[i+width*4+4]||0:0))/1020;
        if(alpha<.035)continue;
        const angle=random()*Math.PI*2, reach=.15+.85*random();
        grains.push({x,alpha,dx:Math.cos(angle)*reach,
          dy:Math.sin(angle)*reach+config.gravity*(.25+.75*random()),
          delay:random()*config.stagger,arc:random()*2-1,phase:random()*6.28});
      }
      if(grains.length)rows.push({y,grains});
    }
    const data={rows,w:rect.width,h:rect.height,color:getComputedStyle(el).color};
    cache.set(el,data);
    return data;
  }

  let raf=0,previous=0,line=null,inView=false,selecting=false;
  let lastY=Math.max(0,scrollY),downward=false;
  const selected=()=>!getSelection().isCollapsed;
  function reset(){
    cancelAnimationFrame(raf);
    raf=previous=0;line=null;
    for(const el of masked)el.style.removeProperty('mask-image');
    masked.clear();
    layer.hidden=true;
  }
  function request(){
    if(!downward||!inView||motion.matches||document.hidden||selecting||selected()||page.classList.contains('burn-target'))return reset();
    if(!raf)raf=requestAnimationFrame(render);
  }
  function render(now){
    raf=0;
    const w=document.documentElement.clientWidth,h=innerHeight;
    const pageTop=page.getBoundingClientRect().top;
    if(pageTop>=h)return reset();
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(8000000/(w*h)));
    const end=clamp(1-(pageTop+page.offsetHeight-h)/(h*.5));
    const band=Math.min(config.band,h*.49);
    const target=scrollY+h*config.point+(h*(1-config.point)+band)*end*end;
    const dt=previous?Math.min(.1,(now-previous)*.001):.016;
    previous=now;
    // Smooth in document coordinates. Limit lag during fast swipes and anchor jumps.
    if(line===null||Math.abs(target-line)>h*.65)line=target;
    const diff=target-line;
    const step=band*dt/(config.settle*(diff>0?1:.6));
    line+=Math.sign(diff)*Math.min(step,Math.abs(diff)*(1-Math.exp(-dt*6/config.smoothing)));
    line=Math.max(target-h*.14,Math.min(target+h*.14,line));
    if(Math.abs(line-target)<.4)line=target;
    const top=line-scrollY;
    const spread=Math.min(config.spread,w*.28);
    const layers=[];
    const next=new Set();
    for(const el of blocks){
      const rect=el.getBoundingClientRect();
      if(!rect.width||rect.bottom<=top||rect.top>=h+spread||el.matches(':focus-within,:has(a:hover)'))continue;
      const data=sample(el,rect);
      if(!data.rows.length)continue;
      next.add(el);
      layers.push({el,rect,data});
    }
    for(const el of masked){
      if(!next.has(el)){el.style.removeProperty('mask-image');masked.delete(el)}
    }
    if(!layers.length){
      layer.hidden=true;
      if(target!==line)request();
      else previous=0;
      return;
    }
    layer.hidden=false;
    if(layer.width!==Math.round(w*ratio)||layer.height!==Math.round(h*ratio)){
      layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,Math.max(0,pageTop),w,h);
    ctx.clip();
    const time=now*.001*config.drift;
    let moving=false;
    for(const {el,rect,data} of layers){
      const edge=top-rect.top;
      // Replace the intact glyphs progressively, without changing layout or hit testing.
      const mask='linear-gradient(to bottom,#000 '+edge+'px,transparent '+(edge+band*.32)+'px)';
      if(!masked.has(el)||edges.get(el)!==mask){
        el.style.maskImage=mask;
        edges.set(el,mask);
      }
      masked.add(el);
      ctx.fillStyle=data.color;
      for(const row of data.rows){
        const y=rect.top+row.y;
        const fraction=clamp((y-top)/band);
        if(!fraction)continue;
        moving=true;
        const weight=clamp(fraction/.32);
        for(const grain of row.grains){
          const t=smooth(clamp((fraction-grain.delay*.55)/(1-grain.delay*.55)));
          const drift=Math.sin(time+grain.phase)*t*12;
          const x=rect.left+grain.x+t*spread*grain.dx+
            Math.sin(t*Math.PI)*grain.arc*config.swirl+drift;
          const dy=y+t*spread*grain.dy+Math.cos(time+grain.phase)*t*9;
          if(dy>h||dy<top-30||x<0||x>w)continue;
          const size=config.density+(config.size-config.density)*t;
          ctx.globalAlpha=Math.min(1,weight*grain.alpha*(1+t*.8))*(1-t*(1-config.fade));
          ctx.fillRect(x,dy,size,size);
        }
      }
    }
    ctx.restore();
    if(line!==target||moving)raf=requestAnimationFrame(nextFrame);
    else previous=0;
  }
  function nextFrame(now){
    if(now-previous<30){raf=requestAnimationFrame(nextFrame);return}
    render(now);
  }
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;request();
  }).observe(page);
  new ResizeObserver(request).observe(page);
  function refreshGlyphs(){
    blocks.forEach(el=>cache.delete(el));
    request();
  }
  document.fonts.ready.then(refreshGlyphs);
  document.addEventListener('themechange',refreshGlyphs);
  addEventListener('scroll',()=>{
    const y=Math.max(0,scrollY);
    if(y===lastY)return;
    downward=y>lastY;
    lastY=y;
    request();
  },{passive:true});
  addEventListener('resize',request);
  document.addEventListener('visibilitychange',request);
  page.addEventListener('burnchange',request);
  document.addEventListener('selectionchange',request);
  motion.addEventListener('change',request);
  page.addEventListener('toggle',request,true);
  page.addEventListener('focusin',request);
  page.addEventListener('focusout',request);
  page.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0||e.target.closest('a,button,summary'))return;
    selecting=true;reset();
  });
  function release(){
    if(!selecting)return;
    selecting=false;request();
  }
  for(const event of ['pointerup','pointercancel','blur'])addEventListener(event,release);
})();
