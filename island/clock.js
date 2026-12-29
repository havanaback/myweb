(()=>{
const root=document.querySelector('#days'),row=root.querySelector('div'),end=Date.parse(root.dataset.end)
let timer,last=''
function refresh(){
 clearTimeout(timer)
 const diff=end-Date.now(),n=Math.max(0,Math.ceil(diff/86400000)),str=String(n).padStart(2,'0')
 if(last!==str){
 row.replaceChildren()
 for(let i=0;i<str.length;i++){
  const b=document.createElement('b')
  function half(value,low){
   const s=document.createElement('span');s.textContent=value
   if(low)s.className='low'
   b.append(s);return s
  }
  half(str[i]);half(str[i],true)
  if(last[i]&&last[i]!==str[i]&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const old=half(last[i],true),top=half(last[i]),bottom=half(str[i],true)
   top.animate({transform:['rotateX(0)','rotateX(-90deg)']},{duration:320,fill:'forwards',easing:'ease-in'})
   bottom.animate({transform:['rotateX(90deg)','rotateX(0)']},{duration:380,delay:320,fill:'both',easing:'ease-out'}).onfinish=()=>{old.remove();top.remove();bottom.remove()}
  }
  row.append(b)
 }
 last=str;row.setAttribute('aria-hidden','true');root.setAttribute('role','timer');root.setAttribute('aria-label','倒计时 '+n+' 天')
 }
 if(n)timer=setTimeout(refresh,Math.min(60000,diff-(n-1)*86400000+10))
}
refresh();document.addEventListener('visibilitychange',refresh);addEventListener('pageshow',refresh)
new IntersectionObserver(([e],io)=>{if(e.isIntersecting){io.disconnect();const s=document.createElement('script');s.src='island/map.js';document.head.append(s)}},{rootMargin:'700px'}).observe(document.querySelector('#dream'))
})()
