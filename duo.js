// Two independent, articulated meshes. Coordinates are in tenths of a character height.
function createDuo(ledge) {
  const grass=document.createElement('div');
  grass.style.cssText='position:absolute;bottom:0;width:100%;max-width:560px;left:50%;transform:translateX(-50%)';
  ledge.append(grass);
  const garden=GardenMeadowEngine(grass,{percent:0,stripOnly:true});
  let playing=false;
  function shade(){garden.update({dark:document.documentElement.dataset.theme==='dark'})}
  document.addEventListener('themechange',shade);shade();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function layer(){
    const el=document.createElement('canvas');
    el.setAttribute('aria-hidden','true');
    ledge.append(el);
    return el;
  }
  const paper=layer(), view=layer(), ctx=paper.getContext('2d');
  const front=layer(),fx=front.getContext('2d');
  let W,H,scale,base,range;
  const fallback=['kid','storm'].map(name=>{const img=new Image();img.onload=()=>{if(!rig.active)sync()};img.dataset.url='assets/duo/'+name+'8.png';return img});
  const {sin,cos,PI,abs,min,max}=Math;
  const clamp=x=>max(0,min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  const pulse=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
  const rig=createRig(view,['kid','storm'],sync);
  const {move,rx,ry,rz,chain,pivot}=rig;
  function layout(){
    W=ledge.clientWidth;
    H=ledge.clientHeight;
    const ratio=window.compactHome?min(1.5,devicePixelRatio):min(2.5,max(2,devicePixelRatio));
    for(const el of [view,paper,front]){
      el.style.height=H+'px';
      el.width=Math.round(W*ratio);el.height=Math.round(H*ratio);
    }
    base=H-2;
    scale=min(8.4,W/48,(base-28)/12.3);
    range=min(35,W/(2*scale)-4.5);
    ctx.setTransform(paper.width/W,0,0,paper.height/H,0,0);
    fx.setTransform(front.width/W,0,0,front.height/H,0,0);
  }
  // Distances, not elapsed time, drive footfalls. A run consists of two
  // alternating support intervals and a short flight between them.
  function motion(t,lead,dir) {
    const id=lead ? +(dir<0) : +(dir>0);
    const near=lead?-3.94:3.94, far=lead?range-6.6:range;
    const mobile=clamp((26-range)/13);
    const outA=(lead?1.57:1.23), outB=(lead?4.02:3.62)-mobile*.76;
    const inA=lead?5.12:5.49, inB=(lead?7.66:7.99)-mobile*.41;
    // Ease off into shorter steps after the sprint.
    const out=ramp(t,outA,outB);
    const settle=lead?7.57:7.93;
    const homeAt=u=>.76*ramp(u,inA,inB-.68)+.24*ramp(u,inA+.75,settle);
    const home=homeAt(t);
    const dist=far-near;
    const speed=(a,b)=>{const u=clamp((t-a)/(b-a));return dist*6*u*(1-u)/(b-a)};
    const v=speed(outA,outB)-dist*(homeAt(t+.001)-homeAt(t-.001))*500;
    const cycles=max(1,Math.round(dist/8.9));
    const stride=dist/cycles;
    const close=lead?pulse(t,.22,.79,1.42,outA+.94):pulse(t,4.0,4.65,5.31,inA+.94);
    const creep=lead?3.67:2.61;
    const passing=lead?out:home;
    const advance=dist*passing+creep*close;
    const steps=advance<creep ? .5*smooth(advance/creep) : .5+(cycles-.5)*(advance-creep)/(dist-creep);
    const phase=(lead?home:out)*cycles+steps;
    const stepIn=lead?pulse(t,.23,.45,.70,.88):pulse(t,4.05,4.26,4.55,4.75);
    const drive=max(stepIn*.75,ramp(abs(v),0,5));
    const run=ramp(abs(v),5,14);
    const face0=lead?.32:-.32;
    const turn=time=>face0+((lead?1.22:1.25)-face0)*ramp(time,lead?1.13:.93,lead?1.83:1.45)
      -(lead?.55:2.08)*ramp(time,outB-.42,outB+.1)
      -(lead?1.91:.4)*ramp(time,lead?4.87:5.23,lead?5.43:5.75)
      +(lead?1.56:.91)*ramp(time,settle-.39,settle+.16);
    // The head leads a turn, then glances back at the other player.
    const yaw=(turn(t)+(lead?.79:-.33)*close)*dir;
    const look=(turn(t+.13)-turn(t)-.48*pulse(t,outA+.16,outA+.37,outB-.5,outB-.12)
      +.49*pulse(t,inA+.16,inA+.44,inB-.4,inB-.05))*dir;
    const tag=lead?pulse(t,.38,.76,.86,1.28):pulse(t,4.27,4.63,4.78,5.22);
    const flinch=lead?pulse(t,4.63,4.8,4.86,5.24):pulse(t,.78,.93,1,1.35);
    const jumpStart=lead?2.39:.94;
    const jumps=lead?[jumpStart,4.81]:[jumpStart,5.85];
    let lift=0,air=0,crouch=0;
    for(const start of jumps){
      const u=clamp((t-start)/.53);
      const height=start===.94||start===4.81?1.58:2.03;
      lift+=height*4*u*(1-u);
      air+=pulse(t,start-.04,start+.18,start+.31,start+.57);
      crouch+=pulse(t,start-.24,start-.09,start-.07,start+.06)
             +pulse(t,start+.42,start+.555,start+.58,start+.81);
    }
    const lunge=(lead?1:-1)*creep*close;
    const point=id?0:lead?1-ramp(t,.24,.6):ramp(t,7.83,8.2);
    const x=dir*(near+dist*(out-home)+lunge);
    return {point,x,yaw,look,phase,stride:mix(stride,creep*2,stepIn),drive,run,lift,air,crouch,tag,flinch,id};
  }
  // Take whole strides along the window rim to the tea spot and back.
  const teaSteps=()=>min(5,Math.floor((range-5)/6.4));
  function stroll(id,t,back){
    const p=motion(0,!id,1);
    const steps=teaSteps();
    const wait=(back?1-id:id)*.26;
    const u=t-wait;
    const amount=ramp(u,.22,2.57);
    const turn=pulse(u,0,.5,2.32,2.74);
    p.x-=(back?1-amount:amount)*steps*6.4;
    p.yaw=mix(p.yaw,back?1.34:-1.34,turn);
    p.look=(back?1:-1)*.38*(pulse(u,0,.18,.3,.6)-pulse(u,2.18,2.34,2.49,2.73));
    p.phase=amount*steps;
    p.stride=6.4;
    p.drive=pulse(u,.22,.6,2.19,2.57);
    p.run=p.drive*clamp((steps-3)/3);
    p.point=back||id?0:1-ramp(t,0,.35);
    return p;
  }
  function rest(id,t){
    const p=motion(0,!id,1), side=id?-1:1;
    const sit=p.sit=pulse(t,1+id*.26,2+id*.26,10+id*.25,11+id*.25);
    p.point=id?0:ramp(t,27,27.75);
    p.sip=pulse(t,4.1+id,5.05+id,6.4+id,7.3+id);
    p.cup=pulse(t,2.6+id*.38,3.8+id*.38,7.8+id*.46,8.85+id*.46);
    const game=t-11.75;
    const field=pulse(game,0,1.45,8.35,10);
    const steps=field*2;
    p.x=side*(-3.94-13*field)-(game<0?teaSteps()*6.4:0);
    p.phase=game<5?steps:4-steps;
    p.drive=pulse(game,0,.3,1.12,1.45)+pulse(game,8.35,8.66,9.65,10);
    p.stride=6.5;
    p.wind=p.kick=0;
    for(let n=id;n<=4;n+=2){
      const d=game-1.94-n*1.45;
      p.wind+=pulse(d,-.47,-.21,-.18,-.03);
      p.kick+=pulse(d,-.18,.04,.09,.44);
    }
    const watch=pulse(game,1.3,1.9,7.9,8.35);
    const star=pulse(game,10,10.94,14.4,15.8);
    p.wave=star*(.68+.32*sin((game-id*.6)*5));
    p.yaw=side*(.32+.59*sit+.82*field-2.28*pulse(game,-.1,.39,1.1,1.63));
    p.look=side*(.22*sit+.13*watch+.42*star*sin(game*1.42));
    p.nod=.23*sit-.4*p.sip+watch*(.02+.29*cos((game-1.94)*2*PI/1.45))-.53*star;
    return p;
  }
  function pose(p,time) {
    const {phase,drive,run,air,crouch,lift,yaw,look,tag,flinch,id}=p;
    const {sit=0,sip=0,cup=0,kick=0,wind=0,nod=0,wave=0}=p;
    const bones=[];
    const breath=sin(time*3.2+id*1.7);
    const contact=.54-.22*run;
    const stride=p.stride*drive;
    const weight=drive*(1-air);
    const beat=cos(2*PI*(phase-contact*.5));
    const bob=-cos(4*PI*(phase-contact*.5));
    const hip=3.46,ankle=.74,L=(hip-ankle)/2;
    const dip=.44*crouch+.14*tag+.12*flinch+1.16*sit+.17*wind;
    const y=lift-dip-.046+.024*breath+weight*(bob*(.095+.17*run)-.12);
    const basis=chain(move(0,y,0),ry(yaw));
    const lean=.03+drive*(.09+.13*run)+tag*.29-flinch*.25+crouch*.16+.17*sit-.23*sip-.21*kick+.21*wind;
    const twist=-.15*weight*sin(phase*2*PI)+.05*breath;
    bones[0]=chain(basis,pivot(0,hip,0,rx(lean),ry(twist),rz(.044*weight*beat)));
    bones[1]=chain(bones[0],pivot(0,6.25,0,ry(look-twist*.72),rx(nod-lean*.6+.046*breath+.05*weight*bob),rz(.07*flinch+.023*breath)));
    for(const s of [-1,1]){
      const index=s<0?2:5;
      const u=(phase+(s<0?0:.5))%1;
      const swing=clamp((u-contact)/(1-contact));
      const arch=sin(PI*swing)**2;
      // Subtract root travel while planted. The free foot passes under
      // the knee before reaching forward, and the heel comes up first.
      let z=stride*(contact*.5-u+smooth(swing));
      let h=(.62+.91*run)*arch*drive;
      z=mix(z,s*.83,air);
      h=mix(h,s===1?.42:.88,air);
      z+=sit*(1.45+.24*s);
      if(s===(id?1:-1)){
        z+=2.23*kick-1.34*wind;
        h+=1.16*kick+.93*wind;
      }
      const dy=hip-ankle+y-lift-h;
      const half= Math.acos(clamp(Math.hypot(dy,z)/(2*L)));
      const thigh=-Math.atan2(z,dy)-half;
      const pitch=drive*(1.37*arch*(1-swing)-.085*cos(u*2*PI))+.35*air;
      const x=s*(id?.59:.52);
      bones[index]=chain(basis,pivot(x,hip,0,rz(s*(.035+.19*air)),rx(thigh)));
      bones[index+1]=chain(bones[index],pivot(x,hip-L,0,rx(2*half)));
      bones[index+2]=chain(bones[index+1],pivot(x,ankle,0,rx(pitch-thigh-2*half)));
      const arm=s<0?8:10;
      const active=s===(id?1:-1);
      const side=s*(.045+.19*drive+.03*breath+.84*air+.38*flinch+.77*kick+(active?wave*2.42:0));
      const gesture=s<0?p.point:0;
      const reach=s*yaw<0?tag:0;
      const swingArm=sin(2*PI*(phase-contact/2-.025));
      const upper=mix(.13+run*.34+weight*s*(.65+.39*run)*swingArm+air*(.15+s*.94)+flinch*.33, -1.77, reach)
        -.61*sit-(active?.61*cup+.14*sip:0);
      const bend=mix(-.32-1.01*run-.24*air-.55*flinch,-.26,reach)-.64*sit-(active?1.04*sip:0);
      bones[arm]=chain(bones[0],pivot(s*.78,5.72,0,ry(-gesture*.21),rz(side*(1-gesture)),rx(mix(upper,-1.56,gesture))));
      bones[arm+1]=chain(bones[arm],pivot(s*1.04,4.84,0,rx(mix(bend,-.09,gesture))));
      if(active&&cup){
        const m=bones[arm+1];
        const tip=i=>m[i]*s*1.08+m[4+i]*3.97+m[8+i]*.2+m[12+i];
        p.hand=[tip(0),tip(1)-.041*tip(2)];
      }
    }
    const data=new Float32Array(192);
    bones.forEach((m,i)=>data.set(m,i*16));
    return data;
  }
  function actor(p,time){
    const x=W/2+scale*p.x;
    const c=ctx;
    c.save();c.translate(x,base);
    c.scale(scale*(2.52-.36*p.lift),scale*.34);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(42,31,27,.32)');g.addColorStop(1,'rgba(52,44,36,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
    c.restore();
    if(rig.active){
      rig.paint(p.id,x*2/W-1,1-base*2/H,scale*2/W,scale*2/H,pose(p,time));
    } else if(fallback[p.id].naturalWidth){
      c.save();c.translate(x,base);c.scale(p.id?-1:1,1);
      c.drawImage(fallback[p.id],-5*scale,-11*scale,10*scale,11.6*scale);
      c.restore();
    }
  }
  function bubble(p,label,t){
    if(t<=0||t>=1)return;
    const c=ctx;
    c.save();c.font='bold '+min(16,max(12,scale*1.23))+'px system-ui';
    const half=c.measureText(label).width/2+11;
    c.translate(max(half+4,min(W-half-4,W*.5+p.x*scale)),max(18,base-scale*(10.4+p.lift)-19));
    c.rotate(p.id?.07:-.08);
    const k=pulse(t,0,.19,.8,1)*(1+.09*sin(t*14)*(1-t));
    c.scale(k,k);
    c.fillStyle=p.id?'#382e2b':'#194477';
    c.beginPath();c.roundRect(-half,-13,half*2,26,12);c.fill();
    c.beginPath();c.moveTo(-6,11);c.lineTo(-4,18);c.lineTo(4,11);c.fill();
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(label,0,0);
    c.restore();
  }
  // All props share the same units and ground line as the skeletons.
  function prop(c,x,y,k=1){
    c.save();c.translate(W*.5+x*scale,base-y*scale);c.scale(scale*k,scale*k);
  }
  function oval(c,x,y,a,b,color){
    c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fillStyle=color;c.fill();
  }
  function hearth(t,pair){
    const k=pulse(t,.22,1,10.97,11.64);
    if(!k)return;
    const c=ctx;
    for(const p of pair){
      prop(c,p.x,0,k);
      c.fillStyle='#693e26';
      for(const x of [-.86,.54])c.fillRect(x,-1.94,.32,2);
      oval(c,0,-1.88,1.18,.31,'#61371f');
      oval(c,0,-2.06,1.18,.28,'#cb8852');
      c.restore();
      if(p.hand){
        const dir=p.id?-1:1;
        prop(fx,p.x+p.hand[0]+dir*.19,p.hand[1]+.15,p.cup);
        fx.rotate(-dir*p.sip*.52);
        oval(fx,0,0,.57,.47,'#2a777a');
        fx.fillStyle='#80cbc2';fx.fillRect(-.56,-.34,1.12,.43);
        oval(fx,0,-.32,.58,.17,'#fff0c0');
        oval(fx,0,-.32,.43,.12,'#b45a18');
        fx.restore();
      }
    }
    prop(c,(pair[0].x+pair[1].x)/2,0,k);
    const light=c.createRadialGradient(0,-1.7,.18,0,-1.7,4.7);
    light.addColorStop(0,'#ffb42cdb');light.addColorStop(1,'#ff7e0000');
    c.fillStyle=light;c.fillRect(-5,-6.5,10,6.5);
    oval(c,0,-.11,2,.21,'#422d243d');
    c.fillStyle='#653a2c';c.beginPath();c.roundRect(-1.27,-1.6,2.54,1.58,.42);c.fill();
    oval(c,0,-1.52,1.36,.33,'#331e1e');
    for(let i=-1;i<=1;i++){
      const h=.51+.19*sin(13*t+i*2);
      oval(c,i*.58,-1.78,.42,h,'#ff6325');
      oval(c,i*.58,-1.69,.27,h*.72,'#ffda5e');
      oval(c,i*.48,-.71,.14,.22,'#ff8f39');
    }
    c.strokeStyle='#42342a';c.lineWidth=.21;c.lineCap='round';
    c.beginPath();c.arc(0,-3.2,1.1,PI,PI*2);c.stroke();
    c.strokeStyle='#b86529';c.lineWidth=.43;
    c.beginPath();c.moveTo(-.9,-2.6);c.lineTo(-1.72,-3.52);c.lineTo(-1.98,-3.52);c.stroke();
    const copper=c.createLinearGradient(-1.39,0,1.39,0);
    ['#834222','#ffbf6b','#c5662a','#683222'].forEach((v,i)=>copper.addColorStop(i/3,v));
    oval(c,0,-2.81,1.39,.87,copper);
    oval(c,0,-3.51,.92,.18,'#683222');oval(c,0,-3.73,.23,.2,'#4c3021');
    c.lineWidth=.19;
    for(let i=0;i<3;i++){
      const u=(t*.48+i/3)%1,x=-1.96+.45*sin(u*8);
      c.globalAlpha=sin(PI*u)*.78;
      c.strokeStyle=document.documentElement.dataset.theme==='dark'?'#eefaff':'#8596ab';
      c.beginPath();c.moveTo(x,-3.8-u*4);
      c.bezierCurveTo(x-.62,-4.4-u*4,x+.88,-4.7-u*4,x+.31,-5.31-u*4);c.stroke();
    }
    c.restore();
  }
  function play(t){
    const c=fx;
    const k=pulse(t,1.26,1.81,8.12,8.42);
    if(k){
      const n=max(0,(t-1.94)/1.45),u=n%1;
      const x=n>4?-13.74+(n-4)*16:(Math.floor(n)%2?-1:1)*(2*u-1)*13.74;
      const y=n>4?1+max(0,.64-4*u)+.65*abs(sin(PI*5*u)) : 1.64+4*u*(1-u)*9.1;
      prop(c,x,.14,k);c.globalAlpha=.22-y*.013;
      oval(c,0,0,1.25,.18,'#473328');c.restore();
      prop(c,x,y,k);c.rotate(n*13);
      oval(c,0,0,1.03,1.03,'#27324e');oval(c,0,0,.92,.92,'#fff6d9');
      oval(c,0,0,.36,.36,'#24324a');
      for(let i=0;i<5;i++){c.rotate(2*PI/5);oval(c,0,.83,.26,.17,'#24324a')}
      c.restore();
    }
    const glow=pulse(t,10,11,14.68,15.9);
    if(!glow)return;
    for(let i=0;i<7;i++){
      const u=t*1.42+i*.62;
      prop(c,10*sin(u)+i-3,8.5+3*cos(u*.73+i*4),glow*(.72+.26*sin(4*u)));
      const g=c.createRadialGradient(0,0,0,0,0,2);
      g.addColorStop(0,'#ffca4ec9');g.addColorStop(1,'#ffbf1000');
      oval(c,0,0,2,2,g);
      oval(c,0,0,.17,.65,'#ffad14');oval(c,0,0,.65,.17,'#ffad14');
      oval(c,0,0,.22,.22,'#fffde3');c.restore();
    }
  }
  let greeting=0;
  function draw(time){
    ctx.clearRect(0,0,W,H);
    fx.clearRect(0,0,W,H);
    rig.clear();
    if(greeting<5.2&&rig.active&&!still.matches){
      const kid=motion(0,true,1),friend=motion(0,false,1);
      const look=pulse(greeting,0,.46,4.45,5.2);
      for(const p of [kid,friend]){
        p.nod=-look*(p.id?.44:.67);
        p.yaw*=1-.67*look;
        actor(p,greeting);
      }
      bubble(kid,'你看上面他们好热闹啊',(greeting-.24)/2.55);
      bubble(friend,'走，咱们也去凑个热闹！',(greeting-2.85)/2.18);
      return;
    }
    const t=time%42,dir=time%84<42?1:-1;
    const game=t>=25.55&&t<34.2;
    if(game!==playing){playing=game;garden.update({percent:game?100:0})}
    if(t>=8.25){
      if(t<11.25||(t>=23&&t<26)){
        const back=t>=23;
        for(const id of [0,1])actor(stroll(id,t-(back?23:8.25),back),time);
        return;
      }
      const u=t-(t<23?11.25:14.25);
      const pair=[rest(0,u),rest(1,u)];
      pair.forEach(p=>actor(p,time));
      hearth(u,pair);
      play(u-11.75);
      bubble(pair[1],'喝杯茶？',(u-.3)/1.6);
      bubble(pair[0],'好香～',(u-7.36)/1.72);
      bubble(pair[0],'接住！',(u-12.4)/1.34);
      bubble(pair[1],'萤火虫！',(u-22.56)/1.66);
      return;
    }
    const a=motion(t,true,dir),b=motion(t,false,dir);
    actor(a,time);actor(b,time);
    if(!rig.active||still.matches)return;
    bubble(a,dir>0?'接招！':'看招！',t/1.13);
    bubble(a,'别跑！',(t-1.41)/.86);
    bubble(b,'换我啦！',(t-4.23)/1.1);
    const impact=t<2?t-.73:t-4.62;
    if(impact>0&&impact<.36){
      const u=impact/.36;
      ctx.save();ctx.translate(W*.5+(a.x+b.x)*scale*.5,base-scale*5.55);
      ctx.lineCap='round';ctx.lineWidth=2.6;ctx.globalAlpha=1-u*u;
      for(let i=0;i<7;i++){
        ctx.rotate(2*PI/7);ctx.strokeStyle=i%2?'#ffb52b':'#ed5333';
        ctx.beginPath();ctx.moveTo(scale*(.4+1.5*u),0);ctx.lineTo(scale*(.75+1.4*u+(i%2)*.4),0);ctx.stroke();
      }
      ctx.restore();
    }
  }
  let frame=0,last=0,time=0,inside=false;
  function tick(now){
    if(window.compactHome && last){
      const gap=now-last;
      // Yield to the scrolling compositor and avoid two GPU submissions on one tick.
      if(gap<15 || (gap<32 && now<mobileFrames.busyUntil) || (gap<44 && mobileFrames.homeFrame===now)){
        frame=requestAnimationFrame(tick);return;
      }
    }
    const dt=last?min(.067,(now-last)*.001):0;
    if(greeting<5.2){
      if(greeting<2.8&&greeting+dt>=2.8)window.dispatchEvent(new Event('ledge-greeting'));
      greeting+=dt;
    }else time+=dt;
    last=now;draw(time);frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(!inside||document.hidden)return;
    if(!rig.active)for(const img of fallback)if(!img.src)img.src=img.dataset.url;
    if(still.matches||!rig.active)draw(0);
    else frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e])=>{inside=e.isIntersecting;mobileFrames.overlap=inside;sync()},{threshold:0}).observe(ledge);
  document.addEventListener('visibilitychange',sync);
  still.addEventListener('change',sync);
  layout();
  new ResizeObserver(()=>{if(W!==ledge.clientWidth||H!==ledge.clientHeight){layout();sync()}}).observe(ledge);
}
let watchingLedge=false;
function watchLedge(){
  if(watchingLedge)return;
  if(scrollY<1&&!window.ledgeMeshes)return;
  watchingLedge=true;
  window.removeEventListener('scroll',watchLedge);
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    createDuo(entry.target);
  },{rootMargin:window.compactHome?'1200px 0px':'240px 0px'});
  observer.observe(document.querySelector('.studio-ledge'));
}
window.addEventListener('scroll',watchLedge,{passive:true});
if(window.ledgeMeshes)window.ledgeMeshes.then(watchLedge);else watchLedge();
