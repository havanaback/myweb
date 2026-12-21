(() => {
  'use strict';
  const dialog = document.querySelector('#badge-dialog');
  const get = s => dialog.querySelector(s);
  const card = get('.pass-card'), panel = get('.pass-panel'), strap = get('.pass-strap');
  const front = get('.pass-front'), back = get('.pass-back'), status = get('.pass-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, abs, min, max, PI, hypot, atan2} = Math;
  const clamp = (x, lo, hi) => max(lo, min(x, hi));
  const ease = v => { const x = clamp(v, 0, 1); return x*x*(3-2*x); };
  const portrait = new Image();
  const grid=get('.pass-grid');
  let removeGlass,refreshGlass;
  function paintGrid(c,w,h,dark=false){
    c.fillStyle=dark?'#222328':'#ececee';
    c.fillRect(0,0,w,h);
    c.save();
    const gap=30;
    c.beginPath();
    for(let x=Math.round(w/2)%gap+.5;x<w;x+=gap){c.moveTo(x,0);c.lineTo(x,h)}
    for(let y=Math.round(h/2+gap/2)%gap+.5;y<h;y+=gap){c.moveTo(0,y);c.lineTo(w,y)}
    const fade=c.createRadialGradient(w/2,h*.53,0,w/2,h*.53,h*.74);
    const ink=dark?'219,223,255':'74,74,88';
    fade.addColorStop(0,'rgba('+ink+',.17)');
    fade.addColorStop(.54,'rgba('+ink+',.16)');
    fade.addColorStop(1,'rgba('+ink+',0)');
    c.strokeStyle=fade;c.lineWidth=1;c.stroke();c.restore();
  }

  // Native button adapter for Liquid Glass UI. Feed the shader the actual
  // grid behind each button, without taking a snapshot of the whole page.
  function mountGlass(){
    const kit=window.PassGlassEngine,engine=kit?.getGlassEngine();
    if(!engine)return;
    const {stepSpring,SPRINGS}=kit;
    const events=new AbortController();
    const views=Array.from(dialog.querySelectorAll('.pass-actions button'),host=>{
      const canvas=document.createElement('canvas');
      canvas.setAttribute('aria-hidden','true');
      host.prepend(canvas);
      const press={x:0,v:0},grow={x:1,v:0},wide={x:0,v:0},tall={x:0,v:0};
      let hover=false,keyboard=false;
      const listen=(name,fn)=>host.addEventListener(name,e=>{fn(e);engine.wake()},{signal:events.signal});
      listen('pointerenter',e=>hover=e.pointerType!=='touch');
      listen('pointerleave',()=>hover=false);
      listen('keydown',e=>{if(e.key===' '||e.key==='Enter')keyboard=true});
      listen('keyup',()=>keyboard=false);
      listen('blur',()=>keyboard=false);
      const view={
        canvas,ctx:canvas.getContext('2d'),visible:true,button:true,pull:true,dirty:true,grow:1,
        step(dt,still){
          if(still){
            view.grow=grow.x=1;wide.x=tall.x=press.x=0;
            grow.v=wide.v=tall.v=press.v=0;
            return false;
          }
          const down=keyboard||view.held||host.matches(':active');
          const target=down?1.08:hover?1.04:1;
          const a=stepSpring(press,down?1:0,SPRINGS.press,dt);
          const b=stepSpring(grow,target,SPRINGS.press,dt);
          const x=stepSpring(wide,hover?1:0,SPRINGS.hoverX,dt);
          const y=stepSpring(tall,hover?1:0,SPRINGS.hoverY,dt);
          view.grow=grow.x;
          return a||b||x||y;
        },
        lens(){
          const w=host.offsetWidth,h=host.offsetHeight;
          if(!w||!h)return null;
          const p=clamp(press.x,0,1),s=grow.x,pad=38;
          const {sx=1,sy=1,x=0,y=0}=view.pulled||{};
          const cx=w/2+pad,cy=h/2+pad;
          canvas.style.transformOrigin=cx+'px '+cy+'px';
          canvas.style.scale=(1/sx)+' '+(1/sy);
          const dark=document.documentElement.dataset.theme==='dark';
          const surface=dark?[34/255,35/255,40/255]:[236/255,236/255,238/255];
          const rect=host.getBoundingClientRect();
          return {
            left:-pad,top:-pad,width:w+2*pad,height:h+2*pad,unit:h/120,cx,cy,
            hx:(w/2*(1+.08*p)+wide.x*h*.08)*sx/s,
            hy:(h/2*(1+.08*p)+tall.x*h*.08)*sy/s,radius:999,bodyX:0,
            bevel:50.4+11.6*p,shadow:(dark ? .17 : .078)*(1+p*.75),
            shadowSoftness:20+14*p,shadowOffset:11+11*p,
            strength:1,color:dark?[.40,.42,.48]:[.70,.71,.76],surface,edgeClear:.2,
            cursorLight:true,pointerLight:true,
            screenX:rect.left+rect.width/2,screenY:rect.top+rect.height/2,scale:s,
            refraction:{
              refract:44-7*p,magnify:0,dispersion:.12,blurCenter:.35,blurEdge:2.2,frost:dark ? .26 : .16,
              paint(backdrop){
                const left=host.offsetLeft+w/2+x,top=host.parentElement.offsetTop+host.offsetTop+h/2+y;
                backdrop.save();
                backdrop.translate(cx,cy);backdrop.scale(1/s,1/s);
                backdrop.drawImage(grid,-left,-top,panel.offsetWidth,panel.offsetHeight);
                backdrop.restore();
              }
            }
          };
        },
        drawn(){host.dataset.glassReady=''},
        lost(){delete host.dataset.glassReady;canvas.hidden=true}
      };
      engine.add(view);
      return view;
    });
    refreshGlass=()=>{for(const view of views)view.dirty=true;engine.wake()};
    removeGlass=()=>{
      events.abort();
      for(const view of views){
        engine.remove(view);view.lost();view.canvas.remove();
      }
      refreshGlass=removeGlass=null;
    };
  }
  const family = '"Segoe UI", "Microsoft YaHei", system-ui, sans-serif';
  // All measurements are in the same 256 × 390 card space, including the export.
  function box(c,x,y,w,h,r,fill) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.fillStyle = fill; c.fill();
  }
  function gradient(c,x,y,u,v,colors) {
    const g = c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function chrome(c,x,y,u,v) {
    return gradient(c,x,y,u,v,['#24262c','#f4f5fa','#828490','#484953','#c9cbd4','#fff','#5d5f6a','#2d2e33']);
  }
  function stroke(c,path,w,paint) {
    c.lineWidth=w; c.strokeStyle=paint; c.stroke(path);
  }
  // Project two interlocking chrome hoops. The right arc passes behind
  // the card and is visible again through the punched slot.
  function buildLinks(){
    const links=document.createElement('canvas');
    links.width=64*8;links.height=44*8;
    const c=links.getContext('2d');
    c.scale(8,8);c.translate(32,34);
    function hoop(cx,cy,rx,ry,tube,start=0,end=2*PI){
      const path=new Path2D();
      path.ellipse(cx,cy,rx,ry,0,start,end);
      const shade=gradient(c,cx-rx,cy-ry,cx+rx,cy+ry,
        ['#797c86','#d8d9df','#9d9faa','#535661','#383a43','#777982','#282932']);
      stroke(c,path,tube*2.14,'#63656e');
      stroke(c,path,tube*1.94,shade);
      // Nested rims put a continuous highlight on the round wire cross-section.
      for(const [offset,w,color] of [[-.55,.48,'#2226318c'],[.41,.45,'#d2d4db'],[.13,.47,'#f5f7ff'],[-.12,.23,'#b6bac4']]){
        const edge=new Path2D();
        edge.ellipse(cx,cy,rx+offset*tube,ry+offset*tube,0,start,end);
        stroke(c,edge,tube*w,color);
      }
      stroke(c,path,tube*1.85,gradient(c,cx,cy-ry,cx,cy+ry,
        ['#484b5670','#ffffff1c','#1619256e','#fff3','#191a239e']));
    }
    const big=(a,b)=>hoop(.35,-13.2,10.55,16.55,2.08,a,b);
    // The smaller swivel has a dark inset, and sits below the ferrule lip.
    c.save();
    c.beginPath();c.rect(-15,-32,30,11);c.clip();
    box(c,-5.1,-34,10.2,6.4,2.4,chrome(c,-6,-34,6,-34));
    hoop(0,-27.5,5.85,4.4,1.85);
    big(PI,2*PI);
    hoop(0,-27.5,5.85,4.4,1.85,-.6,1.82);
    c.restore();
    box(c,-28,-6.2,56,12.4,6.2,gradient(c,0,-6,0,6,['#bfc0c3','#d8d9dc','#c7c8cb']));
    box(c,-26.9,-5,53.8,10,5,gradient(c,0,-5,0,5,['#d3d3d3','#e0e0e1','#d8d8d9']));
    c.save();c.beginPath();c.rect(-14,-21,14,27);c.rect(-14,-5.3,29,12);c.clip();
    c.shadowColor='#1c1d2966';c.shadowBlur=13;c.shadowOffsetX=6;c.shadowOffsetY=5;
    const shadow=new Path2D();shadow.ellipse(.35,-13.2,10.55,16.55,0,.25,1.5*PI);
    stroke(c,shadow,3.7,'#686872');c.shadowColor='transparent';
    big(0,1.5*PI);
    c.restore();
    return links;
  }
  let links;
  function reverseArt(c) {
    c.save();c.translate(128,173);c.scale(3,3);
    const rect=(x,y,w,h,color='#15161a')=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    for(let x=-15;x<=15;x++){
      const y=Math.floor(Math.sqrt(240-x*x)*.62);
      rect(x,-y,1,y+1,x< -9||x>9?'#ce3226':'#ef432b');
    }
    rect(0,-11,1,2);rect(-8,-7,4,1,'#ff9882');rect(0,1,1,12);rect(-2,12,3,1);rect(-2,10,1,2);
    for(const [x,y] of [[-17,3],[13,4],[6,-13],[-12,-12],[-8,7],[17,-4]])rect(x,y,1,3,'#4679d5');
    c.restore();
    c.textAlign='center';c.fillStyle='#3266bc';c.font='600 16px '+family;
    c.fillText('我写代码，也写故事。',128,248);
    c.fillStyle='#8d939e';c.font='12px '+family;c.fillText('Havana Word！',128,275);
  }
  function paintFace(target,reverse,density=min(3,scale*dpr*1.36)) {
    target.width=Math.round(256*density);target.height=Math.round(410*density);
    const c=target.getContext('2d');
    c.imageSmoothingQuality='high';
    c.scale(target.width/256,target.height/410);c.translate(0,20);
    box(c,0,0,256,390,14,'#d9d9db');
    box(c,1,1,254,388,13,gradient(c,0,0,185,390,reverse?['#f7f7f9','#e8e8e9']:['#fefefe','#f9f9fa','#fcfcfc']));
    links??=buildLinks();
    c.drawImage(links,96,-13,64,44);
    if(reverse){reverseArt(c);return}
    c.save();box(c,16,57,224,221,15,gradient(c,16,57,240,278,['#e3e5ff','#cccef2','#b7bce0']));c.clip();
    if(portrait.naturalWidth){
      const size=portrait.naturalWidth*.56;
      c.drawImage(portrait,(portrait.naturalWidth-size)/2,0,size,size,16,65,224,224);
    }
    else {c.fillStyle='#fff';c.font='700 88px '+family;c.textAlign='center';c.fillText('H',128,195)}
    c.restore();
    c.fillStyle='#242427';c.font='600 21px '+family;c.fillText('Havana',22,314);
    c.fillStyle='#66676c';c.font='14px '+family;c.fillText('软件工程',22,338);
    c.font='600 10px '+family;c.fillStyle='#97989e';
    c.letterSpacing='1.85px';c.fillText('HAVANA WORD',22,371);
    for(let i=0;i<4;i++)box(c,224+(i%2)*6,361+Math.floor(i/2)*6,2.7,2.7,1.4,i===1?'#999ba0':'#d5d6d9');
  }
  // An external, lazy data URI keeps the poster canvas exportable even on file://.
  let artReady;
  function prepareArt() {
    if(artReady)return artReady;
    artReady=new Promise(resolve=>{
      const script=document.createElement('script');
      script.avatar=portrait;
      portrait.onload=()=>{if(dialog.open)paintFace(front,false);resolve()};
      script.onerror=portrait.onerror=()=>{notify('头像读取失败，已使用字母头像');resolve()};
      if(location.protocol==='file:'){
        script.src='./badge-art.js';
        document.head.append(script);
      }else portrait.src='./looks/1.png';
    });
    return artReady;
  }

  // Local +Y runs along the woven ribbon. The clamp ends at the eye of the ring.
  function drawLanyard(c,x,y,endX,endY,scale,twist) {
    const dx=endX-x,dy=endY-y,length=hypot(dx,dy)/scale;
    if(length<1)return;
    c.save();c.translate(x,y);c.rotate(-atan2(dx,dy));c.scale(scale,scale);
    const width=37*(1-.36*abs(sin(twist))),w=width/2,h=max(0,length-19);
    if(h>0){
      c.save();
      c.beginPath();c.rect(-w,0,width,h);c.clip();
      const fade=gradient(c,0,0,0,min(27,h),['#f8f8f800','#e1e1e299','#d9d9db']);
      c.fillStyle=fade;c.fillRect(-w,0,width,h);
      const thread=gradient(c,-w,0,w,0,['#54535c58','#9d9da421','#dededc10','#d2d2d519','#88899228','#33333b85']);
      for(let i=0;i<h;i+=1.35) {
        c.globalAlpha=min(1,i/27);
        c.fillStyle='#82828950';c.fillRect(-w,i,width,.65);
        c.fillStyle='#fff8';c.fillRect(-w,i+.65,width,.46);
      }
      c.globalAlpha=1;
      for(let i=-w;i<w;i+=1.1) {
        c.fillStyle='rgba(68,67,75,.067)';c.fillRect(i,3,.48,h);
      }
      c.fillStyle=thread;
      for(let i=0;i<h;i+=1){
        c.globalAlpha=min(1,i/31)*.82;c.fillRect(-w,i,width,1);
      }
      c.restore();
    }
    c.translate(0,length);
    c.scale(1-.22*abs(sin(twist)),1);
    c.shadowColor='#15151866';c.shadowBlur=3*scale;c.shadowOffsetY=1.5*scale;
    box(c,-22,-24.5,44,24.5,6.1,'#292a31');c.shadowColor='transparent';
    box(c,-21.25,-23.75,42.5,23,5.5,chrome(c,-22,-22,16,-3));
    box(c,-20.35,-22.85,40.7,21.2,4.8,'#262830');
    const highlight=clamp(.5-.48*sin(twist),0,1);
    const dark=gradient(c,-20,-19,19,-5,['#55565d','#4d4e54','#494a51','#42434b']);
    box(c,-19.65,-22.15,39.3,19.9,4.15,dark);
    c.globalAlpha=abs(sin(twist))*.82;
    box(c,-19.65,-21.6,39.3,19.3,3.6,gradient(c,-20,0,20,0,highlight>.5?['#696b75','#eeeef7']:['#e8e9ed','#686973']));
    c.globalAlpha=1;
    box(c,-16,-22.4,31,.65,.3,'#e4e5eca8');
    box(c,-15,-1.9,31,.55,.25,'#e7e6eea6');
    c.restore();
  }

  // The slot is the origin of the perspective transform. Project the grip and
  // the end of the clasp through that same transform, so neither can slide.
  const depth=1450,half=174,rest=270;
  const state=()=>({x:0,y:rest,roll:0,pitch:0,yaw:0});
  const zero=()=>({...state(),y:0});
  let pose,velocity,anchorX,anchorY,scale,dpr,drag,flipped=false,frame=0,last=0,still=0;
  const axes=['x','y','roll','pitch','yaw'];
  const ctx=strap.getContext('2d');
  function project(x,y) {
    const {roll:r,pitch:p,yaw:a}=pose;
    const u=x*cos(a),v=y*cos(p)+x*sin(a)*sin(p);
    const k=depth/(depth-y*sin(p)+x*sin(a)*cos(p));
    return {x:(u*cos(r)-v*sin(r))*k,y:(v*cos(r)+u*sin(r))*k};
  }
  function unproject(x,y) {
    const {roll:r,pitch:p,yaw:a}=pose;
    const u=x*cos(r)+y*sin(r),v=y*cos(r)-x*sin(r);
    if(abs(cos(a)*cos(p))<.05)return {x:0,y:half};
    const cx=u/cos(a),cy=(v-cx*sin(a)*sin(p))/cos(p);
    const k=depth/(depth+cy*sin(p)-cx*sin(a)*cos(p));
    return {x:clamp(cx*k,-128,128),y:clamp(cy*k,-21,369)};
  }
  function slot(){
    const mid=project(0,half);
    return {x:pose.x-mid.x,y:pose.y-mid.y};
  }
  function render(){
    const origin=slot(),tip=project(0,-32);
    const x=anchorX+scale*origin.x,y=anchorY+scale*origin.y;
    card.style.transform='translate('+x+'px,'+y+'px) scale('+scale+') perspective('+depth+'px) rotateZ('+pose.roll+'rad) rotateX('+pose.pitch+'rad) rotateY('+pose.yaw+'rad)';
    card.style.setProperty('--shine',String(min(.8,abs(sin(pose.yaw))*.8+abs(sin(pose.pitch))*.32)));
    card.style.setProperty('--gleam',50+55*sin(pose.yaw+pose.pitch)+'%');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,strap.width/dpr,strap.height/dpr);
    drawLanyard(ctx,anchorX,anchorY,x+tip.x*scale,y+tip.y*scale,scale,pose.yaw+pose.roll*.68+pose.pitch);
  }
  function layout(){
    if(!dialog.open)return;
    const w=dialog.clientWidth,h=dialog.clientHeight;
    dpr=min(2,window.devicePixelRatio||1);
    strap.width=Math.round(w*dpr);strap.height=Math.round(h*dpr);
    grid.width=Math.round(panel.offsetWidth*dpr);grid.height=Math.round(panel.offsetHeight*dpr);
    const g=grid.getContext('2d');
    g.scale(dpr,dpr);
    paintGrid(g,panel.offsetWidth,panel.offsetHeight,document.documentElement.dataset.theme==='dark');
    refreshGlass?.();
    const bottomRoom=h<510?95:115;
    scale=max(.12,min(panel.offsetWidth*.59/256,panel.offsetHeight/636,(panel.offsetHeight-bottomRoom)/500));
    anchorX=w/2;anchorY=(h-panel.offsetHeight)/2+panel.offsetHeight*.05;
    const faceKey=[scale,dpr,portrait.naturalWidth].join('/');
    if(front.dataset.size!==faceKey){
      paintFace(front,false);paintFace(back,true);
      front.dataset.size=faceKey;
    }
    render();
  }
  function spring(key,target,k,damping,dt) {
    velocity[key]+=(target-pose[key])*k*dt;
    velocity[key]*=Math.exp(-damping*dt);
    pose[key]+=velocity[key]*dt;
  }
  function placeGrip(){
    const grip=project(drag.local.x,drag.local.y),mid=project(0,half);
    pose.x=drag.x-grip.x+mid.x;pose.y=drag.y-grip.y+mid.y;
  }
  function integrate(dt) {
    const face=flipped?PI:0;
    if(drag){
      // A sideways pull swings in the picture plane. Raising the card above
      // the ribbon progressively turns it over the horizontal axis.
      const dx=drag.x-drag.start.x,dy=drag.y-drag.start.y;
      const x=drag.center.x+dx,y=drag.center.y+dy;
      const lift=ease((124-y-abs(x)*.86)/245);
      const swing=-atan2(x,max(65,y))*(1-lift);
      const pitch=lift*PI-clamp(drag.vy*.00013,-.22,.22);
      const yaw=face+clamp(.00056*x+drag.vx*.00017,-.88,.88);
      if(motion.matches){
        pose.roll=swing;pose.pitch=lift*PI;pose.yaw=face;
      }else{
        spring('roll',swing,325,27,dt);
        spring('pitch',pitch,255,24,dt);
        spring('yaw',yaw,184,17,dt);
      }
      placeGrip();
      drag.vx*=Math.exp(-dt*9);drag.vy*=Math.exp(-dt*9);
    }else{
      // Tension pulls a stretched cord back quickly. Gravity lets it keep
      // swinging along an arc after the length has returned to normal.
      const arc=rest*Math.sqrt(max(.18,1-(pose.x/rest)**2));
      spring('x',0,56,4.6,dt);
      spring('y',arc,124,10.8,dt);
      spring('roll',-atan2(pose.x,max(85,pose.y)),126,10,dt);
      spring('pitch',0,78,8,dt);
      spring('yaw',face-velocity.x*.00024,110,12,dt);
    }
  }
  function settled() {
    const target=state();target.yaw=flipped?PI:0;
    return axes.every(k=>{
      const e=(k==='x'||k==='y') ? .12 : .0006;
      return abs(pose[k]-target[k])<e&&abs(velocity[k])<e*10;
    });
  }
  function tick(now){
    frame=0;
    const dt=min(1/20, (now-last)/1000);
    last=now;
    const steps=max(1,Math.ceil(dt*120));
    for(let i=0;i<steps;i++)integrate(dt/steps);
    if(drag){
      const difference=axes.slice(2).reduce((n,key)=>n+abs(velocity[key]),0);
      still=difference<.002&&abs(drag.vx)+abs(drag.vy)<.5?still+1:0;
      if(still<4&&!motion.matches)frame=requestAnimationFrame(tick);
    }else if(!motion.matches&&!settled())frame=requestAnimationFrame(tick);
    else {pose=state();pose.yaw=flipped?PI:0;velocity=zero()}
    render();
  }
  function animate(){
    still=0;
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  function point(e){return {x:(e.clientX-anchorX)/scale,y:(e.clientY-anchorY)/scale}}
  card.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    card.setPointerCapture(e.pointerId);
    const p=point(e),o=slot();
    drag={...p,start:p,id:e.pointerId,center:{...pose},local:unproject(p.x-o.x,p.y-o.y),
          moved:false,vx:0,vy:0,time:e.timeStamp};
    velocity=zero();animate();
  };
  card.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const p=point(e);
    if(!drag.moved&&hypot(p.x-drag.start.x,p.y-drag.start.y)*scale<4)return;
    const seconds=max(.008,(e.timeStamp-drag.time)/1000);
    for(const key of ['x','y']){
      const v='v'+key;
      drag[v]=.32*drag[v]+.68*clamp((p[key]-drag[key])/seconds,-2400,2400);
      drag[key]=p[key];
    }
    drag.time=e.timeStamp;drag.moved=true;
    placeGrip();animate();
  };
  function flip(){
    flipped=!flipped;
    card.setAttribute('aria-label',flipped?'我写代码，也写故事。点击查看正面':'Havana，软件工程，点击翻面');
    if(!motion.matches)velocity.roll+=flipped?-.5:.5;
    animate();
  }
  function drop(e){
    if(!drag||drag.id!==e.pointerId)return;
    const released=e.type==='pointerup';
    const tap=released&&!drag.moved;
    if(released&&drag.moved&&!motion.matches){
      velocity.x=clamp(drag.vx,-1400,1400);velocity.y=clamp(drag.vy,-1100,1100);
      velocity.roll=clamp(velocity.roll-drag.vx*.001,-4,4);
      velocity.pitch=clamp(velocity.pitch-drag.vy*.0018,-5,5);
      velocity.yaw=clamp(velocity.yaw+drag.vx*.001,-4,4);
    }
    drag=null;
    if(tap)flip();else animate();
  }
  card.onpointerup=card.onpointercancel=card.onlostpointercapture=drop;
  card.onclick=e=>{if(!e.detail&&!drag)flip()};
  card.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key)||drag)return;
    e.preventDefault();
    if(e.key==='Home'){pose=state();velocity=zero();if(flipped)flip()}
    else if(!motion.matches)velocity.x=e.key==='ArrowLeft'?-1100:1100;
    animate();
  };

  // Render the same artwork, woven band and metal fastener at export resolution.
  let posterPromise,messageTimer;
  function notify(text){
    clearTimeout(messageTimer);status.textContent=text;
    messageTimer=setTimeout(()=>status.textContent='',2600);
  }
  function poster(){
    if(posterPromise)return posterPromise;
    posterPromise=prepareArt().then(()=>new Promise((resolve,reject)=>{
      const sheet=document.createElement('canvas');
      sheet.width=1200;sheet.height=1600;
      const c=sheet.getContext('2d');c.scale(2.5,2.5);
      paintGrid(c,480,640);
      c.translate(240,0);
      drawLanyard(c,0,-38,0,106,1.08,0);
      c.shadowColor='#13204742';c.shadowBlur=75;c.shadowOffsetY=38;
      const printFace=document.createElement('canvas');
      paintFace(printFace,false,3);
      c.drawImage(printFace,-138.24,119,276.48,442.8);
      c.shadowColor='transparent';c.fillStyle='#30303c';c.textAlign='center';
      c.font='600 16px '+family;c.fillText('我写代码，也写故事。',0,604);
      sheet.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG export failed')),'image/png');
    })).catch(error=>{posterPromise=null;throw error});
    return posterPromise;
  }
  get('#pass-save').onclick=async()=>{
    try{
      const blob=await poster(),a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download='Havana-工牌.png';
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      notify('已生成工卡海报');
    }catch{notify('海报生成失败，请重试')}
  };
  get('#pass-share').onclick=async()=>{
    try{
      const blob=await poster();
      const files=[new File([blob],'Havana.png',{type:blob.type})];
      if(navigator.canShare?.({files})&&navigator.share){
        await navigator.share({files,title:'Havana Word！'});
      }else if(window.ClipboardItem&&navigator.clipboard?.write){
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
        notify('工卡图片已复制，可直接粘贴分享');
      }else notify('当前浏览器不支持分享，请先保存海报');
    }catch(error){
      if(error.name!=='AbortError')notify('分享不可用，请先保存海报');
    }
  };

  const opener=document.querySelector('#badge-open');
  let warmed=false;
  function warm(){
    if(warmed)return;
    warmed=true;
    prepareArt();
    links??=buildLinks();
    window.PassGlassEngine?.getGlassEngine();
  }
  opener.addEventListener('pointerenter',prepareArt);
  opener.addEventListener('focus',prepareArt);
  if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:1600});
  else setTimeout(warm,700);
  let glassFrame;
  opener.onclick=()=>{
    if(dialog.open)return;
    pose=state();velocity=zero();flipped=false;drag=null;
    card.setAttribute('aria-label','Havana，软件工程，点击翻面');
    if(!motion.matches){pose.x=42;pose.y=195;pose.roll=-.19;pose.yaw=-.26;velocity.y=440}
    dialog.showModal();layout();animate();prepareArt();
    glassFrame=requestAnimationFrame(()=>{
      glassFrame=requestAnimationFrame(()=>{if(dialog.open)mountGlass()});
    });
  };
  get('.pass-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);frame=0;drag=null;
    clearTimeout(messageTimer);status.textContent='';
    strap.width=strap.height=1;
    cancelAnimationFrame(glassFrame);
    removeGlass?.();
  });
  window.addEventListener('resize',layout);
  motion.addEventListener('change',()=>{if(dialog.open)animate()});
})();

