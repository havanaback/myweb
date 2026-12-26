// All distances below use the shared rain canvas coordinates.
const weatherFX=(()=>{
  const particles=[];
  let clock=0;
  const random=Math.random;
  function bead(snow){
    const tile=document.createElement('canvas');
    tile.width=tile.height=40;
    const c=tile.getContext('2d');
    const g=c.createRadialGradient(15,12,2,20,20,20);
    g.addColorStop(0,'white');
    g.addColorStop(.52,snow?'#faffff':'#cde6ef');
    g.addColorStop(.78,snow?'#b5cfe8aa':'#678fae');
    g.addColorStop(1,snow?'#adcde400':'#f2ffffaa');
    c.fillStyle=g;c.beginPath();c.arc(20,20,20,0,Math.PI*2);c.fill();
    return tile;
  }
  const snowflake=bead(true),ice=bead(false);
  function spawn(p,mode,initial){
    const depth=random();
    p.a=random()*w;
    p.b=initial?random()*floor:-4;
    p.phase=random()*6.28;
    p.size=(1.3+depth*3.8)/unit;
    p.v=(mode==='snow'?24+depth*53:mode==='hail'?420+depth*380:160+depth*510)/unit;
    p.side=0;p.hits=0;p.rest=0;
    p.base=floor+random()*12/unit;
    return p;
  }
  function storm(c,dt,intensity,dark){
    const gust=1+.38*Math.sin(clock*1.7);
    const fog=c.createLinearGradient(0,0,0,h);
    fog.addColorStop(0,dark?'#d9853d77':'#dd9b50bd');
    fog.addColorStop(.48,'#dca05822');
    fog.addColorStop(1,dark?'#c47b32aa':'#de9946ca');
    c.fillStyle=fog;c.fillRect(0,0,w,h);
    // Wide turbulent dust bands roll across the foreground.
    for(let i=0;i<6;i++){
      const y=floor+(i-2)*5;
      c.fillStyle=dark?'#bc702b24':'#b76c222d';
      c.beginPath();c.moveTo(0,h);
      for(let a=0;a<=w+6;a+=6){
        const phase=a*.022-clock*(1+i*.16);
        c.lineTo(a,y+6*Math.sin(phase+i)+3*Math.cos(phase*2.7));
      }
      c.lineTo(w,h);c.fill();
    }
    c.strokeStyle=dark?'#ffc790':'#925418';
    for(const p of particles){
      p.a+=dt*p.v*gust*(.55+intensity*.45);
      p.b+=dt*(Math.sin(p.phase+clock*3)*25-9)/unit;
      if(p.a>w+12||p.b<0){spawn(p,'dust',true);p.a=-10}
      c.globalAlpha=.18+.34*Math.abs(Math.sin(p.phase+clock));
      c.lineWidth=p.size*.33;
      c.beginPath();c.moveTo(p.a,p.b);
      c.lineTo(p.a+p.size*(1.5+gust*2),p.b-.5);c.stroke();
    }
  }
  function paint(c,mode,dt,intensity,mask){
    clock+=dt;
    const snow=mode==='snow',dust=mode==='dust';
    const dark=document.documentElement.dataset.theme==='dark';
    const count=Math.min(1150,Math.round(w*h*unit*unit*intensity/(dust?1550:snow?2500:4900)));
    while(particles.length<count)particles.push(spawn({},mode,true));
    particles.length=count;
    c.save();
    if(dust){storm(c,dt,intensity,dark);c.restore();return}
    const frost=c.createLinearGradient(0,0,0,h);
    frost.addColorStop(0,dark?'#476a9033':snow?'#8ab5d65c':'#516f8f66');
    frost.addColorStop(.7,dark?'#67849b15':'#8badc72a');
    frost.addColorStop(1,dark?'#889fbc66':'#89a6bd60');
    c.fillStyle=frost;c.fillRect(0,0,w,h);
    if(snow){
      c.fillStyle=dark?'#cee4f380':'#fafeff';
      c.beginPath();c.moveTo(0,h);
      for(let a=0;a<=w+2;a+=2)c.lineTo(a,floor+2*Math.sin(.12*a)+Math.sin(.25*a));
      c.lineTo(w,h);c.fill();
    }
    for(const p of particles){
      if(p.rest>0){
        p.rest-=dt;
        if(p.rest<=0)spawn(p,mode,false);
      }else{
        const start=p.b;
        if(snow)p.a+=dt*(21*Math.sin(clock*1.5+p.phase)+13*Math.cos(clock*.8))/unit;
        else{
          p.a+=dt*(p.hits?p.side:24/unit);
          if(p.hits)p.v+=dt*1540/unit;
        }
        p.a=(p.a+w)%w;
        p.b+=p.v*dt;
        const dx=p.a-x-1;
        const cap=open&&Math.abs(dx)<17?floor-24-9*Math.sqrt(1-dx*dx/289):p.base;
        let contact=cap;
        for(let row=Math.max(0,Math.floor(start));row<=p.b&&row<cap;row++){
          if(mask[row*w+Math.floor(p.a)]){contact=row;break}
        }
        if(p.v>0&&p.b>=contact){
          p.b=contact-p.size*.65;
          if(snow||p.hits>=2)p.rest=.2+random()*(snow?2:.5);
          else{
            p.v*=-.34;
            p.side=(random()-.5)*215/unit;
            p.hits++;
          }
        }
      }
      const r=p.size*(snow?1:.87);
      c.globalAlpha=p.rest?Math.min(1,p.rest*5):.95;
      c.drawImage(snow?snowflake:ice,p.a-r,p.b-r,2*r,2*r);
    }
    c.restore();
  }
  return {paint,reset(){particles.length=0;clock=0}};
})();
