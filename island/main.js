import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const box=document.querySelector('.lagoon'),canvas=box.querySelector('canvas')
function initIsland(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.025,600)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  const V=(...a)=>new T.Vector3(...a),{sin,cos,PI,exp}=Math,tau=PI*2
  let seed=546
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const groups=new Map(),normal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76})
  const pearl=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.22,iridescence:.75,clearcoat:.55})
  const bulbs=new T.MeshBasicMaterial({color:0xffbc65}),leaf=normal.clone(),fish=normal.clone()
  function add(g,color,p=V(),scale=V(1,1,1),rot=new T.Euler(),mat=normal){
   if(!g.index){const n=g.attributes.position.count,idx=new Uint32Array(n);for(let i=0;i<n;i++)idx[i]=i;g.setIndex(new T.BufferAttribute(idx,1))}
   g.scale(...scale).applyQuaternion(rot.isQuaternion?rot:new T.Quaternion().setFromEuler(rot)).translate(...p)
   const c=new T.Color(color),arr=new Float32Array(g.attributes.position.count*3)
   for(let j=0;j<arr.length;j+=3)c.toArray(arr,j)
   g.setAttribute('color',new T.BufferAttribute(arr,3));g.deleteAttribute('uv')
   if(!groups.has(mat))groups.set(mat,[])
   groups.get(mat).push(g)
  }
  const rock=(p,s,c,m=normal,detail=0)=>add(new T.IcosahedronGeometry(1,detail),c,p,s,new T.Euler(0,rand()*6,0),m)
  const block=(p,s,c,m)=>add(new T.BoxGeometry(),c,p,s,undefined,m)
  function rod(a,b,r,c,r2=r,m=normal){
   const d=b.clone().sub(a)
   add(new T.CylinderGeometry(r2,r,d.length(),6,1,true),c,a.clone().lerp(b,.5),V(1,1,1),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),m)
  }
  function surface(u,v,fn,c,m){
   const pts=[],idx=[]
   for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
    pts.push(...fn(i/u,j/v));let k=j*(u+1)+i
    if(i*j)idx.push(k-u-2,k-u-1,k,k-u-2,k,k-1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();add(g,c,undefined,undefined,undefined,m)
  }
  const sand=normal.clone()
  function elevation(x,z){
   const r=Math.hypot(x*.86,z)
   return Math.min(1.34,(9-r)*.27)+.026*sin(x*3+z)+.014*sin(z*19+x*3)
  }
  surface(144,165,(u,v)=>{let x=u*38-19,z=19-v*38;return V(x,elevation(x,z),z)},0xffe7bd,sand)
  for(let i=0;i<170;i++){
   let a=rand()*tau,r=rand()*6,x=r*cos(a),z=r*sin(a)
   rock(V(x,elevation(x,z)+.12,z),V(.52,.24+rand()*.4,.53),[0x598721,0x254b16,0x87a525][i%3],normal,1)
  }
  for(let i=0;i<14;i++){
   const a=i*2.4,r=2+rand()*4.5,h=3.3+rand()*3
   const trunk=t=>V((r+t*t*[2.5,.4,1.35][i%3])*cos(a),1+h*t,(r+t*t*1.5)*sin(a)+.6*sin(t*3))
   for(let j=0;j<16;j++)rod(trunk(j/16),trunk((j+1)/16),.155-j*.004,j%2?0x80512c:0xa4794b,.138-j*.004)
   const top=trunk(1)
   for(let j=0;j<13;j++){
    const b=j*2.4+a,l=1.85+rand(),slope=rand()*2.6-1.85
    const spine=t=>top.clone().add(V(cos(b)*t*l,3.5*t*(1-t)+slope*t,sin(b)*t*l))
    for(let q=0;q<6;q++)rod(spine(q/6),spine((q+1)/6),.025,0x698627,.018,leaf)
    for(let q=1;q<26;q++)for(const sign of [-1,1]){
     const t=q/27,w=sign*(.12+.34*sin(PI*t)),f=spine(t)
     surface(1,1,(u,v)=>spine(t+.058*u).add(V(-sin(b)*w+.21*cos(b),-.28-rand()*.14,cos(b)*w+.21*sin(b)).multiplyScalar(v)),[0x487c21,0x779924,0x285819][j%3],leaf)
    }
   }
  }
  for(let i=0;i<62;i++){
   const a=i*.71,r=9+rand(),x=r*cos(a)*1.16,z=r*sin(a)
   if(Math.abs(x)<2.1||Math.abs(x-4)<1.2)continue
   rock(V(x,-.08,z),V(.23+rand()*.58,.18+rand()*.58,.45),i%2?0x393538:0x55493f,normal,1)
  }
  for(let n=0;n<146;n++){
   const z=6+n*.19
   block(V(4,.89,z),V(1.75,.12,.18),n%3?0xae7446:0xc78b54)
   if(n%8===0)for(let x of [3.17,4.83]){
    rod(V(x,-2,z),V(x,1.46,z),.066,0x704126)
    if(n%16===0)block(V(x,1.49,z),V(.14,.14,.14),0xffffff,bulbs)
   }
  }
  for(let j=0;j<6;j++){
   const side=j%2?1:-1,x=4+side*5,z=18+Math.floor(j/2)*6.6+(j%2)*1.5
   block(V(4+side*2,.88,z),V(4,.14,1.15),0x965d36)
   block(V(x,.9,z),V(4.9,.25,4.6),0x754125)
   for(let i of [-2,0,2])for(let k of [-2,2])rod(V(x+i,-3,z+k),V(x+i,1,z+k),.13,0x583420)
   block(V(x,1.98,z),V(3.8,2,3.6),0xbc8553)
   for(let i of [-1,1]){
    block(V(x+i*.8,1.99,z-1.81),V(1.23,1.48,.06),0xffa243,bulbs)
    block(V(x-side*1.91,1.99,z+i*.8),V(.06,1.48,1.2),0xffa243,bulbs)
   }
   for(let u=-1.8;u<1.9;u+=.45){block(V(x+u,2,z-1.85),V(.045,1.95,.06),0x512a17);block(V(x-side*1.95,2,z+u),V(.06,1.95,.045),0x512a17)}
   for(let k=0;k<10;k++)add(new T.CylinderGeometry(3.72*(.91-k*.1),3.85*(1-k*.1),.27,4),k%2?0xaa7134:0x906031,V(x,3+k*.19,z),V(1,1,1),new T.Euler(0,PI/4,0))
   for(let k=0;k<96;k++){let u=rand()*5-2.5;rod(V(x+u,3,z-2.51),V(x+u,2.72+rand()*.2,z-2.69),.022,0xc39352)}
  }

  for(let i=0;i<24;i++){
   const x=(i%6-2.5)*.54+rand()*.34,z=8.03+Math.floor(i/6)*.31+rand()*.23,y=elevation(x,z)+.026,angle=rand()*6,size=.46+rand()*.5
   const c=[0xff9980,0xf9e2ba,0xd48d50][i%3]
   const shell=(u,v)=>{
    const a=u*tau
    if(i%3===0){
     const r=.19*sin(PI*v)**.36*(1+.07*cos(a*13))
     return V(x+r*sin(a),y+.052*cos(PI*v)+.01*sin(13*a),z+r*cos(a))
    }
    if(i%3===1){
     const t=v<.8?v/.8:1-(v-.8)*2.7,b=t*12,r=.109*t*(v>.8?.76:1)
     return V(x+.15*t*cos(b)+r*cos(a)*cos(b),y+.11*(1-t)+r*sin(a),z+.15*t*sin(b)+r*cos(a)*sin(b))
    }
    const b=.18+v*5.92,r=.095*sin(a/2)
    return V(x+r*sin(b),y+r*cos(b),z+.16*cos(a/2))
   }
   surface(34,22,(u,v)=>shell(u,v).sub(V(x,y,z)).multiplyScalar(size).applyAxisAngle(V(0,1,0),angle).add(V(x,y,z)),c,pearl)
  }
  for(let i=0;i<21;i++){
   const x=rand()*9-4.5,z=12+rand()*2.8,y=elevation(x,z)
   rock(V(x,y,z),V(.64,.32,.57),0x625442)
   if(i%3===0){
    rock(V(x,y+.28,z),V(.45,.42,.45),0xce8b39,normal,2)
    for(let j=-4;j<=4;j++)for(let n=0;n<19;n++){
     const pt=t=>V(x+j*.085+.025*sin(t*13+j),y+.28+.43*Math.sqrt(1-j*j*.036)*cos(t),z+.46*Math.sqrt(1-j*j*.036)*sin(t))
     rod(pt(n*.15),pt(n*.15+.15),.022,0xffc85d)
    }
   }else for(let j=0;j<12;j++){
    let a=V(x,y+.16,z)
    for(let k=0;k<5;k++){
     const b=a.clone().add(V((j-5.5)*.021+rand()*.07-.035,.1+rand()*.075,i%3===1?rand()*.22-.11:.015))
     rod(a,b,i%3===1?.055:.023,i%3===1?0xfe927f:0xc32366)
     rod(b,b.clone().add(V(.08,.1,.02)),.022,0xffb18c,.009)
     a=b
    }
   }
  }
  for(let i=0;i<26;i++){
   const p=V(rand()*4-2,-.16-rand()*.62,13+rand()*2)
   add(new T.SphereGeometry(1,10,6),i%2?0xffd543:0x24c6e2,p,V(.125,.062,.035),undefined,fish)
   rod(p.clone().add(V(-.16,0,0)),p,.065,0x176590,.001,fish)
   rock(p.clone().add(V(.073,.015,.028)),V(.016,.016,.016),0x101010,fish)
  }
  const time={value:0},sun={value:V()},warm={value:0},night={value:0}
  const uniforms={t:time,sun,warm,night}
  const noise=`const float rain=0.;uniform float t,warm,night;uniform vec3 sun;
  float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float fb(vec2 p){return .52*N(p)+.26*N(p*2.15)+.14*N(p*4.6)+.08*N(p*9.8);}
  float cloud(vec2 p){return smoothstep(.42-.27*rain,.79,fb(p+vec2(t*.072,0.)));}
  float ca(vec2 p){return pow(1.-abs(sin(p.x*7.+sin(p.y*9.+t))+cos(p.y*8.+sin(p.x*6.-t)))*.49,9.);}
  `
  for(const [m,gs] of groups){
   const mesh=new T.Mesh(mergeGeometries(gs),m)
   mesh.castShadow=m!==sand;mesh.receiveShadow=true;scene.add(mesh)
   if(m===fish)scene.userData.fish=mesh
   if(m===bulbs)continue
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='varying vec3 wp; uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    ${m===leaf?'transformed.x+=.14*sin(t*2.3+position.z*1.6)*sin(position.y*2.);':''}
    wp=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader=noise+'varying vec3 wp;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb*=1.-.36*cloud(wp.xz*.16);
    if(wp.y<0.)diffuseColor.rgb*=vec3(.34,.96,1.)*(.75+ca(wp.xz)*1.5);
    ${m===sand?'diffuseColor.rgb*=(.86+.23*hash(floor(wp.xz*475.))+.08*sin(wp.z*48.+sin(wp.x*4.)))*(1.-.27*max(rain,1.-smoothstep(.04,.22,wp.y)));':''}`)
   }
   m.customProgramCacheKey=()=>String(m.id)
  }
  groups.clear()
  const skyCode=`vec3 sky(vec3 d){
   float h=max(d.y,0.),s=max(dot(d,sun),0.);
   vec3 hi=mix(vec3(.025,.34,.86),vec3(.095,.086,.27),warm);
   vec3 horizon=mix(vec3(.65,.91,1.),vec3(1.,.33,.117),warm);
   vec3 c=mix(horizon,hi,smoothstep(0.,.68,h));
   c=mix(c,vec3(.105,.024,.19),night*.87);
   vec2 p=d.xz/(h+.065)*1.45;
   float f=cloud(p);
   c=mix(c,mix(vec3(1.,.98,.95),vec3(.115,.165,.204),rain+.18*f),f*smoothstep(.0,.13,h));
   c=mix(c,vec3(.115,.18,.23),rain*.63);
   c+=vec3(1.,.61,.25)*(pow(s,16.)*.7+pow(s,280.)*2.+smoothstep(.9993,.9995,s)*12.)*(1.-rain)*(1.-night);
   c+=vec3(1.,.85,.54)*rain*(1.-rain)*pow(N(vec2(d.x*19./(.62-d.y+.001),.5)),4.)*.6;
   return c;
  }`
  function layer(geo,frag,water=false){
   const m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:water,depthWrite:!water,
   vertexShader:noise+`varying vec3 p;void main(){p=position;${water?'p.xz*=1.+2.5*smoothstep(55.,140.,max(abs(p.x),abs(p.z)));p.y=.026*sin(p.z*4.+t*2.)+.018*sin(p.x*6.-t*2.4)+.073*sin(t*3.+p.x*.65);':''}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:noise+skyCode+'varying vec3 p;void main(){vec3 d=normalize(p-cameraPosition);'+frag+`
   #include <colorspace_fragment>
   }`})
   scene.add(new T.Mesh(geo,m))
  }
  layer(new T.SphereGeometry(510,48,32),`gl_FragColor=vec4(cameraPosition.y<0.&&d.y<0.?vec3(.008,.29,.34):sky(d),1.);`)
  layer(new T.PlaneGeometry(280,280,120,120).rotateX(-PI/2),`
   float r=length(p.xz*vec2(.86,1.)),q=length((p.xz-vec2(1,8))*vec2(.79,1.))+2.*sin(p.x*.31)+fb(p.xz*.26)*3.;
   float n=fb(p.xz*vec2(2.,5.)+t*.6);
   float ring=length(fract(p.xz*4.)-.5);
   float ripple=rain*sin(50.*ring-t*22.+hash(floor(p.xz*4.))*17.)*(1.-smoothstep(.15,.5,ring));
   vec3 norm=normalize(vec3((n-.5)*.31,1.,(N(p.zx*vec2(6.,1.2)-t)-.5)*.21+ripple*.11));
   vec3 refl=reflect(d,norm);
   vec3 c=mix(vec3(.06,.84,.76),vec3(.008,.42,.46),smoothstep(12.,25.,q));
   c=mix(c,vec3(.003,.064,.19),smoothstep(27.,33.,q));
   c*=1.-.37*smoothstep(.54,.69,fb(p.xz*.53))*smoothstep(10.,21.,q); c*=1.+(n-.5)*.5-.48*cloud(p.xz*.14);
   c*=1.-.65*warm-.22*rain;
   c=mix(c,sky(refl),.09+.81*pow(1.-abs(d.y),3.));
   float foam=(1.-smoothstep(.12,.37,abs(r-9.+p.y*3.7+n*.22)))+(1.-smoothstep(.24,2.,abs(q-29.+sin(t*2.)+n*2.)))*smoothstep(.21,.65,n);
   c+=foam*.85+.1*ripple;
   float alpha=mix(.26,1.,smoothstep(10.,17.,r));
   if(cameraPosition.y<0.){alpha=.85;c=vec3(.05,.59,.66)*(.65+n);}
   gl_FragColor=vec4(c,min(1.,alpha+foam+pow(1.-abs(d.y),4.)));
  `,true)

  const light=new T.DirectionalLight(0xffedd6,2),ambient=new T.HemisphereLight(0xd6eeff,0xffdbbf,1)
  scene.add(light,ambient);light.castShadow=true;Object.assign(light.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.1,far:130});light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.0006

  const clamp=T.MathUtils.clamp,smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)

  const controls=new OrbitControls(camera,canvas)
  controls.enableDamping=true;controls.dampingFactor=.115
  controls.minDistance=.56;controls.maxDistance=132;controls.maxPolarAngle=1.545
  controls.zoomToCursor=true;controls.screenSpacePanning=false
  const sites=[
   ['全岛',[0,0,11],[43,64,61]],
   ['椰林',[0,2,2],[-8,6,12]],
   ['水屋',[4,1.5,22],[4,4.4,10]],
   ['拾贝',[0,.12,8.6],[-1.5,.52,9.26]],
   ['珊瑚',[0,-.66,13],[.2,-.45,16]]
  ]
  const q=s=>box.querySelector(s),menu=q('.spots')
  let active=0,visible=false,raf=0,last=0,dirty=true,under=false
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const fog=new T.FogExp2(0x097d88,.14)
  function focusSite(i){
   active=i;under=i===4
   controls.zoomToCursor=!under
   controls.maxDistance=under?7:170
   camera.zoom=1
   controls.target.set(...sites[i][1]);camera.position.set(...sites[i][2])
   if(i===0)camera.position.sub(controls.target).multiplyScalar(Math.max(1,1.03/camera.aspect)).add(controls.target)
   controls.enableDamping=false;controls.update();controls.enableDamping=true
   ;[...menu.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   redraw()
  }
  sites.forEach(([name],i)=>{
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>focusSite(i);menu.append(b)
  })
  function daylight(){
   const hour=13,alt=1.26*sin((hour-6)*PI/12),az=PI*(1-clamp((hour-6)/12,0,1))
   sun.value.set(sin(az)*cos(alt),sin(alt),cos(az)*cos(alt))
   night.value=clamp(-alt*3,0,1);warm.value=1-smooth(alt,0,.85)
   light.position.copy(sun.value).multiplyScalar(55);light.position.y=Math.max(2,light.position.y)
   light.color.set(0xffffff).lerp(new T.Color(0xff954e),warm.value)
   light.intensity=(.68+Math.max(0,sin(alt))*2)
   ambient.intensity=1.5-.7*warm.value-.4*night.value
   bulbs.color.set(hour>17||hour<6.5?0xffb152:0x213638)

   renderer.shadowMap.needsUpdate=true;redraw()
  }
  renderer.shadowMap.autoUpdate=false


  q('.expand').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await box.requestFullscreen()}
   catch{box.classList.toggle('expanded');resize()}
  }
  function redraw(){dirty=true;if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(render)}
  function render(now){
   raf=0
   if(!visible||document.hidden)return
   const delta=Math.min(.065,(now-last)/1000)
   controls.update()
   const target=controls.target
   target.x=clamp(target.x,-32,32);target.z=clamp(target.z,-24,40)
   target.y=under?-.66:clamp(target.y,0,5)
   if(under)camera.position.y=clamp(camera.position.y,-1.1,-.12)
   else camera.position.y=Math.max(.15,camera.position.y)
   scene.fog=under?fog:null
   if(dirty||(!reduced.matches&&now-last>=40)){
    dirty=false;last=now
    if(!reduced.matches)time.value+=delta
    const t=time.value
    scene.userData.fish.position.x=sin(t*1.25)*1.35
    renderer.render(scene,camera);box.classList.add('is-ready')
   }
   if(!raf&&(!reduced.matches||dirty))raf=requestAnimationFrame(render)
  }
  function resize(){
   camera.aspect=box.clientWidth/box.clientHeight;camera.updateProjectionMatrix()
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,1550/box.clientWidth))
   renderer.setSize(box.clientWidth,box.clientHeight,false);redraw()
  }
  controls.addEventListener('change',redraw)
  new ResizeObserver(resize).observe(box)
  new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;redraw()},{rootMargin:'200px'}).observe(box)
  document.addEventListener('visibilitychange',redraw)
  resize();daylight();focusSite(0)

}

let started=false;
function scheduleInit(){
  if(started)return;
  started=true;
  requestAnimationFrame(()=>setTimeout(()=>{
    try{initIsland()}catch{
      const tip=box.querySelector('.lagoon-loading span');
      if(tip)tip.textContent='当前浏览器无法显示 3D 岛屿';
      box.classList.add('is-ready');
    }
  },0));
}
const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();scheduleInit()}},{rootMargin:'2400px'});
io.observe(box);
