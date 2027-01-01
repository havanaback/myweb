(()=>{
let serial=0
globalThis.mountGitHubCat=function(host,options={}){
 const glass=host.matches('a'), b=glass?host:document.createElement('button'), id='kit'+(++serial)
 const oldStyle=host.style.cssText,original=host.innerHTML, ctrl=new AbortController(), mq=matchMedia('(prefers-reduced-motion:reduce)')
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctrl.signal})
 if(!glass){host.append(b);b.type='button';host.style.cssText='display:grid;place-items:center;min-width:0';b.style.cssText='border:none;background:#f4f4f4;color:black;display:flex;align-items:center;justify-content:center;gap:10px;font:500 15px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;cursor:pointer'}
 else b.querySelector('svg').remove()
 b.classList.add('catBtn')
 b.insertAdjacentHTML('afterbegin',`<style>.catBtn{position:relative;border-radius:999px;overflow:hidden;max-width:100%;box-sizing:border-box}.catBtn>svg{position:absolute!important;inset:0;width:100%!important;height:100%!important;pointer-events:none;overflow:hidden}.catBtn>em{flex:none}.catBtn:not(a):hover{background:#e5e5e5!important}.catBtn:disabled{opacity:.45;cursor:default}.catBtn:not(.still){transition:background .15s,transform .15s}#home a.catBtn:hover{transform:none}#home a.catBtn:not(.still):active,.catBtn:not(.still):active{transform:scale(.985)}.catBtn.still{transition:none!important}</style><em></em><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g fill="currentColor">
 <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>
 <g display="none"><defs><g id="${id}"><path stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="12" cy="16" rx="4" ry="3"/><path d="M5 10L5 4L9 6Q12 5 15 6L19 4L19 10C20 18 4 18 5 10Z"/></g>
 <mask id="${id}m"><circle cx="12" cy="12" r="10" fill="white"/><use href="#${id}" color="black" fill="black" stroke="black"/></mask>
 <clipPath id="${id}c"><path clip-rule="evenodd" d="M-999 -99H999V99H-999Z M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0"/></clipPath></defs>
 <circle cx="12" cy="12" r="10" mask="url(#${id}m)"/><g clip-path="url(#${id}c)"><use href="#${id}" stroke="#f4f4f4" stroke-width="2" fill="#f4f4f4"/><use href="#${id}" stroke="currentColor"/></g><g><ellipse cx="9" cy="11" rx="1"/><ellipse cx="15" cy="11" rx="1"/></g></g></g></svg>`)
 const slot=b.querySelector('em'),g=b.querySelector('svg g'),[logo,live]=g.children,cat=g.querySelector('defs g'),eyes=live.lastElementChild
 const label=document.createTextNode('');if(!glass)b.append(label)
 let o={},state='idle',time=0,frame=0,last=0,timer,inside=false,leftAt=0,x=0,y=0,start=0,limit,scale,tx=0,ty=0,h=0,k=0,v=0,w=0,delay=500
 const set=(el,key,val)=>el.setAttribute(key,val),clamp=n=>Math.min(1,Math.max(-1,n))
 function layout(){scale=slot.offsetWidth/24;limit=-slot.offsetLeft/scale-24;set(g,'transform','translate('+slot.offsetLeft+' '+slot.offsetTop+') scale('+scale+')')}
 function phase(s){state=s;time=0;start=x}
 function reset(){cancelAnimationFrame(frame);clearTimeout(timer);frame=0;inside=false;x=y=h=k=v=w=0;phase('idle');logo.style.display='';live.style.display='none'}
 function wake(){if(!frame){last=performance.now();frame=requestAnimationFrame(step)}}
 function enter(e){
  if(b.classList.contains('still')||o.disabled||e?.pointerType==='touch')return
  inside=true;layout()
  const r=slot.getBoundingClientRect(),dx=e?(e.clientX-r.left)/scale-12:0,dy=e?(e.clientY-r.top)/scale-12:0
  tx=clamp(dx/40);ty=clamp(dy/26);delay=Math.hypot(dx,dy)<13?220:500
  if(['peek','scan','return','load'].includes(state))phase('run')
  else if(['idle','close'].includes(state))phase('watch')
  if(state!=='gone')wake()
 }
 function leave(){inside=false;leftAt=performance.now();if(state==='watch')phase('close');if(state==='gone')wake()}
 function step(now){
  frame=0;const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt*1000
  const t=time,p=d=>Math.min(1,t/d),sin=Math.sin
  let squash=1,open=1,stride=0
  v+=((tx-h)*300-v*27)*dt;w+=((ty-k)*300-w*27)*dt;h+=v*dt;k+=w*dt
  switch(state){
   case 'watch':open=p(90);if(t>=delay)phase('duck');break
   case 'close':open=clamp((570-t)/120);if(t>=570)return reset();break
   case 'duck':squash=1-.26*p(70);if(t>=70)phase('jump');break
   case 'jump':x=-14.5*p(140);y=-13.5*sin(p(140)*1.571);if(t>=140)phase('shake');break
   case 'shake':x=-14.5+sin(t*.19);if(t>=150)phase('land');break
   case 'land':x=-14.5-2.1*p(120);y=-13.5*(1-p(120)**2);if(t>=120)phase('slip');break
   case 'slip':stride=sin(t*.14);if(t>=140)phase('run');break
   case 'run':stride=sin(t*.065);x-=235*dt*p(110);if(x<=limit){x=limit;phase('gone')}break
   case 'gone':if(inside)return;if(now-leftAt>=550)phase('peek');break
   case 'peek':x=limit+21*sin(p(320)*1.571);if(t>=320)phase('scan');break
   case 'scan':tx=sin(t*.013);if(t>=500)phase('return');break
   case 'return':stride=sin(t*.035);x=Math.min(-16.6,x+85*dt);if(x>=-16.6)phase('load');break
   case 'load':squash=1-.25*p(110);if(t>=110)phase('back');break
   case 'back':x=start*(1-p(320));y=-8.5*sin(Math.PI*p(320));if(t>=320)phase('settle');break
   case 'settle':squash=1-.3*Math.cos(t*.031)*Math.exp(-t/160);open=1-p(620);if(t>=620)return reset()
  }
  logo.style.display='none';live.style.display='inline'
  const tr='translate('+x+' '+(y+20*(1-squash))+') scale(1 '+squash+')'
  set(cat,'transform',tr);const look=' translate('+h+' '+k+')'
  set(cat.lastElementChild,'transform',look);set(eyes,'transform',tr+look)
  const outside=Math.hypot(x,y)>10
  const outer=live.querySelector('g[clip-path] use:last-child')
  set(outer,'fill',o.inverse?'white':'currentColor')
  set(outer,'stroke',o.inverse?'black':'currentColor')
  set(eyes,'fill',outside?(o.inverse?'black':'white'):'currentColor')
  for(const eye of eyes.children)set(eye,'ry',o.eyes===false?0:1.5*open)
  const dir=['return','peek','scan','back','load'].includes(state)?-1:1
  let d='M12 17q'+(dir*9)+' 3 '+(dir*10)+' -5'
  for(let i=0;i<4;i++){const a=8+i*2.6;d+='M'+a+' 16q0 3 '+((i-1.5)+stride*(i%2?3:-3))+' 4'}
  set(cat.firstElementChild,'d',d)
  frame=requestAnimationFrame(step)
 }
 function update(next){
  o={...o,...next};label.data=o.label??'GitHub'
  b.style.width=glass&&!o.width?'max-content':(o.width||186)+'px';b.style.height=(o.buttonHeight||48)+'px'
  slot.style.width=slot.style.height=(o.iconSize||18)+'px'
  if(!glass){host.style.height=(o.height||120)+'px';b.disabled=!!o.disabled}
  b.classList.toggle('still',!!(o.reducedMotion??mq.matches));if(b.classList.contains('still')||o.disabled)reset()
  layout()
 }
 on(b,'pointerenter',enter);on(b,'pointermove',e=>{if(state==='watch')enter(e)});on(b,'pointerleave',e=>{if(e.pointerType!=='touch')leave()})
 on(b,'click',e=>{if(o.disabled)return e.preventDefault();if(!e.detail||e.pointerType==='touch'){clearTimeout(timer);enter();timer=setTimeout(leave,900)}o.onClick?.(e)})
 on(mq,'change',()=>update({}))
 const ro=new ResizeObserver(layout);ro.observe(b);ro.observe(slot);update(options)
 return {update,destroy(){reset();ctrl.abort();ro.disconnect();if(glass){host.innerHTML=original;host.classList.remove('catBtn','still')}else b.remove();host.style.cssText=oldStyle}}
}
})()
