const hero=document.querySelector('#home');
const canvas=hero.querySelector('canvas'), ctx=canvas.getContext('2d');
const weather=document.querySelector('#weather'), umbrella=document.querySelector('#umbrella');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let ink='#111211';
const red='#ef432b', blue='#4679d5';
let w,h,floor,x,target,mask,sky,drops,ground,step=0,open=true,rain=true;
const rand=n=>Math.floor(Math.random()*n);
const splashes=[];
const level=document.querySelector('#rain-size');
function setDensity(){
  const count=Math.round(w*h/310*level.valueAsNumber/50);
  if(drops.length>count)drops.length=count;
  while(drops.length<count)drops.push({a:rand(w),b:rand(floor),v:45+rand(65),len:1+rand(4)});
}
level.oninput=()=>{
  level.parentElement.style.setProperty('--pos',level.valueAsNumber/100);
  document.querySelector('.rain-level output').value=level.value;
  level.setAttribute('aria-valuetext',level.value+'%');
  setDensity();
  if(rain!==(level.valueAsNumber>0)){rain=level.valueAsNumber>0;open=rain;update()}else draw(0);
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
function bounce(a,b,speed){
  for(const side of [-1,1]){
    splashes.push({a,b:b-1,vx:side*(10+rand(20)),vy:-(speed*.3+14+rand(14)),age:0});
  }
}
function drawSplashes(dt){
  for(let i=splashes.length-1;i>=0;i--){
    const s=splashes[i];
    s.age+=dt;
    s.a+=s.vx*dt;
    s.b+=s.vy*dt+115*dt*dt;
    s.vy+=230*dt;
    const hit=mask[Math.round(s.b)*w+Math.round(s.a)];
    if(s.age>.48||s.b>=floor||(hit&&s.vy>0)){
      splashes.splice(i,1);
    }else if(!hit)pixel(s.a,s.b,1,1,s.age<.28?blue:'#94afd4');
  }
}
function pixel(a,b,width,height,color=ink){
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(a),Math.round(b),width,height);
}
function resize(){
  const scale=hero.clientWidth<650?2:3;
  w=canvas.width=Math.round(hero.clientWidth/scale);
  h=canvas.height=Math.round(hero.clientHeight/scale);
  floor=h-Math.round(62/scale);
  x=target=Math.floor(w/2);
  buildMask();
  sky=[];ground=[];
  for(let a=0;a<w;a++){
    const edge=h*(.06+.023*Math.sin(a*.046)+.012*Math.cos(a*.09));
    for(let b=0;b<edge+15;b++){
      if(Math.random()<(edge+15-b)/28)sky.push([a,b,Math.random()<.5?'#376bc7':'#527fd0']);
    }
    if(Math.random()<.42)ground.push([a,floor+rand(4),rand(4)+1]);
  }
  drops=[];setDensity();
  draw(0);
}
function walker(moving){
  const a=Math.round(x),b=floor;
  const stride=moving?Math.round(Math.sin(step)*2):0;
  const block=(u,v,l,k,c)=>pixel(a+u,b+v,l,k,c);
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
    for(let i=-16;i<=16;i++){
      const y=Math.floor(8*Math.sqrt(1-i*i/289));
      block(i+1,-24-y,1,y+1,Math.abs(i)>10?'#c93424':red);
    }
    block(-8,-30,4,1,'#ff9178');block(-11,-29,3,1,'#ff9178');
  }else{block(7,-11,1,11);block(6,-9,3,7,red)}
}
function draw(dt){
  ctx.clearRect(0,0,w,h);
  const delta=target-x;
  x+=Math.sign(delta)*Math.min(Math.abs(delta),dt*80);
  step+=dt*14;
  if(rain){
    for(const [a,b,c] of sky)pixel(a,b,1,1,c);
    for(const d of drops){
      const cap=open&&Math.abs(d.a-x-1)<17?floor-25-Math.sqrt(289-(d.a-x-1)**2)*.45:floor;
      const start=Math.floor(d.b);
      d.b+=dt*d.v;
      // Sweep every crossed row so fast drops cannot skip thin strokes.
      let hit=-1;
      for(let row=start;row<=d.b&&row<cap;row++){
        if(mask[row*w+d.a]){hit=row;break}
      }
      if(hit>=0){
        if(dt&&start<hit)bounce(d.a,hit,d.v);
        d.b=0;d.a=rand(w);
        continue;
      }else if(d.b>cap){
        pixel(d.a-2,cap-2,1,1,blue);pixel(d.a+2,cap-1,1,1,blue);
        d.b=0;d.a=rand(w);
      }
      pixel(d.a,Math.floor(d.b)-d.len+1,1,d.len,d.v>80?'#779ace':'#afc3dd');
    }
    drawSplashes(dt);
  }
  for(const [a,b,len] of ground)pixel(a,b,len,1,'#b7c3cf');
  pixel(x-15,floor,30,1,ink);
  walker(Math.abs(delta)>1);
}
function update(){
  umbrella.setAttribute('aria-pressed',String(open));
  umbrella.querySelector('span').textContent=open?'雨伞已打开，点击收起':'雨伞已收起，点击撑开';
  buildMask();
  draw(0);
}
document.addEventListener("themechange",()=>{
  ink=document.documentElement.dataset.theme==="dark"?"#e2e6ec":"#111211";
  buildMask();draw(0);
});
let savedLevel=50;
function toggleRain(){
  if(rain)savedLevel=level.valueAsNumber;
  level.value=rain?0:savedLevel;
  level.oninput();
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
  if(weather.matches(':focus-visible'))level.focus({preventScroll:true});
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
  if(e.target===level||document.querySelector('dialog[open]'))return;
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
  if(visible&&!reduced.matches&&now-last>30&&(rain||x!==target)){
    draw(Math.min(.06,(now-last)/1000));last=now;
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
  document.querySelectorAll('.page h2, .page article, #skills dt, #education li')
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
