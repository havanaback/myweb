(() => {
  'use strict';
  const trigger=document.querySelector('#ignite'),page=document.querySelector('.page');
  const main=document.querySelector('main'),target=document.querySelector('#experience');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const HOLD=2200,DURATION=4700,TAU=2*Math.PI,COUNT=256;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fract=x=>x-Math.floor(x);
  const hash=(x,y)=>fract(Math.sin(x*127.1+y*311.7)*43758.5453123);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y);
    const a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
    return ((1-u)*hash(i,j)+u*hash(i+1,j))*(1-v)+((1-u)*hash(i,j+1)+u*hash(i+1,j+1))*v;
  }
  function fbm(x,y){
    let sum=0;
    for(let w=.5;w>=.0625;w*=.5){
      sum+=noise(x,y)*w;
      [x,y]=[1.94*x-.49*y+11.3,.49*x+1.94*y+7.1];
    }
    return sum;
  }
  // A single radial profile controls both the live DOM clip and the flame shader.
  const directions=Array.from({length:COUNT},(_,i)=>[Math.cos(TAU*i/COUNT),Math.sin(TAU*i/COUNT)]);
  const radii=new Float32Array(COUNT);
  function contour(r,t){
    const poly=[],points=[],o=Math.max(0,1-r*1.65);
    directions.forEach(([dx,dy],i)=>{
      const x=dx*1.45+t*.035,y=dy*1.45-t*.055;
      const lobes=fbm(x*1.35+2.1,y*1.35+1.3);
      const tear=fbm(x*3.9-t*.08,y*3.9+4.7);
      const jag=fbm(dx*10.5+5.2,dy*10.5-t*.12);
      const rough=(lobes-.5)*.22+(tear-.5)*.095+(jag-.5)*.034;
      const radius=Math.max(0,r*Math.hypot(dx*(1+o*.36),dy*(1-o*.24))+rough*Math.min(1,r*2.5))*H;
      radii[i]=radius;
      const x0=cx+dx*radius,y0=cy-dy*radius;
      poly.push(x0.toFixed(1)+'px '+y0.toFixed(1)+'px');
      points.push([x0,y0]);
    });
    page.style.clipPath='polygon('+poly.join(',')+')';
    return points;
  }

  // Only the torn paper edge is shaded. No screenshot or page rasterization.
  function fireShader(canvas){
    const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,depth:false,premultipliedAlpha:false});
    if(!gl)return null;
    const prog=gl.createProgram();
    function compile(kind,src){
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog,sh);gl.deleteShader(sh);
    }
    compile(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(2.*p-1.,0.,1.);
    }`);
    compile(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    uniform highp sampler2D ring;
    uniform vec2 origin,screen;
    uniform float t,ratio,heat;
    out vec4 pixel;
    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      v+=dot(v,v.yzx+19.19);
      return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float cloud(vec2 p){
      float n=0.;
      for(int i=0;i<4;i++){
        n+=noise(p)*(.5/exp2(float(i)));
        p=mat2(1.94,.49,-.49,1.94)*p+vec2(11.3,7.1);
      }
      return n;
    }
    void main(){
      vec2 p=gl_FragCoord.xy/ratio;
      vec2 q=p-origin;
      float a=fract(atan(q.y,q.x)/6.2831853)*256.;
      int i=int(a);
      float radius=mix(texelFetch(ring,ivec2(i,0),0).r,texelFetch(ring,ivec2((i+1)%256,0),0).r,fract(a));
      float unit=clamp(screen.y/800.,.62,1.25);
      float d=(length(q)-radius)/unit;
      if(d< -95.||d>150.)discard;
      vec2 uv=p/unit;
      float smoke=cloud(uv*.014-vec2(.28*t,t*1.65));
      float n=cloud(uv*vec2(.035,.019)+vec2(smoke*3.,-t*3.2));
      float grain=noise(uv*.43);
      float side=normalize(q+vec2(.001)).y;
      float torn=d+(grain-.5)*3.+(n-.5)*7.;
      float flame=abs(torn)/(2.+pow(n,3.)*(105.+75.*side*sign(d)));
      float hot=exp(-flame*1.6);
      float core=exp(-abs(torn)*.65);
      float glow=.36*exp(-abs(d)*.048)+.18*exp(-abs(d)*.016);
      float charred=(1.-smoothstep(2.,20.+grain*8.,d))*smoothstep(-18.,-1.,d);
      float soot=smoothstep(.28,.72,smoke)*exp(-abs(d)*.017)*.85;
      float alpha=max(max(charred,soot),min(1.,hot*2.+glow));
      vec3 color=mix(vec3(.12,.105,.11),vec3(.035,.019,.012),charred);
      color+=vec3(1.,.17,.012)*hot*2.4+vec3(1.,.86,.33)*core*1.8;
      color+=glow*vec3(.93,.19,.055)+vec3(.2,.038,.16)*glow*smoke;
      color+=vec3(1.,.61,.09)*smoothstep(.44,.88,hot);
      float fringe=1.-smoothstep(.47,1.,abs(d)/(d>0.?150.:95.));
      pixel=vec4(color,alpha*heat*fringe);
    }`);
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,COUNT,1,0,gl.RED,gl.FLOAT,null);
    const u=Object.fromEntries(['origin','screen','t','ratio','heat'].map(k=>[k,gl.getUniformLocation(prog,k)]));
    return {
      draw(time,heat){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,COUNT,1,gl.RED,gl.FLOAT,radii);
        gl.uniform2f(u.origin,cx,H-cy);gl.uniform2f(u.screen,W,H);
        gl.uniform1f(u.t,time);gl.uniform1f(u.ratio,canvas.height/H);gl.uniform1f(u.heat,heat);
        gl.drawArrays(gl.TRIANGLES,0,3);
      },
      destroy(){
        gl.deleteTexture(tex);gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }

  let W,H,cx,cy,maxRadius,fire,ash,ctx,gpu;
  let input=null,start=0,progress=0,raf=0,previous=0,elapsed=0,burning=false,blockClick=false;
  let sparks=[];
  function layer(){
    const c=document.createElement('canvas');
    c.className='burn-overlay';c.setAttribute('aria-hidden','true');
    document.body.append(c);return c;
  }
  function resize(){
    if(!ash)return;
    const rect=trigger.getBoundingClientRect();
    W=document.documentElement.clientWidth;H=innerHeight;
    cx=rect.left+rect.width/2;cy=rect.top+rect.height/2;
    maxRadius=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))/H+.48;
    for(const c of [ash,fire]){
      if(!c)continue;
      const ratio=Math.min(devicePixelRatio,2,Math.sqrt((c===fire?1600000:3000000)/(W*H)));
      c.width=Math.round(W*ratio);c.height=Math.round(H*ratio);
      if(c===ash)ctx.setTransform(ratio,0,0,ratio,0,0);
    }
  }
  function makeAsh(){
    if(ash)return;
    ash=layer();ctx=ash.getContext('2d');resize();
  }
  function dropLayers(){
    gpu?.destroy();fire?.remove();ash?.remove();
    fire=ash=ctx=gpu=null;sparks=[];
  }
  function emit(x,y,dx,dy,small=false){
    if(sparks.length>=780)return;
    const rand=Math.random,chip=!small&&rand()<.34;
    const size=chip?1.8+rand()*4.2:.7+rand()*1.8;
    const sides=5+Math.floor(rand()*4);
    sparks.push({x,y,chip,size,life:0,ttl:small?.35+rand()*.35:.5+rand()*1.4,
      vx:dx*(30+rand()*120)+(rand()-.5)*80,vy:-40-rand()*120+dy*60,
      phase:rand()*TAU,spin:rand()*12-6,
      shape:chip?Array.from({length:sides},(_,i)=>{
        const a=i*TAU/sides,r=size*(.45+rand()*.65);return [r*Math.cos(a),r*Math.sin(a)];
      }):null});
  }
  function particles(dt){
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];s.life+=dt;
      const age=s.life/s.ttl;
      if(age>=1){sparks.splice(i,1);continue}
      s.x+=dt*(s.vx+35*Math.sin(s.life*7+s.phase));s.y+=dt*s.vy;
      s.vx*=Math.exp(-dt*1.9);s.vy-=dt*24;
      ctx.save();ctx.translate(s.x,s.y);ctx.globalAlpha=1-age*age;
      if(s.chip){
        ctx.rotate(s.phase+s.spin*s.life);ctx.scale(1,.15+.85*Math.abs(Math.sin(s.life*6+s.phase)));
        ctx.beginPath();for(const [x,y] of s.shape)ctx.lineTo(x,y);ctx.closePath();
        ctx.fillStyle=age<.2?'#9a3107':'#312924';ctx.fill();
        if(age<.42){ctx.strokeStyle='#ff9427';ctx.stroke()}
      }else{
        ctx.rotate(s.vx/120);ctx.fillStyle=age<.25?'#fff7a4':age<.65?'#fc7821':'#8c6952';
        if(age<.55){ctx.shadowColor='#ff4a00';ctx.shadowBlur=6}
        ctx.fillRect(-s.size/2,0,s.size,s.size*2.3);
      }
      ctx.restore();
    }
  }
  function fallback(points){
    ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.closePath();
    for(const [color,width] of [['#49231480',28],['#260f09',14],['#e64506',7],['#fff093',2]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    ctx.lineWidth=1;
  }
  function charge(p){
    progress=clamp(p);
    trigger.style.setProperty('--heat',progress*100+'%');
    trigger.style.setProperty('--halo',clamp((progress-.5)*2)**2);
    trigger.style.setProperty('--flash',progress>0?1:0);
  }
  function request(){
    if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function go(){
    target.scrollIntoView({behavior:'instant',block:'start'});
    target.querySelector('h2').focus({preventScroll:true});
  }
  function finish(cancel=false){
    burning=false;elapsed=0;charge(0);dropLayers();
    document.documentElement.classList.remove('burning');
    page.classList.remove('burn-target','cooled');page.style.removeProperty('clip-path');
    main.inert=false;trigger.style.visibility='';
    if(cancel)trigger.focus({preventScroll:true});else go();
    page.dispatchEvent(new Event('burnchange'));
  }
  function ignite(){
    input=null;blockClick=true;
    trigger.classList.remove('charging');charge(0);
    if(reduced.matches){go();return}
    burning=true;elapsed=0;
    document.documentElement.classList.add('burning');
    page.style.clipPath='polygon(0 0,0 0,0 0)';
    page.classList.add('burn-target');main.inert=true;
    page.dispatchEvent(new Event('burnchange'));
    makeAsh();fire=layer();fire.after(ash);
    try{gpu=fireShader(fire)}catch(error){console.warn('使用二维火线',error)}
    resize();previous=performance.now();request();
  }
  function frame(now){
    raf=0;
    if(document.hidden)return;
    const ms=previous?Math.max(0,now-previous):0;
    previous=now;
    const dt=Math.min(ms/1000,.04);
    if(ctx)ctx.clearRect(0,0,W,H);
    if(burning){
      elapsed+=ms;
      if(elapsed>=DURATION||reduced.matches){finish();return}
      const q=elapsed/DURATION;
      if(elapsed>120)trigger.style.visibility='hidden';
      const t=elapsed/1000;
      const points=contour(maxRadius*q**1.75,t);
      if(gpu)gpu.draw(t,clamp(t*7));else fallback(points);
      if(q>.04&&q<.92){
        for(let k=0;k<Math.round(dt*460);k++){
          const i=Math.floor(Math.random()*COUNT),[x,y]=points[i];
          if(x>-20&&x<W+20&&y>-20&&y<H+20)emit(x,y,directions[i][0],-directions[i][1]);
        }
      }
      if(q>.825)page.classList.add('cooled');
      particles(dt);request();return;
    }
    if(input){
      charge((now-start)/HOLD);
      if(progress>=1){ignite();return}
      if(progress>.65&&!reduced.matches){
        makeAsh();
        const b=trigger.getBoundingClientRect();
        emit(b.left+progress*b.width,b.top+Math.random()*b.height,.25,0,true);
      }
    }else if(progress)charge(progress-dt*2.4);
    if(ctx)particles(dt);
    if(input||progress||sparks.length)request();
    else{previous=0;dropLayers()}
  }
  function begin(id){
    if(burning||input)return;
    blockClick=false;input=id;start=performance.now();previous=start;
    charge(0);trigger.classList.add('charging');request();
  }
  function release(id,cancel=false){
    if(id===null||id!==input)return;
    const duration=performance.now()-start;
    const key=typeof id==='string';
    input=null;trigger.classList.remove('charging');
    if(!cancel&&duration>=HOLD){ignite();return}
    blockClick=cancel||duration>230;
    if(reduced.matches||document.hidden){charge(0);dropLayers()}
    if(key&&!blockClick)go();
    request();
  }
  trigger.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||input||burning||e.ctrlKey||e.metaKey)return;
    trigger.setPointerCapture(e.pointerId);
    begin(e.pointerId);
  });
  trigger.addEventListener('pointerup',e=>{
    const b=trigger.getBoundingClientRect();
    release(e.pointerId,e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom);
  });
  for(const type of ['lostpointercapture','pointercancel'])trigger.addEventListener(type,e=>release(e.pointerId,true));
  trigger.addEventListener('dragstart',e=>e.preventDefault());
  trigger.addEventListener('contextmenu',e=>e.preventDefault());
  trigger.addEventListener('click',e=>{
    if(burning||(blockClick&&e.detail!==0))e.preventDefault();
  });
  trigger.addEventListener('keydown',e=>{
    if(!['Enter','Space'].includes(e.code)||e.metaKey||e.ctrlKey||e.altKey)return;
    e.preventDefault();
    if(!e.repeat)begin(e.code);
  });
  trigger.addEventListener('keyup',e=>release(e.code));
  trigger.addEventListener('blur',()=>release(input,true));
  window.addEventListener('blur',()=>release(input,true));
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(burning)finish(true);
    else release(input,true);
  });
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',()=>{if(input)release(input,true)},{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      release(input,true);cancelAnimationFrame(raf);raf=previous=0;
      if(!burning){dropLayers();charge(0)}
    }else if(burning)request();
  });
  reduced.addEventListener('change',()=>{
    if(!reduced.matches)return;
    if(burning)finish();else dropLayers();
  });
})();
