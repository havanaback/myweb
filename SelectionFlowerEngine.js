(() => {
  'use strict';
  const clamp = v => Math.max(0, Math.min(1, v));
  const colors = ['#f21b3f','#ffb35b','#f4d64c','#9bc9ec','#a47bdf','#f1afd0','#fff7db'];
  function plant(seed, node, offset) {
    let x = seed || 1;
    function random() {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return (x >>> 0) / 4294967296;
    }
    const petals = [5,6,8,4,0][Math.floor(random()*5)];
    const size = random();
    const radius = !petals ? 4+2*random() : size<.35 ? 5+5*random() :
      size<.8 ? 10+7*random() : 18+5*random();
    const leaves = [];
    for (const [at,chance] of [[.42,.65],[.7,.35]]) {
      if (random()<chance) leaves.push({at,side:random()<.5?-1:1,length:7+random()*8});
    }
    return {
      node,offset,petals,radius,leaves,growth:0,wanted:true,
      length:(random()<.38?1:-1)*(16+random()*40),
      bend:random()*60-30,curve:random()*24-12,rotation:random()*Math.PI*2,
      color:colors[Math.floor(random()*7)],center:['#ffcf34','#ff954b','#ff8796'][Math.floor(random()*3)]
    };
  }

  function draw(ctx,p,now,still) {
    const g=p.growth, stem=clamp(g/.62), r=p.radius;
    const sway=still||!p.wanted ? 0 : Math.sin(now*.009425+p.rotation)*1.5*g;
    const end=p.bend+sway, control=p.bend*.35+p.curve;
    const bx=t=>2*(1-t)*t*control+t*t*end;
    const by=t=>p.length*t*(.96+.04*t);
    ctx.save();
    ctx.translate(p.x-scrollX,p.y-scrollY);
    ctx.beginPath();
    ctx.moveTo(0,0);
    for(let i=1;i<=28;i++){
      const u=i*stem/28;
      ctx.lineTo(bx(u),by(u));
    }
    ctx.strokeStyle='#214f32';ctx.lineWidth=2.4;ctx.stroke();
    ctx.strokeStyle='#67b868';ctx.lineWidth=1.1;ctx.stroke();
    ctx.strokeStyle='#20241b';
    function fill(color){
      ctx.fillStyle=color;ctx.fill();ctx.stroke();
    }
    for(const leaf of p.leaves){
      const u=clamp((g-(leaf.at===.42 ? .22 : .4))/.28);
      if(!u)continue;
      const a=Math.min(stem,leaf.at), len=leaf.length*u;
      ctx.save();
      ctx.translate(bx(a),by(a));
      ctx.rotate(Math.sign(p.length)*(Math.PI/2-leaf.side*u*1.05));
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.quadraticCurveTo(len*.55,-len*.49,len,0);
      ctx.quadraticCurveTo(len*.48,len*.48,0,0);
      fill('#77c963');ctx.restore();
    }
    ctx.translate(bx(stem),by(stem));
    function oval(x,y,w,h,angle,color){
      if(w<=0)return;
      ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);fill(color);
    }
    const bud=clamp((g-.25)/.22)*Math.min(r*.24,3.5);
    oval(0,0,bud,bud*1.25,0,p.color);
    for(let k=0;k<p.petals;k++){
      const u=clamp((g-.42-k*.027)/.32);
      if(!u)continue;
      const a=p.rotation+Math.PI*2*k/p.petals;
      const v=r*(1+2.1*(u-1)**3+1.1*(u-1)**2);
      oval(Math.cos(a)*v*.6,Math.sin(a)*v*.6,v*.64,v*(p.petals===8?.28:.46),a,p.color);
    }
    const center=clamp((g-.54)/.3)*r*.25;
    if(p.petals)oval(0,0,center,center,0,p.center);
    ctx.restore();
  }

  function mount(root,options={}) {
    const canvas=document.createElement('canvas');
    canvas.className='flower-layer';
    canvas.setAttribute('aria-hidden','true');
    root.append(canvas);
    const ctx=canvas.getContext('2d');
    const status=document.createElement('span');
    status.className='flower-status';
    status.setAttribute('role','status');
    root.after(status);
    const paragraphs=[...root.querySelectorAll('h1,h2,h3,h4,p,dd,li')].filter(el=>!el.querySelector('a,button'));
    for(const el of paragraphs){
      el.tabIndex=0;
      el.dataset.flowerText='';
      el.setAttribute('aria-description','按回车或空格选字开花，按 Shift 和方向键调整，按 Escape 取消。');
    }
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const reduced=()=>options.reducedMotion ?? media.matches;
    const ctrl=new AbortController();
    const on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal:ctrl.signal});
    const flowers=new Map(), ids=new WeakMap();
    const probe=document.createRange();
    let sequence=0,seed=0,frame=0,last=0,timer=0,pointer=null,active=false;
    let visible=true,dirty=false,pending=false,keyboard=null;
    let width=0,height=0,painted=null;
    function clearPaint(){
      if(!painted)return;
      const {left,top,right,bottom}=painted;
      ctx.clearRect(left,top,right-left,bottom-top);
      painted=null;
    }
    function owned(){
      const sel=getSelection();
      if(!sel.rangeCount||sel.isCollapsed||!root.contains(sel.anchorNode)||!root.contains(sel.focusNode))return null;
      return sel.getRangeAt(0);
    }
    function schedule(){
      if(!frame && visible && !document.hidden)frame=requestAnimationFrame(render);
    }
    function measure(p){
      if(!p.node.isConnected || p.offset>=p.node.length)return false;
      probe.setStart(p.node,p.offset);
      probe.setEnd(p.node,p.offset+(p.node.data.codePointAt(p.offset)>65535?2:1));
      const rect=probe.getBoundingClientRect();
      p.x=scrollX+rect.left+rect.width/2;
      p.y=scrollY+rect.top+rect.height/2;
      return rect.width>0 && rect.height>0;
    }
    function sync(){
      pending=false;
      const range=owned();
      for(const p of flowers.values())p.wanted=false;
      if(!range)return;
      const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      const candidates=[];
      let node;
      while((node=nodes.nextNode())){
        if(!ids.has(node))ids.set(node,sequence++);
        if(!range.intersectsNode(node)||node.parentElement.closest('button,canvas,script,style'))continue;
        const id=ids.get(node);
        const end=node===range.endContainer?range.endOffset:node.length;
        for(let i=node===range.startContainer?range.startOffset:0;i<end;i++){
          const code=node.data.codePointAt(i);
          if(!/\s/u.test(String.fromCodePoint(code))){
            const hash=seed^Math.imul(id+1,73856093)^Math.imul(i+1,19349663);
            candidates.push({node,i,hash,key:seed+'-'+id+'-'+i});
          }
          if(code>65535)i++;
        }
      }
      const selected=candidates.filter(c=>(Math.imul(c.hash,0x9e3779b1)>>>0) < 0x100000000*.65);
      if(!selected.length&&candidates.length)selected.push(candidates[0]);
      // Keep existing stems intact as the selection grows or reverses.
      let count=0;
      for(const c of candidates){
        const p=flowers.get(c.key);
        if(p){p.wanted=true;count++}
      }
      const stride=Math.max(1,selected.length/160);
      for(let j=0;j<selected.length&&count<160;j+=stride){
        const c=selected[Math.floor(j)];
        if(flowers.has(c.key))continue;
        const p=plant(c.hash,c.node,c.i);
        if(!measure(p))continue;
        if(flowers.size>=160){
          let oldest;
          for(const [key,f] of flowers)if(!f.wanted&&(!oldest||f.growth<oldest.growth))oldest={key,growth:f.growth};
          if(!oldest)break;
          flowers.delete(oldest.key);
        }
        flowers.set(c.key,p);count++;
      }
    }
    function render(now){
      frame=0;
      if(pending&&active)sync();
      const dt=last?Math.min((now-last)/1000,.04):.016;
      last=now;
      const still=reduced();
      const ratio=Math.min(2,devicePixelRatio);
      width=document.documentElement.clientWidth;height=innerHeight;
      if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
        canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
        ctx.setTransform(ratio,0,0,ratio,0,0);dirty=true;
      }
      // Only clear the previous bouquet, not the entire high-DPI viewport.
      clearPaint();
      let animate=false;
      for(const [key,p] of flowers){
        if(dirty&&!measure(p)){flowers.delete(key);continue}
        p.growth=still?Number(p.wanted):clamp(p.growth+dt*(p.wanted?3.3:-2.7));
        if(!p.growth&&!p.wanted){flowers.delete(key);continue}
        if(p.y-scrollY < -90 || p.y-scrollY > height+90){
          if(!p.wanted)flowers.delete(key);
          continue;
        }
        const x=Math.round(p.x-scrollX),y=Math.round(p.y-scrollY);
        if(!painted)painted={left:x,top:y,right:x,bottom:y};
        painted.left=Math.min(painted.left,x-70);
        painted.top=Math.min(painted.top,y-92);
        painted.right=Math.max(painted.right,x+70);
        painted.bottom=Math.max(painted.bottom,y+92);
        draw(ctx,p,now,still);
        animate=true;
      }
      dirty=false;
      if(animate&&!still)schedule();
      else last=0;
    }
    function start(){
      clearTimeout(timer);
      keyboard=null;
      seed=crypto.getRandomValues(new Uint32Array(1))[0];
      active=true;
    }
    function release(){
      clearTimeout(timer);
      active=pending=false;
      pointer=null;
      if(flowers.size){
        for(const p of flowers.values())p.wanted=false;
        if(reduced()){
          flowers.clear();clearPaint();
        }else schedule();
      }
    }
    function changed(){
      if(active){pending=true;schedule()}
    }
    function preview(range){
      const sel=getSelection();
      sel.removeAllRanges();sel.addRange(range);
      changed();
      clearTimeout(timer);timer=setTimeout(release,1300);
      status.textContent='已选择 '+Array.from(sel.toString()).length+' 个字符，可复制。';
    }
    function selectText(el,from,to){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      const range=document.createRange();
      let node,pos=0;
      while((node=walker.nextNode())){
        if(from>=pos&&from<=pos+node.length)range.setStart(node,from-pos);
        if(to<=pos+node.length){range.setEnd(node,to-pos);preview(range);return}
        pos+=node.length;
      }
    }
    function tap(e){
      const pos=document.caretPositionFromPoint?.(e.clientX,e.clientY);
      const r=pos?null:document.caretRangeFromPoint?.(e.clientX,e.clientY);
      const node=pos?.offsetNode??r?.startContainer;
      const offset=pos?.offset??r?.startOffset;
      if(node?.nodeType!==3||!root.contains(node)||!node.parentElement.closest('[data-flower-text]'))return;
      const text=node.data;
      let from=Math.max(0,offset-2),to=Math.min(text.length,offset+3);
      if(typeof Intl.Segmenter==='function'){
        const word=new Intl.Segmenter('zh',{granularity:'word'}).segment(text).containing(Math.min(offset,text.length-1));
        if(word?.isWordLike){from=word.index;to=from+word.segment.length}
      }
      const range=document.createRange();
      range.setStart(node,from);range.setEnd(node,to);
      const b=range.getBoundingClientRect();
      if(e.clientX<b.left-5||e.clientX>b.right+5||e.clientY<b.top-5||e.clientY>b.bottom+5)return;
      start();preview(range);
    }
    on(root,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('a,button,summary,input,textarea'))return;
      release();start();
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),touch:e.pointerType==='touch',moved:false,prior:!!owned()};
    });
    on(window,'pointermove',e=>{
      if(pointer?.id===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>9)pointer.moved=true;
    },{passive:true});
    on(window,'pointerup',e=>{
      if(pointer?.id!==e.pointerId)return;
      const short=pointer.touch&&!pointer.prior&&!pointer.moved&&performance.now()-pointer.at<350;
      if(active&&owned())status.textContent='已选中文字，可使用系统复制。';
      release();
      if(short)tap(e);
    },{capture:true});
    on(window,'pointercancel',release);
    on(window,'blur',release);
    on(document,'selectionchange',()=>{
      if(active)changed();
      else if(owned()&&matchMedia('(pointer: coarse)').matches&&!pointer&&!keyboard){
        start();changed();timer=setTimeout(release,1300);
      }
    });
    on(root,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.key==='Escape'&&(owned()||active||keyboard)){
        release();keyboard=null;
        if(owned())getSelection().removeAllRanges();
        return;
      }
      const el=e.target.closest('[data-flower-text]');
      const shift=e.shiftKey&&['ArrowLeft','ArrowRight'].includes(e.key);
      if(!el||(!shift&&!['Enter',' ','Home','End'].includes(e.key)))return;
      e.preventDefault();
      const text=Array.from(el.textContent);
      const prior=keyboard?.el===el?keyboard.n:0;
      let n=shift?prior+(e.key==='ArrowRight'?1:-1):e.key==='End'?text.length:e.key==='Home'?1:36;
      n=Math.max(0,Math.min(text.length,n));
      if(!active||keyboard?.el!==el)start();
      keyboard={el,n};
      selectText(el,0,text.slice(0,n).join('').length);
    });
    on(document,'copy',()=>{if(owned())status.textContent='已请求复制选中文字。'});
    const refresh=()=>{dirty=true;if(flowers.size)schedule()};
    const ro=new ResizeObserver(refresh);
    ro.observe(root);
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)refresh();
    });
    io.observe(root);
    on(window,'resize',refresh);
    on(window,'scroll',()=>{if(flowers.size)schedule()},{passive:true});
    on(root,'toggle',refresh,{capture:true});
    on(media,'change',refresh);
    on(document,'visibilitychange',()=>{
      if(document.hidden){release();cancelAnimationFrame(frame);frame=last=0}
      else refresh();
    });
    return ()=>{
      if(ctrl.signal.aborted)return;
      ctrl.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);
      if(owned())getSelection().removeAllRanges();
      for(const el of paragraphs){
        el.removeAttribute('tabindex');el.removeAttribute('data-flower-text');el.removeAttribute('aria-description');
      }
      flowers.clear();canvas.remove();status.remove();
    };
  }
  mount(document.querySelector('main'));
})();
