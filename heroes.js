function createBattle(){
  const mobile=window.compactHome;
  const layer=document.createElement('canvas'), c=layer.getContext('2d');
  const hitZones=[];
  function rainZone(a,scale=1){
    const k=scale*size/unit;
    const height=a.id<6?100:shortRigs[a.id-6][0]*10+28;
    hitZones.push([(a.x+.5)*w,(ground+(a.depth-a.lift)*size)/unit-height*k,
      (a.id<6?15:21)*k,height*k]);
  }
  const view=document.createElement('canvas');
  const rig=createRig(view,['web','claw','armor','shield','tiga','zero','bear','lamb','monkey','dragon','gourd','lotus','bellcat','volt','father','son','violet','rider'],()=>{if(w)window.requestAnimationFrame(()=>drawHome())},bindArms);
  function drawHome(){window.draw(0)}
  const {move,rx,ry,rz,chain,pivot}=rig;
  const {sin,cos,PI,min,max}=Math;
  const maskCanvas=document.createElement("canvas"),reader=maskCanvas.getContext("2d",{willReadFrequently:true});
  let time=0, pixels,top,ratio;
  const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  const line=(color,width,...pts)=>{
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.stroke();
  };
  function dot(color,x,y,r,b=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,b,0,0,7);c.fill()
  }
  function shape(color,path){
    c.fillStyle=color;c.fill(new Path2D(path))
  }
  function star(x,y,r){
    c.beginPath();
    for(let i=0;i<10;i++){
      let a=i*PI/5,b=r*(i%2?.45:1);
      c.lineTo(x+sin(a)*b,y-cos(a)*b);
    }
    c.fillStyle='white';c.fill()
  }
  function metal(col,r){
    const g=c.createLinearGradient(-r,0,r,0);
    [col,'#ffffff80','#0004'].forEach((x,i)=>g.addColorStop(i/2,x));
    return g
  }
  function flatActor(id,x,y,dir,attack,run,angle,air){
    const web=id===0,wolf=id===1,iron=id===2,cap=id===3;
    const main=['#db1934','#ffc916','#ab0926','#154676','#bfc7d2','#2548b2'][id];
    const boot=['#d91a34','#174e89','#b31327','#883638','#b3b8bb','#c4222c'][id];
    const trim=['#1758a4','#f2ad6f','#daaa51','#edece4','#5725a0','#dceaff'][id];
    const black='#172034';
    c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle);
    const gait=sin(time*15)*run;
    for(const s of [-1,1]){
      const foot=15*s+gait*s*15,raise=max(0,s*gait)*13+air*(s>0?17:6);
      const knee=foot*.6+5+raise*.57;
      line(black,13,s*5,0,knee,20-raise*.72,foot,42-raise);
      line(web?trim:iron?trim:main,11,s*5,0,knee,20-raise*.72);
      line(boot,10,knee,20-raise*.72,foot,42-raise,foot+5,43-raise);
      line('#ffffff4a',2,knee-2,21-raise*.72,foot-2,38-raise);
    }
    shape(black,'M-11 4L-20 -31Q-4 -43 20 -32L11 4Z');
    shape(main,'M-10 2L-19 -30Q-4 -41 19 -31L10 2Z');
    shape(metal(main,18),'M-9 1L-18 -30Q-4 -41 18 -31L9 1Z');
    if(cap){for(let i=-9;i<10;i+=4)line(i%8===-1||i%8===7?'#bc2737':'white',4,i,-14,i,-3);star(2,-24,8)}
    if(iron){shape('#c4ffff','M-6 -28H10L2 -17Z');for(let j=0;j<3;j++)line('#681324',2,-9,-15+j*5,1,-11+j*5,10,-15+j*5)}
    if(wolf){for(const s of [-1,1])for(let i=0;i<3;i++)line(black,3,s*(15-i*2),-25+i*7,s*8,-21+i*7)}
    if(web){dot(black,2,-22,2.6,5);for(let j=-1;j<2;j++)line(black,1.3,-5,-22+j*7,2,-22+j*2,9,-22+j*7)}
    line(black,4,-10,-1,10,-1);
    for(const s of [-1,1]){
      const reach=s>0?attack:0;
      let ax=s*(21+reach*23),ay=-12-16*reach-s*gait*8;
      if(web&&s<0&&air){ax+=16*air;ay-=47*air}
      const ex=(ax+s*16)*.5+s*4,ey=(ay-30)*.5+7*(1-reach);
      line(black,11,s*15,-29,ex,ey,ax,ay);
      line(trim,9,s*15,-29,ex,ey);line(boot,9,ex,ey,ax,ay);
      dot(wolf?boot:main,s*15,-29,6.4);dot(boot,ax,ay,5.6);
      if(wolf)for(let i=-1;i<=1;i++)line('#93aec2',1.65,ax,ay+i*2,ax+s*16,ay+i*4-5);
      if(iron)dot('#d2ffff',ax+3,ay,2.7);
      if(cap&&s>0){
        c.save();c.translate(ax,ay);c.scale(.78,1);
        ['#6c1820','#ca2331','#fbf6e7','#b7172b','#15447e'].forEach((v,i)=>dot(v,0,0,[22,21,17,13,9][i]));
        star(0,0,8);c.restore()
      }
    }
    c.translate(3,-46);dot(black,0,0,12,14);dot(main,0,0,11,13);
    if(web){
      for(let j=-1;j<2;j++)line('#64172a',.8,j*8,-9,3,4,j*7,10);
      for(let j=-1;j<2;j++)line('#64172a',.8,-9,j*6,3,j*6+2,10,j*6);
    }
    if(id>=4){
      dot('#b9c4d3',0,0,11,14);dot('#4deaff',-1,25,4);
      shape('#eff4fa',id===4?'M-3 -12L0 -20L3 -12Z':'M-9 -9L-13 -19L-4 -11L4 -11L13 -19L9 -9Z');
    }
    if(wolf||cap){dot('#f2ac79',2,7,7,5);line('#683133',1,1,8,6,8)}
    if(iron)shape(trim,'M-9 -8L-2 -6H5L10 -9L10 3L6 10H-3L-8 5Z');
    if(cap){c.fillStyle='white';c.font='bold 9px sans-serif';c.fillText('A',0,-4)}
    for(const s of [-1,1]){
      c.save();c.translate(2,0);c.scale(s,1);
      if(wolf)shape('#101827','M0 5Q0 -2 16 -16Q14 6 0 5');
      if(web)shape('#171727','M0 5L9 -6Q11 7 0 5');
      shape(iron?'#acffff':id===5?'#ffe55a':'white',web?'M2 4L8 -3Q9 5 2 4':'M1 2L8 0L6 3L2 4Z');
      c.restore()
    }
    c.restore()
  }
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const range=(a,b)=>mix(a,b,Math.random());
  const choose=list=>list[Math.floor(Math.random()*list.length)];
  const {abs,hypot,atan2,exp}=Math;
  const tau=2*PI;
  const ramp=(t,a,b)=>ease((t-a)/(b-a));
  const pulse=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
  const project=(m,x,y,z)=>{
    const at=i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12];
    return [10*at(0),-10*(at(1)-.041*at(2))];
  };
  let space,size,headroom,ground,night,cast=[],elapsed=0,meetAt=5,drillAt=0;
  const canopies=[];
  // Normalized destinations survive viewport changes. Each actor owns its
  // schedule, stride, gaze and pose. Only a short encounter shares a clock.
  function begin(a,kind,duration,to=a.x){
    a.ledge=null;
    a.kind=kind;a.age=0;a.length=duration;a.from=a.x;a.to=to;
    a.side=Math.sign(to-a.x)||a.dir;
    a.partner=null;a.rhythm=range(.77,1.05);

    if(kind==='swing'||kind==='snap'){
      const count=kind==='snap'?1:clamp(Math.round(abs(to-a.x)*space/295),1,3);
      a.anchors=Array.from({length:count},(_,i)=>({
        x:clamp(mix(a.x,to,(i+.66)/count)+range(-.13,.13),-.488,.488),
        y:range(.28,.94),s:i%2?a.side:-a.side
      }));
      a.startLift=0;a.waypoint=null;
      if(kind==='swing'){
        a.peak=a.first ? .95 : range(.29,1);
        a.anchors.forEach(h=>h.y=range(a.peak,1.03));
      }
      a.first=false;
    }
  }
  const ledges=[...hero.querySelectorAll('h1,#badge-open,#theme-switch,.repo-star,#weather')];
  let visit=0,nextVisit=0;
  function platform(a){
    const box=hero.getBoundingClientRect(),r=a.ledge.getBoundingClientRect();
    const title=a.ledge.matches('h1');
    const width=title?min(r.width,parseFloat(getComputedStyle(a.ledge).fontSize)*8):r.width;
    const mid=(r.left+r.width/2-box.left)/box.width-.5;
    const half=min(width*.34,112)/box.width;
    const y=r.top-box.top+(title?r.height*.16:1);
    return {left:mid-half,right:mid+half,lift:(ground-y*h*unit/box.height)/size};
  }
  function visitLedge(a){
    const n=visit++;
    begin(a,'swing',2.1);
    a.ledge=ledges[n%2?0:1+(n/2)%4];
    a.takeoffDepth=a.depth;
    const b=platform(a);
    a.side=a.x<(b.left+b.right)/2?1:-1;
    a.to=a.side>0?b.left:b.right;
    a.length=clamp(1.65+abs(a.x-a.to)*space/430,1.9,3.5);
    a.anchors=[{x:a.to,y:b.lift*size/ground,s:-a.side}];
    nextVisit=time+14;
  }
  function destination(a,far=false){
    const edge=.5-74/space;
    let best=a.x,score=-Infinity;
    for(let k=0;k<24;k++){
      const x=range(-edge,edge),d=abs(x-a.x)*space;
      const clearance=min(...cast.filter(p=>p!==a).map(p=>abs(p.to-x)*space));
      const value=min(clearance,space*.21)+min(d,far?space*.48:155)+range(0,42);
      if(value>score){best=x;score=value}
    }
    return best;
  }
  function travel(a,type,to){
    const d=abs(to-a.x)*space;
    const speed={swing:245,fly:305,run:205,walk:73}[type];
    const length=clamp(d/speed*range(.9,1.15), type==='swing'||type==='fly'?2.5:1.35,10);
    begin(a,type,length+.78,to);
  }
  // The two flyers have a common route, but bank, brake and touch down
  // at different times. Their next pass begins only when both are free.
  let launchAt=Infinity,route;
  function launch(first=false){
    const dir=first?1:Math.random()<.5?-1:1;
    route={dir,span:range(.291,.344),cycle:first?15:range(13.5,16.6)};
    launchAt=time+route.cycle+range(13,20);
    for(const a of cast.slice(4)){
      begin(a,'patrol',route.cycle+(a.id-4)*.51,destination(a,true));
      a.seat=false;a.dir=dir;
      a.launchTime=-(a.id-4)*.17;
      a.bank=a.pitch=a.turn=0;
      if(first)a.yaw=a.gaze=.77*dir;
    }
  }
  function landNearFriend(a){
    const people=cast.slice(0,4).filter(b=>b.lift<80&&!b.partner);
    const edge=.5-56/space;
    const positions=people.flatMap(b=>[-1,1].map(s=>b.to+s*94/space))
      .filter(x=>abs(x)<edge&&cast.every(b=>b===a||abs(b.to-x)*space>66));
    a.to=positions.length?choose(positions):destination(a);a.seat=true;
  }
  function flyTogether(a){
    const {age:t,length:L}=a,side=a.id===4?-1:1;
    a.launchTime=t-(a.id-4)*.17;
    const climb=ramp(a.launchTime,1.08,3.04);
    const descend=ramp(t,L-3.39,L-.51);
    if(!a.seat&&t>L-3.55)landNearFriend(a);
    const start=2.68;
    const u=clamp((t-start)/(L-2.43-start));
    const phase=PI*(.165+1.876*u);
    const offset=side*min(.087,82/space);
    const x=route.dir*(-route.span*cos(phase)+offset*cos(phase*1.6));
    // Bank below the glass GitHub control, including on narrow phones.
    const nearButton=ramp((x+.5)*space*size,space*size-310,space*size-190);
    const height=85+18*cos(phase*2)+side*34*sin(phase*1.6);
    const alt=ground/size-47-mix(height,113+side*20,nearButton)/size;
    const forward=sin(phase);
    a.x=mix(mix(a.from,x,ramp(a.launchTime,1.62,3.65)),a.to,descend);
    a.air=climb*(1-descend);
    // Hold a passing side until the path clears, rather than flipping
    // direction as Spider-Man moves through the same altitude.
    const cruise=alt*a.air,ceiling=ground/size-82;
    let avoid=0;
    for(const b of (a.id===4?[cast[0]]:[cast[0],cast[4]])){
      const dx=abs(b.x-a.x)*space, dy=cruise+avoid-b.lift;
      const proximity=(1-ramp(dx,68,176))*(1-ramp(abs(dy),45,131))*ramp(a.air,.68,.98);
      const key='pass'+b.id;
      if(!proximity){a[key]=0;continue}
      a[key] ||= b.lift+75>ceiling||dy<0?-1:1;
      const padding=b.id===0?78:52;
      avoid+=a[key]*max(0,padding-dy*a[key])*proximity;
    }
    a.lift=clamp(cruise+follow(a,'avoid',clamp(avoid,-120,98),23),0,ceiling);
    a.bank=ramp(a.launchTime,1.85,3.42)*(1-ramp(t,L-3.3,L-1.1));
    a.dir=route.dir*(forward>0?1:-1);
    a.side=a.dir;
    a.pace=a.run=a.hop=0;
    a.power=pulse(t,0,.42,L-.6,L);
    const bearing=clamp(forward*3.17,-1,1)*route.dir;
    const facing=mix(bearing*(1.17+.18*cos(phase*2.1+side)),(a.to<0?1:-1)*.65,descend);
    a.yaw=mix(a.yaw,facing,1-exp(-elapsed*5.8));
    a.gaze=mix(a.gaze,clamp(facing+route.dir*.29*cos(phase),-1.5,1.5),1-exp(-elapsed*9));
    a.depth=mix(a.depth,side*6,1-exp(-elapsed*4));
    a.turn=cos(phase);
    a.pitch=sin(phase*2.2+side*.78);
    a.stride=6.15;
  }
  function greetNeighbor(a){
    const friend=cast.slice(0,4).filter(b=>b!==guest&&!b.partner&&b.lift<3&&b.pace<.29&&
      !['ready','beam','throw','rope'].includes(b.kind)&&abs(b.x-a.x)*space>62)
      .sort((l,r)=>abs(a.x-l.x)-abs(a.x-r.x))[0];
    if(!friend)return false;
    const kind=abs(friend.x-a.x)*space>158&&!cast.some(p=>p.kind==='plane')?'plane':'hello';
    for(const [p,q] of [[a,friend],[friend,a]]){
      begin(p,kind,kind==='hello'?3.7:5);p.partner=q;p.side=p.dir=Math.sign(q.x-p.x)
    }
    meetAt=time+4;
    return true;
  }
  function initialize(){
    const places=[-.354,-.116,.135,.36];
    for(let i=3;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [places[i],places[j]]=[places[j],places[i]];
    }
    places.push(-.237,.247);
    cast=places.map((x,id)=>{
      const dir=x<0?1:-1;
      return {id,x:x+range(-.017,.017),dir,yaw:dir*.54,gaze:dir*.54,
        first:true,offset:range(0,tau),step:0,pace:0,depth:range(-7,6),
        joints:{},history:[],nextLook:range(1,2),glance:0};
    });
    cast.forEach(a=>a.to=a.x);
    if(rig.active){
      playKids();visitors();
      friends.forEach((a,i)=>{
        a.x=(i-1)*64/space;
        a.depth=i===1?5:13;
      });
      gather(true);
      return;
    }
    startActivities();
  }
  function startActivities(){
    visitLedge(cast[0]);
    begin(cast[1],'claws',range(2.7,4));
    begin(cast[2],'scan',range(3.6,5));
    begin(cast[3],'throw',range(2.5,3.6));
    launch(true);
  }
  const hobbies=[
    ['photo','yoyo'],['apple','coffee'],['drone','planet'],
    ['ball','sketch'],['sunbeam','stars'],['orbit','sparks']
  ];
  function pastime(a){
    const {kind:k,power:p,age:t,dir}=a;
    if(!hobbies[a.id].includes(k))return;
    const [x,y]=a.palm;
    const q=(t*1.32)%1,arc=4*q*(1-q);
    c.save();c.translate(x,y);c.scale(p,p);
    if(k==='photo'){
      c.translate(dir*6,-6);c.fillStyle='#242631';c.fillRect(-10,-7,20,14);
      c.fillRect(-6,-10,8,4);dot('#a7c1cc',0,0,6);dot('#254060',0,0,4);
      dot('#fff',1,-1,1.6);light(dir*7,-6,26*abs(sin(3*t))**24+.01,'#fffce4');
    }else if(k==='yoyo'){
      const v=23+17*sin(t*6),u=12*sin(t*3);
      line('#8196ad',1.6,0,0,u,v);dot('#bf192c',u,v,7);dot('#fafafa',u,v,3);
    }else if(k==='coffee'){
      c.translate(dir*6,-7);dot('#9a5b37',9,0,5);dot('#f5cc96',9,0,3);
      c.fillStyle='#c68146';c.fillRect(-8,-6,16,13);dot('#432620',0,-6,8,2);
      for(let i=0;i<3;i++)line('#b2a69c',1.4,i*5-5,-11,i*5-5+sin(t*5+i)*3,-16,i*5-5,-22);
    }else if(k==='ball'||k==='apple'){
      c.translate(dir*4,-9-39*arc);c.rotate(q*tau);
      if(k==='apple'){dot('#eb4938',0,0,8);dot('#76ac37',3,-8,5,2);dot('#ffd9bc',-3,-3,2)}
      else{dot('#f09c32',0,0,10);line('#623419',1.4,-10,0,10,0);line('#623419',1.4,0,-10,0,10)}
    }else if(k==='sketch'){
      c.rotate(.14);c.fillStyle='#ad6b3a';c.fillRect(-13,-22,26,28);
      c.fillStyle='#fff5da';c.fillRect(-11,-20,22,24);
      line('#33435d',1.4,-9,0,-4,-11,2,-4,6,-9,10,0);
      line('#df9226',2.8,7*sin(t*6),-6,16+7*sin(t*6),-18);
    }else if(k==='drone'){
      c.translate(dir*16+14*sin(t*3),-32-7*sin(5*t));
      line('#394454',3,-12,0,12,0);dot('#ac1929',0,0,7,5);dot('#a6faff',1,0,3);
      for(const s of [-1,1])dot('#899bae',s*12,-3,5+4*sin(35*t),1.3);
    }else{
      const gold=k==='sunbeam'||k==='sparks',color=gold?'#ffac26':'#34badd';
      c.translate(dir*9,-21+4*sin(t*4));light(0,0,23,color);
      if(k==='planet'||k==='sunbeam'){
        dot(color,0,0,10);
        if(k==='planet'){c.beginPath();c.ellipse(0,0,20,4,-.4,0,tau);c.strokeStyle='#75cfe8';c.lineWidth=2;c.stroke()}
        else for(let i=0;i<9;i++){c.rotate(tau/9);line('#ffc84f',2,0,13,0,18+3*sin(t*5))}
      }else for(let i=0;i<6;i++){
        const r=k==='sparks'?32*((t+i/6)%1):18;
        const u=r*cos(t*3+i*tau/6),v=r*sin(t*3+i*tau/6)*(k==='orbit'?.43:1);
        dot(color,u,v,3);if(k==='stars')line('#87d3ff',1,u,v,0,0);
      }
    }
    c.restore()
  }
  function plan(a){
    if(a.ledge){
      const b=platform(a),node=a.ledge;
      if(a.kind==='swing'){
        begin(a,'walk',.65+(b.right-b.left)*space/92,a.side>0?b.right:b.left);
        a.ledge=node;
      }else{
        travel(a,'swing',destination(a,true));
        a.startLift=b.lift/(ground/size-119);
        a.peak=min(1,a.startLift+.14);
        a.anchors.forEach(h=>h.y=min(1,a.peak+.1));
      }
      return;
    }
    if(!a.id&&time>=nextVisit){visitLedge(a);return}
    if(a.kind==='patrol'){begin(a,'rayWait',2);return}
    if(a.kind==='rays'){begin(a,'rest',2.6);return}
    if(a.kind==='rest'){
      if(greetNeighbor(a))return;
      a.side=a.dir;begin(a,'salute',2.45);return;
    }
    if(a.id>=4&&time>=launchAt){begin(a,'watch',1.2);return}
    if((a.id===2||a.id===3)&&time>=drillAt){
      const b=cast[5-a.id];
      if(!b.partner&&b.kind==='ready'){
        const dist=abs(b.x-a.x)*space;
        if(dist>125){
          for(const [actor,other] of [[a,b],[b,a]]){
            begin(actor,'beam',5);actor.partner=other;actor.side=actor.dir=Math.sign(other.x-actor.x);
          }
          drillAt=time+range(29,48);meetAt=time+range(5,8);return
        }
        drillAt=time+range(8,15)
      }else if(!b.partner&&b.length-b.age<=2.6&&a.kind!=='ready'){
        begin(a,'ready',b.length-b.age+.25);a.side=Math.sign(b.to-a.x)||a.dir;return
      }
    }
    const walking=['run','walk','fly','swing'].includes(a.kind);
    if(!walking&&Math.random()<.85){
      const k=choose([['swing','swing','run','walk'],['walk','run','walk'],['fly','walk','fly'],['run','walk','run'],['walk','walk','run'],['run','walk']][a.id]);
      travel(a,k,destination(a,k!=='walk'));
      return;
    }
    const choices=[['snap','rope','stretch'],['claws','read','stretch'],['scan','hover','repair'],['throw','rope','salute'],['salute','stretch','read'],['stretch','rope','salute']][a.id];
    const personal=hobbies[a.id];
    const list=[...personal,...personal,...choices,'watch'];
    if(rain&&!special())list.push('umbrella');
    const kind=choose(list.filter(k=>!a.history.includes(k)&&!cast.some(b=>b.kind===k)));
    if(!kind){begin(a,'watch',1.4);return}
    a.history=[kind,...a.history.slice(0,1)];
    if(kind==='throw'||kind==='snap')a.dir=a.x>0?-1:1;
    begin(a,kind,kind==='rope'?range(4,6):kind==='watch'?range(1.1,2.3):range(3.2,4.8));
  }
  function meet(){
    if(time<meetAt||cast.some(p=>p.kind==='ready'||p.kind==='rest'||(p.kind==='patrol'&&p.length-p.age<1.45)))return;
    meetAt=time+.55;
    // Pick nearby, unoccupied partners. A passing character can keep walking.
    const free=cast.filter(a=>!['rays','rayWait'].includes(a.kind)&&!a.ledge&&a!==guest&&a.kind!=='patrol'&&a.kind!=='rest'&&(a.id<4||time<launchAt-2)&&!a.partner&&a.lift<2&&a.pace<.28&&(a.length-a.age<.48||a.age<.28||a.kind==='watch'));
    for(const a of free){
      const b=free.find(b=>b!==a&&abs(b.x-a.x)*space>66&&abs(b.x-a.x)*space<560);
      if(!b)continue;
      const key=[a.id,b.id].sort().join('');
      const kind=key==='23'?'beam':key==='01'&&abs(b.x-a.x)*space<110?'spar':
        cast.some(p=>p.kind==='plane')||abs(b.x-a.x)*space<140?'hello':'plane';
      const duration=kind==='spar'?4:5;
      for(const [p,q] of [[a,b],[b,a]]){
        begin(p,kind,duration);p.partner=q;p.side=p.dir=Math.sign(q.x-p.x);
      }
      meetAt=time+range(6,11);break;
    }
  }
  // Soft acceleration with a constant-speed middle, so a longer route
  // adds steps instead of speeding up the cycle.
  function progress(t,len){
    const f=clamp(t/len),r=min(.29,.48/len);
    return (f<r?f*f/(2*r):f>1-r?1-r-(1-f)**2/(2*r):f-r/2)/(1-r);
  }
  function stepLength(id){return [36,30,43,26,31,31,21,34,53,24,62,60][id-6]}
  function shortLeg(side,step,pace,hip,seat=0){
    const u=(step+(side>0?.5:0))%1;
    const free=clamp((u-.53)/.47);
    const lift=sin(PI*free)**2;
    const pitch=(u-.265-ease(free))*1.76;
    return chain(move(0,.32*lift*pace,0),pivot(0,hip,0,rx(pitch*pace-.89*seat)));
  }
  function turnToward(a,angle,dt){
    const d=angle-(a.yaw??angle);
    return (a.yaw??angle)+atan2(sin(d),cos(d))*(1-exp(-dt*23));
  }
  function advance(a,dt){

    const t=a.age,L=a.length,k=a.kind,old=a.x;
    if(k==='patrol'){flyTogether(a);return}
    const u=progress(t-.32,L-.61);
    const moving=a.to!==a.from;
    const aerial=k==='fly'||k==='swing';
    // During high crossings leave most sideways travel to the crest, clear of the copy.
    const travelPhase=k==='swing'?mix(u,ease(clamp((u-.21)/.6)),a.peak*.7):u;
    a.x=mix(a.from,a.to,travelPhase);
    if(a===guest){
      const clock=mealTime();
      const table=(131+tableX())/space;
      a.x=mix(a.from,table,ramp(clock,.05,3.45))+(parade(clock)-tableX()*ramp(clock,10.65,13))/space;
      a.to=a.x;
      a.side=clock<3.4?Math.sign(table-a.from)||-1:-1;
    }
    if(k==='swing'&&a.waypoint){
      const mid=a.waypoint.x;
      a.x=u<.53?mix(a.from,mid,ease(u/.53)):mix(mid,a.to,ease((u-.53)/.47));
    }
    const ledge=a.ledge&&platform(a);
    if(ledge){
      const end=a.side>0?ledge.right:ledge.left;
      a.to=k==='walk'?end:ledge.left+ledge.right-end;
      a.x=mix(k==='walk'?ledge.left+ledge.right-end:a.from,a.to,u);
      if(k==='swing')Object.assign(a.anchors[0],{x:a.to,y:ledge.lift*size/ground});
    }
    const prevDepth=a.depth;
    // Stagger in depth while crossing, then return to the foot path.
    let lane=5*sin(a.x*5+a.offset);
    for(const b of cast)if(b!==a){
      const near=1-ramp(abs(b.x-a.x)*space,32,125);
      lane+=(a.id>b.id?15:-15)*near*(1-b.air||0)
    }
    const nearTable=1-ramp(abs(a.x*space-parade(mealTime())-tableX()*gathering(mealTime())-25),157,242);
    a.depth=mix(a.depth,a===guest?13+tableDepth*gathering(mealTime()):clamp(lane,-15,15)-nearTable*102,1-exp(-dt*9));
    if(ledge)a.depth=k==='walk'?0:a.takeoffDepth*(1-ease(u));
    if(k==='rays'){
      const u=ramp(t,0,1.12);
      a.x=mix(a.from,a.to,u);
      a.depth=mix(prevDepth,-153,u);
    }
    const dx=(a.x-old)*space,dz=(a.depth-prevDepth)/depthScale;
    const delta=hypot(dx,dz);
    const speed=dt?delta/dt:0;
    const run=ramp(speed,82,188);
    a.pace=mix(a.pace,aerial?0:ramp(speed,0,65),1-exp(-dt*17));
    a.run=mix(a.run||0,run,1-exp(-dt*12));
    a.stride=mix(6.15,10.2,a.run);
    if(!aerial)a.step+=delta/(10*a.stride);
    a.dir=a.side;
    a.lift=0;
    a.power=pulse(t,0,.55,L-.56,L);
    a.air=aerial?pulse(t,.32,.87,L-.85,L-.32):0;
    if(aerial){
      if(k==='fly')a.lift=a.air*(44+5*sin(t*4));
      else{
        // The upper limit follows the actual page, leaving room only for the body.
        const ceiling=ground/size-119;
        const peak=a.waypoint?clamp(a.waypoint.y*ground/size-51,18,ceiling):ceiling*a.peak;
        const climb=sin(PI*.5*clamp(u/.53)),fall=cos(PI*.5*clamp((u-.53)/.47));
        a.lift=mix(a.startLift*ceiling,peak,climb)*fall;
        if(a.startLift)a.air=max(a.air,1-ramp(t,.35,.87));
      }
    }
    if(ledge){
      a.lift=k==='walk'?ledge.lift:ledge.lift*ease(u)+sin(PI*u)**2*min(85,ledge.lift*.35);
      if(k==='swing')a.air=pulse(t,.29,.65,L-.67,L-.28);
    }
    if(k==='hover')a.lift=(46+6*sin(t*3))*a.power;
    if(k==='rope'){
      const q=(t/a.rhythm)%1;
      a.hop=max(0,1-((q-.5)/.31)**2)*a.power;
      a.lift=a.hop*23;
    }else a.hop=0;
    if(time>a.nextLook){a.nextLook=time+range(1.2,3.3);a.glance=range(-.48,.48)}
    const side=a.dir,peer=a.partner;
    let facing=side*(peer?1.03:moving?1.38:k==='throw'?1.03:.41);
    if(k==='rope')facing*=.23;
    if(aerial)facing*=.82;
    if(k==='snap')facing=clamp((a.anchors[0].x-a.x)*6,-1.2,1.2);
    let focus=facing+(moving?-.12*side:peer?side*.1:a.glance);
    if(k==='watch'||!peer&&moving&&a.pace>.6){
      const near=cast.find(b=>b!==a&&abs(a.x-b.x)*space<130);
      if(near)focus+=clamp((near.x-a.x)*space/155,-.35,.35);
    }
    const web=webState(a);
    if(web){
      const aim=clamp((web.target[0]-a.x*space)/72,-1,1);
      focus=mix(focus,aim*1.42,web.amount);
      facing=mix(facing,aim*1.08,web.amount*(k==='swing'?.48:.84))
    }
    const other=listener(a);
    if(other&&!web){
      const look=clamp((other.x-a.x)*space/72,-1,1);
      focus=mix(focus,look*1.37,moving?.23:.87);
      if(!moving&&!peer)facing=mix(facing,.85*look,.61);
    }
    if(a===guest){
      const join=ramp(mealTime(),10.8,12.4);
      facing=mix(facing,-1.04+.85*join,ramp(mealTime(),2.85,3.85));
      focus=mix(facing,-1.35,.54);
    }
    // Follow the ground-plane tangent, taking the short turn across ±pi.
    const wrap=v=>atan2(sin(v),cos(v));
    if(k==='rays'&&t>=1.12){
      a.dir=a.to<0?1:-1;
      a.yaw+=wrap(a.dir*1.02-a.yaw)*(1-exp(-dt*10));a.gaze=a.dir*1.47;return;
    }
    if(!aerial&&speed>1){
      const heading=atan2(dx,dz);
      a.yaw=wrap(turnToward(a,heading,dt));
      a.gaze=a.yaw+clamp(wrap(heading-a.yaw),-.38,.38);
      if(abs(dx)>.001)a.dir=Math.sign(dx);
      return;
    }

    facing=a.yaw+wrap(facing-a.yaw);
    a.gaze+=wrap(focus-a.gaze)*(1-exp(-dt*(!aerial&&speed>6?18:10)));
    a.yaw=wrap(mix(a.yaw,facing,1-exp(-dt*(!aerial&&speed>6?15:moving?6.7:4.6))));
    a.gaze=a.yaw+wrap(a.gaze-a.yaw);

  }

  // A critically damped follow-through. Hands settle later than shoulders.
  function follow(a,name,target,frequency){
    const state=a.joints[name]??={x:target,v:0};
    const d=state.x-target,v=state.v+frequency*d,k=exp(-frequency*elapsed);
    state.x=target+(d+elapsed*v)*k;state.v=(state.v-frequency*elapsed*v)*k;
    return state.x;
  }
  function webState(a){
    if(!a.anchors||!['snap','swing'].includes(a.kind))return null;
    const n=a.anchors.length,t=a.age-.06,period=(a.length-.48)/n;
    const i=clamp(Math.floor(t/period),0,n-1),anchor=a.anchors[i],age=t-i*period;
    const target=[anchor.x*space,-anchor.y*ground/size];
    const alpha=pulse(age,.02,.23,period-.26,period);
    return {target,s:anchor.s,amount:alpha,shot:ramp(age,.17,.35),release:ramp(age,period-.31,period)};
  }
  function pose(a){
    const {id,x,age:t,length:L,kind:k,step,pace,run,dir,air,power:p,yaw,hop}=a;
    const X=x*space,Y=a.depth-a.lift;
    const patrol=k==='patrol',rest=k==='rest'?p:0;
    const launch=patrol?a.launchTime:0;
    const upward=ramp(launch,.04,.44)*(1-ramp(launch,1.82,3.27));
    const raise=ramp(launch,.29,.91)*(1-ramp(launch,1.92,3.34));
    const bank=patrol?a.bank:0,hi=k==='hello'?p:0;
    const flying=k==='fly'||k==='hover'||patrol,web=a.web=webState(a);
    const wave=sin(tau*t/a.rhythm);
    const greet=k==='salute'?p:0,read=k==='read'?p:0;
    const scan=k==='scan'||k==='repair'?p:0;
    const ropes=k==='rope'?p:0;
    const stretch=k==='stretch'?p:0;
    const throwPhase=ease((t-.72)/(L-1.42));
    const castShield=k==='throw'?pulse(t,.15,.78,L-.77,L-.2):0;
    const claws=k==='claws'?p:0;
    const laser=k==='beam'?pulse(t,.32,1.1,3.77,4.52):0;
    const trade=k==='plane'?sin(t/L*PI*3):0;
    const jab=k==='spar'?max(0,sin(t*5+id*PI))**3*p:0;
    const scare=k==='spar'?max(0,-sin(t*5+id*PI-.37))**4*p:0;
    const prep=patrol?(pulse(launch,.61,.93,.99,1.17)+pulse(t,L-.69,L-.44,L-.38,L)):
      k==='swing'&&a.startLift?pulse(t,L-.47,L-.29,L-.26,L):k==='rope'?p*max(0,cos(tau*t/a.rhythm)):
      ['fly','swing'].includes(k)?pulse(t,.04,.26,.29,.43)+pulse(t,L-.47,L-.29,L-.26,L):0;
    const breathing=sin(time*(2.3+id*.11)+a.offset);
    const gait=tau*step, swing=cos(gait-.48*PI);
    const moveWeight=pace*(1-air);
    const onFoot=1-max(air,hop,pace);
    const recoil=laser*(pulse(t,.99,1.17,1.24,1.66)+pulse(t,3.3,3.44,3.58,3.98))*(id===3?.24:.14);
    const stance=.54-.22*run;
    const contact=cos(2*gait-tau*stance);
    const brace=k==='beam'?p*(id===3?.97:.72):0;
    const spring=k==='swing'?air:0;
    const arc=clamp((t-.33)/(L-.62));
    const tuck=spring*(.56+.44*cos(2*PI*(arc-.53)));
    const swingTilt=follow(a,'pendulum',spring*dir*(.19*cos(arc*tau)-.29*sin(PI*arc)+.16*sin(arc*tau))
      -dir*air*(k==='fly'?.51:0),13);
    const start=k==='run'?.17*pulse(t,.06,.4,.48,1.12)-.16*pulse(t,L-.96,L-.54,L-.31,L):0;
    // Weight transfers over the supporting foot while hips and shoulders
    // counter-rotate. The rib cage catches up a little after the waist.
    const shift=follow(a,'weight',-.19*moveWeight*cos(gait-PI*stance)+.132*onFoot*sin(.94*time+a.offset),24);
    const hipYaw=follow(a,'hips',(.15+.057*run)*cos(gait+.35)*moveWeight
      +.14*onFoot*sin(time*.88+a.offset)-.23*tuck*dir+.16*dir*jab,37);
    const hipTilt=follow(a,'tilt',-.084*moveWeight*cos(gait-.84)-.35*shift+.16*spring*sin(t*2.6),30);
    const lean=follow(a,'lean',.035+moveWeight*(.082+.18*run+.046*contact)+start+
      (patrol&&launch<2?.27:.67)*prep+.32*jab-.24*scare+.15*read+.15*scan+(patrol?-.096*bank:flying?.44*air:0)+rest*(.66+.11*cos(t*6))
      +.79*tuck-.29*spring-.15*stretch+.25*brace+.027*breathing+.07*claws-recoil,19);
    const twist=follow(a,'torso',-(.18+.095*run)*cos(gait+.78)*moveWeight+
      dir*(.35*jab+.4*castShield-.21*scare+.16*laser+.25*spring*sin(t*3.2))
      -.11*onFoot*sin(time*.88+a.offset)+.18*trade,31);
    const roll=follow(a,'roll',(patrol?bank*(a.turn*.43+.069*sin(t*3+id)):-dir*air*(flying?.22:.41*sin(t*2.7)))+
      .09*swing*moveWeight-.52*hipTilt+.09*claws*wave+.09*read,18);

    // Each leg solves a hip–ankle triangle. During stance the forward
    // coordinate subtracts exactly the distance the pelvis has travelled.
    const goals=[];
    let pelvis=-1.65*(a.sit||0)-.065-1.13*prep-.33*jab-.5*brace-.56*rest-.15*scan-.075*read-.12*abs(shift)+.029*breathing
      +moveWeight*(-.052-(.103+.115*run)*contact);
    for(const s of [-1,1]){
      const phase=(step+(s<0?0:.5))%1;
      const free=clamp((phase-stance)/(1-stance));
      const arch=sin(PI*free)**2;
      let z=a.stride*moveWeight*(stance*.5-phase+ease(free))+.28*s*(1-pace);
      z+=1.5*(a.sit||0);
      z+=(.97*brace+.65*jab)*s;
      let rise=moveWeight*(.76+.99*run)*arch;
      const float=flying?max(air,k==='hover'?p:0):air;
      z=mix(z,flying?-.68+s*.43:s*(1.21+.45*cos(t*3.7)),float);
      rise+=float*(flying?.28:s>0?1.42+.46*sin(t*3.7):.71-.36*sin(t*3.7))+hop*.77;
      if(patrol){
        z=mix(z,s*(.38+.27*a.turn)-.14,bank);rise=mix(rise,.06+.055*s*a.turn,bank);
      }
      // A leading knee folds toward the chest, the other leg trails the arc.
      z+=spring*(s>0?.56:-.72)*tuck;
      rise+=spring*(s>0?1.26:.41)*tuck;
      const hipY=s*.51*sin(hipTilt);
      z+=s*.51*sin(hipYaw);
      const pitch=moveWeight*(1.46*arch*(1-free)-.12*cos(tau*phase))+1.23*bank+.54*float*(1-bank)+.22*hop;
      rise+=.56*(1-bank)*max(0,sin(pitch));
      pelvis=min(pelvis,Math.sqrt(max(0,3.904**2-z*z))-3.91+rise-hipY);
      goals.push({s,z,rise,pitch,hipY});
    }
    const bones=[];
    const pitchBody=patrol?bank*(1.46+.195*a.pitch+.054*sin(t*2.3+id)):0;
    const base=chain(pivot(0,4.42,0,rz(swingTilt)),ry(yaw),pivot(0,4.42,0,rx(pitchBody)),move(shift,pelvis,0));
    bones[15]=chain(base,pivot(0,4.42,0,ry(hipYaw),rz(hipTilt),rx(.23*lean)));
    bones[16]=chain(bones[15],pivot(0,5.03,0,ry(.51*(twist-hipYaw)),rz(.53*(roll-hipTilt)),rx(.42*lean)));
    bones[0]=chain(bones[16],pivot(0,5.96,0,ry(.49*(twist-hipYaw)),rz(.47*(roll-hipTilt)),rx(.35*lean)));
    const gaze=follow(a,'neck',clamp(a.gaze-yaw-.78*twist,-.66,.66),24);
    const aimPitch=web?atan2(Y-84-web.target[1],abs(web.target[0]-X)+18):0;
    const friend=listener(a);
    const listen=friend?atan2((friend.lift||0)-a.lift,abs(friend.x-x)*space+40):0;
    const speaking=chat?.speaker===a?chat.alpha:0;
    const nod=follow(a,'nod',-.68*lean-.86*pitchBody-.98*upward+.33*rest+.34*read+.24*scan+.19*claws-.33*aimPitch*(web?.amount||0)
      -.42*listen+.05*speaking*sin(time*11)-.31*abs(trade)-.19*stretch+.022*breathing+.019*pace*cos(2*gait),15);
    bones[1]=chain(bones[0],pivot(0,8.18,0,ry(gaze),rx(nod),rz(-roll*.76+.055*a.glance)));
    const world=(mat,x,y,z)=>{const q=project(mat,x,y,z);return [q[0]+X,q[1]+Y]};
    a.mouth=world(bones[1],0,8.45,.59);
    a.hip=world(bones[15],0,4.42,0);a.feet=[];a.hands=[];a.elbows=[];
    const shoulder=[1.21,1.54,1.39,1.36,1.194,1.222][id];
    for(const {s,z,rise,pitch,hipY} of goals){
      const i=s<0?2:5,j=s<0?8:10,side=s*.51;
      const vertical=3.91+pelvis+hipY-rise;
      const length=hypot(vertical,z);
      const knee=Math.acos(clamp((length*length-1.96**2-1.95**2)/(2*1.96*1.95),-1,1));
      const thigh=-atan2(z,vertical)-atan2(1.95*sin(knee),1.96+1.95*cos(knee));
      bones[i]=chain(base,move(0,hipY,-side*sin(hipYaw)),pivot(side,4.42,0,
        rz(s*(.043+.064*(1-pace)+.18*spring)-shift*.23),rx(thigh)));
      bones[i+1]=chain(bones[i],pivot(side,2.46,0,rx(knee)));
      bones[i+2]=chain(bones[i+1],pivot(side,.51,0,rx(pitch-thigh-knee)));
      a.feet.push(world(bones[i+2],side,.05,.2));
      // Pectoral rotation carries the upper arm. Forearm and glove lag
      // independently and never rotate through the elbow's straight stop.
      const lead=s===-dir,hand=j===8?0:1;
      const amplitude=moveWeight*(.65+.39*run)*[1.03,.93,.88,.97,.99,1.02][id];
      const swingArm=sin(gait-tau*(stance/2+.025));
      let upper=.13+.34*run*moveWeight+s*amplitude*swingArm+.035*breathing;
      let bend=-.32-1.01*run*moveWeight+.16*s*amplitude*swingArm;
      let outward=.112+.047*moveWeight,swivel=0,wrist=0;
      function reach(amount,pitch,elbow,spread=.18,across=0,flex=0){
        upper=mix(upper,pitch,amount);bend=mix(bend,elbow,amount);
        outward=mix(outward,spread,amount);swivel=mix(swivel,across,amount);wrist=mix(wrist,flex,amount)
      }
      if(lead&&['ready','salute','watch','plane'].includes(k)){
        reach(.68*speaking,-.38,-1.19+.17*sin(time*8),.36,.18,-.21);
      }
      if(hobbies[id].includes(k)){
        const high=k==='photo'||k==='coffee', toss=k==='apple'||k==='ball';
        const dip=toss?.32*cos(t*tau*1.32):.13*sin(t*5);
        if(lead)reach(p,high?-.84:k==='yoyo'?-.38:-.64+dip,high?-1.65-.22*wave:-.89,.32,.15);
        else if(k==='photo'||k==='sketch')reach(p,-.72,-1.19+dip,.09,.68);
      }
      if(flying)reach(max(air,k==='hover'?p:0),.31,-.25,.39,0,-.34);
      if(patrol){
        reach(raise,-3.09,-.075,.14,.09,-.03);
        const extend=id===4||s<0;
        reach(bank,extend?-3.01+.095*a.turn:.36,extend?-.09:-.72,extend?.159:.35,extend?.23:.12);
      }
      reach(rest,-.04,-.41,.118,.23);
      if(lead)reach(hi,-1.91+.14*sin(t*5),-.89,.6+.21*sin(t*8),.1,.31*sin(t*8));
      if(k==='swing')reach(air,.48+s*.44+.42*tuck,-.68-.24*tuck,.57);
      if(web&&web.s===s){
        const dx=web.target[0]-X,dy=web.target[1]-Y+71;
        const amount=web.amount;
        // Undo the whole-body bank so the forearm still points up the line.
        const toward=atan2(abs(dx*cos(swingTilt)-dy*sin(swingTilt)),dy*cos(swingTilt)+dx*sin(swingTilt));
        const outside=dx*s>0;
        
        reach(amount,-toward-lean+.12,-.21,.22,outside?-.31:.14,.16)
      }
      if(id===3&&s>0)reach(laser,-1.35,-.52,.12,.07);
      if(lead){
        reach(jab,-1.78,-.085,.13,.22);
        reach(id===2?laser:0,-1.65,-.19,.09,.14,-.2);
        reach(greet,-.96,-1.83,.78,.35,-.27);
        reach(k==='umbrella'?p:0,-.52,-1.51,.13,.21);
        reach(k==='plane'?p*max(0,cos(t/L*PI*3)*(id<a.partner.id?1:-1))**4:0,-1.48,-.4);
      }
      if(id===3&&s===1)reach(castShield,-1.47+.36*sin(throwPhase*tau),-.43,.39,.26);
      reach(read,-.68,-1.28,.06,.46,.14);
      reach(scan,s<0?-.85:-.58,s<0?-1.04:-1.53+.2*wave,.14,.47,.23);
      reach(claws,-.28+s*.17*wave,-1.57+.25*s*wave,.38,.26,.06);
      reach(ropes,.03+.22*wave,-.62,.45,.09,wave*.24);
      reach(stretch,-2.73,-.34,.34+.23*wave,.14);
      reach(scare,-.9,-1.26,.36);
      if(a===guest&&s<0&&round%2===0){
        const clock=mealTime();
        reach(pulse(clock,4,5,9.2,10),-.84,-.87-.96*pulse(clock,6.2,7,8,9),.18,.12);
        reach(pulse(clock,11,12.45,23,24),.02,-.24,.83,.03);
      }
      if(a.sit)reach(a.sit,lead?-.82-.22*a.sip:-.41,lead?-1.04-.94*a.sip:-.55,.16,.2);
      const shoulderX=shoulder*s;
      const lift=follow(a,'raise'+s,.13*max(0,-upper-1.65)+.051*amplitude*s*sin(gait),19);
      const loose=(1-air)*(1-pace)*(1-p)*(1-(a.sit||0));
      const sh=follow(a,'arm'+s,upper+.066*loose*sin(time*2.6+id+s),pace>.2?48:24);
      const el=follow(a,'elbow'+s,bend-.18*loose-.14*moveWeight+.1*loose*sin(time*2.6+id+s-.6),pace>.2?34:18);
      const spread=follow(a,'spread'+s,outward,23);
      const across=follow(a,'cross'+s,swivel,19);
      bones[j]=chain(bones[0],move(0,lift,0),pivot(shoulderX,7.13,0,ry(-s*across),rz(s*spread),rx(sh)));
      bones[j+1]=chain(bones[j],pivot(shoulderX,5.81,0,rx(el)));
      bones[13+hand]=chain(bones[j+1],pivot(shoulderX,4.44,0,rx(follow(a,'wrist'+s,wrist+.18*s*amplitude*sin(gait-.42)+.09*loose*breathing,19)),ry(s*(.34*moveWeight+.22*loose)),rz(.13*moveWeight*s*cos(gait-.65))));
      a.hands.push(world(bones[13+hand],shoulderX,4.12,.2));
      a.elbows.push(world(bones[j+1],shoulderX,5.81,0));
    }
    if(id===3){
      const grip=chain(bones[14],move(shoulder,4.16,.12));
      const toss=castShield*sin(PI*throwPhase);
      const dist=min(315,space*.5-dir*X-38);

      const dx=grip[12]+dir*dist*.1*toss;
      const dy=grip[13]+toss*(4.2+1.84*cos(PI*throwPhase));
      // The rim turns toward the beam. Leave a little of the face visible.
      const source=a.partner?.palm;
      const slope=source?atan2(source[1]-Y+10*dy,abs(source[0]-X-10*dx)):0;
      const angle=follow(a,'shield',mix((yaw-.47)*.48,dir*(1.24-.35*recoil),laser),21);
      const tilt=follow(a,'brace',laser*clamp(slope,-.55,.55)+.42*recoil,24);
      // Keep the rear surface (.42 behind centre) beyond both gloves,
      // measuring clearance along the actual rotating shield normal.
      const rotation=chain(ry(angle),rx(1.21*toss+tilt));
      let gap=.89;
      if(toss<.12){
        for(const [bone,s,y] of [[14,1,4.13],[13,-1,4.13],[11,1,4.68],[11,1,5.4]]){
          const point=chain(bones[bone],move(s*shoulder,y,.12));
          const protrusion=(point[12]-dx)*rotation[8]+(point[13]-dy)*rotation[9]+(point[14]-grip[14])*rotation[10];
          gap=max(gap,.89+max(0,protrusion)*(1-ramp(toss,.04,.12)));
        }
      }
      bones[12]=chain(move(dx,dy,grip[14]),rotation,move(0,0,gap),rz(k==='throw'?throwPhase*4*PI:0),move(-1.36,-4.21,-.9));
      a.shield=world(bones[12],1.36,4.21,1.14);
    }
    a.data.fill(0);bones.forEach((m,i)=>a.data.set(m,i*16));
    a.palm=a.hands[dir===1?0:1];
    a.beam=laser;a.jab=jab;
  }

  // Short exchanges are tied to what the speakers are actually doing.
  let chat=null, nextChat=.15, lastTopic='';
  const topics={
    supper:[
      ['谁把土豆切这么薄？','俺老孙一棍拍的！','怪不得全是土豆泥。'],
      ['今天吃辣的还是清汤？','一半一半呗。','行，给你留个鸳鸯锅！'],
      ['谁的丸子漂过来了？','我的！追了它半天。','捞住啦，碗递过来。'],
      ['吃完谁洗锅呀？','你变出来的，你洗。','早知道多变双手了！'],
      ['这锅底怎么有点甜？','俺就加了一勺蜂蜜。','你那勺是汤勺吧！'],
      ['你家过年也吃火锅吗？','吃呀，还要包饺子。','下次教教我包呗。'],
      ['慢点，豆腐里面烫。','呼呼，差点烫到舌头。','来，喝口凉茶。'],
      ['下次去哪儿支锅？','找个能看晚霞的地方。','那我带上小板凳。']
    ],
    home:[
      ['你早上几点起的？','闹钟响第三遍的时候。','巧了，我按了五遍。'],
      ['周末去菜市场吗？','去！先吃碗云吞。','老地方见，别睡过头。'],
      ['你家阳台种了啥？','葱，刚冒了两个尖。','我那盆被我吃秃了。'],
      ['昨天拍的照片呢？','你每张都在眨眼。','那就说我在许愿。'],
      ['散步的时候听什么？','听楼下那只猫唠叨。','它今天又说啥了？'],
      ['今天想早点回家。','家里炖着汤呢？','嗯，莲藕排骨汤！'],
      ['晚上看电影不？','你挑片，我买爆米花。','这次别提前说结局！'],
      ['你小时候怕黑吗？','怕，所以抓萤火虫。','后来呢？','后来有路灯啦。'],
      ['上次借你的书看完没？','还差最后一页。','舍不得看完呀？'],
      ['一会儿去散步吗？','走小路吧，桂花开了。'],
      ['有谁看见我的袜子？','一只在你肩上。','另一只呢？','还在洗衣机里！'],
      ['你最拿手的菜是啥？','番茄炒蛋，你呢？','我负责把饭煮好。'],
      ['你有没有想过养只猫？','有啊，名字都起好了。','叫什么？','星期天。'],
      ['要不要来局石头剪刀布？','行，输的人去买奶茶！'],
      ['等会儿一起去寄信吧。','给谁写的呀？','给明年的自己。'],
      ['明天去爬山看日出？','你确定咱俩起得来？'],
      ['今天走了多少步？','绕了三个按钮，没数。'],
      ['你喜欢海边还是山里？','海边！想去捡贝壳。'],
      ['新学了个冷笑话。','等我披件外套再讲。'],
      ['冰箱里还有西瓜吗？','留了中间那块给你。']
    ],
    pocket:[['口袋里怎么有张车票？','带我去未来看看！'],['想吃铜锣烧吗？','掰一半，咱俩分！']],
    punch:[['陪我练两下拳？','先帮我拧开瓶盖吧。'],['今天跳了三百下绳！','难怪鞋带都松了。']],
    dad:[['放学想吃点什么？','鸡蛋饼，要双份蛋！'],['今晚一起搭帐篷？','就在客厅里搭！']],
    kid:[['爸爸，月亮跟着我走！','它也想听睡前故事。'],['我画了张全家福！','让我看看，像不像？']],
    ribbon:[['我的发带歪了吗？','别动，我帮你理一下。'],['那边有片小花田。','一起去看看蝴蝶？']],
    visor:[['头盔里听得清吗？','听得清，你肚子叫了。'],['我给铠甲抛了光。','借我照一下头发！']],
    roast:[['给你烤个棉花糖！','小火！小火呀！'],['看我的控火术！','别把糖烤焦啦！']],
    race:[['风火轮和蛛丝比一比？','终点就在标题上！'],['跟得上我吗？','等我换根蛛丝！']],
    snack:[['外脆里软，真香！','给俺留一口！'],['熊二，换勺蜂蜜吗？','成交！再烤一串吧！']],
    kite:[['谁把我的风筝吹跑啦？','我踩风火轮去追！'],['帮我看看风向！','往右，快放线！']],
    flip:[['这圈翻得怎么样？','落地记得屈膝！'],['再来个空翻？','这回我给你打分！']],
    rays:[['准备好了吗？','光线对练，开始！'],['这次谁先收手？','一起倒数吧！']],
    photo:[['看镜头，三二一！','我刚才眨眼了！'],['合个影吧？','等我摆个姿势！']],
    yoyo:[['蛛丝也能玩悠悠球！','别缠到鞋带啦。'],['想学这招吗？','先教我怎么收线！']],
    apple:[['苹果，接好了！','我想吃兔子形的。'],['要不要分一半？','留着煮果茶吧！']],
    coffee:[['终于能喝口热的了。','闻着好香！'],['今天不加糖。','给我也来一杯！']],
    drone:[['小家伙，试飞！','它在跟着我哎。'],['航拍准备好了。','拍张大合照吧！']],
    planet:[['看看我的口袋星球。','上面有家披萨店吗？'],['轨道稳定了。','好像一颗玻璃糖。']],
    ball:[['来场投篮比赛？','我来当裁判！'],['谁想练习接球？','这次别用盾牌！']],
    sketch:[['画一张今天的风景。','把我也画进去！'],['当我两秒模特？','这个姿势怎么样？']],
    sunbeam:[['接住这点阳光。','手心暖起来了！'],['攒够光就出发。','带我去兜风吧！']],
    stars:[['猜猜这是什么星座？','火锅座！'],['看这颗最亮的星。','那是回家的方向？']],
    orbit:[['看我的光环！','像个小呼啦圈。'],['再转快一点？','我都看晕了！']],
    sparks:[['来点迷你烟花！','再放一朵！'],['许个愿吧。','希望明天也能见面！']],
    magic:[['瞧俺老孙的桃！','留一口给俺！'],['仙桃会飞，信不信？','飞到我碗里吧！']],
    music:[['听我吹个小调。','俺来打拍子！'],['猜猜这首歌？','慢点，我跟不上啦！']],
    honey:[['这罐蜂蜜可甜了！','分我一勺呗！'],['谁动了俺的蜂蜜？','你嘴边还沾着呢！']],
    train:[['小火车要开啦！','等等我呀！'],['下一站去哪儿？','花果山！'],['车票检查一下！','能用蜂蜜换吗？']],
    walk:[['去那边看看？','一起走吧。'],['这里风真舒服。','慢点，等等我！']],
    run:[['看谁先到！','你又抢跑啦！'],['跟得上吗？','我才刚热身！']],
    patrol:[['云上见！','比比谁飞得高！'],['地面听得见吗？','听见啦，注意风向！']],
    rest:[['呼……歇一会儿吧。','来这边坐坐！'],['飞得有点累了。','先喘口气吧。']],
    hello:[['嗨，好久不见！','来一起玩吧！'],['这边！','看到你啦！']],
    beam:[['盾借我测试一下？','功率调低点！'],['这回能挡住吗？','试试看。']],
    plane:[['接住这架飞机！','风向刚刚好。'],['飞得够远吧？','再来一趟！']],
    spar:[['只比速度？','正合我意。']],
    swing:[['我可以拯救所有人！','先看前面！'],['上面风好大！','别吹跑了！']],
    snap:[['蛛丝够长吧？','能帮我晾衣服吗？']],
    rope:[['帮忙数一下！','一、二……又忘了。']],
    read:[['这章真不错。','等等，别剧透！']],
    umbrella:[['过来躲雨吧！','给我留个位置。']],
    throw:[['看我的回旋盾！','小心我的头！']],
    claws:[['想吃苹果吗？','切薄一点！']],
    scan:[['扫描完成。','找到我的钥匙没？']],
    hover:[['这个高度如何？','再高一点！']],
    repair:[['这螺丝谁拧的？','我只碰了一下。']],
    salute:[['早啊！','今天精神不错嘛。']],
    stretch:[['活动一下？','刚好歇一会儿。']]
  };
  function listener(a){
    if(!chat)return null;
    return chat.a===a?chat.b:chat.b===a?chat.a:null;
  }
  function chatStop(a,[x,y],canStop){
    const b=listener(a);
    const near=b&&hypot((a.x-b.x)*space,a.depth-b.depth)<230;
    if(canStop&&near&&!a.rejoin){
      if(!a.stop)a.stop=[a.x,a.depth];
      a.hold=min(1,(a.hold||0)+elapsed*5);
    }else a.hold=max(0,(a.hold||0)-elapsed*.58);
    if(!a.hold){a.stop=null;return [x,y]}
    return [mix(x,a.stop[0]*space,ease(a.hold)),mix(y,a.stop[1],ease(a.hold))];
  }
  const previousLine=new Map();
  let social=0,lastMeal=-1;
  const personal=['pocket','punch','dad','kid','ribbon','visor'];
  const bags=new Map();
  function converse(dt){
    social+=dt;
    const tea=dance&&dance.t<-.6;
    const pool=(rig.active?[...cast,...friends,...kids,...guests]:cast)
      .filter(a=>a.mouth&&(!dance||tea||a.free));
    if(chat&&(!pool.includes(chat.a)||!pool.includes(chat.b)))chat=null;
    if(!chat&&social>=nextChat&&pool.length>1){
      const nearby=(a,b)=>hypot((b.x-a.x)*space,b.mouth[1]-a.mouth[1]);
      const recent=a=>a.spoke??-30;
      const supper=!dance&&rig.active&&round%2===0&&mealTime()>2&&mealTime()<8&&lastMeal!==round;
      let a,b,key;
      if(supper){
        lastMeal=round;
        a=choose(friends);b=choose([...friends,guest].filter(o=>o&&o!==a));key='supper';
      }else{
        const options=pool.map(a=>({a,rank:recent(a)+range(0,3)})).sort((l,r)=>l.rank-r.rank);
        a=options[0].a;
        const partners=pool.filter(o=>o!==a).map(o=>({o,rank:nearby(a,o)+max(0,13-social+recent(o))*22+range(0,75)}));
        b=partners.sort((l,r)=>l.rank-r.rank)[0].o;
        key=tea?'home':a.id>=12?personal[a.id-12]:a.kind;
        if(a.id===14||a.id===15){
          const parent=guests[a.id===14?3:2];
          if(pool.includes(parent)&&nearby(a,parent)<390)b=parent;
          else key='home';
        }
        if(a.id>=6&&a.id<9)key=a.activity?['honey','music','magic'][a.id-6]:'home';
        if(a.id>=9&&a.id<12)key=a.kite?'kite':a.snack?'snack':a.glide?'race':'home';
        if(!topics[key]||lastTopic===key||Math.random()<.38)key='home';
      }
      let bag=bags.get(key);
      if(!bag?.length){bag=topics[key].slice();bags.set(key,bag)}
      const lines=choose(bag.filter(pair=>bag.length===1||pair!==previousLine.get(key)));
      bag.splice(bag.indexOf(lines),1);previousLine.set(key,lines);lastTopic=key;
      a.spoke=b.spoke=social;
      chat={a,b,lines,start:social};
    }
    if(!chat)return;
    const age=social-chat.start,index=Math.floor(age/1.95);
    if(index>=chat.lines.length){chat=null;nextChat=social+range(.25,.65);return}
    chat.speaker=index%2?chat.b:chat.a;
    chat.text=chat.lines[index];
    chat.alpha=pulse(age%1.95,0,.16,1.7,1.94);
  }
  let greetingAt=-Infinity;
  window.addEventListener('ledge-greeting',()=>{greetingAt=performance.now()});
  function bubble(){
    if(!chat||!chat.alpha)return;
    const {speaker:a,text,alpha}=chat;
    const [x,y]=a.mouth, edge=space/2, ceiling=-ground/size;
    ctx.save();ctx.translate(w*.5,ground/unit);ctx.scale(size/unit,size/unit);
    const font=clamp(12.5/size,15,23),pad=font*.75;
    ctx.font='500 '+font+'px system-ui, sans-serif';
    const width=ctx.measureText(text).width+pad*2,height=font*2.12;
    // Keep the tail at the mouth even close to a side or the top of the screen.
    const right=cast.filter(b=>b!==a&&abs(b.mouth[1]-y)<53&&b.mouth[0]>x&&b.mouth[0]<x+width+38).length;
    const leftCrowded=cast.some(b=>b!==a&&abs(b.mouth[1]-y)<53&&b.mouth[0]<x&&b.mouth[0]>x-width-38);
    if(!chat.side||chat.who!==a||x>edge-width-15||x<-edge+width+15){
      chat.who=a;
      chat.side=x>edge-width-21?-1:x<-edge+width+21?1:right?-1:leftCrowded?1:x>0?1:-1;
    }
    const dir=a.id===9&&a.x<0?1:chat.side;
    const left=clamp(x+(dir>0?20:-20-width),-edge+6,edge-width-6);
    const top=clamp(y-height-12+(1-alpha)*5,ceiling+8,4-height);
    const lip=x+dir*6,tip=clamp(lip,left+14,left+width-14);
    ctx.globalAlpha=alpha;
    ctx.fillStyle=night?'#f8f8fa':'#1c2330';
    ctx.beginPath();ctx.roundRect(left,top,width,height,height*.46);
    ctx.fill();ctx.beginPath();ctx.moveTo(lip,y);
    ctx.lineTo(tip+dir*7,top+height*.49);
    ctx.lineTo(tip+dir*12,top+height*.96);
    ctx.closePath();ctx.fill();
    ctx.fillStyle=night?'#17191d':'#fff';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,left+width/2,top+height*.49);
    ctx.restore();
  }
  function shade(x,y,r,b,alpha,tilt=0){
    if(alpha<=.001)return;
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,b);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#101827');g.addColorStop(.54,'#11182a66');g.addColorStop(1,'#11182a00');
    c.globalAlpha=alpha*(night?1.55:1);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function shadow(a){
    const x=a.x*space,y=a.depth,light=modePicker.value==='sun'?1:.43;
    if(a.ledge&&a.kind==="walk")return;
    const altitude=1/(1+a.lift*.032);
    const reach=light*(1+min(1,a.lift/90));
    shade(x-12*reach,y+1,41+14*(1-altitude),7.5,.17*altitude);
    // Project the head, trunk and extremities onto the ground plane.
    for(const point of [a.hip,a.mouth,...a.hands,...a.feet]){
      const high=max(0,y-point[1]),foot=high<5;
      const alpha=foot?.38*(1-high/7):.105*light*altitude;
      shade(point[0]-.46*reach*high,y+.062*high,foot?12:16+high*.07,foot?3.2:4.7,alpha,-.08)
    }
  }
  function thread(a){
    const web=a.web;
    if(!web||!web.amount||!web.shot)return;
    const [x,y]=a.hands[web.s===-1?0:1];
    const [ax,ay]=web.target,dx=ax-x,dy=ay-y;
    const distance=hypot(dx,dy),end=web.shot*(1-web.release);
    // Continue onto the full weather canvas, well beyond the model strip.
    ctx.save();ctx.translate(w*.5,ground/unit);ctx.scale(size/unit,size/unit);
    ctx.lineCap='round';ctx.globalAlpha=web.amount;

    const X=x+dx*end,Y=y+dy*end;
    const flutter=sin(a.age*19)*min(22,distance*.073)*(1-end+.09);
    const sag=min(42,distance*.11)*(1-.9*a.air);
    function cable(offset,width,color){
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+(X-x)*.32+flutter+offset,y+(Y-y)*.32+sag,
        x+(X-x)*.68-flutter-offset,y+(Y-y)*.68+sag*.56,X,Y);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    cable(0,1.9,night?'#9fbace':'#7b95ad');
    cable(0,1.08,'#ffffff');
    cable(5,.68,night?'#cfeaff':'#8397ad');
    if(end>.98){
      const r=4+6*max(0,1-(web.shot-.9)*8);
      for(let i=0;i<6;i++){
        ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+r*cos(i*PI/3),Y+r*sin(i*PI/3));ctx.stroke()
      }
    }
    ctx.restore()
  }
  function light(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');dot(g,x,y,r)
  }
  function extras(a){
    const {kind:k,age:t,length:L,power:p,id,dir}=a;
    const [x,y]=a.palm,X=a.x*space,Y=a.depth;
    const [left,right]=a.hands;
    const mx=(left[0]+right[0])/2,my=(left[1]+right[1])/2;
    c.save();
    if(k==='patrol'&&t>L-.57){
      const r=ramp(t,L-.57,L);
      c.globalAlpha=.51*(1-r);
      c.strokeStyle=id===4?'#8386ca':'#60adce';c.lineWidth=1.6;
      c.beginPath();c.ellipse(X,Y,12+58*r,2+9*r,0,0,tau);c.stroke()
    }
    if(k==='umbrella'){
      line(night?'#c1c8d1':'#606877',2.2,x,y,x,y-66*p);
      c.save();c.translate(x,y-61*p);c.scale(p,p);canopies.push(c.getTransform());
      const colors=id===3||id===2?['#245592','#4589d0','#7dc9f5']:['#cc3637','#ef6040','#ff9462'];
      for(let i=0;i<3;i++){
        const r=57-i*15;
        c.fillStyle=colors[i];c.beginPath();c.moveTo(-r,7);
        c.bezierCurveTo(-.82*r,-29,.82*r,-29,r,7);c.quadraticCurveTo(0,-3,-r,7);c.fill()
      }
      c.restore()
    }
    if(k==='rope'){
      const phase=t*tau/a.rhythm;
      c.globalAlpha=p;
      c.beginPath();c.moveTo(...left);
      const high=Y-55-92*cos(phase);
      c.bezierCurveTo(X-59,high,X+59,high,...right);
      c.lineWidth=2.2;c.strokeStyle=id===3?'#ef7443':'#399ece';c.stroke()
    }
    if(k==='fly'||k==='hover'){
      const power=k==='fly'?a.air:p;
      for(const [fx,fy] of [...a.feet,...a.hands]){
        c.save();c.translate(fx,fy);c.scale(power,power);
        light(0,4,16,'#6addff');
        const tail=13+3*sin(55*time+fx*.04);
        line('#7ae2ff',4,0,0,-a.dir*tail*.26,tail);line('#fffceb',2,0,0,-2,tail*.72);c.restore()
      }
    }
    if(k==='claws'){
      for(const [hx,hy] of a.hands){
        c.save();c.translate(hx,hy-7);
        const s=max(0,sin(7*t))**8*p;
        c.scale(s,s);c.fillStyle=night?'white':'#5a96c3';
        c.fill(new Path2D('M0 -12Q1 0 9 0Q0 1 0 12Q-1 0 -9 0Q-1 -1 0 -12'));c.restore()
      }
    }
    if(k==='scan'||k==='repair'){
      c.save();c.translate(mx+dir*9,my-21);c.scale(p,p);
      light(0,0,28,'#52d8f2');
      c.strokeStyle=night?'#a6fcff':'#188eaf';c.lineWidth=1.35;
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(0,0,15,3+4*abs(cos(t*2)),t+i*PI/3,0,tau);c.stroke()
      }
      dot('#f2ffff',0,0,3.7);c.restore()
    }
    if(k==='read'){
      c.save();c.translate(mx+dir*7,my-1);c.scale(p,p);c.rotate(-.09*dir);
      shape('#7b3322','M-17 -13L0 -7L17 -13V8L0 14L-17 8Z');
      line('#ffcd76',2,0,-6,0,13);
      line('#f6e8c9',3,-16,-13,0,-7,16,-13);
      const f=cos(t*3);
      line('#faf1cf',1.7,0,-8,15*f,-17);c.restore()
    }
    if(a.partner){
      const partner=a.partner;
      if(k==='beam'&&id===2){
        const end=partner.shield;
        const b=pulse(t,1,1.17,2.84,3.06)+.89*pulse(t,3.29,3.44,3.8,4);
        if(b){
          c.shadowColor='#ffae00';c.shadowBlur=10;
          line('#ffbd00',b*6,x,y,...end);line('#fff8a4',b*2.7,x,y,...end);
          light(...end,22,'#ffc916')
        }
      }
      if(k==='plane'&&id<partner.id){
        const q=1.5*t/L,flight=(1-cos(q*tau))*.5;
        const to=partner.palm;
        c.translate(mix(x,to[0],flight),mix(y,to[1],flight)-65*sin(q*tau)**2);
        c.scale(dir*p*(sin(q*tau)>0?1:-1),p);c.rotate(-.54*cos(q*tau*2));
        shape('#3977b8','M-19 -11L19 0L-16 9L-9 0Z');
        shape('#a7dcff','M-18 -10L18 0L-9 0Z')
      }
    }
    c.restore()
  }

  // Reserve one free actor for a meal and keep the same partner for the parade.
  let guest=null,lastGuest=-1,round=-1;
  let mealEpoch=0,tableSide=choose([-1,1]),tableOffset=0,tableDepth=0;
  const mealTime=()=> (time-mealEpoch)%24;
  const tableX=()=>tableOffset*max(0,space*.5-185);
  const gathering=t=>pulse(t,0,2.9,10.65,13);
  function parade(t){
    return min(310,space*.5-184)*(pulse(t,13,16,16,21)-pulse(t,16,21,21,24));
  }
  function invite(){
    if(!rig.active||round===Math.floor((time-mealEpoch)/24))return;
    round=Math.floor((time-mealEpoch)/24);
    if(guest?.kind==='dinner')begin(guest,'watch',1.2);
    if(round%2===0){
      tableSide*=-1;tableOffset=tableSide*range(.36,.88);tableDepth=range(-82,-6);
    }
    if(round%2){guest=null;return}
    const options=cast.filter(a=>a.id>0&&!['rays','rayWait'].includes(a.kind)&&!a.partner&&a.lift<3&&!['ready','patrol','rest'].includes(a.kind)
      &&(a.id<4||launchAt-time>20));
    guest=options.find(a=>a.id!==lastGuest)||options[0];
    if(!guest)return;
    lastGuest=guest.id;
    begin(guest,'dinner',24-mealTime(),131/space);
  }
  const friends=[8,7,6].map(id=>({id,data:new Float32Array(272),hands:[]}));
  function party(){
    if(!rig.active)return;
    const t=mealTime(),center=dance||round%2!==0?0:parade(t);
    const solo=!!dance||round%2!==0;
    const train=solo?0:pulse(t,11,12.5,21,23.9),cook=solo?0:pulse(t,3.1,3.69,10,10.65);
    const floor=13;
    const places=[-59,0,69];

    const pull=solo?0:pulse(t,.27,1,2.13,2.66),blow=ramp(t,1.1,1.65);
    const monkey=friends[0];
    for(const [i,a] of friends.entries()){
      const sheep=i===1,ape=!i;
      const H=[5.143,3.308,4.69][i],W=[.862,1.016,1.91][i];
      if(dance&&!a.free)continue;
      const gather=solo?0:gathering(t);
      const phase=time*(.36+i*.076)+i*2.08;
      const roaming=1-max(gather,train);
      const wander=(space*.5-110)*.64*sin(phase)*roaming;
      const [x,level]=chatStop(a,rejoin(a,center+tableX()*gather+mix((i-1)*64,places[i],train)+wander,
        floor-(sheep?8:0)+tableDepth*gather-(72+64*cos(phase*.8))*roaming),solo&&!dance&&t<21);
      const dx=x-(a.lastX??x),dz=(level-(a.lastDepth??level))/depthScale;
      a.lastDepth=level;
      const pace=a.pace=ramp(hypot(dx,dz)/max(elapsed,.001),4,45);
      const dist=hypot(dx,dz);a.lastX=x;
      a.step=(a.step||0)+dist/stepLength(a.id);
      const wave=sin(tau*a.step),bob=wave**2*pace*1.45;
      const activity=solo?pulse(t-i*3.6,0,.42,3.1,3.58):0;
      a.activity=activity;
      const y=level-bob-activity*(sheep?5:2)*abs(sin(t*5));
      const velocity=parade(t+.01)-parade(t-.01);
      const yaw=a.yaw=turnToward(a,pace>.15?atan2(dx,dz):listener(a)?Math.sign(listener(a).x-a.x)*.78:(1-i)*.54*(1-train),elapsed);
      a.x=x/space;a.depth=level;
      const base=chain(ry(yaw),rz(.075*wave*train)),bones=[base];
      const dip=sin((t-i*.62)*3)*cook;
      const head=chain(base,pivot(0,H+.2,0,ry(.17*sin(t*2+i)+train*.52*cos(t*.82)),rx(.12*cook+.099*dip),rz(.06*sin(t*3+i))));
      bones[1]=head;
      const projectPoint=(m,...v)=>{const [dx,dy]=project(m,...v);return [x+dx,y+dy]};
      a.mouth=projectPoint(head,0,[6,4.6,5.48][i],[1.19,1.7,2.1][i]);
      a.ear=projectPoint(head,1,6.29,.27);
      a.eat=cook*(.5+.5*dip);
      for(const s of [-1,1]){
        const r=s>0?1:0,hip=[2.66,1.77,2.19][i];
        bones[2+r]=chain(base,shortLeg(s,a.step,pace,hip));
        const joined=!!(i+s>=0&&i+s<3);
        const up=ape&&s===1?pull:0;
        const serve=(i===2?s<0:s>0)?cook:0;
        const gesture=a.hold&&r?(chat?.speaker===a?1.1+.22*sin(6*time):.36)*a.hold:0;
        const angle=mix(.23+.12*sin(t*3+i)+serve*.72+gesture,joined?PI/2+(sheep?.23:-.23):.87+.47*wave,train);
        const offer=guest&&i===2&&s===1?pulse(t,3.75,4.9,6,6.75)+train:0;
        const arm=chain(base,pivot(s*W,H,0,rz(s*mix(mix(angle,.09,up),1.58,offer)),rx(-.23-serve*(1.45+.61*dip)-up*(2.54-.63*blow)-offer*.25)));
        if(activity&&(r||sheep)){
          arm.set(chain(base,pivot(s*W,H,0,rz(s*(.3+.15*sin(t*5))),rx(-.23-activity*((ape?1.18:1.82)+.3*sin(t*6))))));
        }
        if(joined&&abs(velocity)>.001){
          const forward=s*Math.sign(velocity);
          arm.set(chain(base,pivot(s*W,H,0,rx(-forward*1.48),rz(-s*.24))));
        }
        bones[4+r]=arm;
        a.hands[r]=projectPoint(arm,s*W,H-2.112,0);
        if(ape&&r){
          const staff=1-pulse(t,0,.39,23.48,24);
          const scale=move(0,0,0);scale[0]=scale[5]=scale[10]=staff;
          bones[6]=chain(arm,pivot(W,H-2.112,0,ry(.83),rx(1.04),scale))
        }
      }
      a.data.fill(0);bones.forEach((b,n)=>a.data.set(b,n*16));
      shade(x,level,sheep?25:32,5,.23-.022*bob);
      rig.clearDepth();
      const k=ratio*size/unit;
      articulate(a,time);
      rig.paint(a.id,2*((space/2+x)*k)/view.width-1,1-2*(view.height+(y-34)*k)/view.height,20*k/view.width,20*k/view.height,a.data);
    }
  }
  function meal(){
    if(!rig.active)return;
    const t=mealTime(),m=friends[0],pot=pulse(t,3,3.49,10.03,10.62);
    const [mx,my]=m.mouth;
    if(round%2===1){
      friends.forEach((a,i)=>{
        if(!a.activity)return;
        c.save();c.translate(...a.hands[1]);c.scale(a.activity,a.activity);
        if(i===0){
          c.translate(3,-10-31*abs(sin(t*4)));dot('#ff9984',0,0,9,10);
          dot('#68b457',6,-9,6,3);light(0,0,15,'#ffd26b');
        }else if(i===1){
          line('#a56232',4,-13,0,18,-5);
          c.fillStyle=night?'#ffd870':'#3478a2';c.font='bold 19px system-ui';
          for(let j=0;j<3;j++){const q=(t+j/3)%1;c.globalAlpha=1-q;c.fillText('♪',12+q*26,-10-q*35)}
        }else{
          dot('#be7025',5,-6,10,11);dot('#f8be41',5,-6,10,5);line('#834021',4,-3,-16,13,-16);
        }
        c.restore()
      });
      return;
    }
    const groundShift=111+tableDepth,tx0=tableX();
    if(guest&&t>3.6&&t<9.8){
      const bear=friends[2],hand=guest.hands[0],pass=ramp(t,4.84,5.61);
      const bx=mix(bear.hands[1][0],hand[0],pass),by=mix(bear.hands[1][1],hand[1],pass)-3;
      c.save();c.translate(bx,by);const pop=pulse(t,3.6,4.1,9.23,9.8);c.scale(pop,pop);
      shape('#397bad','M-10 -5H10Q8 5 0 4Q-8 5 -10 -5');dot('#ffae42',0,-5,10,3);
      c.restore();
    }
    c.save();
    if(t>.91&&t<3.36){
      const lift=ramp(t,.91,1.72),flight=ramp(t,1.91,3.15);
      const x=mix(mix(m.ear[0],mx+7,lift),tx0,flight);
      const y=mix(mix(m.ear[1],my,lift),groundShift-112,flight)-17*sin(PI*flight);
      c.save();c.translate(x,y);c.rotate(.66+flight*7);
      c.beginPath();c.moveTo(-2,-9);c.quadraticCurveTo(5,-4,0,8);
      c.lineWidth=2.1;c.strokeStyle='#cd861f';c.stroke();
      for(let j=0;j<5;j++)dot('#ffba25',9*cos(j*3+t*9),10*sin(j*3+t*9),1.38);
      c.restore();
      if(t>1.82&&t<2.37)for(let i=-1;i<2;i++)line('#91b6c4',1.4,mx+4,my+3*i,mx+11+24*(t-1.82),my+7*i);
    }
    if(pot){
      c.save();c.translate(tx0,groundShift-94);const pop=pot+.17*pulse(t,3.22,3.49,3.49,3.86);c.scale(pop,pop);
      dot('#271d23',0,-2,22,5);
      for(let i=-2;i<=2;i++)dot('#ffb327',i*6,-7,3,5+sin(t*14+i));
      for(const s of [-1,1])dot('#915331',s*26,-19,6,3);
      shape('#ad5028','M-26 -23Q-25 0 0 -5Q25 0 26 -23Z');
      dot('#fcb646',0,-23,27,9);dot('#d53815',0,-23,24,7);
      for(let i=0;i<11;i++)dot(['#ffdf96','#72ac38','#f67e37'][i%3],19*cos(i*2.41),-23+4*sin(i*2.41+t),2.7,1.9);
      for(let i=0;i<6;i++){
        const q=(t*.72+i/6)%1;c.globalAlpha=(1-q)*.86;
        dot('#fffcf1',sin(t*4+i)*13,-27-23*q,2+3*q,3+4*q);
      }
      c.restore();
      for(const [i,a] of friends.entries()){
        const [x,y]=a.hands[i===2?0:1];
        const tx=mix(tx0+(i-1)*13,a.mouth[0]+(1-i)*4,a.eat),ty=mix(groundShift-117,a.mouth[1]+3,a.eat);
        for(const s of [-1,1])line('#753d20',1.65,x+s*2,y+s*2.4,tx,ty+s);
        dot(i===2?'#69ad40':'#f09852',tx,ty,3.6,3);
      }
    }
    if(t>1.93&&t<3.53){
      c.fillStyle='#a95113';c.font='bold 17px system-ui';c.fillText('变！',mx+14,my-12)
    }
    c.restore()
  }
  // Ground coordinates are X and Z. Screen Y foreshortens Z.
  const depthScale=.52;
  let dance=null,partyAt=48;
  function teaSpot(i){
    const pair=Math.floor(i/2),wide=space>=1580;
    const column=wide?pair:pair%3;
    const x=((column+.5)/(wide?9:3)-.5)*min(space,1840);
    const y=wide?-38-62*(pair%2):-4-112*Math.floor(pair/3);
    return [x,y];
  }
  function serveTea(){
    const {group,t}=dance;
    for(let i=0;i<group.length;i+=2){
      const [x,y]=teaSpot(i),p=group[i].sit;
      if(!p)continue;
      c.save();c.translate(x,y);c.scale(p,p);
      dot('#36241e33',0,0,27,5);
      shape('#61362a','M-16 -16L16 -16L12 0H-12Z');
      dot('#302724',0,-16,17,5);
      dot('#ff722d',0,-7,6,4);
      for(let j=-2;j<=2;j++)dot('#ffc04a',j*5,-17,3,4+sin(12*t+j));
      c.beginPath();c.arc(0,-29,11,PI,tau);c.strokeStyle='#67442f';c.lineWidth=3;c.stroke();
      shape('#334c4b','M-10 -29L-22 -36L-14 -24L0 -20Z');
      dot('#405e5b',0,-26,14,9);dot('#83a59b',0,-33,10,2.6);
      dot('#aa7746',0,-36,3);
      for(let j=0;j<4;j++){
        const u=(t*.83+i*.17+j/4+20)%1;
        c.globalAlpha=(1-u)*.65;
        dot(night?'#fff':'#a1a9b2',-21+sin(7*u+t+i)*5,-38-28*u,2+u*3,3+u*4);
      }
      c.restore();
      for(const a of [group[i],group[i+1]]){
        const [hx,hy]=a.cup;
        c.save();c.translate(hx,hy-2);c.scale(a.sit,a.sit);
        shape('#b58958','M-7 -5H7L5 3H-5Z');dot('#fff3d8',0,-5,7,2.6);dot('#9b5321',0,-5,5,1.7);
        c.restore();
      }
    }
  }
  // Shoulder height, half span, hip height, palm offset.
  const shortRigs=[
    [4.69,1.91,2.19,2.11],[3.308,1.016,1.77,2.11],[5.143,.862,2.66,2.11],
    [3.49,1.26,1.7,1.61],[3.49,.97,1.7,1.61],[3.49,.97,1.7,1.61],
    [2.6,1.34,1.05,1.42],[3.86,.86,2.15,2.16],[6.05,.925,3.51,2.58],
    [2.88,.644,1.36,1.39],[6.5,1.035,3.87,2.62],[6.78,1.38,4,2.77]
  ];
  // Rebind one-piece sleeves to overlapping upper-arm, forearm and palm joints.
  function bindArms(buffer,id){
    if(id<6)return;
    const [H,W,,length]=shortRigs[id-6];
    const data=new DataView(buffer),count=data.getUint32(0,true);
    for(let k=4;k<4+16*count;k+=16){
      const side=data.getUint8(k+12)-4;
      if(side!==0&&side!==1)continue;
      const u=(H-data.getInt16(k+2,true)/2000)/length;
      const wrist=u>.66;
      data.setUint8(k+12,8+side*3+Number(wrist));
      data.setUint8(k+13,Math.round(255*(wrist?ramp(u,.73,.92):ramp(u,.32,.59))));
      if([6,9,12,13].includes(id))continue;
      const radius=1+.105*exp(-((u-.23)**2)/.012)-.09*exp(-((u-.45)**2)/.009)
        +.085*exp(-((u-.57)**2)/.008)-.17*exp(-((u-.8)**2)/.009);
      const center=(side*2-1)*W*2000;
      data.setInt16(k,Math.round(center+(data.getInt16(k,true)-center)*radius),true);
      data.setInt16(k+4,Math.round(data.getInt16(k+4,true)*radius),true);
    }
  }
  function articulate(a,clock,dancing=false){
    const [H,W,,length]=shortRigs[a.id-6];
    const walk=dancing?a.pace:(a.id<9?a.pace:a.id<12?a.walk:a.pace);
    const sit=dancing?a.sit:0;
    const phrase=dancing?pulse(clock,2.45,2.9,14.6,15):0;
    const phase=tau*(a.step||0);
    const small=[6,9,12,13].includes(a.id);
    for(let r=0;r<2;r++){
      const side=2*r-1,x=side*W;
      const sway=sin(clock*3.3+a.id+side*.78);
      const idle=.37+.1*sway;
      const flex=mix(mix(idle,.57+.24*side*cos(phase-.39),walk||0),.86+.47*sin(clock*6.28+side),phrase);
      const bend=(small?.73:1)*mix(flex,.95+.44*(a.sip||0),sit);
      const reach=chain(a.data.subarray(64+r*16,80+r*16),
        pivot(x,H,0,rx(.49*bend),rz(side*(.06+.038*sway))));
      const elbow=chain(reach,pivot(x,H-length*.45,0,rx(-bend),ry(-side*.13*bend)));
      const hand=chain(elbow,pivot(x,H-length*.83,0,
        rx(.23*bend+.13*sin(clock*3.3+a.id-.53)),ry(side*(.19+.18*sway)),rz(.29*phrase*sin(clock*6-.7))));
      const offset=(8+3*r)*16;
      a.data.set(reach,offset);a.data.set(elbow,offset+16);a.data.set(hand,offset+32);
      const [dx,dy]=project(hand,x,H-length,0);
      const palm=[a.x*space+dx,a.depth-(a.lift||0)+dy];
      if(sit&&side===-a.dir)a.cup=palm;
      if(a.hands)a.hands[r]=palm;
      if(a.id===17&&!r&&!dancing)a.data.set(chain(hand,pivot(-W,4,.74,rz(1.08+.3*sin(clock*2)))),112);
      if(a.id===8&&r&&!dancing){
        const scale=move(0,0,0);
        scale[0]=scale[5]=scale[10]=1-pulse(mealTime(),0,.39,23.48,24);
        a.data.set(chain(hand,pivot(W,H-length,0,ry(.83),rx(1.04),scale)),96);
      }
    }
  }
  function gather(opening=false){
    chat=null;guest=null;
    const group=[...cast,...friends,...kids,...guests];
    for(const a of group){
      if(a.id<6)begin(a,'dance',18);
      a.free=false;a.rejoin=null;a.stop=null;a.hold=0;
      a.origin=[a.x,a.depth,a.lift||0];
      a.age=0;a.air=0;a.power=0;a.hop=0;
      a.step ||= 0;
    }
    const seats=group.slice().sort((a,b)=>a.x-b.x);
    for(let i=0;i<group.length;i+=2){
      const j=i+Math.floor(Math.random()*min(4,group.length-i));
      [seats[i],seats[j]]=[seats[j],seats[i]];
    }
    seats.forEach((a,i)=>{
      a.sit=0;
      if(!opening)return;
      const [x,y]=teaSpot(i),side=i%2?-1:1;
      a.data??=new Float32Array(272);
      a.x=(x-side*55)/space;
      a.depth=y;
      a.yaw=a.gaze=side*1.09;
    });
    const upper=choose(seats);
    const lower=choose(seats.filter(a=>a!==upper));
    dance={group:seats,t:opening?-7:-12,walkers:[upper,lower]};
  }
  // Three eight-count phrases at 120 BPM, with a staggered middle phrase.
  function dancePose(a,i,beat,weight,sway,wave,jump){
    const human=a.id<6;
    const [H,W,hip]=human?[7.13,[1.21,1.54,1.39,1.36,1.194,1.222][a.id],4.42]:shortRigs[a.id-6];
    const accent=pulse(beat,7.5,8.2,15.6,16.1);
    const finale=ramp(beat,15.6,16.2),freeze=ramp(beat,21.8,22.2);
    const snap=x=>Math.tanh(2.8*sin(PI*x));
    const twist=mix(snap(beat*.5),i%2?1:-1,freeze);
    const bounce=sin(PI*beat)**2*(1-freeze);
    const shoulder=snap(beat+.12)*(1-freeze);
    const cross=accent*(1+snap(beat-.12))*.5;
    const lean=weight*(.24*twist+.1*shoulder+.13*freeze*twist);
    const root=chain(move(.23*weight*twist,-.14*bounce*weight,0),pivot(0,hip,0,rz(lean)));
    const chest=pivot(0,hip,0,ry(-weight*.36*twist),rx(weight*(.19*bounce+.2*cross-.17*freeze)));
    function change(n,m){
      const j=n*16;
      a.data.set(chain(root,a.data.subarray(j,j+16),m),j);
    }
    change(0,chest);
    change(1,chain(chest,pivot(0,H+.5,0,rx(weight*(.24*bounce-.23*freeze)),ry(.46*weight*twist),rz(-.72*lean))));
    if(human){change(15,pivot(0,hip,0,ry(.4*weight*twist)));change(16,chest)}
    for(let r=0;r<2;r++){
      const s=r*2-1;
      const lift=weight*(1-freeze)*max(0,s*sin(PI*beat))**2;
      const kick=lift*(.47+.48*finale)+.25*weight*bounce;
      const leg=pivot(s*(human?.51:.59),hip,0,rz(s*(.34*lift+.13*weight+.22*jump)-lean),rx(-kick));
      if(human){
        const j=2+r*3;
        change(j,leg);
        const shin=chain(leg,pivot(s*.51,2.46,0,rx(kick*.93)));
        change(j+1,shin);change(j+2,shin);
      }else change(2+r,leg);
      // Shoulder hits, crossed forearms, then a mirrored diagonal finish.
      let spread=mix(.88+.51*s*twist,1.48-2.22*cross,accent);
      spread=mix(spread,1.24+s*.92*twist+.22*shoulder,finale);
      spread=mix(spread,s*twist>0?2.6:.64,freeze);
      const arm=chain(chest,move(0,s*.14*weight*shoulder,0),pivot(s*W,H,0,
        rz(s*weight*spread),rx(-weight*(.18+.48*cross+.18*s*cross))));
      if(human){
        const j=8+r*2;
        change(j,arm);
        const elbow=chain(arm,pivot(s*W,5.81,0,rx(-weight*(1.18-.94*finale+.32*shoulder)),rz(-s*weight*(.35+.66*cross))));
        change(j+1,elbow);change(13+r,chain(elbow,pivot(s*W,4.44,0,rz(.38*s*weight*sin(PI*beat-.65)),ry(.46*s*weight))));
      }else change(4+r,arm);
    }
    if(a.id===3&&weight>.1)a.data.fill(0,192,208);
  }
  const front=document.createElement('canvas'),fc=front.getContext('2d');
  front.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';
  front.setAttribute('aria-hidden','true');
  hero.append(front);
  function platforms(){
    const box=hero.getBoundingClientRect();
    return Array.from(hero.querySelectorAll('nav > button,nav > a'),el=>{
      const r=el.getBoundingClientRect();
      return {left:(r.left-box.left-box.width/2)/size,right:(r.right-box.left-box.width/2)/size,y:(r.top-box.bottom)/size+34};
    });
  }
  // Release at touchdown. Ease into moving routes without resetting the whole group.
  function rejoin(a,x,y){
    const r=a.rejoin;
    if(!r)return [x,y];
    const u=ramp(time-r.start,0,r.duration);
    if(u===1)a.rejoin=null;
    return [mix(r.x*space,x,u),mix(r.y,y,u)];
  }
  function danceStep(dt){
    const {group}=dance,clock=dance.t+=dt;
    const t=min(clock,15);
    const ledges=clock>=15?platforms():null;
    const join=ramp(t,0,2.6);
    const beat=(t-2.8)*2,weight=pulse(t,2.35,2.85,14.65,15.15);
    const rows=space<1280?3:2,columns=group.length/rows;
    const spacing=min(space/(columns+.65),175);
    group.forEach((a,i)=>{
      const lower=dance.walkers.indexOf(a);
      const q=(clock-15)*(lower===1?1.12:1);
      if(q>=0&&(lower<0||q>=13.3||ledges?.length!==5)){
        if(!a.free){
          a.free=true;a.onButton=0;a.lift=a.hop=a.sit=a.air=0;
          a.lastX=a.x*space;a.lastDepth=a.depth;
          if(a.id<6){
            if(a.id===0)visitLedge(a);
            else if(a.id%2)travel(a,'walk',destination(a));
            else begin(a,choose(hobbies[a.id]),range(2.7,4.2));
          }else a.rejoin={x:a.x,y:a.depth,start:time,duration:range(2.4,4)};
        }
        return;
      }
      const row=i%rows,col=Math.floor(i/rows);
      const sway=sin(beat*PI/2)*(1-ramp(beat,22,23));
      const wave=sin((beat-col*.32-row*.55)*PI/2);
      const jump=weight*pulse(beat,20,20.3,21.8,22)*max(0,sin(PI*(beat-.18)))**2;
      const stageX=(col-(columns-1)/2+((row%2)-.5)*.32)*spacing+weight*(19*sway+6*wave*pulse(beat,8,9,14,15));
      const stageY=(-row*112-3)+weight*13*cos(PI*beat/2)*pulse(beat,15,16,21,22);
      const [x,d,l]=a.origin;
      const oldX=a.x,oldY=a.depth;
      const [tx,ty]=teaSpot(i),side=i%2?-1:1;
      const arrive=ramp(t,-12,-8.5);
      a.x=mix(mix(x,(tx-side*55)/space,arrive),stageX/space,join);
      a.depth=mix(mix(d,ty,arrive),stageY,join);
      a.lift=l*(1-ramp(t,-12,-9.6))+jump*12;
      a.onButton=0;a.hop=0;
      if(ledges?.length===5){
        if(q>0){
          const path=lower?[ledges[4]]:ledges.slice(0,4);
          const first=path[0],last=path[path.length-1];
          const enter=lower?last.right-22:first.left+22;
          const exit=lower?first.left+22:last.right-22;
          // Run along the ground first. Take off only beside the platform.
          const edge=min(space/2-46,max(abs(enter),abs(exit))+118);
          const from=lower?edge:-edge;
          const approach=ramp(q,0,4);
          const up=clamp((q-4.2)/1.35),down=clamp((q-11.95)/1.35);
          const amount=a.onButton=up-down;
          const walk=clamp((q-5.55)/6.4);
          const x=mix(enter,exit,walk);
          const groundX=mix(mix(a.x*space,from,approach),-from,ramp(q,6,11));
          const groundY=mix(a.depth,-160,approach);
          let y=first.y,hop=0;
          for(let j=1;j<path.length;j++){
            const prev=path[j-1],next=path[j];
            const u=clamp((x-prev.right+18)/(next.left-prev.right+36));
            y=mix(y,next.y,u);
            hop+=sin(PI*u)*21;
          }
          const arc=4*amount*(1-amount);
          a.x=mix(groundX,x,amount)/space;
          a.depth=mix(groundY,y,amount);
          a.lift=hop+arc*(abs(groundY-y)*.32+16);
          a.hop=arc;
        }
      }
      a.air=l>0?1-ramp(t,-10.4,-9.6):0;
      a.sit=pulse(t-i*.035,-8.46,-7.74,-1.52,-.65);
      a.sip=a.sit*max(0,sin(t*2.12+i*1.83))**2;
      const dx=(a.x-oldX)*space,dz=(a.depth-oldY)/(a.onButton?2:depthScale);
      const dist=hypot(dx,dz)*(1-a.hop),speed=dt?dist/dt:0;
      a.age=clock;a.pace=ramp(speed,0,45);a.run=ramp(speed,85,190);
      a.stride=mix(6.15,10.2,a.run);
      a.step+=dist/(a.id<6?10*a.stride:stepLength(a.id));
      a.pace*=1-weight;
      if(a.onButton)a.yaw=turnToward(a,lower?-PI/2:PI/2,dt);
      else if(speed>1)a.yaw=turnToward(a,atan2(dx,dz),dt);
      if(t>=-8.5&&t<0)a.yaw=mix(a.yaw,side*1.09,1-exp(-dt*10));
      if(weight)a.yaw=mix(a.yaw,.22*sway+.1*wave,weight);
      a.gaze=a.yaw;a.dir=sin(a.yaw)<0?-1:1;
      if(a.id<6){pose(a);a.cup=a.palm;}
      else{
        const [H,W,hip,reach]=shortRigs[a.id-6];
        const wave=sin(tau*a.step)*a.pace;
        const base=chain(move(0,-.65*a.sit+.12*wave*wave,0),ry(a.yaw),rz(.067*wave));
        a.data.fill(0);a.data.set(base);a.data.set(chain(base,pivot(0,H,0,rx(.09*wave))),16);
        for(let r=0;r<2;r++){
          const s=2*r-1;
          a.data.set(chain(base,shortLeg(s,a.step,a.pace,hip,a.sit+.38*a.hop)),(2+r)*16);
          const arm=chain(base,pivot(s*W,H,0,rx(-s*cos(tau*a.step)*a.pace*.52-a.sit*(s===-side?1.42+.87*a.sip:.52))));
          a.data.set(arm,(4+r)*16);
          if(s===-side){
            const q=project(arm,s*W,H-reach,0);
            a.cup=[a.x*space+q[0],a.depth+q[1]];
          }
        }
      }
      if(a.id>=6)a.mouth=[a.x*space,a.depth-a.lift-shortRigs[a.id-6][0]*10-10];
      if(weight)dancePose(a,i,beat,weight,sway,wave,jump);
      if(a.id===16)flowHair(a,clock);
      if(a.id===17)a.data.fill(0,112,128);
      if(a.id>=6)articulate(a,clock,true);
    });
    if(group.every(a=>a.free)){
      dance=null;mealEpoch=time;partyAt=time+48;round=-1;lastMeal=-1;
      launchAt=time+3;nextVisit=time+1;
    }
    return group;
  }
  const guests=Array.from({length:6},(_,i)=>({id:12+i,data:new Float32Array(272),step:0}));
  function flowHair(a,t){
    const head=a.data.subarray(16,32);
    a.data.set(chain(head,pivot(0,8.7,-.5,rz(.135*sin(2*t)+.18*a.pace),rx(.09*cos(t*3)+.13*a.pace))),96);
  }
  // Measure the actual lines, since the intro container spans nearly the entire page.
  let corridor=0, climb=0, layoutKey='';
  function measurePaths(W,H){
    const key=[W,H,size,headroom,document.fonts.status].join('/');
    if(key===layoutKey)return;
    layoutKey=key;
    const box=hero.getBoundingClientRect(),title=hero.querySelector('h1');
    let margin=Infinity;
    const range=document.createRange();
    for(const el of [title,hero.querySelector('.intro p'),hero.querySelector('nav')]){
      range.selectNodeContents(el);
      for(const r of el.tagName==='NAV'?[el.getBoundingClientRect()]:range.getClientRects()){
        if(r.width)margin=min(margin,r.left-box.left,box.right-r.right);
      }
    }
    corridor=margin/size;
    climb=(box.bottom-title.getBoundingClientRect().top)/size-154;
  }
  function visitors(){
    guests.forEach((a,i)=>{
      if(dance&&!a.free)return;
      const [H,W,hip]=shortRigs[a.id-6];
      const side=i<3?-1:1;
      const u=(time+i*1.65)%14;
      const movePhase=pulse(u,0,3.4,7,10.4);
      const phase=movePhase-.5;
      const home=(i-2.5+phase*.56)*min(space/6.42,300);
      const lane=min(i,5-i), cycle=time%48;
      const start=lane===0?0:lane===1?5:24;
      const t=cycle-start-(side>0?1.4:0);
      const enabled=corridor>140&&climb>260;
      const approach=enabled?pulse(t,0,4,18,22):0;
      const rise=enabled?pulse(t,4,10,12,18):0;
      const edge=clamp(corridor*((lane===0?.27:lane===1?.73:.5)+.065*sin(time*.45+i)),65,corridor-65);
      const [x,depth]=chatStop(a,rejoin(a,mix(home,side*(space/2-edge),approach),
        mix(-181+13*sin(i*2.1),-climb*(lane===1?.63:1),rise)),!approach);
      const dx=x-(a.lastX??x),dz=(depth-(a.lastDepth??depth))/depthScale;
      a.lastX=x;a.lastDepth=depth;
      a.x=x/space;a.depth=depth;a.lift=0;
      const distance=hypot(dx,dz);
      a.pace=ramp(distance/max(.001,elapsed),2,31);
      if(distance<60)a.step+=distance/stepLength(a.id);
      const salute=max(pulse(u,3.6,4.18,6.33,6.92),a.hold*(chat?.speaker===a?.76:.28));
      const rest=pulse(u,10.43,11,13.51,14);
      const buddy=listener(a);
      const yaw=turnToward(a,a.pace>.15?atan2(dx,dz):buddy?Math.sign(buddy.x-a.x)*.95:-side*.49,elapsed);
      a.yaw=yaw;
      const beat=sin(tau*a.step)*a.pace;
      const bounce=.12*beat*beat+.045*sin(time*3+i);
      const base=chain(move(0,bounce,0),ry(yaw),pivot(0,hip,0,rz(.07*beat+.1*rest*side),rx(.086*a.pace)));
      const head=chain(base,pivot(0,H+.3,0,ry(-side*.21*salute),rx(.09*sin(time*4)*rest+(chat?.speaker===a?.1*sin(time*11):0)),rz(.081*cos(time*3+i))));
      a.data.set(base);a.data.set(head,16);
      for(let k=0;k<2;k++){
        const s=k*2-1;
        a.data.set(chain(base,shortLeg(s,a.step,a.pace,hip)),32+16*k);
        const wave=s===-side?salute:0;
        let pitch=-s*.57*cos(tau*a.step)*a.pace-.14;
        let spread=.19+wave*(1.89+.28*sin(time*9));
        if(i===1){pitch-=rest*(1.2+.64*s*sin(time*9));spread+=rest*.19}
        if(i===0||i===3)spread+=rest*(.82+.44*sin(time*6));
        if(i===4)pitch-=rest*(s<0?1.6:.44);
        if(i===5&&s<0)pitch-=1.2*rest;
        const arm=chain(base,pivot(s*W,H,0,rz(s*spread),rx(pitch)));
        a.data.set(arm,64+16*k);
        
      }
      const face=project(a.data.subarray(16,32),0,H+1.18,.9);
      a.mouth=[x+face[0],depth+face[1]];
      if(i===4)flowHair(a,time);
    });
  }
  const kids=[9,10,11].map(id=>({id,data:new Float32Array(272)}));
  function playKids(){
    const t=time%24, span=min(395,space*.39);
    for(const a of kids){
      if(dance&&!a.free)continue;
      const dragon=a.id===9,lotus=a.id===11;
      const fire=a.id===10?pulse(t,1.72,2.25,3.14,3.58):0;
      const glide=lotus?pulse(t,.6,2.4,22.2,23.85):0;
      const hop=dragon?pulse(t,1,2,6,7)*abs(sin(4*t)):0;
      const phase=tau*t/24;
      const flip=lotus?ease((t-19.5)/1.46):0;
      const snack=dragon?pulse(t,18.6,19.3,22,22.8):0;
      const kite=a.id===10&&round%2?pulse(t,10.8,11.5,14.5,15.6):0;
      const meet=1-pulse(t,4.3,11.4,14.8,23.6);
      const target=lotus?-span*cos(phase):dragon?mix(span*.79+26*sin(phase*2),-span*.84+24*cos(phase)+139,meet):-span*.84+24*cos(phase);
      const [x,depth]=rejoin(a,target,lotus?-24:dragon?-67:-87);
      const dx=x-(a.lastX??x);a.lastX=x;
      const speed=elapsed?abs(dx)/elapsed:0;
      const walk=a.walk=mix(a.walk||0,(1-glide)*ramp(speed,2,24),1-exp(-elapsed*17));
      if(elapsed&&abs(dx)<30)a.step=(a.step||0)+abs(dx)*(1-glide)/(stepLength(a.id)+15*ramp(speed,70,135));
      a.step??=0;
      const rock=walk*sin(tau*a.step);
      a.x=x/space;a.depth=depth;
      a.lift=lotus?glide*(123+32*sin(phase*3)):hop*23;
      a.fire=fire;a.glide=glide;a.kite=kite;a.snack=snack;a.soles=[];
      a.direction=sin(phase)>=0?1:-1;
      a.lift+=lotus?49*sin(PI*flip)+11*glide:0;
      const yaw=lotus?atan2(sin(phase),.43*abs(cos(phase))+.14):dragon?-.42+.3*cos(phase*2):.48+fire*.84;
      a.yaw=turnToward(a,mix(yaw,Math.sign(dx)*1.46,walk*ramp(speed,1,8)*(1-snack*.65)),elapsed);
      const base=chain(move(0,.14*rock*rock,0),pivot(0,3,0,rz(-a.direction*tau*flip)),ry(a.yaw),rz(.095*rock),pivot(0,1.7,0,rx(.14*glide-.17*hop+.12*fire)));
      const head=chain(base,pivot(0,3.98,0,rx(-.26*fire+.09*sin(t*4)+snack*.27-.32*kite+.08*(chat?.speaker===a?sin(time*12):0)),rz(.14*sin(3*t)*(1-fire))));
      const q=project(head,0,4.34,1.28);
      a.mouth=[x+q[0],a.depth-a.lift+q[1]];
      a.data.set(base);a.data.set(head,16);
      for(let i=0;i<2;i++){
        const s=i*2-1,step=s*sin(5*t)*.23;
        const leg=chain(base,shortLeg(s,a.step,walk,1.7),pivot(s*.59,1.7,0,
          rx(-s*glide*.92*sin(yaw)),rz(s*(.1+.48*glide*cos(yaw)))));
        a.data.set(leg,16*(2+i));
        const foot=project(leg,s*.59,0,.18);
        a.soles.push([x+foot[0],a.depth-a.lift+foot[1]]);
        a.data.set(chain(base,pivot(s*(dragon?1.26:.97),3.49,0,
          rz(s*(.26+glide*1.07+fire*.52+hop*.63)),rx(mix(dragon?-1.38+.38*sin(6*t+i)-snack*.62:-.35-step-.62*fire-1.7*kite,-.32-s*.59*cos(tau*a.step),walk)))),16*(4+i));
      }
    }
  }
  function kidEffects(){
    const [,boy,n]=kids;
    const [x,y]=boy.mouth;
    if((!dance||boy.free)&&boy.fire){
      c.save();c.translate(x,y);c.rotate(-.22);c.scale(boy.fire,boy.fire);
      for(let i=0;i<9;i++){
        const v=sin(i*13+time*17),length=78+22*cos(i*5+time*13);
        c.fillStyle=i<5?'#ff7125':'#ffdc49';c.beginPath();c.moveTo(0,0);
        c.quadraticCurveTo(55,19*v,length,17*v-8);c.quadraticCurveTo(49,-6*v,0,0);c.fill();
      }
      for(let i=0;i<32;i++){
        const q=(time*1.85+i/32)%1,r=1+10*sin(PI*q);
        c.globalAlpha=(1-q)*.65;
        dot(q>.55?'#ff5420':'#ffae16',q*108,r*sin(i*17+time*6)*.65,r*1.36,r);
        dot('#fff6ac',q*74,r*sin(i*17)*.3,r*.7,r*.46);
      }
      c.restore();
    }
    const d=kids[0];
    const treat=max(d.snack,pulse(time%24,1.23,1.81,4.43,5.4));
    if((!dance||d.free)&&treat){
      const [u,v]=d.mouth;c.save();c.translate(u-10,v+4);c.scale(treat,treat);
      line('#935425',2,1,13,-17,-6);dot('#b86a2e',-17,-6,8,7);dot('#fff2ce',-17,-7,7,6);c.restore();
    }
    if((!dance||boy.free)&&boy.kite){
      c.save();c.translate(x,y);c.scale(boy.kite,boy.kite);
      const u=58+21*sin(time*3),v=-66+12*cos(time*4);
      line('#897564',1,0,10,u*.6,v*.37,u,v);
      c.translate(u,v);c.rotate(.3*sin(time*4));
      shape('#e95432','M0 -15L14 0L0 22L-14 0Z');shape('#ffcf36','M0 -15V22L-14 0Z');
      line('#c74d37',1.5,0,22,6,29,2,38);c.restore();
    }
  }
  function windFire(){
    const n=kids[2];
    if(!n.glide)return;
    ctx.save();ctx.translate(w/2,ground/unit);ctx.scale(size/unit,size/unit);
    for(const [i,[x,y]] of n.soles.entries()){
      ctx.save();ctx.translate(x,y+9*n.glide);ctx.scale(n.glide,n.glide);
      const sign=n.direction;
      for(let j=0;j<11;j++){
        const u=(time*2.7+j/11)%1;
        ctx.globalAlpha=(1-u)*.85;
        ctx.fillStyle=j%2?'#ff4c0c':'#ffaf17';
        ctx.beginPath();ctx.ellipse(-sign*u*43,sin(j*3+i)*6-u*6,11*(1-u),4*(1-u),0,0,tau);ctx.fill();
      }
      ctx.globalAlpha=1;ctx.scale(.68+.32*abs(sin(n.yaw)),1);
      ctx.rotate(-sign*time*11+i);
      for(let j=0;j<8;j++){
        ctx.rotate(tau/8);ctx.fillStyle='#ff6814';
        ctx.beginPath();ctx.moveTo(-3,-8);ctx.quadraticCurveTo(0,-11,5,-14);ctx.lineTo(3,-8);ctx.fill();
        ctx.strokeStyle='#ffb921';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-8);ctx.stroke();
      }
      for(const [width,color] of [[4,'#df4211'],[2.4,'#ffd348'],[1,'#fff3b1']]){
        ctx.beginPath();ctx.arc(0,0,8,0,tau);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Local -X is the character's anatomical right. Pose the two forearms
  // independently so the glove meets the elbow without bending the wrist.
  function rayStance(a){
    const t=a.age;
    const lock=pulse(t,2.32,2.91,5.32,5.96);
    const open=pulse(t,1.54,2.12,2.32,2.91);
    const cross=a.id===4?pulse(t,1,1.46,1.55,2.12):0;
    const weight=lock+open+cross;
    const body=ry(a.yaw);
    for(let i=0;i<2;i++){
      const s=i*2-1,w=s*(a.id===4?1.194:1.222),j=8+i*2;
      const blend=(u,v,z)=>(u*lock+v*open+z*cross)/(weight||1);
      const elbow=[blend(i?.94:-.74,w+s*1.32,.34*s),blend(i?6.37:6.55,7.13,7.06),blend(i?1.14:1.24,0,1.04)];
      const end=[blend(i?-.74:-.74,w+s*3.01,-.96*s),blend(i?6.32:8.24,7.13,8.12),blend(i?1.24:1.24,0,i?1.49:1.81)];
      function segment(start,to,y,len){
        const [x,h,z]=to.map((v,k)=>v-start[k]);
        const scale=move(0,0,0);scale[5]=hypot(x,h,z)/len;
        return chain(body,move(...start),ry(atan2(-x,-z)),rx(atan2(hypot(x,z),-h)),scale,move(-w,-y,0));
      }
      if(weight>0){
        const upper=segment([w,7.13,0],elbow,7.13,1.53);
        const lower=segment(elbow,end,5.6,1.69);
        for(const b of [j,j+1,13+i])for(let m=0;m<16;m++){
          const idx=b*16+m;
          a.data[idx]=mix(a.data[idx],(b===j?upper:lower)[m],weight);
        }
      }
    }
    const [dx,dy]=project(body,-.74,7.39,1.24);
    a.emitter=[a.x*space+dx,a.depth+dy];
  }
  function rays(){
    const [a,b]=cast.slice(4);
    if(a.kind!=='rays'||b.kind!=='rays')return;
    const t=a.age,p=pulse(t,2.97,3.29,5,5.26);
    if(!p)return;
    const mid=mix(a.emitter[0],b.emitter[0],.5+.075*sin(t*7));
    c.save();
    for(const actor of [a,b]){
      const [x,y]=actor.emitter,end=mix(x,mid,ramp(t,2.97,3.31));
      const color=actor===a?'#aa84ff':'#30caff';
      c.globalAlpha=p;light(x,y,9,color);
      for(let i=-4;i<=4;i++){
        const v=i*1.85;
        line(color,3.8,x+(mid>x?4:-4),y+v,end,y+v*.34);
        line('#f9ffff',1.25,x+(mid>x?4:-4),y+v,end,y+v*.34+sin(time*49+i));
      }
    }
    if(t>3.31)light(mid,a.emitter[1],21+4*sin(time*35),'#fff8c2');
    c.restore();
  }
  const skyTiles=[];
  let maskWidth;
  function draw(dt){
    // Start the scene clock only when the models or a real fallback are ready.
    if(rig.loading){pixels=null;return}
    elapsed=dt;
    if(!dance||dance.t>=15)time+=dt;
    const W=w*unit,H=h*unit;
    headroom=hero.getBoundingClientRect().bottom-hero.querySelector('nav').getBoundingClientRect().bottom;
    size=.8*min(.82,W/645,max(.45,(headroom-16)/245));
    space=W/size;
    measurePaths(W,H);
    const band=Math.ceil(398*size/unit);
    top=h-band;ground=H-size*34;ratio=(mobile?1.35:min(2,max(1.45,devicePixelRatio)))*unit;
    night=document.documentElement.dataset.theme==='dark';
    // Pack a small airborne sprite beside the ground strip in the same GPU pass.
    const k=ratio*size/unit, mainWidth=Math.ceil(w*ratio);
    const slots=5;
    const tile=Math.ceil(172*size/unit), width=mainWidth+Math.ceil(slots*tile*ratio);
    if(layer.width!==width||layer.height!==Math.ceil(band*ratio)){
      view.width=layer.width=width;
      view.height=layer.height=Math.ceil(band*ratio)
    }
    if(!cast.length)initialize();
    if(!dance&&rig.active&&time>=partyAt&&[...friends,...kids,...guests].every(a=>Number.isFinite(a.x))){
      partyAt+=48;gather();
    }
    if(!dance)invite();
    rig.clear();canopies.length=0;
    c.resetTransform();c.clearRect(0,0,layer.width,layer.height);
    const floorY=layer.height-34*k;
    c.setTransform(k,0,0,k,mainWidth/2,floorY);
    c.lineCap=c.lineJoin='round';
    const groupScene=!!dance;
    let order;
    skyTiles.length=0;
    if(groupScene){
      order=danceStep(dt).filter(a=>!a.free);
    }else order=[];
    const active=groupScene?cast.filter(a=>a.free):cast;
    for(const a of active)a.age+=dt;
    for(const a of active)if(a.age>=a.length){
      a.x=a.to;
      if(!groupScene||a.ledge)plan(a);
      else if(a.kind==='walk')begin(a,hobbies[a.id][1],range(2.5,4));
      else travel(a,'walk',destination(a));
    }
    for(const a of active){
      if(!a.data)a.data=new Float32Array(17*16);
      advance(a,dt);
    }
    if(!groupScene){
    if(cast.slice(4).every(a=>a.kind==='rayWait')){
      const left=cast[4].x<cast[5].x?4:5;
      for(const a of cast.slice(4))begin(a,'rays',6.2,(a.id===left?-1:1)*min(.27,185/space));
    }
    if(time>=launchAt&&cast.slice(4).every(a=>a.kind==='watch'&&!a.partner))launch();
    meet();skyTiles.length=0;
    }
    order.push(...active);
    for(const a of active)pose(a);
    if(rig.active){
      playKids();visitors();
      for(const a of [...kids,...guests])if(!dance||a.free){
        articulate(a,time);order.push(a);
      }
      order.sort((a,b)=>a.depth-b.depth);
      if(!groupScene)for(const a of cast.slice(4))if(a.kind==='rays')rayStance(a);
    }
    hitZones.length=0;
    if(!front.hidden)fc.clearRect(0,0,front.width,front.height);
    front.hidden=!groupScene||!order.some(a=>a.onButton);
    if(!front.hidden&&(front.width!==canvas.width||front.height!==canvas.height)){
      front.width=canvas.width;front.height=canvas.height;
    }
    for(const a of order){
      if(groupScene&&a.sit){
        c.save();c.translate(a.x*space,a.depth);c.scale(a.sit,a.sit);
        const height=a.id<6?22:max(5,shortRigs[a.id-6][2]*10-12);
        for(const s of [-1,1])line('#79462e',4,s*9,-height,s*11,0);
        dot('#985e39',0,-height,16,5);dot('#d4985a',0,-height-2,16,4);
        c.restore();
      }
      const sideWalk=a.id>=12&&a.depth < -220;
      const platform=groupScene&&a.onButton;
      const scale=platform?mix(1,min(1,.34/size),platform):1;
      if(mobile)rainZone(a,scale);
      if(platform){
        fc.save();fc.scale(front.width/w,front.height/h);
        fc.translate((.5+a.x)*w,(ground+a.depth*size)/unit);
        fc.scale(22*size*scale/unit,3*size*scale/unit);
        fc.fillStyle='rgba(0,0,0,'+(.24/(1+a.lift*.08))+')';
        fc.beginPath();fc.arc(0,0,1,0,tau);fc.fill();fc.restore();
      }
      else if(sideWalk){
        ctx.save();
        ctx.translate((.5+a.x)*w,(ground+a.depth*size)/unit);
        ctx.scale(30*size/unit,6*size/unit);
        const fade=ctx.createRadialGradient(0,0,0,0,0,1);
        fade.addColorStop(0,'rgba(20,18,30,.22)');fade.addColorStop(1,'rgba(20,18,30,0)');
        ctx.fillStyle=fade;ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
      else if((groupScene&&!a.free)||a.id>=9)shade(a.x*space,a.depth,26,5,.2/(1+a.lift*.04));
      else{shadow(a);thread(a)}
      const up=platform||sideWalk||((a.id===0||a.id>=4)&&a.lift>74);
      let px=(.5+a.x)*mainWidth,py=floorY+(a.depth-a.lift)*k;
      if(up){
        const start=(skyTiles.length%slots)*tile,row=Math.floor(skyTiles.length/slots)*tile;
        skyTiles.push({x:px/ratio-tile/2,y:top+py/ratio-138*size/unit,tile,start,row,platform});
        px=mainWidth+(start+tile/2)*ratio;py=138*k+row*ratio;
      }
      if(rig.active){
        rig.clearDepth();
        rig.paint(a.id,2*px/view.width-1,1-2*py/view.height,20*k*scale/view.width,20*k*scale/view.height,a.data);
      }else{
        c.save();c.setTransform(k,0,0,k,px,py);
        flatActor(a.id,0,-48,a.dir,max(a.jab,a.beam),a.pace,0,a.air);c.restore();
      }
    }
    party();for(const a of active)extras(a);
    if(rig.active){c.save();c.resetTransform();c.drawImage(view,0,0);c.restore();if(dance&&dance.t<0)serveTea();if(!groupScene||kids.some(a=>a.free))kidEffects();if(!groupScene){meal();rays()}for(const a of active)pastime(a)}
    maskWidth=w+slots*tile;
    if(maskCanvas.width!==maskWidth||maskCanvas.height!==band){maskCanvas.width=maskWidth;maskCanvas.height=band}
    if(mobile){
      if(rig.active)for(const a of friends)if(!dance||a.free)rainZone(a);
      for(const m of canopies)hitZones.push([m.e/ratio,top+(m.f-17*m.d)/ratio,54*abs(m.a)/ratio,20*abs(m.d)/ratio]);
    }else if(rain&&!special()){
      reader.clearRect(0,0,maskWidth,band);
      reader.drawImage(rig.active?view:layer,0,0,maskWidth,band);
      for(const m of canopies){
        reader.save();reader.setTransform(m.a/ratio,0,0,m.d/ratio,m.e/ratio,m.f/ratio);
        reader.beginPath();reader.moveTo(-57,7);
        reader.bezierCurveTo(-47,-29,47,-29,57,7);reader.fill();reader.restore()
      }
      pixels=reader.getImageData(0,0,maskWidth,band).data
    }
    ctx.drawImage(layer,0,0,mainWidth,layer.height,0,top,w,band);
    for(const {x,y,tile,start,row,platform} of skyTiles){
      const dest=platform?fc:ctx;
      if(platform){fc.save();fc.scale(front.width/w,front.height/h)}
      dest.drawImage(layer,mainWidth+start*ratio,row*ratio,tile*ratio,tile*ratio,x,y,tile,tile);
      if(platform)fc.restore();
    }
    if(rig.active&&(!groupScene||kids[2].free))windFire();
    const hello=(performance.now()-greetingAt)/1000;
    if(hello<2.2&&rig.active){
      const previous=chat;
      const speaker=cast.filter(a=>a.lift<40).sort((a,b)=>abs(a.x)-abs(b.x))[0];
      if(speaker){
        chat={speaker,text:dance&&dance.t<0?'给你们留了两杯茶！':'快来，一起玩呀！',alpha:pulse(hello,0,.18,1.95,2.2)};
        bubble();chat=previous;
      }
    }else {converse(dt);bubble()}
  }
  hero.addEventListener('click',event=>{
    if(dance||!cast.length||reduced.matches||event.target.closest('button,a,nav,input,summary,h1,p,dialog')||
      !getSelection().isCollapsed||event.defaultPrevented)return;
    const box=hero.getBoundingClientRect(),a=cast[0];
    const edge=.5-39/space;
    const x=clamp((event.clientX-box.left)/box.width-.5,-edge,edge);
    const y=clamp(1-(event.clientY-box.top)/ground);
    const side=Math.sign(x-a.x)||a.dir;
    const distance=hypot((x-a.x)*space,y*ground/size-a.lift);
    if(a.partner)begin(a.partner,'watch',1.5);
    begin(a,'swing',clamp(2.75+distance/580,3,5),clamp(x+side*.12,-edge,edge));
    a.waypoint={x,y};
    a.startLift=clamp(a.lift/(ground/size-119));
    a.anchors=[{x,y,s:-side},{x:clamp(x+.1*side,-.5,.5),y:min(1,y+.36),s:side}];
  });
  return {draw,hit(x,y){
    if(mobile){
      for(let j=0;j<hitZones.length;j++){
        const zone=hitZones[j],dy=y-zone[1];
        if(dy>=0&&dy<zone[3]&&abs(x-zone[0])<zone[2])return true;
      }
      return false;
    }
    if(!pixels||x<0||x>=w)return false;
    if(y>=top&&pixels[((y-top)*maskWidth+x)*4+3]>100)return true;
    for(const m of skyTiles){
      const i=Math.floor(x-m.x),j=Math.floor(y-m.y);
      if(i>=0&&i<m.tile&&j>=0&&j<m.tile&&pixels[((j+m.row)*maskWidth+w+m.start+i)*4+3]>100)return true;
    }
    return false;
  }}
}
