const hero=document.querySelector('#home');
const canvas=hero.querySelector('canvas'), ctx=canvas.getContext('2d');
const weather=document.querySelector('#weather'), umbrella=document.querySelector('#umbrella');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let ink='#111211';
const red='#ef432b', blue='#4679d5';
let w,h,floor,x,target,mask,mist,drops,unit,step=0,open=true,rain=true;
const rand=n=>Math.floor(Math.random()*n);
const splashes=[];
const ripples=[];
const level=document.querySelector('#rain-size');
const tones=['#42759e','#468a91','#737da8'];
let sprites,windTime=0;
// Cache tapered streaks with a translucent tail and a glint at the leading edge.
function streak(color){
  const tile=document.createElement('canvas');
  tile.width=24;tile.height=144;
  const c=tile.getContext('2d');
  const g=c.createLinearGradient(0,0,0,144);
  g.addColorStop(0,color+'00');
  g.addColorStop(.85,color+'cf');
  g.addColorStop(1,color);
  c.fillStyle=g;
  c.beginPath();c.moveTo(12,0);c.lineTo(21,131);
  c.arc(12,131,9,0,Math.PI);c.fill();
  const lens=c.createRadialGradient(15,135,1,12,130,11);
  lens.addColorStop(0,'#ffffffeb');lens.addColorStop(.48,color+'ad');
  lens.addColorStop(.84,'#233f55cc');lens.addColorStop(1,'#ffffffc0');
  c.fillStyle=lens;c.beginPath();c.ellipse(12,130,10,13,0,0,Math.PI*2);c.fill();
  c.fillStyle='#ffffffef';
  c.beginPath();c.ellipse(9,129,3,6,0,0,Math.PI*2);c.fill();
  return tile;
}
const modePicker=document.querySelector('#weather-mode');
const intensityLabel=document.querySelector('label[for="rain-size"]');
const special=()=>['hail','snow','dust'].includes(modePicker.value);
let choosing=false;
function describeWeather(){
  const mode=modePicker.value;
  level.dataset.mode=mode;
  const label=({snow:'Snow intensity',hail:'Hail intensity',dust:'Wind intensity'})[mode]||'Rain intensity';
  intensityLabel.textContent=label;
  level.setAttribute('aria-label',label);
}
describeWeather();
modePicker.onchange=()=>{
  const mode=modePicker.value;
  choosing=true;
  if(mode==='auto')homeSky.reset();
  level.value=mode==='sun'?0:mode==='auto'?50:level.valueAsNumber||50;
  open=!['sun','dust'].includes(mode);
  splashes.length=ripples.length=0;
  weatherFX.reset();
  level.dispatchEvent(new Event('input'));
  choosing=false;
  update();
};
function setDensity(){
  const count=Math.min(1400,Math.round(w*h*unit*unit/2300*level.valueAsNumber/50));
  if(drops.length>count)drops.length=count;
  while(drops.length<count){
    const depth=Math.random()**1.6;
    drops.push({a:Math.random()*w,b:Math.random()*(h-lake.depth),v:(305+depth*510)/unit,
      tone:rand(5)<3?0:1+rand(2),len:(9+depth*12+rand(5))/unit,
      width:(1.1+depth**3*3.3)/unit,fraction:Math.random(),alpha:.28+depth*.6});
  }
  if(!count){ripples.length=0;splashes.length=0}
}
level.oninput=()=>{
  if(!choosing&&!homeSky.internal&&!special())modePicker.value=level.valueAsNumber?'rain':'sun';
  describeWeather();
  level.parentElement.style.setProperty('--pos',level.valueAsNumber/100);
  document.querySelector('.rain-level output').value=level.value;
  level.setAttribute('aria-valuetext',level.value+'%');
  setDensity();
  if(rain!==(level.valueAsNumber>0)){rain=level.valueAsNumber>0;open=rain&&modePicker.value!=='dust';update()}else if(!homeSky.internal)draw(0);
};
// Rasterize each visible glyph at its DOM position, including wrapped lines.
function buildMask(){
  const bounds=hero.getBoundingClientRect();
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const pen=layer.getContext('2d');
  pen.scale(w/bounds.width,h/bounds.height);
  const range=document.createRange();
  for(const el of hero.querySelectorAll('h1,p,#umbrella')){
    const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(nodes.nextNode()){
      const node=nodes.currentNode;
      const style=getComputedStyle(node.parentElement);
      pen.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
      for(let i=0;i<node.length;i++){
        const ch=node.data[i];
        if(!ch.trim())continue;
        range.setStart(node,i);
        range.setEnd(node,i+1);
        const r=range.getBoundingClientRect();
        const m=pen.measureText(ch);
        const baseline=r.top-bounds.top+(r.height+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2;
        pen.fillText(ch,r.left-bounds.left,baseline);
      }
    }
  }
  for(const el of hero.querySelectorAll('nav>*')){
    const r=el.getBoundingClientRect();
    pen.beginPath();
    pen.roundRect(r.left-bounds.left,r.top-bounds.top,r.width,r.height,r.height/2);
    pen.fill();
  }
  const rgba=pen.getImageData(0,0,w,h).data;
  mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++)mask[i]=rgba[4*i+3]>38;
  splashes.length=0;
}
function bounce(a,b,speed,tone,base){
  for(const side of [-1,1]){
    splashes.push({base,tone,a,b:b-1,vx:side*(18+rand(75))/unit,
      vy:-(speed*.16+rand(55)/unit),age:0});
  }
}
function drawSplashes(dt){
  for(let i=splashes.length-1;i>=0;i--){
    const s=splashes[i];
    s.age+=dt;
    s.a+=s.vx*dt;
    s.vy+=1050*dt/unit;
    s.b+=s.vy*dt;
    if(s.age>.42||s.b>=s.base||(s.vy>0&&mask[Math.floor(s.b)*w+Math.floor(s.a)])){
      splashes.splice(i,1);continue;
    }
    ctx.globalAlpha=.85*(1-s.age/.42);
    ctx.fillStyle=tones[s.tone];
    ctx.beginPath();
    ctx.ellipse(s.a,s.b,1/unit,(1+Math.abs(s.vy)*unit*.007)/unit,Math.atan2(-s.vx,s.vy),0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha=1;

}
function resize(){
  weatherFX.reset();
  unit=hero.clientWidth<650?2:3;
  w=Math.round(hero.clientWidth/unit);
  h=Math.round(hero.clientHeight/unit);
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(hero.clientWidth*ratio);
  canvas.height=Math.round(hero.clientHeight*ratio);
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  floor=h-Math.round(62/unit);
  x=target=Math.floor(w/2);
  buildMask();
  ripples.length=0;
  mist=ctx.createLinearGradient(0,0,0,h*.32);
  mist.addColorStop(0,'#698eaf2b');
  mist.addColorStop(1,'#698eaf00');
  sprites=tones.map(streak);lake.resize();
  drops=[];setDensity();
  draw(0);
}
function walker(moving,ctx=canvas.getContext("2d"),a=Math.round(x),b=floor){
  const stride=moving?Math.round(Math.sin(step)*2):0;
  const block=(u,v,l,k,c=ink)=>{ctx.fillStyle=c;ctx.fillRect(a+u,b+v,l,k)};
  block(-4-stride,-5,3,5);block(1+stride,-5,3,5);
  block(-5-stride,-1,4,1);block(1+stride,-1,4,1);
  block(-5,-13,10,9,blue);block(-4,-14,8,2,blue);
  block(-6,-12,2,6);block(4,-12,4,2);
  block(-4,-20,8,7);block(-3,-21,6,1);
  block(-2,-18,6,4,'#ffdab7');block(2,-18,1,2,'#111211');
  block(-5,-14,10,2,red);block(-8,-13,4,2,red);
  if(open){
    block(7,-26,1,18);block(5,-9,3,1);
    block(1,-34,1,3);
    const canopy=ctx.createLinearGradient(a-16,b-24,a+18,b-24);
    canopy.addColorStop(0,'#c93424');canopy.addColorStop(.42,'#ff6747');canopy.addColorStop(1,'#cc3023');
    ctx.fillStyle=canopy;
    ctx.beginPath();
    ctx.ellipse(a+1,b-24,17,9,0,Math.PI,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle='#ffb8a5';ctx.lineWidth=.7;
    ctx.beginPath();ctx.ellipse(a+1,b-24,15,7,0,Math.PI*1.18,Math.PI*1.39);ctx.stroke();
  }else{block(7,-11,1,11);block(6,-9,3,7,red)}
}
function draw(dt){
  ctx.clearRect(0,0,w,h);
  const delta=target-x;
  x+=Math.sign(delta)*Math.min(Math.abs(delta),dt*80);
  step+=dt*14;
  const effect=rain&&special();
  lake.advance(dt,effect?-1:level.valueAsNumber);
  homeSky.paint(ctx,w,h,dt,effect?50:level.valueAsNumber);
  if(effect){
    weatherFX.paint(ctx,modePicker.value,dt,level.valueAsNumber/50,mask);
    walker(Math.abs(delta)>1);
    return;
  }
  for(let i=ripples.length-1;i>=0;i--){
    ripples[i].age+=dt;
    if(ripples[i].age>=.7)ripples.splice(i,1);
  }
  if(dt&&Math.abs(delta)>1&&Math.floor(step/Math.PI)!==Math.floor((step-dt*14)/Math.PI)){
    ripples.push({a:x,b:floor,age:0});
  }
  lake.draw(dt,Math.abs(delta)>1);
  if(rain){
    windTime+=dt;
    const slope=.087+.035*Math.sin(windTime*.8);
    ctx.fillStyle=mist;ctx.fillRect(0,0,w,h*.32);
    ctx.save();
    ctx.transform(1,0,slope,1,0,0);
    for(const d of drops){
      const start=d.b;
      d.b+=dt*d.v;
      d.a+=dt*d.v*slope;
      if(d.a>=w)d.a-=w;
      const dx=d.a-x-1,landing=lake.landing(d.fraction);
      const cap=open&&Math.abs(dx)<17?floor-25-Math.sqrt(289-dx*dx)*.45:landing;
      let hit=-1;
      for(let row=Math.floor(start);row<=d.b&&row<cap;row++){
        const col=Math.floor(d.a-(d.b-row)*slope);
        if(col>=0&&mask[row*w+col]){hit=row;break}
      }
      if(hit>=0||d.b>=cap){
        const y=hit>=0?hit:cap;
        const a=d.a-(d.b-y)*slope;
        if(dt){
          if(y!==landing||Math.random()<.45)bounce(a,y,d.v,d.tone,y);
          if(y===landing)ripples.push({a,b:y,age:0,tone:d.tone});
        }
        d.b=0;d.a=Math.random()*w;continue;
      }
      ctx.globalAlpha=d.alpha;
      ctx.drawImage(sprites[d.tone],d.a-d.b*slope-d.width/2,d.b-d.len,d.width,d.len);
    }
    ctx.restore();
  }
  ctx.fillStyle='#1a304850';ctx.beginPath();ctx.ellipse(x,floor,13,1.2,0,0,Math.PI*2);ctx.fill();
  walker(Math.abs(delta)>1);
  if(rain)drawSplashes(dt)
}
function update(){
  umbrella.setAttribute('aria-pressed',String(open));
  umbrella.querySelector('span').textContent=open?'雨伞已打开，点击收起':'雨伞已收起，点击撑开';
  buildMask();
  draw(0);
}
document.addEventListener("themechange",()=>{
  ink=document.documentElement.dataset.theme==="dark"?"#e2e6ec":"#111211";
  lake.resize();buildMask();draw(0);
});
let savedLevel=50;
function toggleRain(){
  if(rain)savedLevel=level.valueAsNumber;
  level.value=rain?0:savedLevel;
  level.dispatchEvent(new Event('input'));
};
umbrella.onclick=()=>{open=!open;update()};
const quickMenu=document.querySelector('#quick-menu');
function placeMenu(){
  if(!quickMenu.matches(':popover-open'))return;
  const r=weather.getBoundingClientRect(),height=innerHeight;
  if(r.bottom<0||r.top>height){quickMenu.hidePopover();return}
  const cx=r.left+r.width/2,cy=r.top+r.height/2;
  quickMenu.style.maxHeight=(height-24)+'px';
  const left=Math.max(12,Math.min(innerWidth-quickMenu.offsetWidth-12,cx-quickMenu.offsetWidth/2));
  const top=Math.max(12,Math.min(height-quickMenu.offsetHeight-12,cy-quickMenu.offsetHeight/2));
  quickMenu.style.left=left+'px';
  quickMenu.style.top=top+'px';
  quickMenu.style.transformOrigin=(cx-left)+'px '+(cy-top)+'px';
}
quickMenu.addEventListener('beforetoggle',e=>{
  if(e.newState==='open')requestAnimationFrame(placeMenu);
});
quickMenu.addEventListener('toggle',()=>{
  if(!quickMenu.matches(':popover-open'))return;
  placeMenu();
  quickMenu.scrollTop=0;
  if(weather.matches(':focus-visible'))modePicker.focus({preventScroll:true});
});
quickMenu.addEventListener('click',event=>{
  if(event.target.closest('a'))quickMenu.hidePopover();
});
window.addEventListener('resize',placeMenu);
window.addEventListener('scroll',placeMenu,{passive:true});
function move(a){
  target=Math.max(18,Math.min(w-18,a));
  if(reduced.matches){x=target;draw(0)}
}
function point(e){
  if(e.target.closest('button,a,.rain-level') || (e.buttons && !getSelection().isCollapsed))return;
  move((e.clientX-hero.getBoundingClientRect().left)*w/hero.clientWidth);
}
hero.onpointermove=point;
hero.onpointerdown=e=>{
  if(e.target.closest('button,a,h1,p,.rain-level'))return;
  const r=hero.getBoundingClientRect();
  if(Math.abs((e.clientX-r.left)*w/r.width-x)<17&&Math.abs((e.clientY-r.top)*h/r.height-floor+16)<18)umbrella.click();
  else point(e);
};
window.addEventListener('keydown',e=>{
  if(e.target===modePicker||e.target===level||document.querySelector('dialog[open]'))return;
  if(e.defaultPrevented||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||hero.getBoundingClientRect().bottom<innerHeight*.5)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(target+(e.key==='ArrowLeft'?-22:22))}
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();umbrella.click()}
  if(e.key.toLowerCase()==='r')toggleRain();
});
new ResizeObserver(resize).observe(hero);
resize();
document.fonts.ready.then(()=>{buildMask();draw(0)});
let last=0,visible=true;
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(hero);
function frame(now){
  if(visible&&!reduced.matches&&now-last>29){
    const dt=Math.min(.06,(now-last)/1000);
    homeSky.advance(dt,level);
    draw(dt);last=now;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Trigger once per block. Without animation support all text remains visible.
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target: block, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(block);
      block.classList.add('arrived');
    }
  });
  document.querySelectorAll('.chapter, .page article, #skills dt, #education li')
    .forEach(block => reveal.observe(block));
}

// Accent individual milestones on long sections, without moving the paragraphs.
if (!reduced.matches) {
  const milestones = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('lit');
      milestones.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('#experience h4, #life h3, .page time')
    .forEach(el=>milestones.observe(el));
}

const sourceNote=document.querySelector('#source-note');
document.querySelector('#source-open').onclick=()=>{
  sourceNote.showModal();
  sourceNote.querySelector('.source-text').scrollTop=0;
};
sourceNote.querySelector('button').onclick=()=>sourceNote.close();
sourceNote.addEventListener('click',e=>{
  if(e.target!==sourceNote)return;
  const r=sourceNote.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sourceNote.close();
});
