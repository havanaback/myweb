function createBattle(){
  const layer=document.createElement('canvas'), c=layer.getContext('2d',{willReadFrequently:true});
  const view=document.createElement('canvas');
  const rig=createRig(view,['web','claw','armor','shield','tiga','zero'],()=>{if(w)window.requestAnimationFrame(()=>drawHome())});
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
    const friend=cast.slice(0,4).filter(b=>!b.partner&&b.lift<3&&b.pace<.29&&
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
    travel(cast[0],'swing',destination(cast[0],true));
    begin(cast[1],'claws',range(2.7,4));
    begin(cast[2],'scan',range(3.6,5));
    begin(cast[3],'throw',range(2.5,3.6));
    launch(true);
  }
  function plan(a){
    if(a.kind==='patrol'){begin(a,'rest',range(2.45,3.16));a.side=a.x<0?1:-1;return}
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
    const list=[...choices,'watch'];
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
    const free=cast.filter(a=>a.kind!=='patrol'&&a.kind!=='rest'&&(a.id<4||time<launchAt-2)&&!a.partner&&a.lift<2&&a.pace<.28&&(a.length-a.age<.48||a.age<.28||a.kind==='watch'));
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
  function advance(a,dt){

    const t=a.age,L=a.length,k=a.kind,old=a.x;
    if(k==='patrol'){flyTogether(a);return}
    const u=progress(t-.32,L-.61);
    const moving=a.to!==a.from;
    const aerial=k==='fly'||k==='swing';
    // During high crossings leave most sideways travel to the crest, clear of the copy.
    const travelPhase=k==='swing'?mix(u,ease(clamp((u-.21)/.6)),a.peak*.7):u;
    a.x=mix(a.from,a.to,travelPhase);
    if(k==='swing'&&a.waypoint){
      const mid=a.waypoint.x;
      a.x=u<.53?mix(a.from,mid,ease(u/.53)):mix(mid,a.to,ease((u-.53)/.47));
    }
    const delta=abs(a.x-old)*space;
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
    a.gaze=mix(a.gaze,focus,1-exp(-dt*10));
    a.yaw=mix(a.yaw,facing,1-exp(-dt*(moving?6.7:4.6)));
    // Stagger in depth while crossing, then return to the foot path.
    let lane=5*sin(a.x*5+a.offset);
    for(const b of cast)if(b!==a){
      const near=1-ramp(abs(b.x-a.x)*space,32,125);
      lane+=(a.id>b.id?15:-15)*near*(1-b.air||0)
    }
    a.depth=mix(a.depth,clamp(lane,-15,15),1-exp(-dt*6));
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
    const contact=cos(2*gait-.84);
    const brace=k==='beam'?p*(id===3?.97:.72):0;
    const spring=k==='swing'?air:0;
    const arc=clamp((t-.33)/(L-.62));
    const tuck=spring*(.56+.44*cos(2*PI*(arc-.53)));
    const swingTilt=follow(a,'pendulum',spring*dir*(.19*cos(arc*tau)-.29*sin(PI*arc)+.16*sin(arc*tau))
      -dir*air*(k==='fly'?.51:0),13);
    const start=k==='run'?.17*pulse(t,.06,.4,.48,1.12)-.16*pulse(t,L-.96,L-.54,L-.31,L):0;
    // Weight transfers over the supporting foot while hips and shoulders
    // counter-rotate. The rib cage catches up a little after the waist.
    const shift=follow(a,'weight',-.15*moveWeight*cos(gait-1.23)+.132*onFoot*sin(.94*time+a.offset),24);
    const hipYaw=follow(a,'hips',(.15+.057*run)*cos(gait+.35)*moveWeight
      +.14*onFoot*sin(time*.88+a.offset)-.23*tuck*dir+.16*dir*jab,37);
    const hipTilt=follow(a,'tilt',-.084*moveWeight*cos(gait-.84)-.35*shift+.16*spring*sin(t*2.6),30);
    const lean=follow(a,'lean',.035+moveWeight*(.071+.29*run+.079*contact)+start+
      (patrol&&launch<2?.27:.67)*prep+.32*jab-.24*scare+.15*read+.15*scan+(patrol?-.096*bank:flying?.44*air:0)+rest*(.66+.11*cos(t*6))
      +.79*tuck-.29*spring-.15*stretch+.25*brace+.027*breathing+.07*claws-recoil,19);
    const twist=follow(a,'torso',-(.18+.095*run)*cos(gait+.78)*moveWeight+
      dir*(.35*jab+.4*castShield-.21*scare+.16*laser+.25*spring*sin(t*3.2))
      -.11*onFoot*sin(time*.88+a.offset)+.18*trade,31);
    const roll=follow(a,'roll',(patrol?bank*(a.turn*.43+.069*sin(t*3+id)):-dir*air*(flying?.22:.41*sin(t*2.7)))+
      .09*swing*moveWeight-.52*hipTilt+.09*claws*wave+.09*read,18);
    const stance=.55-.23*run;
    // Each leg solves a hip–ankle triangle. During stance the forward
    // coordinate subtracts exactly the distance the pelvis has travelled.
    const goals=[];
    let pelvis=-.065-1.13*prep-.33*jab-.5*brace-.56*rest-.15*scan-.075*read-.12*abs(shift)+.029*breathing
      +moveWeight*(-.052-(.096+.205*run)*contact);
    for(const s of [-1,1]){
      const phase=(step+(s<0?0:.5))%1;
      const free=clamp((phase-stance)/(1-stance));
      const arch=sin(PI*free)**2;
      let z=a.stride*moveWeight*(stance*.5-phase+ease(free))+.28*s*(1-pace);
      z+=(.97*brace+.65*jab)*s;
      let rise=moveWeight*(.64+1.06*run)*arch;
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
    const listen=friend?atan2(friend.lift-a.lift,abs(friend.x-x)*space+40):0;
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
      const amplitude=moveWeight*(.43+.51*run)*[1.03,.93,.88,.97,.99,1.02][id];
      let upper=.085+amplitude*(-s*cos(gait+1.08)+.19-.33*run)+.035*breathing;
      let bend=-.27-.29*moveWeight-.87*run*pace-.39*s*amplitude*cos(gait+.94);
      let outward=.112+.047*moveWeight,swivel=0,wrist=0;
      function reach(amount,pitch,elbow,spread=.18,across=0,flex=0){
        upper=mix(upper,pitch,amount);bend=mix(bend,elbow,amount);
        outward=mix(outward,spread,amount);swivel=mix(swivel,across,amount);wrist=mix(wrist,flex,amount)
      }
      if(lead&&['ready','salute','watch','plane'].includes(k)){
        reach(.68*speaking,-.38,-1.19+.17*sin(time*8),.36,.18,-.21);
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
      const shoulderX=shoulder*s;
      const lift=follow(a,'raise'+s,.13*max(0,-upper-1.65)+.051*amplitude*s*sin(gait),19);
      const sh=follow(a,'arm'+s,upper,pace>.2?48:24);
      const el=follow(a,'elbow'+s,bend,pace>.2?37:20);
      const spread=follow(a,'spread'+s,outward,23);
      const across=follow(a,'cross'+s,swivel,19);
      bones[j]=chain(bones[0],move(0,lift,0),pivot(shoulderX,7.13,0,ry(-s*across),rz(s*spread),rx(sh)));
      bones[j+1]=chain(bones[j],pivot(shoulderX,5.81,0,rx(el)));
      bones[13+hand]=chain(bones[j+1],pivot(shoulderX,4.44,0,rx(follow(a,'wrist'+s,wrist+.062*s*amplitude*sin(gait),17))));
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
  function converse(){
    if(!time)return;
    if(!chat&&time>=nextChat){
      const options=cast.filter(a=>topics[a.kind]&&a.kind!==lastTopic&&a.age<1.3&&
        (a.kind!=='beam'||a.id===2));
      const a=options.find(a=>a.kind==='rest')||options.find(a=>a.partner)||options[0];
      if(!a)return;
      const b=a.partner||cast.filter(b=>b!==a&&!b.partner&&b.kind!=='patrol'&&(a.id<4||b.id<4))
        .sort((l,r)=>abs(l.x-a.x)-abs(r.x-a.x))[0];
      if(!b)return;
      lastTopic=a.kind;
      chat={a,b,start:time,lines:nextChat<1?topics[a.kind][0]:choose(topics[a.kind])};
      nextChat=time+range(4.98,6.28);
    }
    if(!chat)return;
    const age=time-chat.start,reply=age>=1.77;
    if(age>=3.54){chat=null;return}
    chat.speaker=reply?chat.b:chat.a;
    chat.text=chat.lines[Number(reply)];
    chat.alpha=pulse(age%1.77,0,.16,1.48,1.74);
  }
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
    const dir=chat.side;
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

  const skyTiles=[];
  let maskWidth;
  function draw(dt){
    elapsed=dt;
    time+=dt;
    const W=w*unit,H=h*unit;
    headroom=hero.getBoundingClientRect().bottom-weather.getBoundingClientRect().bottom;
    size=min(.82,W/645,max(.45,(headroom-16)/245));
    space=W/size;
    const band=Math.ceil(252*size/unit);
    top=h-band;ground=H-size*34;ratio=min(2,max(1.45,devicePixelRatio))*unit;
    night=document.documentElement.dataset.theme==='dark';
    // Pack a small airborne sprite beside the ground strip in the same GPU pass.
    const k=ratio*size/unit, mainWidth=Math.ceil(w*ratio);
    const tile=Math.ceil(172*size/unit), width=mainWidth+Math.ceil(3*tile*ratio);
    if(layer.width!==width||layer.height!==Math.ceil(band*ratio)){
      view.width=layer.width=width;
      view.height=layer.height=Math.ceil(band*ratio)
    }
    if(!cast.length)initialize();
    rig.clear();canopies.length=0;
    c.resetTransform();c.clearRect(0,0,layer.width,layer.height);
    const floorY=layer.height-34*k;
    c.setTransform(k,0,0,k,mainWidth/2,floorY);
    c.lineCap=c.lineJoin='round';
    for(const a of cast)a.age+=dt;
    for(const a of cast)if(a.age>=a.length){a.x=a.to;plan(a)}
    for(const a of cast){
      if(!a.data)a.data=new Float32Array(17*16);
      advance(a,dt);
    }
    if(time>=launchAt&&cast.slice(4).every(a=>a.kind==='watch'&&!a.partner))launch();
    meet();converse();skyTiles.length=0;
    const order=cast.slice().sort((a,b)=>a.depth-b.depth);
    for(const a of cast)pose(a);
    for(const a of order){
      shadow(a);
      thread(a);
      const up=(a.id===0||a.id>=4)&&a.lift>74;
      let px=(.5+a.x)*mainWidth,py=floorY+(a.depth-a.lift)*k;
      if(up){
        const start=skyTiles.length*tile;
        skyTiles.push({x:px/ratio-tile/2,y:top+py/ratio-138*size/unit,tile,start});
        px=mainWidth+(start+tile/2)*ratio;py=138*k;
      }
      if(rig.active){
        rig.clearDepth();
        rig.paint(a.id,2*px/view.width-1,1-2*py/view.height,20*k/view.width,20*k/view.height,a.data);
      }else{
        c.save();c.setTransform(k,0,0,k,px,py);
        flatActor(a.id,0,-48,a.dir,max(a.jab,a.beam),a.pace,0,a.air);c.restore();
      }
    }
    for(const a of order)extras(a);
    if(rig.active){c.resetTransform();c.drawImage(view,0,0)}
    maskWidth=w+3*tile;
    if(maskCanvas.width!==maskWidth||maskCanvas.height!==band){maskCanvas.width=maskWidth;maskCanvas.height=band}
    if(rain&&!special()){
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
    for(const {x,y,tile,start} of skyTiles){
      ctx.drawImage(layer,mainWidth+start*ratio,0,tile*ratio,tile*ratio,x,y,tile,tile);
    }
    bubble();
  }
  hero.addEventListener('click',event=>{
    if(!cast.length||reduced.matches||event.target.closest('button,a,nav,input,summary,h1,p,dialog')||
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
    if(!pixels||x<0||x>=w)return false;
    if(y>=top&&pixels[((y-top)*maskWidth+x)*4+3]>100)return true;
    for(const m of skyTiles){
      const i=Math.floor(x-m.x),j=Math.floor(y-m.y);
      if(i>=0&&i<m.tile&&j>=0&&j<m.tile&&pixels[(j*maskWidth+w+m.start+i)*4+3]>100)return true;
    }
    return false;
  }}
}
