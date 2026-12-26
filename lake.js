// A shallow perspective view of the lake, drawn at an independent resolution.
const lake=(()=>{
  const layer=document.createElement('canvas'),pen=layer.getContext('2d');
  const sky=document.createElement('canvas'),sc=sky.getContext('2d',{willReadFrequently:true});
  sky.width=256;sky.height=48;
  const person=document.createElement('canvas'),pc=person.getContext('2d',{willReadFrequently:true});
  person.width=120;person.height=108;
  const noise=Float32Array.from({length:65536},()=>Math.random()-.5);
  let W,H,depth,img,skyPixels,t=0,sampleTime=-1,lastPose,figure,night;
  let waves,impacts,terrain,water=0;
  // Accumulate rainfall in seconds at the default intensity, independent of frame rate.
  function advance(dt,intensity){
    const rate=intensity>0?intensity/600:-.045;
    water=Math.min(22,Math.max(0,water+dt*rate));
    hero.classList.toggle('lake-full',water>16&&intensity>=0);
  }
  function landing(fraction){
    const spread=Math.min(1,Math.max(0,(water-6)/15));
    const dry=floor+(fraction-.5)*6/unit;
    return dry+(h-depth+depth*fraction-dry)*spread;
  }
  function value(a,b){
    const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
    const k=(j*256+i)&65535;
    return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)
      +(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v;
  }
  function resize(){
    night=document.documentElement.dataset.theme==='dark';
    depth=Math.round(Math.min(145,hero.clientHeight*.158)/unit);
    W=Math.min(1400,Math.round(hero.clientWidth*Math.min(1.5,devicePixelRatio)));
    H=Math.round(depth*unit*W/hero.clientWidth);
    layer.width=W;layer.height=H;
    img=pen.createImageData(W,H);
    waves=new Float32Array(W*H);
    impacts=new Float32Array(W*H);
    // Low patches fill first. The distant waterline forms last.
    terrain=new Float32Array(W*H);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const a=i/W*Math.max(4,hero.clientWidth/135),b=j/H;
      const relief=value(a,b*4)*8+value(a*3,b*13)*2.7+value(a*8,b*27);
      terrain[j*W+i]=Math.max(6,Math.min(19,10+relief+Math.abs(b-.59)*12));
    }
    sampleTime=-1;lastPose='';
  }
  function draw(dt,moving){
    if(water<=6)return;
    t+=dt;
    if(t-sampleTime>.18||!dt){
      sc.fillStyle=night?'#131820':'#f5f5f5';sc.fillRect(0,0,256,48);
      sc.drawImage(canvas,0,0,canvas.width,canvas.height*.3,0,0,256,48);
      skyPixels=sc.getImageData(0,0,256,48).data;sampleTime=t;
    }
    const pose=open+':'+(moving?Math.round(Math.sin(step)*2):0);
    if(lastPose!==pose){
      pc.setTransform(3,0,0,3,60,108);pc.clearRect(-20,-36,40,36);
      walker(moving,pc,0,0);
      figure=pc.getImageData(0,0,120,108).data;lastPose=pose;
    }
    const horizon=h-depth, ratio=W/w,foot=(floor-horizon)*H/depth;
    const sun=1-Math.min(1,level.valueAsNumber/50);
    impacts.fill(0);
    // Each impact perturbs the reflection along a widening elliptical wavefront.
    for(const r of ripples){
      const cx=r.a*ratio,cy=(r.b-horizon)*H/depth;
      const radius=(2+25*Math.sqrt(r.age/.7))*ratio/unit;
      const strength=(1-r.age/.7)*.45;
      for(let j=Math.max(0,Math.floor(cy-radius*.26));j<Math.min(H,cy+radius*.26);j++){
        for(let i=Math.max(0,Math.floor(cx-radius));i<Math.min(W,cx+radius);i++){
          const d=radius-Math.sqrt((i-cx)**2+((j-cy)*4)**2);
          if(d>0&&d<8)impacts[j*W+i]+=strength*Math.sin(d*.82)*(1-d/8);
        }
      }
    }
    const pixels=img.data;
    for(let j=0;j<H;j++){
      const z=j/H, distance=65/(z+.33);
      const row=j*W, scale=distance*.00043;
      for(let i=0;i<W;i++){
        const a=(i-W*.5)*scale;
        waves[row+i]=value(a+t*.54,distance*.47+t*.86)*.54+
          value(a*2.4-t*.83,distance*.88+t*.41)*.32+
          value(a*5+t*1.2,distance*1.7-t*.63)*.14+impacts[row+i];
      }
      for(let i=0;i<W;i++){
        const q=row+i,n=waves[q],slope=n-waves[Math.max(0,q-W)];
        const k=4*q,u=i/W;
        const fill=Math.min(1,Math.max(0,(water-terrain[q])/3));
        if(!fill){pixels[k+3]=0;continue}
        const offset=(n*22+slope*16)*(.24+z);
        const sy=Math.min(47,Math.max(0,Math.floor(46-z*40+offset*2)));
        const sx=Math.max(0,Math.min(255,Math.floor(u*255+n*6)));
        const sk=(sy*256+sx)*4;
        const gleam=Math.max(0,1-Math.abs(u-.78+n*.08)/(.027+z*.09));
        const sparkle=gleam*sun*Math.max(0,.35+slope*5+n)*185;
        const gloss=(night?36:85)*(slope+n*.48)+sparkle;
        const fx=Math.floor((i/ratio-x)*3+60+offset*1.7);
        const fy=107-Math.floor((j-foot)*108/(H-foot)+offset*2);
        const fk=(fy*120+fx)*4;
        const opacity=j>=foot&&fy>=0&&fy<108&&fx>=0&&fx<120?figure[fk+3]/255*.72:0;
        const reflect=.74-z*.42;
        for(let m=0;m<3;m++){
          const tint=night?14+m*10:52+m*37;
          const surface=skyPixels[sk+m]*reflect+tint*(1-reflect);
          let color=surface+gloss;
          if(opacity)color+=(figure[fk+m]-color)*opacity;
          pixels[k+m]=color;
        }
        pixels[k+3]=Math.min(255,255*z*10)*fill*fill*(3-2*fill);
      }
    }
    pen.putImageData(img,0,0);
    ctx.drawImage(layer,0,horizon,w,depth);
  }
  return {resize,draw,advance,landing,get depth(){return depth}};
})();
