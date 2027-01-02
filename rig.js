window.duoModels={};
function createRig(view,names,ready,bind){
  const gl=view.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  let program,meshes,assets;
  let failed=!gl||!window.DecompressionStream;
  const {cos,sin}=Math;
  const move=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
  const rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1];
  const ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1];
  const rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
  function multiply(a,b){
    const r=new Float32Array(16);
    for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)
      r[i+j]=a[j]*b[i]+a[4+j]*b[i+1]+a[8+j]*b[i+2]+a[12+j]*b[i+3];
    return r;
  }
  const chain=(...m)=>m.reduce(multiply);
  const pivot=(x,y,z,...r)=>chain(move(x,y,z),...r,move(-x,-y,-z));

  async function loadMesh(name) {
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/duo/'+name+'.js'+(['bellcat','volt','father','son','violet','rider','dragon','lotus','gourd'].includes(name)?'?v=sculpt3':name==='kid'?'?v=eyes2':name==='storm'?'':'?v=free1');
      script.onload=resolve;script.onerror=reject;
      document.head.append(script);
    });
    const raw=atob(window.duoModels[name]),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    delete window.duoModels[name];
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  // Reverse scripts/pack_cast.py: planar vertex attributes and zigzag index deltas.
  function unpack(buffer){
    const bytes=new Uint8Array(buffer),view=new DataView(buffer);
    let pos=0;
    const result=names.map(()=>{
      const n=view.getUint32(pos,true),count=view.getUint32(pos+4,true);
      pos+=8;
      if(n>65536||count>3000000||pos+16*n+count>bytes.length)throw Error('Invalid mesh');
      const data=new ArrayBuffer(4+16*n+4*count),out=new Uint8Array(data);
      new DataView(data).setUint32(0,n,true);
      for(let j=0;j<16;j++)
        for(let i=4+j;i<4+16*n;i+=16)out[i]=bytes[pos++];
      const indices=new Uint32Array(data,4+16*n);
      let previous=0;
      for(let i=0;i<count;i++){
        let code=0,shift=0,b;
        do{
          if(pos>=bytes.length||shift>21)throw Error('Invalid index');
          b=bytes[pos++];code|=(b&127)<<shift;shift+=7;
        }while(b&128);
        previous+=(code>>>1)^-(code&1);
        if(previous<0||previous>=n)throw Error('Index out of range');
        indices[i]=previous;
      }
      return data;
    });
    if(pos!==bytes.length)throw Error('Unexpected mesh data');
    return result;
  }
  async function loadAll(){
    if(!bind&&window.ledgeMeshes){
      const buffer=await window.ledgeMeshes;
      delete window.ledgeMeshes;
      if(buffer)try{return unpack(buffer)}catch(e){console.warn(e)}
    }
    if(bind&&window.homeMeshes){
      const buffer=await window.homeMeshes;
      delete window.homeMeshes;
      if(buffer)try{return unpack(buffer)}catch(e){console.warn(e)}
    }
    return Promise.all(names.map(loadMesh));
  }
  function upload(buffer) {
    const count=new DataView(buffer).getUint32(0,true);
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buffer,4,16*count),gl.STATIC_DRAW);
    // XYZ int16, normal int8, RGB, joint, weight and gloss bytes.
    function attribute(id,type,offset){
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id,3,type,false,16,offset);
    }
    attribute(0,gl.SHORT,0);attribute(1,gl.BYTE,6);
    attribute(2,gl.UNSIGNED_BYTE,9);attribute(3,gl.UNSIGNED_BYTE,12);
    const indices=new Uint16Array(new Uint32Array(buffer,4+count*16));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {vao,count:indices.length};
  }
  function setup(){
    const prog=gl.createProgram();
    function shader(type,src){
      const s=gl.createShader(type);
      gl.shaderSource(s,'#version 300 es\n'+src);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      precision highp float;
      layout(location=0) in vec3 pos;
      layout(location=1) in vec3 normal;
      layout(location=2) in vec3 color;
      layout(location=3) in vec3 skin;
      uniform mat4 rig[17];
      uniform vec4 screen;
      out vec3 n;
      out vec3 albedo;
      out float shine;
      void main(){
        int i=int(skin.x);
        float w=skin.y/255.;
        mat4 mat=rig[i]*(1.-w)+rig[i+1]*w;
        // Only the full-height actors supply pelvis and lumbar transforms.
        if (i==0 && rig[15][3][3]>.5) {
          float y=pos.y/2000.;
          float waist=smoothstep(4.85,5.89,y);
          float ribs=smoothstep(5.89,6.98,y);
          mat=rig[15]*(1.-waist)+rig[16]*(waist-ribs)+mat*ribs;
        }
        vec3 p=(mat*vec4(pos/2000.,1.)).xyz;
        gl_Position=vec4(screen.xy+vec2(p.x,p.y-.041*p.z)*screen.zw,-p.z*.11,1.);
        n=mat3(mat)*normal/126.;
        albedo=color/255.;
        shine=skin.z;
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      in vec3 n;
      in vec3 albedo;
      in float shine;
      out vec4 frag;
      void main(){
        vec3 N=normalize(n);
        if(N.z<0.)N=-N;
        vec3 L=normalize(vec3(-.52,.82,.8));
        float soft=clamp(.52+.54*dot(L,N),0.,1.);
        float rim=pow(1.-N.z,3.)*max(0.,dot(N,normalize(vec3(.8,.6,.0))));
        float spec=pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),26.);
        vec3 rgb=albedo*(vec3(.56,.51,.51)+soft*vec3(.55,.57,.61));
        rgb+=rim*.23+spec*(.046+.20*shine);
        if(shine>1.5)rgb=albedo*1.14;
        frag=vec4(rgb,1.);
      }`);
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    program={rig:gl.getUniformLocation(prog,'rig[0]'),screen:gl.getUniformLocation(prog,'screen')};
    meshes=assets.map(upload);
  }

  view.addEventListener('webglcontextlost',e=>{e.preventDefault();meshes=null;ready()});
  function fail(err){
    failed=true;
    console.warn('Character preview:',err);
    ready();
  }
  function activate(){
    if(gl.isContextLost())return;
    try{setup();failed=false}catch(err){fail(err);return}
    ready();
  }
  view.addEventListener('webglcontextrestored',()=>{if(assets)activate()});
  if(gl && 'DecompressionStream' in window){
    loadAll().then(buffers=>{
      if(bind)buffers.forEach(bind);
      assets=buffers;activate();
    },fail);
  }
  // Reserve disjoint depth intervals in painter order on tile-based mobile GPUs.
  // Leave a gap between actors so the next one always draws in front.
  const layered=bind && window.compactHome;
  let depthSlot=0;
  return {move,rx,ry,rz,chain,pivot,get active(){return !!meshes},
    get loading(){return !failed&&!meshes},
    clear(){if(meshes){depthSlot=0;gl.viewport(0,0,view.width,view.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}},
    clearDepth(){
      if(!meshes)return;
      if(!layered){gl.clear(gl.DEPTH_BUFFER_BIT);return}
      if(depthSlot===24){gl.clear(gl.DEPTH_BUFFER_BIT);depthSlot=0}
      const end=1-depthSlot++/24;
      gl.depthRange(end-.04,end);
    },
    paint(id,x,y,sx,sy,data){
      const item=meshes[id];
      gl.bindVertexArray(item.vao);
      gl.uniform4f(program.screen,x,y,sx,sy);
      gl.uniformMatrix4fv(program.rig,false,data);
      gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,0);
    }
  }
}
