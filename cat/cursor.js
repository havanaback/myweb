(() => {
  'use strict';
  const root = document.documentElement;
  const allowed = matchMedia('(any-pointer:fine) and (any-hover:hover) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  const host = document.createElement('div');
  host.id = 'kitten-trail';
  host.hidden = true;
  host.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const dot = document.createElement('i');
  host.append(canvas, dot);
  const ctx = canvas.getContext('2d');
  const ink = document.createElement('canvas').getContext('2d');
  const mask = document.createElement('canvas').getContext('2d');
  if (!ctx || !ink || !mask) return;
  document.body.append(host);
  const toggle = document.getElementById('cat-switch');
  const key = 'havana-cat-cursor';
  try { toggle.checked = localStorage.getItem(key) !== 'off'; } catch {}
  toggle.addEventListener('change', () => {
    hide();
    try { localStorage.setItem(key, toggle.checked ? 'on' : 'off'); } catch {}
  });
  const size = .78;
  const width = 180, height = 154, ox = 90, oy = 119;
  const black = '#050505', gold = '#ffc500', seam = '#444';
  const { sin, cos, PI, abs, hypot } = Math;
  const clamp = n => Math.min(1, Math.max(0, n));
  function ease(n) { n = clamp(n); return n*n*(3-2*n); }
  function resize() {
    const ratio = 2;
    for (const c of [ink,mask,ctx]) {
      c.canvas.width = width * ratio;
      c.canvas.height = height * ratio;
      c.setTransform(ratio,0,0,ratio,ox*ratio,oy*ratio);
      c.lineCap = c.lineJoin = 'round';
    }
  }
  resize();
  function oval(x,y,rx,ry,angle=0) {
    ink.beginPath();
    ink.ellipse(x,y,rx,ry,angle,0,2*PI);
    ink.fillStyle = black;
    ink.fill();
  }
  function stroke(path, color, size) {
    ink.strokeStyle = color;
    ink.lineWidth = size;
    ink.stroke(new Path2D(path));
  }
  function limb(x,y,kx,ky,px,py,w) {
    ink.strokeStyle = black;
    ink.lineWidth = w;
    ink.beginPath();
    ink.moveTo(x,y);
    ink.quadraticCurveTo(kx,ky,px,py);
    ink.stroke();
    oval(px,py,w*.53,w*.46);
  }
  function face(x,y,side,front,sleep,blink,roll) {
    ink.save();
    ink.translate(x,y);
    ink.rotate(roll);
    if (side < 0) ink.scale(-1,1);
    const profile = abs(side)*(1-sleep*.46);
    const far = 12 - 9 * profile**5;
    const near = -11 + 9 * profile**6;
    ink.beginPath();
    ink.moveTo(-19,0);
    ink.bezierCurveTo(-19,-9,near-4,-26,near,-26);
    ink.bezierCurveTo(near+3,-26,-5,-15,-1,-15);
    ink.bezierCurveTo(3,-15,far-4,-27,far,-27);
    ink.bezierCurveTo(far+4,-27,19,-8,19,0);
    ink.bezierCurveTo(19,11,11,16,0,16);
    ink.bezierCurveTo(-12,16,-19,10,-19,0);
    ink.fillStyle = black;
    ink.fill();
    if(front > -.15) {
      stroke('M-18.8 0 Q-18 10 -9 13.5',seam,.65);
      for (const sign of [-1,1]) {
        const turn = Math.atan2(profile,front+sleep*.44)+sign*.45;
        const visible = cos(turn);
        if (visible < -.04) continue;
        const cx = 17*sin(turn), cy = 4 + 2*front;
        const w = 4*Math.sqrt(Math.max(.05,visible));
        ink.beginPath();
        if(sleep > .55 || blink > .86) {
          ink.moveTo(cx-w,cy);
          ink.quadraticCurveTo(cx,cy+4,cx+w,cy);
        } else {
          ink.ellipse(cx,cy,w,4.05*(1-blink),0,0,2*PI);
        }
        ink.strokeStyle = gold;
        ink.lineWidth = 1.25;
        ink.stroke();
      }
    }
    ink.restore();
  }
  // Project the hips, shoulders and paws onto a slightly tilted ground plane.
  function drawCat(time,side,front,run,stride,sit,sleep,tap) {
    const catX=x, catY=y;
    const wave = sin(stride), reach = cos(stride);
    const strideLift = run*(3+4*Math.max(0,wave));
    const length = 16+run*6-sleep*4;
    const hipX = -side*length, chestX = side*length;
    const hipY = -front*8, chestY = front*8;
    const hip = hipY-24-strideLift+sit*12+sleep*7;
    const chest = chestY-25-strideLift+sleep*13+tap*4;
    const swing = 7*sin(time*3)+2*sin(time*6);
    const tx = hipX-side*8, ty = hip-6;
    const tipX = tx + swing*(1-sleep) - side*(6+34*run+36*sit-35*sleep);
    const tipY = ty - 51 + 43*run + 45*sit + 12*sleep;
    if (sleep < .98) {
      // Taper along the curve, even when the tail swings nearly horizontal.
      let a=tx,b=ty;
      for(let i=1;i<=14;i++) {
        const t=i/14,u=1-t;
        const px=tx*u*u*u+3*t*u*u*(tx-side*11)+3*t*t*u*(tipX-side*4)+t*t*t*tipX;
        const py=ty*u*u*u+3*t*u*u*(ty-19+sit*24)+3*t*t*u*(tipY+12)+t*t*t*tipY;
        ink.beginPath();
        ink.moveTo(a,b);
        ink.lineTo(px,py);
        ink.lineWidth=9-5.8*t;
        ink.strokeStyle=black;
        ink.stroke();
        a=px; b=py;
      }
    }
    if(front < 0) face(chestX, chest-21,side,front,0,0,-side*.14);
    for (const end of [-1,1]) {
      const x = end===1 ? chestX : hipX;
      const y = end===1 ? chest : hip;
      for (const leg of [-1,1]) {
        const phase = end*reach*.96+leg*wave*.35;
        const step = run*(phase*16+end*3);
        const px = x + leg*front*9 + side*(step+end*1.7+tap*(end===1 ? 7 : 0));
        const py = end*front*8 - leg*side*3 - 5 - run*(4+4*wave*leg) - strideLift*.45;
        if (sleep>.7) continue;
        if (end===1 && leg===1 && strike>0) {
          const hitX=Math.max(-44,Math.min(44,(mx-catX)/size));
          const hitY=Math.max(-24,Math.min(18,(my-catY)/size));
          const lift=ease(strike/.28)*(1-ease((strike-.28)/.24));
          const land=ease((strike-.28)/.24)*(1-ease((strike-.7)/.3));
          const pawX=px+(x+30-px)*lift+(hitX-px)*land;
          const pawY=py+(-42-py)*lift+(hitY-py)*land;
          limb(x,y, pawX+6,(y+pawY)*.5+5,pawX,pawY,11);
          continue;
        }
        limb(x+leg*front*6,y+3, x+leg*front*9+side*(step*.5-end*4),y+13,
          px, py+tap*(end===1?4:0),11);
      }
    }
    limb(hipX,hip,(hipX+chestX)/2,(hip+chest)/2-3, chestX,chest,27);
    oval(hipX,hip,16+sleep*5,16);
    oval(chestX,chest,15,16);
    if(sleep>.7) {
      oval(2, -1, 24, 9);
      stroke('M-4 -4 Q8 5 23 -2',seam,.7);
    }
    if(front<-.45) {
      stroke('M-4 -22 Q0 -32 -2 -57 Q0 -63 2 -57 Q1 -34 5 -23','#333',.8);
      limb(0,-22,0,-36,0,-55,5);
    }
    if(front>=0) {
      const blink = Math.max(0,1-abs((time%3.2)-2.7)/.1);
      face(chestX+side*(3+sleep*3),chest-19+sleep*17+tap*3,side,front,sleep,blink,
        -side*(.14+.08*run)-sleep*.35);
    }
  }
  function render(time,side,front,run,sit,sleep,tap) {
    for (const c of [ctx,mask,ink]) c.clearRect(-ox,-oy,width,height);
    drawCat(time,side,front,run,stride,sit,sleep,tap);
    ctx.save();
    ctx.translate(6,1);
    ctx.scale(30+abs(side)*18,9+abs(front)*6);
    const shade = ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(0,0,0,.22)');
    shade.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=shade;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    // Outline the complete silhouette, with no white lines between joints.
    mask.drawImage(ink.canvas,-ox,-oy,width,height);
    mask.globalCompositeOperation='source-in';
    mask.fillStyle='#fff';
    mask.fillRect(-ox,-oy,width,height);
    mask.globalCompositeOperation='source-over';
    for (let i=0;i<12;i++) {
      const a = i*PI/6;
      ctx.drawImage(mask.canvas,-ox+2.45*cos(a),-oy+2.45*sin(a),width,height);
    }
    ctx.drawImage(ink.canvas,-ox,-oy,width,height);
    if(sleep>.7) {
      ctx.save();
      ctx.font='bold 12px system-ui';
      ctx.fillStyle='#373737';
      for(let i=0;i<3;i++) {
        const u = (time*.52+i/3)%1;
        ctx.globalAlpha = Math.sin(PI*u)*(sleep-.7)/.3;
        ctx.fillText('z',6+u*13,-37-u*29);
      }
      ctx.restore();
    }
    canvas.style.transform = 'translate3d('+Math.round(x-ox)+'px,'+Math.round(y-oy)+'px,0) scale('+size+')';
  }

  let x=0,y=0,mx=0,my=0,angle=-.72,heading=angle,stride=0,run=0;
  let strike=0;
  let last=0,moved=0,tapped=-1000,frame=0,timer=0,sit=0,sleep=0;
  function schedule() {
    clearTimeout(timer);
    if (!frame) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));
    last=now;
    const idle=(now-moved)/1000;
    const blend=1-Math.exp(-dt*24);
    sit+=(ease((idle-1.75)/.6)-sit)*blend;
    sleep+=(ease((idle-3.1)/.65)-sleep)*blend;
    const turn=ease((idle-1.06)/.88);
    const delta=Math.atan2(sin(-.94-heading),cos(-.94-heading));
    const aim=heading+delta*turn;
    angle+=Math.atan2(sin(aim-angle),cos(aim-angle))*(1-Math.exp(-dt*17));
    const side=sin(angle), front=cos(angle);
    const dx=mx-32*side*size-x,dy=my-(5+12*front-sleep*4)*size-y;
    const dist=hypot(dx,dy);
    const follow=1-Math.exp(-dt*(10+Math.min(2,dist/150)));
    x+=dx*follow;
    y+=dy*follow;
    run+=(ease(dist/115)-run)*(1-Math.exp(-dt*16));
    stride+=dt*(8+run*18);
    strike=clamp((now-tapped)/320);
    if(strike===1) strike=0;
    const tap=strike;
    render(now/1000,side,front,run,sit,sleep,sin(tap*PI));
    if (idle>4) timer=setTimeout(schedule,100);
    else schedule();
  }
  function hide() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame=0;
    host.hidden=true;
    root.classList.remove('kitten-active');
  }
  const desktop=document.querySelector('#desktop');
  let mouse;
  function move(e) {
    if(e.pointerType==='mouse')mouse={clientX:e.clientX,clientY:e.clientY,buttons:e.buttons,pointerType:'mouse'};
    else mouse=null;
    if(!toggle.checked || !allowed.matches || e.pointerType!=='mouse' || document.fullscreenElement ||
       (desktop && e.clientY<desktop.getBoundingClientRect().top) ||
       e.target.closest?.('input,textarea,select,#quick-menu,[contenteditable=true],dialog:modal')) {
      hide();
      return;
    }
    const now=performance.now();
    const dx=e.clientX-mx, dy=e.clientY-my;
    mx=e.clientX;
    my=e.clientY;
    if(host.hidden) {
      heading=angle=-.72;
      x=mx-32*size*sin(angle);
      y=my-(5+12*cos(angle))*size;
      last=now;
      run=sit=sleep=0;
      host.hidden=false;
      root.classList.add('kitten-active');
    } else if(dx || dy) {
      // Turn toward the target, not each individual mouse sample.
      const vx=mx-x,vy=(my-y-5)*1.65;
      if(hypot(vx,vy)>12) heading=Math.atan2(vx,vy);
    }
    moved=now;
    dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';
    if(e.type==='pointerdown') {
      tapped=now;
      dot.getAnimations().forEach(a=>a.cancel());
      dot.classList.remove('pat');
      void dot.offsetWidth;
      dot.classList.add('pat');
      dot.animate([
        {backgroundColor:'transparent',borderColor:'transparent'},
        {backgroundColor:'transparent',borderColor:'transparent'}
      ],{delay:145,duration:82});
      dot.animate([
        {boxShadow:'0 0 0 0 rgba(0,0,0,.24)',scale:'.8'},
        {boxShadow:'0 0 0 9px rgba(0,0,0,0)',scale:'1'}
      ],{duration:300,easing:'ease-out'});
    }
    host.classList.toggle('pressed',!!e.buttons);
    schedule();
  }
  for(const type of ['pointermove','pointerdown','pointerup']) {
    window.addEventListener(type,move,{capture:true,passive:true});
  }
  function refreshRegion(){
    if(!mouse||!desktop)return;
    const target=document.elementFromPoint(mouse.clientX,mouse.clientY);
    if(target&&host.hidden===(mouse.clientY>=desktop.getBoundingClientRect().top))move({...mouse,target});
  }
  window.addEventListener('scroll',refreshRegion,{passive:true});
  window.addEventListener('resize',refreshRegion);
  window.addEventListener('pointerout',e=>{ if(!e.relatedTarget){mouse=null;hide();} });
  window.addEventListener('pointercancel',hide);
  window.addEventListener('blur',()=>{mouse=null;hide()});
  window.addEventListener('pagehide',hide);
  document.addEventListener('visibilitychange',hide);
  document.addEventListener('fullscreenchange',hide);
  allowed.addEventListener('change',hide);
})();
