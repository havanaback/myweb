(()=>{
  const door=document.querySelector('#entrance');
  if(!door||door.hidden)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const leg=`<g class="leg">
    <path class="shin" stroke-width="39"/><path class="shin" stroke="#fff" stroke-width="32"/>
    <path class="sock" stroke-width="40"/><path class="sock" stroke="#fff" stroke-width="33"/>
    <g class="boot"><path d="M-19 -7 Q-2 0 14 -7 L30 -15 Q44 -4 67 1 Q79 5 79 22 H-23Z"/>
      <path d="M-23 16H79M22 -9l9 7m0-9 9 7m0-3 8 7" fill="none"/>
      <path d="M-14 0h16v10h-16z M6 3h7v7H6z" fill="#151515" stroke="none"/>
    </g>
    <path class="thigh" stroke-width="49"/><path class="thigh" stroke="#fff" stroke-width="42"/>
    <path class="shorts" stroke-width="65"/><path class="shorts" stroke="#fff" stroke-width="58"/>
  </g>`;
  door.innerHTML=`<svg aria-hidden="true" viewBox="0 0 300 460" stroke="#151515" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="#fff">

    <g class="arms" fill="none"><path class="far" stroke-width="30"/><path class="far" stroke="#fff" stroke-width="23"/></g>
    ${leg}
    <g id="bodyArt">
      <path d="M81 241 Q115 207 164 254 L187 293 Q168 318 129 323 L105 310 L101 315 L63 299Z" fill="#fff"/>
      <path d="M94 278q1 17 11 32" fill="none"/>
    </g>
    ${leg}
    <g id="torso">
      <path d="M138 130L161 91L204 112L178 158Z" fill="#fff"/>
      <path d="M58 236Q58 194 126 120L170 112L207 147Q186 186 167 249L153 270Q80 263 58 236Z" fill="#fff"/>
      <path d="M61 224Q109 251 160 257L153 270Q90 265 58 236Z" fill="#fff"/>
      <path d="M135 128Q93 148 65 146Q74 108 105 102Q144 99 176 126L168 141Z" fill="#fff"/>
      <path d="M86 132Q114 117 142 135" fill="none"/>
      <g id="headArt">
        <path d="M145 83Q134 29 201 36Q230 41 227 75L236 85Q238 90 226 91Q225 117 204 120Q168 121 145 83Z" fill="#fff"/>
        <path d="M119 56Q103 76 119 81Q108 98 135 97Q138 116 155 105Q167 117 177 99L168 76L187 82L192 58Q212 67 223 47L192 30Z" fill="#fff"/>
        <path d="M165 79C145 64 144 98 169 96" fill="#fff"/>
        <path d="M157 84l6 3" fill="none" stroke-width="2"/>
        <circle cx="204" cy="79" r="19" fill="#fff"/>
        <path d="M185 77l-19-4m57 3 6-2M196 53l15 5" fill="none"/>
        <g id="blink"><ellipse cx="211" cy="79" rx="4.5" ry="8" fill="#151515" stroke="none"/></g>
        <ellipse cx="184" cy="97" rx="9" ry="5" fill="#fff" stroke="#151515" stroke-width="2"/>
        <path d="M203 106q7-5 14-1" fill="none"/>
        <g id="cap">
          <ellipse cx="153" cy="14" rx="10" ry="6" fill="#fff"/>
          <path d="M106 83Q89 29 150 14Q198 3 222 39Q170 45 106 83Z" fill="#fff"/>
          <path d="M151 15Q132 32 145 62" fill="none" stroke="#fff" stroke-width="2"/>
          <path d="M161 42l6-19 9 12 11-8-5 15Z" stroke="none" fill="#fff"/>
          <path d="M154 58Q215 21 263 32Q273 37 260 42Q209 42 154 58Z" fill="#fff"/>
        </g>
        <path id="sweat" d="M241 63q21 4 14 12Q249 79 241 63Z" fill="#fff" stroke-width="2"/>
      </g>
      <path d="M168 131L106 209" stroke-width="13"/>
      <g id="satchel">
        <rect x="48" y="177" width="90" height="65" rx="17" fill="#fff"/>
        <path d="M48 199V188Q48 176 61 176H126Q139 176 138 195L132 205Q97 218 53 205Z" fill="#fff"/>
        <rect x="84" y="201" width="17" height="20" rx="4" fill="#fff"/>
        <path d="M89 210h7M62 225l12 3" fill="none" stroke-width="2.4"/>
      </g>
      <path d="M158 143Q178 125 213 158L202 193Q132 192 149 157" fill="#fff"/>
    </g>
    <g fill="none"><path class="near" stroke-width="33"/><path class="near" stroke="#fff" stroke-width="26"/></g>
    <path d="M263 145l7 29" stroke="#151515" stroke-width="6"/>
    <path fill="#fff" d="M281 131Q287 117 290 87Q292 79 296 84L298 113Q295 132 281 135M280 162Q284 137 291 113Q295 104 298 112L299 146Q297 160 280 162"/>
    <g transform="translate(277 158) rotate(22)"><rect x="-6" y="-13" width="12" height="25" rx="3"/><ellipse cy="-9" rx="12" ry="8"/><ellipse cy="-9" rx="8" ry="5" stroke-width="1.3"/></g>
  </svg>`;
  const q=s=>door.querySelector(s),legs=[...door.querySelectorAll('.leg')];
  const paths=new Map(['.far','.near'].map(s=>[s,door.querySelectorAll(s)]));
  function line(nodes,a,b){for(const p of nodes)p.setAttribute('d','M'+a+' L'+b)}
  const bones=legs.map(l=>['.shin','.sock','.thigh','.shorts'].map(s=>l.querySelectorAll(s)));
  const boots=legs.map(l=>l.querySelector('.boot'));
  const shift=(el,x,y)=>el.setAttribute('transform','translate('+x+' '+y+')');
  function walk(phase,strength){
    const bob=5*Math.cos(phase*2)*strength,lean=3*Math.sin(phase*2)*strength;
    shift(q('#torso'),lean,bob);shift(q('#bodyArt'),lean,bob);
    q('#satchel').setAttribute('transform','rotate('+(10+7*Math.sin(phase))*strength+' 105 204)');
    shift(q('#cap'),0,-2.8*strength*Math.abs(Math.sin(phase)));
    shift(q('#sweat'),6*Math.sin(phase),-3*Math.cos(phase));
    for(const [id,elbow,palm] of [['.near',[198+lean,178+bob],[281,155]],['.far',[207+lean,152+bob],[287,126]]])
      line(paths.get(id),elbow,palm);
    legs.forEach((l,i)=>{
      const a=phase+i*Math.PI,up=Math.max(0,-Math.sin(a))*strength;
      const foot=[86+Math.cos(a)*(34+30*strength),427-58*up];
      const hip=[117+lean,260+bob],dx=foot[0]-hip[0],dy=foot[1]-hip[1];
      const dist=Math.hypot(dx,dy),offset=Math.sqrt(Math.max(0,95**2-dist**2/4))/dist;
      const knee=[hip[0]+dx/2+dy*offset,hip[1]+dy/2-dx*offset];
      const toward=(v,f)=>foot.map((n,j)=>n+(v[j]-n)*f);
      const [shin,sock,thigh,shorts]=bones[i];
      line(shin,foot,knee);line(sock,foot,toward(knee,.46));line(thigh,hip,knee);
      line(shorts,hip,hip.map((n,j)=>n+(knee[j]-n)*.56));
      boots[i].setAttribute('transform','translate('+foot.join(' ')+') rotate('+(up*34)+')');
    });
  }
  const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const home=document.getElementById('home');
  let raf,start;
  function end(){
    cancelAnimationFrame(raf);door.remove();window.removeEventListener('keydown',key);
    window.removeEventListener('wheel',end);reduce.removeEventListener('change',end);
  }
  function key(e){if(['Escape','Tab','Enter',' '].includes(e.key))end()}
  function run(now){
    start??=now;
    const t=(now-start)/1000;
    if(t>=3.9||home.getBoundingClientRect().bottom<=0||reduce.matches)return end();
    const size=Math.min(innerHeight*.37,innerWidth*.49);
    const pause=smooth((t-1.74)/.56)-smooth((t-2.3)/.56);
    const travel=innerWidth*.6*smooth(t/1.96)+(innerWidth*.4+size*1.08)*smooth((t-2.13)/1.77);
    walk(travel/(size/300*256)*Math.PI*2+.24,.96-.8*pause);
    const eye=1-.92*Math.exp(-(((t-2.1)/.075)**2));
    q('#blink').setAttribute('transform','translate(0 79) scale(1 '+eye+') translate(0 -79)');
    door.style.setProperty('--push',travel+'px');
    raf=requestAnimationFrame(run);
  }
  door.onclick=end;
  window.addEventListener('keydown',key);window.addEventListener('wheel',end,{passive:true});
  reduce.addEventListener('change',end);
  raf=requestAnimationFrame(run);
})();
