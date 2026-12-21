(()=>{
  const door=document.querySelector('#entrance');
  if(!door||door.hidden)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const leg=`<g class="leg">
    <path class="shin" stroke-width="39"/><path class="shin" stroke="#303b53" stroke-width="32"/>
    <path class="sock" stroke-width="40"/><path class="sock" stroke="#ff7049" stroke-width="33"/>
    <g class="boot"><path d="M-19 -7 Q-2 0 14 -7 L30 -15 Q44 -4 67 1 Q79 5 79 22 H-23Z"/>
      <path d="M-23 16H79M22 -9l9 7m0-9 9 7m0-3 8 7" fill="none"/>
      <path d="M-14 0h16v10h-16z M6 3h7v7H6z" fill="#4174e5" stroke="none"/>
    </g>
    <path class="thigh" stroke-width="49"/><path class="thigh" stroke="#303b53" stroke-width="42"/>
    <path class="shorts" stroke-width="65"/><path class="shorts" stroke="#303b53" stroke-width="58"/>
  </g>`;
  door.innerHTML=`<svg aria-hidden="true" viewBox="0 0 300 460" stroke="#161e30" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="#fff">

    <g class="arms" fill="none"><path class="far" stroke-width="30"/><path class="far" stroke="#244ba7" stroke-width="23"/></g>
    ${leg}
    <g id="bodyArt">
      <path d="M81 241 Q115 207 164 254 L187 293 Q168 318 129 323 L105 310 L101 315 L63 299Z" fill="#303b53"/>
      <path d="M94 278q1 17 11 32" fill="none"/>
    </g>
    ${leg}
    <g id="torso">
      <path d="M138 130L161 91L204 112L178 158Z" fill="#ffbf8e"/>
      <path d="M58 236Q58 194 126 120L170 112L207 147Q186 186 167 249L153 270Q80 263 58 236Z" fill="#4379ef"/>
      <path d="M61 224Q109 251 160 257L153 270Q90 265 58 236Z" fill="#244ba7"/>
      <path d="M135 128Q93 148 65 146Q74 108 105 102Q144 99 176 126L168 141Z" fill="#5e95ff"/>
      <path d="M86 132Q114 117 142 135" fill="none"/>
      <g id="headArt">
        <path d="M148 96Q117 24 194 31Q231 33 226 77L233 88L224 92Q222 133 169 112Z" fill="#ffcea4"/>
        <path d="M147 107Q119 93 123 64L113 68Q112 36 137 30L129 16L157 21Q172 6 200 13L210 5L209 19Q243 17 239 51L223 45L212 60L201 44L181 66L179 50L157 91Z" fill="#202c44"/>
        <path d="M129 73Q115 20 173 16Q193 15 204 24Q145 20 148 77Z" fill="#ff693e"/>
        <rect x="128" y="57" width="41" height="49" rx="17" fill="#34405b" transform="rotate(-13 149 81)"/>
        <circle cx="146" cy="82" r="14" fill="#ff6947"/><path d="M141 82h10m-5-5v10" stroke="white" stroke-width="3"/>
        <path d="M204 66l12 4M199 101q8 5 14-1" fill="none"/>
        <ellipse cx="212" cy="81" rx="4" ry="7" fill="#161e30" stroke="none"/>
        <ellipse cx="192" cy="90" rx="9" ry="5" fill="#ff997d" stroke="none"/>
        <path id="sweat" d="M241 63q21 4 14 12Q249 79 241 63Z" fill="#81d6ff" stroke-width="2"/>
      </g>
      <path d="M173 130L103 218" stroke-width="10"/>
      <g id="cam">
        <rect x="66" y="197" width="69" height="45" rx="7" fill="#242d42"/>
        <path d="M67 212v-9q0-6 7-6h15l5-7h19l5 7h11q6 0 6 6v9Z" fill="#dde7f7"/>
        <circle cx="105" cy="220" r="17" fill="#acbdcd"/><circle cx="105" cy="220" r="11" fill="#193865"/><circle cx="109" cy="216" r="4" fill="#99f0ff" stroke="none"/>
        <rect x="75" y="201" width="9" height="6" fill="#ef432b" stroke="none"/>
      </g>
      <path d="M158 143Q178 125 213 158L202 193Q132 192 149 157" fill="#4379ef"/>
    </g>
    <g fill="none"><path class="near" stroke-width="33"/><path class="near" stroke="#4379ef" stroke-width="26"/></g>
    <path d="M263 145l7 29" stroke="white" stroke-width="6"/>
    <path fill="#ffcea4" d="M281 131Q287 117 290 87Q292 79 296 84L298 113Q295 132 281 135M280 162Q284 137 291 113Q295 104 298 112L299 146Q297 160 280 162"/>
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
    q('#cam').setAttribute('transform','rotate('+(15+9*Math.sin(phase))*strength+' 105 204)');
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
  let raf,start;
  function end(){
    cancelAnimationFrame(raf);door.remove();window.removeEventListener('keydown',key);
    window.removeEventListener('wheel',end);reduce.removeEventListener('change',end);
  }
  function key(e){if(['Escape','Tab','Enter',' '].includes(e.key))end()}
  function run(now){
    start??=now;
    const t=(now-start)/1000;
    if(t>=3.9||scrollY||reduce.matches)return end();
    const size=Math.min(innerHeight*.37,innerWidth*.49);
    const pause=smooth((t-1.74)/.56)-smooth((t-2.3)/.56);
    const travel=innerWidth*.6*smooth(t/1.96)+(innerWidth*.4+size*1.08)*smooth((t-2.13)/1.77);
    walk(travel/(size/300*256)*Math.PI*2+.24,.96-.8*pause);
    door.style.setProperty('--push',travel+'px');
    raf=requestAnimationFrame(run);
  }
  door.onclick=end;
  window.addEventListener('keydown',key);window.addEventListener('wheel',end,{passive:true});
  reduce.addEventListener('change',end);
  raf=requestAnimationFrame(run);
})();
