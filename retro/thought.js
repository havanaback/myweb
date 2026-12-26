(()=>{
'use strict';
const {sin,cos,PI,min,max,abs}=Math, clamp=x=>max(0,min(x,1));
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function hash(i){let n=sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)}
const times=[0,2.53,6.52,10,15.78], views=[[296,275,108,.08,.08],[310,267,120,.6,.36],[316,253,111,.62,.34],[291,261,121,.4,.36],[315,251,111,.4,.36]];
function turn([x,y,z],a){return [x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]}
function spin([x,y,z],a){return [x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z]}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
function geometry(k,t){
 const parts=[];
 function part(center,shade=0){
   const faces=[];
   parts.push({center,faces,shade});
   return (...p)=>faces.push(p);
 }
 function box(center,s,b=.02,shade=0,a=0){
   const face=part(center,shade),h=s.map(x=>x/2);
   const point=(sign,i)=>spin(h.map((v,j)=>sign[j]*(v-(i===j?0:b))),a);
   const signs=[-1,1];
   for(let i=0;i<3;i++)for(const d of signs){
     const j=(i+1)%3,l=(i+2)%3;
     function at(u,v,m=i){let q=[];q[i]=d;q[j]=u;q[l]=v;return point(q,m)}
     face(at(-1,-1),at(1,-1),at(1,1),at(-1,1));
     for(const u of signs)face(at(u,-1),at(u,1),at(u,1,j),at(u,-1,j));
   }
   for(const x of signs)for(const y of signs)for(const z of signs)face(...[0,1,2].map(i=>point([x,y,z],i)));
 }
 function rod(a,b,w,h,shade){
   const dx=b[0]-a[0],dy=b[1]-a[1];
   box(a.map((v,i)=>(v+b[i])/2),[Math.hypot(dx,dy),w,h],.008,shade,Math.atan2(dy,dx))
 }
 function cylinder(c,r,h,front=false){
   const face=part(c),p=(i,d)=>{let a=i*PI/20,x=r*cos(a),y=r*sin(a);return front?[x,y,d*h/2]:[x,d*h/2,y]};
   for(let i=0;i<40;i++){
     face(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1));
     for(let d of [-1,1])face(front?[0,0,d*h/2]:[0,d*h/2,0],p(i,d),p(i+1,d))
   }
 }
 function ring(d){
   const face=part(d?[d*.29,1.17,.28]:[-.35,.2,0],d?60:85),n=d?4:12;
   function p(i,j){
     let u=i*PI/32,v=j*2*PI/n,r=d?(j%4===0||j%4===1?.235:.158):.73+.12*cos(v);
     return spin([r*cos(u)*(d?1.5:1),r*sin(u),d?([-.0375,.0375,.0375,-.0375][j%4]):.084*sin(v)],d*.23)
   }
   for(let i=0;i<64;i++)for(let j=0;j<n;j++)face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
 }
 if(k===0){ring(0);rod([.19,-.36,0],[.99,-1.13,0],.27,.19,90)}
 if(k===1)for(let y of [.62,0,-.62])for(let x of [-.62,0,.62])for(let z of [-.62,0,.62])box([x,y,z],[.576,.576,.576],.025);
 if(k===2){
   for(let c of [[-.12,-.48,.16],[.15,.4,-.42]])box(c,[.95,.61,1.36],.024);
   for(let z of [-.75,-.07])cylinder([.15,.84,z],.25,.29);
   cylinder([-.12,-.04,.54],.25,.27)
 }
 if(k===3){
   const angle=1.02-.9*smooth((t-2.1)/1.9)+.91*smooth((t-4)/1.55);
   const a=[.19,-.82,0],b=[-.47,-.23,0],c=add(b,[1.25*cos(angle),1.25*sin(angle),0]);
   box([.08,-1.02,0],[1.18,.15,.73]);rod([.18,-.96,0],a,.32,.32);rod(a,b,.21,.31);
   for(let d of [-1,1]){
     let offset=[0,0,d*.15];rod(add(b,offset),add(c,offset),.23,.075,96);
     rod(add(c,[.3,.1,d*.16]),add(c,[.66,.1,d*.16]),.07,.06)
   }
   for(let v of [a,b,c])cylinder(v,.115,.39,true);
   box(c,[.32,.4,.38],.015,80);rod(c,add(c,[.3,.1,0]),.13,.37)
 }
 if(k===4){
   box([0,-.14,0],[1.82,1.65,1.43]);box([0,.76,0],[1.99,.22,1.59]);
   for(let [c,s] of [[[0,-.14,.728],[.17,1.65,.024]],[[0,.36,.728],[1.82,.2,.024]],[[-.925,-.14,0],[.028,1.65,.17]],[[-.925,.36,0],[.028,.2,1.43]],[[0,.882,0],[.17,.024,1.59]],[[0,.882,0],[1.99,.024,.17]]])box(c,s,.004,155);
   ring(-1);ring(1);box([0,.98,.28],[.18,.2,.12],.01,140)
 }
 // Orient polygon normals outwards. The annular surfaces use their own local centerline.
 for(const [index,part] of parts.entries())part.faces=part.faces.map(points=>{
   const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]);
   let normal=[0,1,2].map(i=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
   let ref=a;
   if((k===0&&!index)||(k===4&&[8,9].includes(index))){
     const d=k===0?0:index===8?-1:1,[x,y,z]=spin(a,-d*.23),r=(d?.1965:.73)/Math.hypot(x/(d?1.5:1),y);
     ref=spin([x*(1-r),y*(1-r),z],d*.23)
   }
   const scale=(normal.reduce((s,n,i)=>s+n*ref[i],0)<0?-1:1)/Math.hypot(...normal);
   return {points,normal:normal.map(n=>n*scale)}
 });
 return parts
}
const cache=times.map((_,k)=>geometry(k,0));
function armPose(t){
 const a=1.02-.9*smooth((t-2.1)/1.9)+.91*smooth((t-4)/1.55);
 const delta=[1.25*(cos(a)-cos(1.02)),1.25*(sin(a)-sin(1.02)),0];
 return cache[3].map((part,i)=>{
   if(i===3||i===5)return {...part,center:add(part.center,delta.map(v=>v/2)),
     faces:part.faces.map(({points,normal})=>({points:points.map(p=>spin(p,a-1.02)),normal:spin(normal,a-1.02)}))};
   return i===4||i===6||i>=9?{...part,center:add(part.center,delta)}:part
 })
}
function renderer(canvas){
 const ctx=canvas.getContext('2d'),depth=new Float32Array(180*177),rgba=new Uint8ClampedArray(depth.length*4);
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 function triangle([x,y,z],[a,b,c],[d,e,f],grey){
   a-=x;b-=y;d-=x;e-=y;
   const det=a*e-b*d;if(abs(det)<1e-8)return;
   const right=min(180,Math.ceil(x+max(0,a,d))),bottom=min(177,Math.ceil(y+max(0,b,e)));
   for(let j=max(0,Math.floor(y+min(0,b,e)));j<bottom;j++)
   for(let i=max(0,Math.floor(x+min(0,a,d)));i<right;i++){
     const dx=i+.5-x,dy=j+.5-y,u=(dx*e-dy*d)/det,v=(dy*a-dx*b)/det;
     if(u<0||v<0||u+v>1)continue;
     const h=z+(c-z)*u+(f-z)*v,l=j*180+i;
     if(h>depth[l]){depth[l]=h;rgba[4*l]=rgba[4*l+1]=rgba[4*l+2]=grey;rgba[4*l+3]=255}
   }
 }
 function pixels(k,time,angle){
   depth.fill(-Infinity);rgba.fill(0);
   const [cx,cy,s,yaw,pitch]=views[k],t=time-times[k],join=smooth(t/1.1);
   function camera(p){const [x,y,z]=turn(p,yaw+sin(time*.65)*.035+angle);return [x,y*cos(pitch)-z*sin(pitch),y*sin(pitch)+z*cos(pitch)]}
   const parts=k===3&&t>2.1?armPose(t):cache[k];
   parts.forEach(({faces,center,shade},i)=>{
     const row=Math.floor(i/9),rot=k===1?smooth((t-[1.1,1.8,2.6][row])/.62)*PI/2*(row===1?-1:1):0;
     const offset=center.map((n,j)=>n+(k?(hash(i*3+j)-.5)*.6*(1-join):0));
     function project(p){
       const [x,y,z]=camera(turn(add(offset,k===1?p.map(n=>n*(.6+.4*join)):p),rot));
       return [(cx+x*s)/3,(cy-y*s)/3,z]
     }
     for(const {points,normal} of faces){
       const n=turn(normal,rot);if(camera(n)[2]<=0)continue;
       const grey=max(28,min(225,60+132*n[1]-18*n[0]-22*n[2]+shade)),p=points.map(project);
       for(let j=2;j<p.length;j++)triangle(p[0],p[j-1],p[j],grey)
     }
   });
   const out=[];
   for(let i=0;i<depth.length;i++)if(rgba[4*i+3]&&rgba[4*i]<(bayer[(i%4)+4*(Math.floor(i/180)%4)]+.5)*255/16)out.push([i%180*3,Math.floor(i/180)*3]);
   return out
 }
 let last=-1,old=[],previous=[];
 return (time,angle)=>{
   const ratio=min(2,devicePixelRatio||1);
   if(canvas.width!==560*ratio){canvas.width=560*ratio;canvas.height=530*ratio}
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,560,530);
   ctx.fillStyle=getComputedStyle(canvas).color;
   const dot=(x,y)=>ctx.fillRect(Math.round(x),Math.round(y),3,3);
   for(let i=0;i<235;i++)dot(15+535*hash(i)+5*sin(time*.13+i),493*hash(i+500)+4*cos(time*.17+i));
   for(let x=-150;x<=150;x+=6)for(let y=-24;y<=24;y+=6)if(hash(x*101+y)<.95*Math.exp(-x*x/10000-y*y/170))dot(315+x,430+y);
   const k=times.filter(v=>time>=v).length-1,t=time-times[k],duration=k?.9:.65;
   if(k!==last){old=k?previous:[];last=k}
   const next=pixels(k,time,angle);previous=next;
   if(t>=duration){for(const [x,y] of next)dot(x,y);return}
   const count=max(old.length,next.length);
   for(let i=0;i<count;i++){
     const [x,y]=old[Math.floor(i*old.length/count)]||[560*hash(i),530*hash(i+777)], [a,b]=next[Math.floor(i*next.length/count)];
     const delay=hash(i+209)*.12,p=smooth((t-delay)/(duration-delay)),arc=sin(p*PI)*(16+26*hash(i+419)),theta=hash(i+619)*2*PI;
     dot(x+(a-x)*p+arc*cos(theta),y+(b-y)*p+arc*sin(theta))
   }
 }
}
const question='How would you turn a day into a game?';
const steps=['Look for a small challenge','Dodge a shot in the snow','Line up a putt on an island','Start over with an old computer','Give the player a first paycheck'];
const icons={doc:'M5 2H14L20 8V22H5Z M14 2V8H20 M9 12H16 M9 16H16',ok:'M3 12L9 18L21 5',pause:'M8 8H16V16H8Z',play:'M8 5L19 12L8 19Z'};
const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
const btn=(id,label)=>'<button type="button" class="tn-'+id+'" aria-label="'+label+'">'+svg(id)+'</button>';
window.mountGameThought=function(host,options={}){
 const root=document.createElement('div');root.className='tn';
 root.innerHTML='<div class="tn-head"><div>'+question+'</div>'+btn('doc','Copy question')+btn('pause','Pause')+'</div>'+
 '<div class="tn-body"><div class="tn-inner"><canvas tabindex="0" aria-label="Rotate model with arrow keys. Home resets the view."></canvas><div class="tn-log"><div class="tn-title"><span>'+Array.from({length:9},(_,i)=>'<i style="animation-delay:-'+i*.12+'s"></i>').join('')+'</span>Thinking <time aria-hidden="true"></time></div><div class="tn-lines" aria-live="polite"></div></div></div></div>'+
 '<div class="tn-status" role="status"></div>';
 host.append(root);
 const q=s=>root.querySelector(s),canvas=q('canvas'),draw=renderer(canvas),log=q('.tn-lines'),control=q('.tn-pause');
 const abort=new AbortController(),on=(el,key,fn)=>el.addEventListener(key,fn,{signal:abort.signal}),media=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,angle=0,paused=false,visible=false,frame=0,stamp=null,done=false,reduced,drag,serial=0,timer;
 function button(){
   const label=done?'Replay':paused?'Resume':'Pause';
   q('.tn-title').childNodes[1].textContent=done?'Thought ':'Thinking ';
   if(control.getAttribute('aria-label')!==label){control.setAttribute('aria-label',label);control.innerHTML=svg(done||paused?'play':'pause')}
 }
 function render(){
   q('time').textContent=min(20,elapsed).toFixed(1)+'s';
   while(elapsed>=[0,2.14,6.42,9.78,15.46][log.childElementCount]){
     const line=document.createElement('div');line.textContent=steps[log.childElementCount];log.append(line)
   }
   draw(elapsed,angle);
   if(elapsed>=20){done=true;button();root.classList.add('frozen')}
 }
 function tick(now){
   frame=0;
   if(stamp!==null)elapsed=min(20,elapsed+(now-stamp)/1000);
   stamp=now;render();
   if(elapsed<20)frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame);frame=0;stamp=null;
   const run=visible&&!document.hidden&&!paused&&!reduced&&!done;
   root.classList.toggle('frozen',!run);
   if(run&&elapsed<20)frame=requestAnimationFrame(tick)
 }
 function clearFeedback(){
   serial++;clearTimeout(timer);q('.tn-status').textContent='';
   q('.tn-doc').innerHTML=svg('doc')
 }
 function reset(){
   clearFeedback();angle=0;elapsed=reduced?20:0;paused=done=false;
   log.replaceChildren();render();button();sync()
 }
 function update(opts={}){
   options={...options,...opts};
   root.style.minHeight=typeof options.height==='number'?options.height+'px':options.height||'';
   const value=options.reducedMotion??media.matches;
   if(value!==reduced){reduced=value;root.classList.toggle('still',value);reset()}
 }
 on(control,'click',()=>{
   if(done){reset();return}
   paused=!paused;button();sync()
 });
 on(q('.tn-doc'),'click',async()=>{
   clearFeedback();const token=serial;
   try{
     await navigator.clipboard.writeText(question);
     if(token!==serial)return;
     q('.tn-doc').innerHTML=svg('ok');q('.tn-status').textContent='Copied';
   }catch{if(token!==serial)return;q('.tn-status').textContent='Copy unavailable. Try again.'}
   timer=setTimeout(clearFeedback,1600)
 });
 function rotate(a){angle=a;draw(min(20,elapsed),angle)}
 on(canvas,'keydown',e=>{
   if(['Home','ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();rotate(e.key==='Home'?0:angle+(e.key==='ArrowLeft'?-.18:.18))
   }
 });
 on(canvas,'pointerdown',e=>{if(e.isPrimary){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,angle,e.pointerId]}});
 on(canvas,'pointermove',e=>{if(drag&&drag[2]===e.pointerId)rotate(drag[1]+(e.clientX-drag[0])*.008)});
 on(canvas,'lostpointercapture',()=>drag=null);
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
 const theme=new MutationObserver(()=>{rotate(angle)});
 theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 on(media,'change',()=>update());on(document,'visibilitychange',sync);update();observer.observe(root);
 return {update,destroy(){abort.abort();observer.disconnect();theme.disconnect();clearFeedback();cancelAnimationFrame(frame);root.remove()}}
};
for(const host of document.querySelectorAll('#game-thought,#demo-game-thought')){
 const instance=window.mountGameThought(host);
 window.addEventListener('pagehide',e=>{if(!e.persisted)instance.destroy()})
}
})();
