const hero=document.querySelector('#home');
const canvas=hero.querySelector('canvas'), ctx=canvas.getContext('2d');
const weather=document.querySelector('#weather');
const battle=createBattle();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,floor,mask,drops,unit,rain=true;
const rand=n=>Math.floor(Math.random()*n);
const splashes=[];

const level=document.querySelector('#rain-size');
const tones=['#ef476f','#ff7145','#efa51f','#9ab928','#2ab878','#00b6ae','#15a9e0','#4078ee','#6b54dc','#b84be1','#ec55ae','#dc4646'];
const moonTones=['#ff809b','#ffa67f','#ffdb68','#ccf775','#71f7ac','#50efdc','#72dcff','#8fb1ff','#bb9aff','#e783ff','#ff8bda','#ff7878'];
let sprites;
function meteorSprite(color){
  const tile=document.createElement('canvas');
  tile.width=416;tile.height=96;
  const c=tile.getContext('2d');
  c.translate(368,48);
  const trail=c.createLinearGradient(-366,0,0,0);
  trail.addColorStop(0,color+'00');trail.addColorStop(.65,color+'69');trail.addColorStop(1,color);
  c.fillStyle=trail;
  for(const r of [9,3]){
    c.globalAlpha=r===9?.16:1;
    c.beginPath();c.moveTo(-366,0);c.lineTo(0,-r);c.lineTo(0,r);c.fill();
  }
  c.globalAlpha=1;
  const halo=c.createRadialGradient(0,0,0,0,0,44);
  halo.addColorStop(0,'white');halo.addColorStop(.15,color+'dd');halo.addColorStop(1,color+'00');
  c.fillStyle=halo;c.fillRect(-44,-44,88,88);
  c.fillStyle=color;
  c.beginPath();c.moveTo(-54,0);
  c.bezierCurveTo(-29,-4,-14,-20,0,-20);
  c.arc(0,0,20,-Math.PI/2,Math.PI/2);
  c.bezierCurveTo(-14,20,-29,4,-54,0);c.fill();
  c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(-5,10,8,3,.28,0,Math.PI*2);c.fill();
  return tile;
}
function seedMeteor(d,initial=false){
  const near=Math.random()**1.6, speed=(205+near*310)/unit;
  const offset=initial?Math.random()*h:-Math.random()*speed*.24;
  Object.assign(d,{a:Math.random()*w,b:offset,v:speed,len:(37+near*40)/unit,
    tone:rand(tones.length),alpha:.62+.38*near,dist:offset,span:h});
}
const modePicker=document.querySelector('#weather-mode');
const skySwitch=document.querySelector('#sky-switch');
skySwitch.checked=false;
modePicker.value='rain';
skySwitch.onchange=()=>draw(0);
const intensityLabel=document.querySelector('label[for="rain-size"]');
const special=()=>['hail','snow','dust'].includes(modePicker.value);
let choosing=false;
function describeWeather(){
  const mode=modePicker.value;
  level.dataset.mode=mode;
  const label=({snow:'Snow intensity',hail:'Hail intensity',dust:'Wind intensity'})[mode]||'Rain density';
  intensityLabel.textContent=label;
  level.setAttribute('aria-label',label);
}
describeWeather();
modePicker.onchange=()=>{
  const mode=modePicker.value;
  choosing=true;
  if(mode==='auto')homeSky.reset();
  level.value=mode==='sun'?0:mode==='auto'?50:level.valueAsNumber||50;

  weatherFX.reset();
  level.dispatchEvent(new Event('input'));
  choosing=false;
  update();
};
function setDensity(){
  const count=Math.round(Math.min(100,Math.max(30,w*h*unit*unit/13000))*level.valueAsNumber/50);
  if(drops.length>count)drops.length=count;
  while(drops.length<count){const d={};seedMeteor(d,true);drops.push(d)}
}
level.oninput=()=>{
  if(!choosing&&!homeSky.internal&&!special())modePicker.value=level.valueAsNumber?'rain':'sun';
  describeWeather();
  level.parentElement.style.setProperty('--pos',level.valueAsNumber/100);
  document.querySelector('.rain-level output').value=level.value;
  level.setAttribute('aria-valuetext',level.value+'%');
  setDensity();
  if(rain!==(level.valueAsNumber>0)){rain=level.valueAsNumber>0;update()}else if(!homeSky.internal)draw(0);
};
// Rasterize each visible glyph at its DOM position, including wrapped lines.
function buildMask(){
  const bounds=hero.getBoundingClientRect();
  const layer=document.createElement('canvas');
  layer.width=w;layer.height=h;
  const pen=layer.getContext('2d');
  pen.scale(w/bounds.width,h/bounds.height);
  const range=document.createRange();
  for(const el of hero.querySelectorAll('h1,p')){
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
    ctx.fillStyle=(document.documentElement.dataset.theme==="dark"?moonTones:tones)[s.tone];
    ctx.beginPath();
    const r=(1-s.age/.42)*3.7/unit;
    for(let j=0;j<8;j++){
      const q=j*Math.PI/4,rad=j%2?r*.28:r;
      ctx.lineTo(s.a+rad*Math.cos(q),s.b+rad*Math.sin(q));
    }
    ctx.fill();
  }
  ctx.globalAlpha=1;

}
function resize(){
  weatherFX.reset();
  unit=hero.clientWidth<650?2:3;
  w=Math.round(hero.clientWidth/unit);
  h=Math.round(hero.clientHeight/unit);
  const ratio=Math.min(devicePixelRatio,window.compactHome?1.5:2);
  canvas.width=Math.round(hero.clientWidth*ratio);
  canvas.height=Math.round(hero.clientHeight*ratio);
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  floor=h-Math.round(62/unit);
  
  buildMask();

  sprites=[tones.map(meteorSprite),moonTones.map(meteorSprite)];
  drops=[];setDensity();
  draw(0);
}
function draw(dt){
  ctx.clearRect(0,0,w,h);
  const effect=rain&&special();

  if(skySwitch.checked)homeSky.paint(ctx,w,h,dt,effect?50:level.valueAsNumber);
  battle.draw(dt);
  if(effect){
    weatherFX.paint(ctx,modePicker.value,dt,level.valueAsNumber/50,mask);
    return;
  }
  if(rain){

    const atlas=sprites[document.documentElement.dataset.theme==='dark'?1:0];
    for(const d of drops){
      const delta=dt*d.v,steps=Math.ceil(delta);
      let hit=false;
      for(let j=0;j<steps;j++){
        const step=delta/steps;
        d.b+=step;d.dist+=step;
        if(d.dist<0)continue;
        const x=Math.floor(d.a),y=Math.floor(d.b);
        if(x>=0&&x<w&&y>=0&&y<h&&(mask[y*w+x]||battle.hit(x,y))){
          bounce(d.a,d.b,d.v,d.tone,d.b);hit=true;break;
        }
      }
      if(hit||d.dist>=d.span){seedMeteor(d);continue}
      if(d.dist<0)continue;
      const k=d.len/368;
      ctx.save();ctx.translate(d.a,d.b);ctx.rotate(Math.PI/2);
      ctx.globalAlpha=d.alpha*Math.min(1,d.dist*unit/35,(d.span-d.dist)*unit/48);
      ctx.drawImage(atlas[d.tone],-368*k,-48*k,416*k,96*k);
      ctx.restore();
    }
  }
  if(rain)drawSplashes(dt);
}
function update(){
  buildMask();
  draw(0);
}
document.addEventListener("themechange",()=>{
  buildMask();draw(0);
});
let savedLevel=50;
function toggleRain(){
  if(rain)savedLevel=level.valueAsNumber;
  level.value=rain?0:savedLevel;
  level.dispatchEvent(new Event('input'));
};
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
window.addEventListener('keydown',e=>{
  if(e.target===modePicker||e.target===level||document.querySelector('dialog[open]'))return;
  if(e.defaultPrevented||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||hero.getBoundingClientRect().bottom<innerHeight*.5)return;
  if(e.key.toLowerCase()==='r')toggleRain();
});
new ResizeObserver(resize).observe(hero);
resize();
reduced.addEventListener('change',()=>draw(0));
document.fonts.ready.then(()=>{buildMask();draw(0)});
let last=0,visible=true;
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(hero);
function frame(now){
  if(visible&&!document.hidden&&!reduced.matches&&now-last>=15){
    const dt=Math.min(.05,(now-last)/1000);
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
