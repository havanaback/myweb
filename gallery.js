(() => {
  'use strict';
  const works = [
    ['Leonardo da Vinci',1503,'蒙娜丽莎',1.46,2.08,.13,.030,.56,.875,.075,.055],
    ['Johannes Vermeer',1665,'戴珍珠耳环的少女',1.44,2,.13,.032,.70,.89,.075,.06],
    ['Katsushika Hokusai',1831,'神奈川冲浪里',1.90,1.90,.14,.036,.84,.895,.065,.065],
    ['Vincent van Gogh',1889,'星月夜',1.92,1.90,.14,.032,.92,.845,.115,.095],
    ['Gustav Klimt',1908,'吻',1.66,1.64,.13,.036,.64,.855,.09,.08]
  ];
  const layout=[[188,622,976,1362,1748],[140,574,1006,1362,1748],[170,526,960,1393,1749],
    [170,556,911,1344,1778],[170,555,941,1296,1730]];
  const at=(n,i)=>(layout[n][i]-960)*11.4/1920;
  const {cos,sin,PI,abs,max,min,pow,sign}=Math, tau=PI*2;
  const clamp=(x,a,b)=>max(a,min(x,b));

  // Seeded pigments. Alpha carries a height map sampled by the lighting shader.
  function surface(i){
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const g=c.getContext('2d'),data=g.createImageData(512,512);
    let seed=1889;
    function random(){
      let t=seed+=0x6d2b79f5;
      t=Math.imul(t^t>>>15,t|1);
      t^=t+Math.imul(t^t>>>7,t|61);
      return ((t^t>>>14)>>>0)/4294967296;
    }
    const sites=[];
    for(let j=0;j<14;j++)for(let k=0;k<14;k++)sites.push([40*(j+random())-24,40*(k+random())-24]);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const u=x/512-.5,v=y/512-.5,r=Math.hypot(u,v),noise=random()-.5;
      let rgb,h=.5,s=1;
      if(i===0){
        const knot=Math.hypot((u+.18)*2,v-.14);
        const a=x+3*sin(y*.021+u*3)+6*sin(y*.009)+20*Math.exp(-knot*11);
        s=1+.055*sin(a*.23)+.055*sin(a*.62+sin(a*.13))+.035*sin(a*2.5)+noise*.074;
        s-=.19*Math.exp(-knot*13)*(1+sin(knot*155));
        rgb=[191,145,101];h=.5+(s-1)*.36;
      }else if(i===1){
        const line=abs(Math.hypot(u/.436,v/.448)-1)<.0055||abs(Math.hypot(u/.408,v/.422)-1)<.0045;
        rgb=line?[199,164,82]:[9,10,15];h=line?.54:.5;
      }else if(i===2){
        const a=Math.sqrt(r)*106-Math.atan2(v,u);
        h=.5+.32*cos(a)+.1*cos(a*2);s=.78+.34*h+noise*.09;rgb=[218,170,78];
      }else if(i===3){
        const ring=abs(r-.092)<.011?.5+.5*cos((r-.092)*PI/.011):0;
        const speck=random()<.025?sign(noise)*.1:0;
        s=1+.45*noise*.075+speck-.3*ring;h=.5+.3*noise*.075+.45*speck-.6*ring;
        rgb=[196,82,54];
      }else{
        let first=1e6,second=1e6;
        const a=x+2*sin(y*.18)+3*sin(x*.048+y*.04),b=y+1.5*sin(x*.16);
        const j=Math.floor((x+24)/40),k=Math.floor((y+24)/40);
        for(let m=max(0,j-1);m<=min(13,j+1);m++)for(let n=max(0,k-1);n<=min(13,k+1);n++){
          const site=sites[m*14+n],d=(a-site[0])**2+(b-site[1])**2;
          if(d<first){second=first;first=d}else second=min(second,d);
        }
        const crack=Math.exp(-(Math.sqrt(second)-Math.sqrt(first))*1.4);
        s=1-.21*crack+noise*.025+.025*sin(x*.03+y*.02);h=.5-.08*crack;
        rgb=[155,194,174];
      }
      const p=(512*y+x)*4;
      for(let k=0;k<3;k++)data.data[p+k]=rgb[k]*s;
      data.data[p+3]=h*255;
    }
    return data;
  }

  // Sweep a bevel profile around each outline. Each vertex stores position, normal, UV and material.
  function build(i){
    const out=[];
    const quad=(a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
    if(i<0){
      for(let j=0;j<36;j++){
        const point=(a,z)=>[cos(a),sin(a),z,cos(a),sin(a),0,0,0,3];
        const a=j*tau/36,b=(j+1)*tau/36;
        quad(point(a,-.5),point(b,-.5),point(b,.5),point(a,.5));
      }
      return out;
    }
    const [,,,w,h,d,b,,inset,ix,iy]=works[i];
    const path=[];
    if(i===0){
      for(let j=0;j<=100;j++)path.push([w*.5*cos(j*PI/100),h/2-w/2+w*.5*sin(j*PI/100)]);
      path.push([-w/2,-h/2],[w/2,-h/2]);
    }else{
      const count=i===3?240:160;
      for(let j=0;j<count;j++){
        const a=j*tau/count,r=i===3?.905+.095*pow(abs(cos(5*a)),.58):1;
        const f=x=>i===4?sign(x)*pow(abs(x),2/4.2):x*r;
        path.push([w*.5*f(cos(a)),h*.5*f(sin(a))]);
      }
    }
    const length=path.length;
    const normals=path.map((p,j)=>{
      const [x,y]=path[(j+1)%length],[u,v]=path[(j+length-1)%length];
      const l=Math.hypot(y-v,u-x);
      return [(y-v)/l,(u-x)/l];
    });
    const profile=[];
    for(const side of [-1,1])for(let k=0;k<=7;k++){
      const a=(side<0?7-k:k)*PI/14;
      profile.push([b*cos(a),side*(d/2+b*sin(a)),cos(a),side*sin(a)]);
    }
    const face=d/2+b;
    for(let j=0;j<length;j++){
      const next=(j+1)%length;
      function rim(n,k){
        const [x,y]=path[n],[nx,ny]=normals[n],[offset,z,rad,az]=profile[k];
        return [x+offset*nx,y+offset*ny,z,rad*nx,rad*ny,az,x/w+.5,.5-y/h,0];
      }
      for(let k=0;k<profile.length-1;k++)quad(rim(j,k),rim(next,k),rim(next,k+1),rim(j,k+1));
      for(const [scale,z,material] of [[1,-face,1],[1,face,0],[inset+.011,face+.0013,4],[inset,face+.0022,2]]){
        const dir=sign(z);
        const point=([x,y])=>[scale*x,scale*y,z,0,0,dir,.5+dir*x/w,.5-y/h,material];
        out.push(...point([0,0]),...point(path[j]),...point(path[next]));
      }
    }
    if(i===2)for(const dir of [-1,1])torus(out,w*.482,.026,dir*(face+.003),0);
    return out;
  }
  function torus(out,r,t,z,mat){
    const point=(i,j)=>{
      const a=i*tau/96,b=j*tau/16;
      return [(r+t*cos(b))*cos(a),(r+t*cos(b))*sin(a),z+t*sin(b),cos(b)*cos(a),cos(b)*sin(a),sin(b),0,0,mat];
    };
    for(let i=0;i<96;i++)for(let j=0;j<16;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
      out.push(...a,...b,...c,...a,...c,...d);
    }
    return out;
  }
  function gpu(gl,images){
    const program=gl.createProgram(),buffers=[],textures=[];
    function shader(type,source){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 pos,normal;
      attribute vec2 uv;
      attribute float kind;
      uniform vec3 center,angles,scale;
      uniform vec2 projection;
      varying vec3 n,tangent,bitangent,world;
      varying vec2 st;
      varying float mat;
      vec3 rot(vec3 v){
        vec3 c=cos(angles),s=sin(angles);
        v.xz=mat2(c.y,-s.y,s.y,c.y)*v.xz;
        v.yz=mat2(c.x,s.x,-s.x,c.x)*v.yz;
        v.xy=mat2(c.z,s.z,-s.z,c.z)*v.xy;
        return v;
      }
      void main(){
        n=rot(normal);st=uv;mat=kind;
        tangent=rot(vec3(1.,0.,0.));bitangent=rot(vec3(0.,1.,0.));
        world=center+rot(pos*scale);
        float dist=projection.y-world.z;
        gl_Position=vec4((world.xy+vec2(0.,.08))*vec2(3.73205/projection.x,3.73205),dist*1.002002-.2002,dist);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D art,finish;
      uniform vec2 crop,projection;
      uniform vec3 base;
      uniform float frame;
      varying vec3 n,tangent,bitangent,world;
      varying vec2 st;
      varying float mat;
      void main(){
        if(mat>1.5 && mat<2.5){
          gl_FragColor=vec4(texture2D(art,.5+(st-.5)*crop).rgb,1.);return;
        }
        if(mat>3.5){gl_FragColor=vec4(.13,.09,.06,1.);return;}
        vec3 N=normalize(n),color=base;
        float gloss=.75,metal=.12;
        if(mat<2.5){
          bool back=mat>.5;
          bool oak=frame<.5;
          bool black=frame>.5&&frame<1.5;
          bool gold=frame>1.5&&frame<2.5;
          bool clay=frame>2.5&&frame<3.5;
          if(back||oak||frame>3.5){
            vec4 tex=texture2D(finish,st);
            color=tex.rgb;
            vec2 delta=vec2(.001953125,0.);
            float dx=texture2D(finish,st+delta).a-texture2D(finish,st-delta).a;
            float dy=texture2D(finish,st+delta.yx).a-texture2D(finish,st-delta.yx).a;
            N=normalize(N+(tangent*dx*(back?1.:-1.)+bitangent*dy)*(gold?2.2:.85));
          }
          gloss=oak?.08:black?.92:gold?.78:clay?.035:.63;
          metal=gold?.86:0.;
        }else{
          metal=.9;gloss=.92;
        }
        vec3 L=normalize(vec3(-.44,.58,1.05)),V=normalize(vec3(0.,-.08,projection.y)-world);
        vec3 R=reflect(-V,N);
        float key=max(dot(N,L),0.);
        float edge=pow(1.-max(0.,dot(N,V)),3.);
        float stripe=pow(max(0.,dot(R,normalize(vec3(-.6,.45,.8)))),16.);
        float strip=pow(max(0.,1.-abs(R.y-.33)),10.);
        float spec=pow(max(0.,dot(N,normalize(L+V))),mix(9.,95.,gloss));
        float studio=.17+.33*R.y+.66*stripe+.83*strip;
        vec3 lit=color*(.54+.54*key+metal*(studio-.44));
        lit+=mix(vec3(1.),color,metal)*gloss*(.4*spec+.22*stripe+.15*strip+.38*edge);
        gl_FragColor=vec4(lit,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const loc=Object.fromEntries('center angles scale projection art finish crop base frame'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.uniform1i(loc.art,0);gl.uniform1i(loc.finish,1);
    const attrs=['pos','normal','uv','kind'].map(k=>gl.getAttribLocation(program,k));
    function upload(data){
      const buffer=gl.createBuffer();buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      return {buffer,count:data.length/9};
    }
    function texture(image){
      const tex=gl.createTexture();textures.push(tex);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      if(image.width===512){
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      }
      return tex;
    }
    const cylinder=upload(build(-1)),eye=upload(torus([],.026,.007,0,3));
    const frames=images.map((img,i)=>({mesh:upload(build(i)),art:texture(img),back:texture(surface(i))}));
    const metal=[.81,.84,.88],wire=[.12,.14,.16];
    const tones=[[.73,.51,.3],[.032,.032,.048],[.81,.63,.28],[.77,.32,.21],[.57,.72,.68]];
    function mesh(obj,position,rotation,size,color){
      gl.bindBuffer(gl.ARRAY_BUFFER,obj.buffer);
      attrs.forEach((a,j)=>{
        gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,3,2,1][j],gl.FLOAT,false,36,[0,12,24,32][j]);
      });
      gl.uniform3fv(loc.center,position);gl.uniform3fv(loc.angles,rotation);
      gl.uniform3fv(loc.scale,size);gl.uniform3fv(loc.base,color);
      gl.drawArrays(gl.TRIANGLES,0,obj.count);
    }
    function bind(i){
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,frames[i].art);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,frames[i].back);
    }
    return {
      begin(aspect,z){
        gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(loc.projection,aspect,z);
        bind(0);
        mesh(cylinder,[0,1.48,0],[0,PI/2,0],[.044,.044,34],metal);
      },
      paint(i,f){
        const [,,,w,h,,,,,ix,iy]=works[i],{x,yaw,tilt,swing,zoom,z,wireLen}=f;
        const origin=l=>[x+l*sin(swing),1.48-l*cos(swing),z];
        mesh(cylinder,[x,1.48,0],[0,PI/2,0],[.052,.052,.062],metal);
        const len=Math.hypot(wireLen,z);
        mesh(cylinder,[x+wireLen*sin(swing)/2,1.48-wireLen*cos(swing)/2,z/2],
          [Math.atan2(wireLen,z),0,swing],[.008,.008,len],wire);
        mesh(eye,origin(wireLen-.019),[0,yaw,swing],[1,1,1],metal);
        bind(i);gl.uniform1f(loc.frame,i);
        const aspect=images[i].naturalWidth/images[i].naturalHeight;
        const fit=min(1-2*iy,(1-2*ix)*aspect*h/w);
        gl.uniform2f(loc.crop,fit*w/h/aspect,fit);
        mesh(frames[i].mesh,origin(wireLen+h*zoom/2),[tilt,yaw,swing],[zoom,zoom,zoom],tones[i]);
      },
      destroy(){
        buffers.forEach(b=>gl.deleteBuffer(b));textures.forEach(t=>gl.deleteTexture(t));
        gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }
  function mount(root,options={}){
    const canvas=document.createElement('canvas'),choices=document.createElement('div');
    const cover=document.createElement('div'),note=document.createElement('output');
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','悬挂画廊，悬停、轻点或用左右方向键切换作品');
    cover.className='gallery-cover';choices.className='choices';
    const control=new AbortController(),motion=matchMedia('(prefers-reduced-motion: reduce)');
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:control.signal});
    const still=()=>options.reducedMotion??motion.matches;
    let active=clamp(options.active??2,0,4),renderer,dead=false,visible=false,ready=false;
    let W,H,cam,raf=0,last=0,clock=0,over=-1,tx=0,ty=0;
    const frames=works.map(([artist,year,title,w,h,d,b,wireLen],i)=>{
      const label=document.createElement('div'),date=document.createElement('span');
      label.className='signature';date.textContent=year;label.append(artist,date);
      label.setAttribute('aria-hidden','true');
      const button=document.createElement('button'),thumb=document.createElement('button'),img=new Image();
      button.type=thumb.type='button';button.textContent=artist;
      button.setAttribute('aria-label',artist+' · '+title);
      img.alt=title;img.src=galleryArt[i];thumb.append(img);
      choices.append(button);cover.append(thumb);root.append(label);
      for(const el of [button,thumb])listen(el,'click',()=>select(i,true));
      return {artist,year,title,img,label,button,thumb,w,h,wireLen,
        x:at(active,i),yaw:i===active?0:PI,zoom:i===active?1.055:1,z:i===active?.22:0,
        swing:0,tilt:0,v:{x:0,yaw:0,zoom:0,z:0,swing:0,tilt:0}};
    });
    cover.append(note);root.prepend(canvas);root.append(choices,cover);
    function update(){
      frames.forEach((f,i)=>{
        for(const el of [f.button,f.thumb])el.setAttribute('aria-pressed',String(active===i));
      });
      const f=frames[active];
      note.textContent=(root.dataset.mode==='static'?'静态画廊 · ':'')+f.artist+' · '+f.year+' · '+f.title;
      canvas.setAttribute('aria-label',note.textContent+'，悬停、轻点或用左右方向键切换作品');
    }
    function select(i,kick=false,notify=true){
      const changed=i!==active;
      active=i;
      if(kick&&!still())frames[i].v.yaw+=.85;
      if(changed){tx=ty=0;update();if(notify)options.onActiveChange?.(i)}
      request();
    }
    function resize(){
      W=root.clientWidth;H=root.clientHeight;
      if(!W||!H)return;
      const ratio=min(2,devicePixelRatio);
      canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
      cam=max(12.15*H/W*1.8660254,7.4*1.8660254,11.2);
      frames.forEach(f=>f.labelWidth=f.label.offsetWidth);
      request();
    }
    function request(){
      if(!dead&&renderer&&visible&&!document.hidden&&W&&H&&!raf)raf=requestAnimationFrame(render);
    }
    function render(now){
      raf=0;
      if(dead||!visible||document.hidden||!renderer)return;
      const dt=last?clamp((now-last)/1000,0,.04):.016;
      last=max(now,last);clock+=dt;
      const immediate=still(),idle=options.idleMotion!==false&&!immediate;
      let moving=false;
      renderer.begin(W/H,cam);
      frames.forEach((f,i)=>{
        const chosen=i===active;
        function spring(key,target,k,d){
          if(immediate||abs(f[key]-target)<.00005&&abs(f.v[key])<.0002){
            f[key]=target;f.v[key]=0;return;
          }
          f.v[key]+=((target-f[key])*k-d*f.v[key])*dt;
          f[key]+=f.v[key]*dt;moving=true;
        }
        const old=f.v.x;
        spring('x',at(active,i),68,12.5);
        spring('yaw',chosen?(over===i&&!immediate?tx*.14:0):PI,72,11.2);
        spring('tilt',chosen&&over===i&&!immediate?-ty*.08:0,60,10.5);
        spring('zoom',chosen?1.055:1,75,13);
        spring('z',chosen?.22:0,75,13);
        spring('swing',immediate?0:clamp(-(f.v.x-old)/max(dt,.001)*.0045,-.07,.07)+(idle?sin(clock*.85+i*1.25)*.004:0),38,6.2);
        renderer.paint(i,f);
        const distance=f.wireLen+f.h*f.zoom/2;
        const scale=H*1.8660254/(cam-f.z);
        f.cx=W/2+(f.x+distance*sin(f.swing))*scale;
        f.cy=H/2-(1.56-distance*cos(f.swing))*scale;
        f.rx=f.w*f.zoom*scale/2;f.ry=f.h*f.zoom*scale/2;
        const show=chosen&&cos(f.yaw)>.35;
        if(show){
          const dy=(f.h/2+.18)*f.zoom;
          const factor=H*1.8660254/(cam-f.z+dy*sin(f.tilt));
          const r=distance+dy*cos(f.tilt);
          const edge=f.labelWidth/2+8;
          f.label.style.left=clamp(W/2+(f.x+r*sin(f.swing))*factor,edge,W-edge)+'px';
          f.label.style.top=(H/2-(1.56-r*cos(f.swing))*factor)+'px';
        }
        if(show!==f.shown){
          f.shown=show;f.label.classList.toggle('shown',show);
          f.label.setAttribute('aria-hidden',String(!show));
        }
      });
      if(!ready){
        ready=true;cover.remove();root.dataset.mode='webgl';
      }
      if(moving||idle)request();else last=0;
    }
    function hit(e,click){
      const rect=canvas.getBoundingClientRect();
      const px=e.clientX-rect.left,py=e.clientY-rect.top;
      let index=-1,score=Infinity;
      frames.forEach((f,i)=>{
        const dx=px-f.cx,dy=f.cy-py;
        const u=(dx*cos(f.swing)+dy*sin(f.swing))/f.rx,v=(dy*cos(f.swing)-dx*sin(f.swing))/f.ry;
        if(abs(u)<=1.08&&abs(v)<=1.08&&u*u+v*v<score){
          score=u*u+v*v;index=i;tx=clamp(u,-1,1);ty=clamp(v,-1,1);
        }
      });
      over=e.pointerType==='touch'?-1:index;
      canvas.style.cursor=index===-1?'default':'pointer';
      if(index>=0)select(index,click);else reset();
    }
    function reset(){over=-1;tx=ty=0;request()}
    listen(canvas,'pointermove',e=>{if(e.pointerType==='mouse')hit(e,false)});
    listen(canvas,'click',e=>hit(e,true));
    listen(canvas,'pointerleave',reset);listen(root,'focusout',reset);
    listen(root,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'){reset();return}
      const index={Home:0,End:4,ArrowLeft:(active+4)%5,ArrowRight:(active+1)%5}[e.key];
      if(!Number.isInteger(index))return;
      e.preventDefault();e.stopPropagation();reset();select(index);
      if(e.target!==canvas)(renderer?frames[index].button:frames[index].thumb).focus({preventScroll:true});
    });
    function fallback(){
      cancelAnimationFrame(raf);raf=0;
      renderer=null;canvas.hidden=choices.hidden=true;canvas.tabIndex=-1;
      root.dataset.mode='static';root.append(cover);
      frames.forEach(f=>f.label.hidden=true);update();
    }
    listen(canvas,'webglcontextlost',fallback);
    const ro=new ResizeObserver(resize);ro.observe(root);
    document.fonts.ready.then(()=>{if(!dead)resize()});
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;last=0;
      if(!visible){cancelAnimationFrame(raf);raf=0;return}
      if(!root.dataset.mode){
        root.dataset.mode='loading';
        Promise.all(frames.map(f=>f.img.decode())).then(()=>{
          if(dead)return;
          const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
          if(!gl)return fallback();
          renderer=gpu(gl,frames.map(f=>f.img));resize();
        }).catch(err=>{if(!dead){console.error(err);fallback()}});
      }else request();
    },{rootMargin:'180px'});
    listen(motion,'change',request);
    listen(document,'visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else request()});
    if(options.height)root.style.height=options.height+'px';
    update();resize();io.observe(root);
    return {
      update(next){
        Object.assign(options,next);
        if(Number.isInteger(next.active))select(clamp(next.active,0,4),false,false);
        if(next.height)root.style.height=next.height+'px';
        resize();
      },
      destroy(){
        if(dead)return;
        dead=true;control.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(raf);
        renderer?.destroy();root.replaceChildren();delete root.dataset.mode;
      }
    };
  }
  const galleries=[mount(document.getElementById('gallery'))];
  addEventListener('pagehide',e=>{if(!e.persisted)galleries.forEach(g=>g.destroy())});
})();
