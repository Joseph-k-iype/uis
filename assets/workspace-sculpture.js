const Cutaway = (() => {
  const tau=Math.PI*2;
  const keys=["bucket","spaces","governance","products"];
  const radii=[1.03,.99,.93,.85];
  let study="bucket";
  const signedPower=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
  const separation={bucket:.385,folio:.23,parse:.33,chunk:0,embed:0,extract:0,review:.23,connect:0,members:0,release:.205};
  function folio(u,v,k) {
    const latitude=v*.5-Math.PI*.5;
    const edge=Math.pow(Math.max(0,Math.cos(latitude)),.17);
    const x=signedPower(Math.cos(u),.27)*edge,z=signedPower(Math.sin(u),.27)*edge;
    const thickness=study==="release"?.10:.028;
    const wall=signedPower(Math.sin(latitude),.57)*thickness;
    const wave=study==="release"?0:.16*Math.sin(1.9*x+.48*k)+.07*x*z;
    const angle=(k-1.5)*(study==="release"?.065:.10)+.51;
    const wide=x*(study==="release"?.87:1.03),deep=z*(study==="release"?.73:.70);
    return [wide*Math.cos(angle)-deep*Math.sin(angle),wall+wave,wide*Math.sin(angle)+deep*Math.cos(angle)];
  }
  function oval(u,v,a,b,t) {
    return [(a+t*Math.cos(v))*Math.cos(u),t*Math.sin(v),(b+t*Math.cos(v))*Math.sin(u)];
  }
  function vertex(u,v,k) {
    if(study==="folio"||study==="parse"||study==="release")return folio(u,v,k);
    if(study==="chunk"){
      const [x,y,z]=folio(u,v,k);
      return [x*.47+(k%2-.5)*1.21,y*1.35+(k%2)*.16,z*.56+(Math.floor(k/2)-.5)*.95];
    }
    if(study==="connect"){
      const [a,b,c]=oval(u,v,.46,.32,.105);
      return [a+(k-1.5)*.57,b*Math.cos(k*1.29)-c*Math.sin(k*1.29)+(k-1.5)*.16,c*Math.cos(k*1.29)+b*Math.sin(k*1.29)];
    }
    if(study==="members"){
      const [x,y,z]=folio(u,v,k);
      if(k===0)return [x,-.38+y*.6,z];
      const a=k*tau/3+.25,[a1,a2,a3]=oval(u,v,.24,.24,.12);
      return [a1+.55*Math.cos(a),a2+.13,a3+.55*Math.sin(a)];
    }
    if(study==="review"){
      const [x,y,z]=oval(u,v,.83-k*.045,.72-k*.03,k%2?.048:.105);
      return [x+.15*k-.225,y+z*.21,z];
    }
    if(study==="embed"||study==="extract"){
      const [x,y,z]=oval(u,v,.84,.84,study==="embed"?.055:.085);
      const a=(k-1.5)*.61+(study==="embed"?.45:0);
      return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)+z*.21,z];
    }
    const warp=Math.sin(u*2+.35+k*.18);
    const width=.194+.043*Math.sin(u*3-.48);
    const radius=radii[k]+.08*Math.cos(3*u+.35*k)+width*Math.cos(v);
    return [radius*Math.cos(u), .145*warp+.055*Math.sin(3*u+k*.24)+(.095+.045*Math.cos(2*u))*Math.sin(v)+.075*Math.cos(v)*Math.sin(u+.66), radius*Math.sin(u)];
  }
  function normal(u,v,k){
    const a=vertex(u+.002,v,k),b=vertex(u-.002,v,k),c=vertex(u,v+.002,k),d=vertex(u,v-.002,k);
    const p=a.map((x,i)=>x-b[i]),q=c.map((x,i)=>x-d[i]);
    const n=[q[1]*p[2]-q[2]*p[1],q[2]*p[0]-q[0]*p[2],q[0]*p[1]-q[1]*p[0]];
    const len=Math.hypot(...n)||1;return n.map(x=>x/len);
  }
  function makeMesh() {
    const vertices=[],indices=[],nu=192,nv=32;
    for(let k=0;k<4;k++){
      const offset=vertices.length/9;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const u=tau*i/nu,v=tau*j/nv;
        vertices.push(...vertex(u,v,k),...normal(u,v,k),u,v,k);
        if(i<nu&&j<nv){const a=offset+j*(nu+1)+i,b=a+nu+1;indices.push(a,b,a+1,a+1,b,b+1)}
      }
    }
    return [new Float32Array(vertices),new Uint16Array(indices)];
  }
  const vs=`#version 300 es
  layout(location=0) in vec3 pos;layout(location=1) in vec3 norm;layout(location=2) in vec3 param;
  layout(location=3) in vec3 previousPos;layout(location=4) in vec3 previousNorm;
  uniform vec2 scale;uniform float spin, spacing,blend;
  out vec3 n;out vec3 point;out vec3 uv;
  vec2 rot(vec2 p,float a){return vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));}
  vec3 camera(vec3 p){p.xz=rot(p.xz,spin);p.yz=rot(p.yz,.40);p.xy=rot(p.xy,.19);return p;}
  void main(){vec3 p=mix(previousPos,pos,blend);p.y+=(param.z-1.5)*spacing;p=camera(p);n=camera(mix(previousNorm,norm,blend));point=p;uv=param;
  gl_Position=vec4(p.xy*scale,-p.z*.22,1.);}`;
  const fs=`#version 300 es
  precision highp float;
  in vec3 n;in vec3 point;in vec3 uv;out vec4 outColor;
  uniform float selection;
  void main(){
    vec3 normal=normalize(n),eye=vec3(0.,0.,1.);
    float metal=step(.5,uv.z)*step(uv.z,2.5);
    vec3 base=mix(vec3(.71,.034,.016),vec3(.62,.65,.68),metal);
    float light=dot(normal,normalize(vec3(-.65,.9,.75)));
    vec3 refl=reflect(-eye,normal);
    float strip=exp(-pow((refl.x+.37+.12*refl.y)*4.6,2.));
    float side=exp(-pow((refl.x-.82)*7.,2.));
    float grain=.5+.5*cos(uv.x*183.+.7*sin(uv.y*2.));
    float grooves=(.8+.2*grain)*(.96+.04*cos(uv.y*28.));
    float rim=pow(1.-abs(normal.z),2.);
    vec3 col=base*(.25+.68*max(light,0.)+.13*max(normal.y,0.));
    col+=mix(vec3(.93,.25,.12),vec3(.83,.85,.88),metal)*(strip*.60+side*.34+rim*.16);
    col=col*grooves*(selection<0.||abs(uv.z-selection)<.5?1.:.43);
    outColor=vec4(col,1.);}`;
  function fallback(scene) {
    scene.querySelector(".motion-control").hidden=true;
    const parent=scene.querySelector(".cutaway-drawing");
    const groups=[];
    for(let k=0;k<4;k++){
      const faces=[];
      function project(u,v){const [x,y,z]=vertex(u,v,k);return [x*172+z*14,-(y*.92-z*.39)*172,z*.92+y*.39]}
      for(let i=0;i<84;i++)for(let j=0;j<14;j++){
        const u=tau*i/84,v=tau*j/14;
        const points=[[u,v],[u+tau/84,v],[u+tau/84,v+tau/14],[u,v+tau/14]].map(p=>project(...p));
        const n=normal(u+.035,v+.2,k),l=.29+.65*Math.max(0,-.5*n[0]+.79*n[1]+.45*n[2])+.19*Math.pow(1-Math.min(1,Math.abs(n[2])),4);
        const color=(k===0||k===3?[222,49,37]:[210,213,218]).map(c=>Math.min(255,Math.round(c*l)));
        faces.push([points.reduce((s,p)=>s+p[2],0),`<path d="M${points.map(p=>p.slice(0,2).map(x=>x.toFixed(1)).join(" ")).join("L")}Z" fill="rgb(${color.join(" ")})" stroke="rgb(${color.join(" ")})" stroke-width=".55"/>`]);
      }
      const surface=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-270 -200 540 400">${faces.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join("")}</svg>`;
      groups.push(`<g class="cut-layer" style="--k:${k-1.5};--cut-spacing:${-172*separation[study]}px"><image x="-270" y="-200" width="540" height="400" href="data:image/svg+xml,${encodeURIComponent(surface)}"/></g>`);
    }
    parent.insertAdjacentHTML("beforeend",`<svg class="cut-fallback" viewBox="0 0 530 440" aria-hidden="true"><g transform="translate(265 220) rotate(-11)">${groups.join("")}</g></svg>`);
  }
  let cleanup=()=>{};
  let changeMaterial=()=>{};
  const meshes=new Map();
  function mount(scene){
    cleanup();
    study=Object.hasOwn(separation,scene.dataset.material)?scene.dataset.material:"bucket";
    changeMaterial=()=>{
      if(study===scene.dataset.material)return;
      study=scene.dataset.material;
      scene.querySelector(".cut-fallback")?.remove();
      fallback(scene);
    };
    const canvas=scene.querySelector("canvas");
    const gl=canvas.getContext("webgl2",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(!gl){fallback(scene);return;}
    const program=gl.createProgram();
    try {
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    }catch{gl.deleteProgram(program);fallback(scene);return;}
    if(!meshes.has(study))meshes.set(study,makeMesh());
    const [verts,idx]=meshes.get(study);
    const buffers=[gl.createBuffer(),gl.createBuffer(),gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0]);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers[2]);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
    for(let i=0;i<2;i++){gl.enableVertexAttribArray(i+3);gl.vertexAttribPointer(i+3,3,gl.FLOAT,false,36,i*12);}
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const un=Object.fromEntries(["scale","spin","spacing","selection","blend"].map(n=>[n,gl.getUniformLocation(program,n)]));
    let shapeChange=-Infinity;
    changeMaterial=()=>{
      if(study===scene.dataset.material||!Object.hasOwn(separation,scene.dataset.material))return;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[2]);gl.bufferData(gl.ARRAY_BUFFER,meshes.get(study)[0],gl.DYNAMIC_DRAW);
      study=scene.dataset.material;
      if(!meshes.has(study))meshes.set(study,makeMesh());
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0]);gl.bufferData(gl.ARRAY_BUFFER,meshes.get(study)[0],gl.DYNAMIC_DRAW);
      shapeChange=performance.now();
    };
    let frame=0,last=0,t=0,x=0,target=0,space=separation[study],visible=true,signature="";
    const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}):null;
    observer?.observe(canvas);
    function move(e){const r=canvas.getBoundingClientRect();target=((e.clientX-r.left)/Math.max(1,r.width)-.5)*.65}
    function leave(){target=0}
    canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerleave",leave);
    const reduce=matchMedia("(prefers-reduced-motion:reduce)");
    function draw(now){
      if(!scene.isConnected)return;
      frame=requestAnimationFrame(draw);
      if(now-last<32||document.hidden||!visible)return;
      const dt=Math.min(50,now-last);last=now;
      const moving=!scene.classList.contains("paused")&&!reduce.matches;
      if(moving){t+=dt*.00012;x+=(target-x)*.10}
      const wanted=scene.classList.contains("assembled")?.145:separation[study];
      space=moving?space+(wanted-space)*.13:wanted;
      const d=Math.min(devicePixelRatio||1,2),width=Math.max(1,Math.round(canvas.clientWidth*d)),height=Math.max(1,Math.round(canvas.clientHeight*d));
      const state=[width,height,space,study,scene.dataset.layer,scene.dataset.inspected].join("|");
      if(!moving&&signature===state)return;
      signature=state;
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
      const verticalSpan=study==="bucket"?2.53:study==="connect"?1.66:study==="parse"||study==="embed"||study==="extract"?2.2:1.95;
      const unit=Math.min(width/2.95,height/verticalSpan);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const morph=moving?Math.min(1,Math.max(0,(now-shapeChange)/420)):1;
      gl.uniform1f(un.blend,morph*morph*(3-2*morph));
      gl.uniform2f(un.scale,2*unit/width,2*unit/height);gl.uniform1f(un.spin,-.2+Math.sin(t)*.20+x);gl.uniform1f(un.spacing,space);
      gl.uniform1f(un.selection,scene.dataset.inspected==="true"?keys.indexOf(scene.dataset.layer):-1);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
    }
    frame=requestAnimationFrame(draw);
    cleanup=()=>{cancelAnimationFrame(frame);observer?.disconnect();buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.getExtension("WEBGL_lose_context")?.loseContext();cleanup=()=>{}};
  }
  return {mount,update:()=>changeMaterial()};
})();
