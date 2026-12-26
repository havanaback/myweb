// The same weather clock drives the sky, precipitation and audio.
const homeSky = (() => {
  const clamp = n => Math.max(0,Math.min(1,n));
  const smooth = t => (t=clamp(t),t*t*(3-2*t));
  let time=0, internal=false;
  let light=0;
  const field=Float32Array.from({length:65536},()=>Math.random());
  function noise(x,y){
    const a=Math.floor(x), b=Math.floor(y);
    const u=smooth(x-a),v=smooth(y-b);
    const i=(b&255)*256+(a&255);
    return (field[i]*(1-u)+field[i+1]*u)*(1-v)+(field[i+256]*(1-u)+field[i+257]*u)*v;
  }
  // Bake cloud density and sunlit edges once, then move the layers independently.
  function cloud(seed){
    const c=document.createElement('canvas');
    const W=c.width=640,H=c.height=200;
    const pen=c.getContext('2d'), pixels=pen.createImageData(W,H);
    const density=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      let value=0;
      for(let f=1;f<=32;f*=2)value+=(noise(x*f/90+seed,y*f/68+seed)-.5)/f**.82;
      const dx=x/W*2-1,dy=y/H*2-1;
      density[y*W+x]=smooth(.84+value*1.38-dx*dx-dy*dy)*smooth((1-Math.abs(dx))*6)*smooth((1-Math.abs(dy))*7);
    }
    for(let i=0;i<density.length;i++){
      const shade=clamp(.6+density[i]*.3-(density[i-6*W+5]||0)*.5-i/density.length*.35);
      pixels.data.set([161+shade*119,184+shade*92,205+shade*72,255*density[i]],i*4);
    }
    pen.putImageData(pixels,0,0);
    return c;
  }
  const banks=[cloud(5),cloud(14),cloud(23)];
  function advance(dt,slider){
    time+=dt;
    if(slider.dataset.mode!=='auto')return;
    const phase=time%68;
    const clear=smooth((phase-19)/10)-smooth((phase-46)/11);
    const amount=Math.round(50*(1-clear));
    if(amount===slider.valueAsNumber)return;
    internal=true;
    slider.value=amount;
    slider.dispatchEvent(new Event('input'));
    internal=false;
  }
  function paint(c,w,h,dt,amount){
    const night=document.documentElement.dataset.theme==='dark';
    const next=1-smooth(amount/50);
    light+=dt?(next-light)*(1-Math.exp(-dt*3)):next-light;
    const top=Math.min(h*.34,w*.55);
    c.save();
    const wash=(color,alpha)=>{
      const g=c.createLinearGradient(0,0,0,top);
      g.addColorStop(0,color);g.addColorStop(1,color+'00');
      c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(0,0,w,top);
    };
    wash(night?'#273747':'#97b1c9',.83*(1-light));
    // Keep the sky continuous down to the walker, with a soft reading area.
    if(light>.001){
      const sky=c.createLinearGradient(0,0,0,h);
      const stops=night?['#163962','#17283c','#121c28','#203956']:['#74c2fc','#b6e1ff','#d8efff','#9dd8ff'];
      [0,.29,.58,1].forEach((at,i)=>sky.addColorStop(at,stops[i]));
      c.globalAlpha=light;c.fillStyle=sky;c.fillRect(0,0,w,h);
      const width=Math.max(w*.58,h*.44);
      const height=Math.min(width*.36,h*.28);
      for(let i=0;i<9;i++){
        const row=Math.floor(i/3);
        const left=((i%3+row*.43+time*(.009+row*.003))%3-1)*width;
        const y=h*[.20,.48,.82][row]+Math.sin(i*7.5)*height*.26;
        c.globalAlpha=light*(night?.115:[.53,.38,.83][row]);
        for(const x of [left,left+3*width]){
          if(x<w&&x+width>0)c.drawImage(banks[(i+row)%3],x,y,width,height);
        }
      }
      c.save();
      c.translate(w*.5,h*.46);c.scale(w*.62,h*.51);
      const veil=c.createRadialGradient(0,0,0,0,0,1);
      const tone=night?'#0e0d0c':'#ffffff';
      veil.addColorStop(0,tone+'cf');veil.addColorStop(.44,tone+'95');veil.addColorStop(1,tone+'00');
      c.globalAlpha=light;c.fillStyle=veil;c.fillRect(-1,-1,2,2);c.restore();
    }
    if(light>.001){
      const x=w*(w<600?.55:.78),y=top*.32,r=Math.min(top*.122,w*.053);
      const glow=c.createRadialGradient(x,y,r*.75,x,y,r*5);
      glow.addColorStop(0,night?'#c6eaff':'#fffcca');
      glow.addColorStop(.32,night?'#90bdff50':'#ffe6a180');
      glow.addColorStop(1,night?'#90bdff00':'#ffdf9000');
      c.globalAlpha=light;c.fillStyle=glow;c.fillRect(x-r*5,y-r*5,10*r,10*r);
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=night?'#e4efff':'#fffef1';c.fill();
      if(!night){
        const rays=c.createLinearGradient(x,y,x,y+r*7);
        rays.addColorStop(0,'#fffadb55');rays.addColorStop(1,'#fffadb00');
        c.fillStyle=rays;
        for(const k of [-10,-6,-4,-1,2]){
          c.beginPath();c.moveTo(x,y);c.lineTo(x+r*k,y+r*9);c.lineTo(x+r*(k+1.6),y+r*9);c.fill();
        }
      }
    }
    for(let i=0;i<6;i++){
      const width=Math.max(w*.49,top*1.75);
      const left=((i%3)*width*.88+time*(i<3?.014:.023)*width)%(width*2.64)-width*.63;
      c.globalAlpha=(night?.22:.94)*(i<3?1-light*.48:.8-light*.67);
      const y=top*((i<3?-.14:.08)-.09*light+Math.sin(i*4)*.09);
      for(const offset of [0,-2.64*width]){
        const a=left+offset;
        if(a<w && a+width>0)c.drawImage(banks[i%3],a,y,width,top*.63);
      }
    }
    c.restore();
  }
  return {advance,paint,reset(){time=0},get internal(){return internal}};
})();
