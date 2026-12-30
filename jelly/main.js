import * as T from 'three'
const root=document.querySelector('#jelly'),pad=root.querySelector('button'),palette=root.querySelector('div')
const colors=['#ff538e','#ff9e1c','#57c876','#26bcee','#9861ff']
let change=()=>{},poke=()=>{}
colors.forEach((color,i)=>{
 const btn=document.createElement('button')
 btn.style.background=color
 btn.title=['草莓','蜜橘','青提','海盐','葡萄'][i]
 btn.setAttribute('aria-label',btn.title)
 btn.onclick=()=>{
  for(const c of palette.children)c.setAttribute('aria-pressed',String(c===btn))
  pad.style.setProperty('--fruit',color);change(color);poke()
 }
 palette.append(btn)
})
palette.firstChild.click()
let audio, strength=.3
function unlock(){
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function pop(){
 unlock()
 if(!audio)return
 const t=audio.currentTime, tone=audio.createOscillator(),gain=audio.createGain()
 const f=240+strength*110
 tone.frequency.setValueAtTime(f*.6,t)
 tone.frequency.exponentialRampToValueAtTime(f*1.85,t+.058)
 tone.frequency.exponentialRampToValueAtTime(f*.89,t+.14)
 tone.frequency.exponentialRampToValueAtTime(f*1.17,t+.22)
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.12+strength*.11,t+.012)
 gain.gain.exponentialRampToValueAtTime(.023,t+.12)
 gain.gain.linearRampToValueAtTime(.045,t+.15)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.29)
 tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+.3)
}
pad.addEventListener('pointerdown',unlock)
pad.addEventListener('pointerup',pop)
pad.addEventListener('click',e=>{if(!e.detail)pop()})
function init(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.35,2.35,2.35,-2.35,.01,30)
 cam.position.set(0,1.55,7);cam.lookAt(0,0,0)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(480,480,false)
 const profile=new T.SplineCurve([[0,-.89],[.8,-.89],[1.18,-.86],[1.31,-.78],[1.31,-.56],[1.11,.29],[.98,.74],[.9,.83],[.62,.86],[0,.87]].map(p=>new T.Vector2(...p)))
 const geo=new T.LatheGeometry(profile.getPoints(78),144),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i),z=pos.getZ(i),r=1+.056*Math.cos(10*Math.atan2(a,z))
  pos.setXYZ(i,a*r,pos.getY(i),z*r)
 }
 const base=pos.array.slice()
 geo.setAttribute('rest',new T.BufferAttribute(base,3))
 const face=document.createElement('canvas');face.width=face.height=512
 const ctx=face.getContext('2d'),map=new T.CanvasTexture(face)
 function expression(mood){
  ctx.clearRect(0,0,512,512)
  const ink='#361831'
  function dot(x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()}
  ctx.lineCap=ctx.lineJoin='round'
  for(const side of [-1,1]){
   const x=256+side*78
   dot(x+side*31,278,29,14,'#ff496685')
   for(let n=-1;n<=1;n++)dot(x+side*31+n*9,278,2,5,'#fff9')
   if(mood===1){
    ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x+side*12,239);ctx.lineTo(x-side*11,249);ctx.lineTo(x+side*12,258);ctx.stroke()
   }else{dot(x,248,15,19,ink);dot(x-4,241,5,5,'white');dot(x+5,255,2,2,'#faa')}
  }
  if(mood===2)dot(256,262,10,20,ink)
  else{ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(233,256);ctx.quadraticCurveTo(256,288,279,256);ctx.stroke()}
  map.needsUpdate=true
 }
 expression(0)
 const tint=new T.Color()
 const mat=new T.ShaderMaterial({uniforms:{tint:{value:tint},face:{value:map}},transparent:true,
 vertexShader:`attribute vec3 rest; varying vec3 v,n;
 void main(){v=rest;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 tint;uniform sampler2D face;varying vec3 v,n;
 float glint(float d,float w){return exp(-d*d/w);}
 void main(){
 vec3 N=normalize(n);
 float edge=pow(1.-abs(N.z),2.);
 float bands=.5+.5*cos(10.*atan(v.x,v.z));
 float top=smoothstep(.66,.88,v.y); bands=mix(bands,.5,top*.92);
 float shine=.12+.15*bands+.38*top+.48*edge+.24*glint(v.y+.55,.008);
 vec3 c=mix(tint,vec3(1.),shine*.76);
 c+=.55*pow(max(0.,dot(N,normalize(vec3(-.51,.46,.8)))),50.);
 c+=.64*pow(max(0.,dot(N,normalize(vec3(.63,.34,.7)))),70.);
 c+=.55*glint(abs(N.x)-.8,.002)*glint(v.y-.15,.37);
 c+=.47*glint(v.y-.77,.001)*bands+.20*glint(v.y+.82,.002);
 vec4 f=texture2D(face,vec2(v.x,v.y-.17)/2.4+.5);
 float a=f.a*step(.6,v.z); f.rgb*=f.rgb;
 gl_FragColor=vec4(mix(c,f.rgb,a),.93+.07*a);
 #include <colorspace_fragment>
 }`})
 scene.add(new T.Mesh(geo,mat))
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const tag=document.createElement('span');tag.className='jelly-tag';tag.ariaHidden='true';pad.append(tag)
 let x=0,y=0,dx=0,dy=0,v=0,w=0,frame=0,last=0,drag,gx=0,gy=0,timer
 function hint(text){
  clearTimeout(timer);tag.textContent=text;tag.hidden=false
  tag.style.setProperty('--side',dx<-.1?'78%':'18%')
  timer=setTimeout(()=>tag.hidden=true,1100)
 }
 function draw(){
  for(let i=0;i<pos.count;i++){
   const a=base[i*3],b=base[i*3+1],c=base[i*3+2]
   const weight=.12+.88*Math.exp(-1.18*((a-gx)**2+(b-c*.216-gy)**2+.27*(c-1)**2))
   pos.setXYZ(i,a+x*weight,b+y*weight+Math.max(0,-y)*.19,c)
  }
  pos.needsUpdate=true;geo.computeVertexNormals();renderer.render(scene,cam)
 }
 function tick(now){
  const dt=Math.min(.028,(now-last)/1000);last=now;frame=0
  const k=drag?330:158,d=drag?27:7.8
  v+=((dx-x)*k-v*d)*dt;w+=((dy-y)*k-w*d)*dt
  x+=v*dt;y+=w*dt
  if(!reduce.matches&&Math.abs(dx-x)+Math.abs(dy-y)+Math.abs(v)+Math.abs(w)>.005)frame=requestAnimationFrame(tick)
  else{x=dx;y=dy;v=w=0}
  draw()
 }
 function start(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 change=color=>{tint.set(color);start()}
 poke=()=>{w=-6;start()}
 pad.onpointerdown=e=>{
  if(drag||e.button!==0)return
  const r=pad.getBoundingClientRect()
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,size:r.width}
  gx=T.MathUtils.clamp(((e.clientX-r.left)/r.width-.5)*4.7,-1,1)
  gy=T.MathUtils.clamp((.5-(e.clientY-r.top)/r.width)*4.7,-.92,.73)
  pad.setPointerCapture(e.pointerId);strength=.3;dy=-.21;expression(1);start()
 }
 pad.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  dx=T.MathUtils.clamp((e.clientX-drag.x)*4.7/drag.size,-1.85-gx,1.85-gx)
  dy=T.MathUtils.clamp((drag.y-e.clientY)*4.7/drag.size,-1.95-gy,1.85-gy)
  strength=Math.min(1,Math.hypot(dx,dy))
  if(drag.wide!==(strength>.68)){drag.wide=strength>.68;expression(drag.wide?2:1)}
  if(strength>.22)hint(Math.abs(dx)>Math.abs(dy)?dx<0?'左扯！':'右扯！':dy<0?'下拉！':'上拉！')
  start()
 }
 pad.onlostpointercapture=e=>{
  if(!drag)return
  drag=null;expression(0);hint('松手回弹')
  if(!reduce.matches){
   const r=pad.getBoundingClientRect()
   for(let i=0;i<9;i++){
    const star=document.createElement('span'),angle=i*2.4
    star.textContent=i%2?'✦':'♥'
    star.style.cssText='position:absolute;pointer-events:none;color:'+(i%2?'#ffa52f':'#ff508c')+';left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px'
    pad.append(star)
    star.animate([{transform:'scale(.5)'},{transform:'translate('+Math.cos(angle)*59+'px,'+Math.sin(angle)*58+'px) rotate(90deg)',opacity:0}],{duration:540,easing:'ease-out'}).finished.finally(()=>star.remove())
   }
  }
  v*=.25;w*=.25;dx=dy=0;if(Math.hypot(x,y)<.09)w=-5;start()
 }
 pad.onclick=e=>{if(!e.detail)poke()}
 change(pad.style.getPropertyValue('--fruit'));draw();pad.append(renderer.domElement)
}

new IntersectionObserver((entries,observer)=>{
 const entry=entries[entries.length-1]
 if(!entry.isIntersecting)return
 observer.disconnect()
 try{init()}catch{pad.onclick=()=>pad.animate([{scale:'1'},{scale:'1.2 .7'},{scale:'1'}],400)}
},{rootMargin:'450px'}).observe(root)

