"use strict";

const Space = (() => {
  const tau = Math.PI * 2;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = (t) => { t=clamp(t,0,1); return t*t*(3-2*t); };
  const add = (a,b) => a.map((n,i)=>n+b[i]);
  const sub = (a,b) => a.map((n,i)=>n-b[i]);
  const mult = (a,n) => a.map((v)=>v*n);
  const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = (a) => mult(a,1/(Math.hypot(...a)||1));
  const blend = (a,b,t) => a.map((n,i)=>mix(n,b[i],t));
  const origin=[0,0,0];

  function rotateY([x,y,z],radians){
    const c=Math.cos(radians), s=Math.sin(radians);
    return [c*x+s*z,y,c*z-s*x];
  }

  function starPhase(id){
    let hash=2166136261;
    for(const letter of id)hash=Math.imul(hash^letter.charCodeAt(0),16777619);
    return (hash>>>0)/4294967296;
  }

  function random(seed) {
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed/4294967296;
    };
  }

  function gaussian(rand) {
    return (rand()+rand()+rand()+rand()+rand()+rand()-3)*1.42;
  }

  function pointCloud() {
    const rand=random(71091), buf=[];
    const dustTints=[[.40,.61,.67],[.58,.64,.58],[.46,.65,.73],[.69,.55,.36]];
    for(let i=0;i<29800;i++) {
      const core=i<5900;
      const radius=core? Math.pow(rand(),2.4)*39 : Math.sqrt(rand())*128;
      const arm=i%4;
      const armScatter=core ? rand()*tau : gaussian(rand)*(.105+radius*.00145);
      const angle=arm*tau/4 + radius*.041 + armScatter + .26;
      const spread=core? 4.3 : (1+radius*.018);
      const x=Math.cos(angle)*radius+gaussian(rand)*2.7;
      const z=Math.sin(angle)*radius*.83+gaussian(rand)*2.7;
      const y=gaussian(rand)*spread;
      const speck=i%79===0;
      const size = speck? 2.1+rand()*1.3 : .8+rand()*1.55;
      const tint=core?[.85,.68,.46]:dustTints[arm];
      const strength=speck ? .88 : (core?.18:.22)+rand()*(core?.41:.46);
      buf.push(x,y,z,...tint,size,strength,0,rand());
    }
    for(let i=0;i<8050;i++){
      const core=i<1750;
      const r=core?Math.pow(rand(),1.85)*32:Math.pow(rand(),.70)*121;
      const arm=i%4, t=arm*tau/4 + r*.041 + gaussian(rand)*(.12+r*.0015)+.29;
      const x=Math.cos(t)*r+gaussian(rand)*3.1;
      const z=Math.sin(t)*r*.83+gaussian(rand)*3.1;
      const y=gaussian(rand)*(core?4.1:2.7);
      const tint=core?[.88,.70,.47]:dustTints[arm];
      const alpha=core?.025+rand()*.031:.008+rand()*.024;
      buf.push(x,y,z,...tint,6.4+rand()*14,alpha,3,rand());
    }
    const galaxyCount=buf.length/10;
    for(let i=0;i<11600;i++){
      const t=rand()*tau, up=rand()*2-1, radius=270+rand()*650;
      const flat=Math.sqrt(1-up*up);
      const cool=rand(), magnitude=rand();
      const bright=magnitude>.958;
      const size=bright?3.0+rand()*2.9:1.45+Math.pow(rand(),2.1)*1.65;
      const strength=bright?.75+rand()*.23:.20+Math.pow(magnitude,2.2)*.61;
      buf.push(Math.cos(t)*flat*radius,up*radius,Math.sin(t)*flat*radius,
        .58+cool*.36,.67+cool*.20,.88-cool*.31,size,strength,bright?4:2,rand());
    }
    return {points:buf,galaxyCount};
  }

  function modelPositions(models) {
    const positions=new Map();
    const rings=[26,43,56,70,85];
    const arms={video:1.15,image:.22,agent:2.88,audio:4.54};
    const counts={};
    for(const model of models){
      const index=counts[model.group]??0;
      counts[model.group]=index+1;
      const r=rings[index%rings.length] + (model.group==="audio"?13:model.group==="agent"?4:0);
      const t=(arms[model.group]??0)+r*.033+(index%2===0? .11:-.04);
      const y=[1.5,-2.3,4.2,-1.8,1][index%5];
      positions.set(model.id,[Math.cos(t)*r,y,Math.sin(t)*r*.84]);
    }
    return positions;
  }

  function sphereGeometry() {
    const data=[], indices=[];
    const slices=88, stacks=56;
    for(let j=0;j<=stacks;j++){
      const p=Math.PI*j/stacks;
      for(let i=0;i<=slices;i++){
        const t=tau*i/slices;
        data.push(Math.sin(p)*Math.cos(t),Math.cos(p),Math.sin(p)*Math.sin(t));
      }
    }
    for(let j=0;j<stacks;j++)for(let i=0;i<slices;i++){
      const a=j*(slices+1)+i, b=a+slices+1;
      indices.push(a,a+1,b,a+1,b+1,b);
    }
    return {data,indices};
  }

  function camera(focus,distance,yaw,pitch,aspect,offset){
    const delta=[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
    const eye=add(focus,mult(delta,distance)), forward=norm(sub(focus,eye));
    const right=norm(cross(forward,[0,1,0])), up=cross(right,forward);
    const f=1/Math.tan(Math.PI/7.4);
    const near=Math.max(.001,distance*.0032), far=Math.max(1200,distance*6);
    const view=[right[0],up[0],-forward[0],0,right[1],up[1],-forward[1],0,right[2],up[2],-forward[2],0,
      -dot(right,eye),-dot(up,eye),dot(forward,eye),1];
    const projection=[f/aspect,0,0,0,0,f,0,0,-offset[0],-offset[1],(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0];
    const vp=matmul(projection,view);
    return {vp,eye,f,offset,yaw,pitch};
  }

  function matmul(a,b){
    const result=new Float32Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)result[c*4+r]+=a[k*4+r]*b[c*4+k];
    return result;
  }

  function project(matrix,p,w,h) {
    const z=matrix[3]*p[0]+matrix[7]*p[1]+matrix[11]*p[2]+matrix[15];
    if(z<=.003)return null;
    const x=(matrix[0]*p[0]+matrix[4]*p[1]+matrix[8]*p[2]+matrix[12])/z;
    const y=(matrix[1]*p[0]+matrix[5]*p[1]+matrix[9]*p[2]+matrix[13])/z;
    if(Math.abs(x)>1.02||Math.abs(y)>1.02)return null;
    return [(x*.5+.5)*w,(.5-y*.5)*h,z];
  }

  const pointsVertex=`
    attribute vec3 aPosition;
    attribute vec3 aTint;
    attribute vec4 aShape;
    uniform mat4 uMvp;
    uniform float uRatio,uTime,uScale,uDim,uShrink,uMotion;
    varying vec3 vTint;
    varying vec4 vShape;
    void main(){
      gl_Position=uMvp*vec4(aPosition,1.);
      float dist=max(gl_Position.w,.01);
      float nearGlow=mix(.81,1.6,clamp(37./dist,0.,1.));
      float fit=mix(nearGlow,1.,step(.5,aShape.z));
      float kind=aShape.z;
      float phase=aShape.w;
      float breath=.5+.5*sin(uTime*(.32+phase*.17)+phase*37.3);
      bool distant=(kind>1.5&&kind<2.5)||(kind>3.5&&kind<4.5);
      vec3 fieldPosition=aPosition*(distant?.0035:.019);
      float fieldPhase=dot(fieldPosition,vec3(.72,.31,-.56));
      float field=.5+.5*sin(uTime*.30+fieldPhase+1.3);
      float skyBreath=mix(breath,field,.58);
      float shimmer=mix(.22,1.05,skyBreath);
      float expansion=mix(.88,1.04,skyBreath);
      if(kind>.5&&kind<1.5){
        shimmer=mix(.34,1.03,breath);
        expansion=mix(.86,1.03,breath);
      }
      if(kind>2.5&&kind<3.5){
        shimmer=mix(.25,1.07,mix(breath,field,.82));
        expansion=mix(.90,1.04,field);
      }
      if(kind>4.5&&kind<6.5){
        shimmer=1.;
        expansion=1.;
      }
      if(kind>6.5){
        shimmer=mix(.30,1.06,breath);
        expansion=mix(.85,1.05,breath);
      }
      gl_PointSize=max(1.,aShape.x*uRatio*fit*uShrink*mix(1.,expansion,uMotion));
      float alpha=aShape.y*mix(1.,shimmer,uMotion);
      if(kind<.5||(kind>2.5&&kind<4.5)) {
        float nearFade=smoothstep(.08,3.8,dist);
        alpha*=mix(1.,.33,smoothstep(.27,.84,uScale))*nearFade;
        if(kind>2.5&&kind<3.5)alpha*=mix(1.,.21,smoothstep(.12,.82,uScale));
      }
      vTint=aTint;
      vShape=vec4(aShape.x,alpha*uDim,kind,mix(.37,.11+.30*breath,uMotion)*uDim);
    }`;
  const pointsFragment=`
    precision mediump float;
    varying vec3 vTint;
    varying vec4 vShape;
    void main(){
      vec2 q=2.*gl_PointCoord-1.;
      float r=length(q);
      if(r>1.)discard;
      float glow=exp(-r*r*4.)*(1.-smoothstep(.73,1.,r));
      float crisp=exp(-r*r*(vShape.z>.5&&vShape.z<1.5?145.:18.));
      float a=vShape.y*(glow*.5+crisp*.75);
      vec3 tint=vTint;
      if(vShape.z>2.5)a=vShape.y*glow*.51;
      if(vShape.z>3.5)a=vShape.y*(glow*.39+crisp*.83);
      if(vShape.z>4.5)a=vShape.y*(glow*.43+crisp*.52);
      if(vShape.z>5.5)a=vShape.y*(glow*.49+exp(-r*r*29.)*.81);
      if(vShape.z>6.5)a=vShape.y*glow;
      if(vShape.z>.5&&vShape.z<1.5){
        a=vShape.y*(glow*.27+crisp*.87);
        float h=exp(-abs(q.y)*90.)*(1.-smoothstep(.01,.72,abs(q.x)));
        float v=exp(-abs(q.x)*105.)*(1.-smoothstep(.01,.51,abs(q.y)));
        a+=(h+v)*vShape.w*.19;
        tint=mix(tint,vec3(1.,.975,.91),crisp*.83);
      }
      gl_FragColor=vec4(tint,a);
    }`;
  const lineVertex = "attribute vec3 aPosition; uniform mat4 uMvp; void main(){gl_Position=uMvp*vec4(aPosition,1.);}";
  const lineFragment = "precision mediump float; uniform vec4 uTint; void main(){gl_FragColor=uTint;}";

  function makeRenderer(canvas,models,tints){
    const gl=canvas.getContext("webgl",{antialias:true,alpha:false,depth:true,powerPreference:"high-performance"});
    const shaders=globalThis.CELESTIAL_SHADERS;
    if(!gl||!shaders) throw new Error("WebGL shaders are unavailable.");
    function program(vs,fs) {
      const p=gl.createProgram();
      for(const [source,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
        const stage=gl.createShader(type);
        gl.shaderSource(stage,source);gl.compileShader(stage);
        if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(stage));
        gl.attachShader(p,stage);gl.deleteShader(stage);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
      return {p,attributes:new Map(),uniforms:new Map()};
    }
    function attr(p,name,size,stride=0,offset=0) {
      if(!p.attributes.has(name))p.attributes.set(name,gl.getAttribLocation(p.p,name));
      const loc=p.attributes.get(name);
      if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride,offset);}
    }
    function position(p,handle,size=3){
      gl.bindBuffer(gl.ARRAY_BUFFER,handle);
      attr(p,"aPosition",size);
    }
    function uniform(p,name){
      if(!p.uniforms.has(name))p.uniforms.set(name,gl.getUniformLocation(p.p,name));
      return p.uniforms.get(name);
    }
    const u1=(p,n,x)=>gl.uniform1f(uniform(p,n),x);
    const u2=(p,n,x)=>gl.uniform2fv(uniform(p,n),x);
    const u3=(p,n,x)=>gl.uniform3fv(uniform(p,n),x);
    const u4=(p,n,x)=>gl.uniform4fv(uniform(p,n),x);
    const um=(p,n,x)=>gl.uniformMatrix4fv(uniform(p,n),false,x);
    function buffer(data, mode=gl.STATIC_DRAW, index=false) {
      const handle=gl.createBuffer(), target=index?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER;
      gl.bindBuffer(target,handle);
      gl.bufferData(target,index?new Uint16Array(data):new Float32Array(data),mode);
      return handle;
    }
    const positions=modelPositions(models);
    const {points:starCloud,galaxyCount}=pointCloud();
    const cloudCount=starCloud.length/10;
    const modelStars=models.flatMap(m=>[...positions.get(m.id),...tints[m.group].rgb,
      23+24*m.brightness,.49+.44*m.brightness,1,starPhase(m.id)]);
    const starBuffer=buffer(starCloud.concat(modelStars));
    const flareBuffer=buffer([],gl.DYNAMIC_DRAW);
    const quadBuffer=buffer([-1,-1,1,-1,-1,1,1,1]);
    const lineBuffer=buffer([],gl.DYNAMIC_DRAW);
    const geometry=sphereGeometry();
    const sphereBuffer=buffer(geometry.data), sphereIndex=buffer(geometry.indices,gl.STATIC_DRAW,true);
    const starProgram=program(pointsVertex,pointsFragment);
    const nebulaProgram=program(shaders.nebulaVertex,shaders.nebulaFragment);
    const bodyProgram=program(shaders.sphereVertex,shaders.sphereFragment);
    const orbitProgram=program(lineVertex,lineFragment);
    let w=0,h=0,ratio=1,motion=true;

    function fit() {
      w=canvas.clientWidth;h=canvas.clientHeight;
      ratio=Math.min(devicePixelRatio||1,w<740?1.30:1.65);
      const bw=Math.max(1,Math.round(w*ratio)), bh=Math.max(1,Math.round(h*ratio));
      if(canvas.width!==bw||canvas.height!==bh){
        canvas.width=bw;canvas.height=bh;
        gl.viewport(0,0,bw,bh);
      }
      return {w,h};
    }

    function paintStars(handle,start,count,cam,t,stage,dim=1,shrink=1) {
      gl.useProgram(starProgram.p);
      gl.bindBuffer(gl.ARRAY_BUFFER,handle);
      attr(starProgram,"aPosition",3,40,0);
      attr(starProgram,"aTint",3,40,12);
      attr(starProgram,"aShape",4,40,24);
      um(starProgram,"uMvp",cam.vp);
      u1(starProgram,"uTime",t);u1(starProgram,"uRatio",ratio);u1(starProgram,"uScale",stage);
      u1(starProgram,"uDim",dim);u1(starProgram,"uShrink",shrink);
      u1(starProgram,"uMotion",motion?1:0);
      gl.drawArrays(gl.POINTS,start,count);
    }

    function paintSphere(body,cam,t){
      const k=body.radius,[x,y,z]=body.position;
      const m=[k,0,0,0,0,k,0,0,0,0,k,0,x,y,z,1];
      gl.useProgram(bodyProgram.p);
      position(bodyProgram,sphereBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,sphereIndex);
      um(bodyProgram,"uMvp",matmul(cam.vp,m));
      u3(bodyProgram,"uColor",body.color);u3(bodyProgram,"uLight",body.light);
      u3(bodyProgram,"uView",norm(sub(cam.eye,body.position)));
      u1(bodyProgram,"uTime",t);u1(bodyProgram,"uType",body.type);
      u1(bodyProgram,"uSeed",body.seed);
      u1(bodyProgram,"uCool",body.cool??0);
      u1(bodyProgram,"uPhase",body.phase??0);
      u1(bodyProgram,"uMotion",motion?1:0);
      gl.drawElements(gl.TRIANGLES,geometry.indices.length,gl.UNSIGNED_SHORT,0);
    }

    function paintLine(line,cam){
      gl.useProgram(orbitProgram.p);
      position(orbitProgram,lineBuffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(line.coords),gl.DYNAMIC_DRAW);
      um(orbitProgram,"uMvp",cam.vp);
      u4(orbitProgram,"uTint",line.tint);
      gl.drawArrays(line.closed?gl.LINE_LOOP:gl.LINE_STRIP,0,line.coords.length/3);
    }

    function paint(scene){
      const {cam,skyCam,t,stage,color,spheres,lines,sparks,plume,focusedModel}=scene;
      motion=scene.motion;
      gl.clearColor(.008,.011,.014,1);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);
      gl.useProgram(nebulaProgram.p);
      position(nebulaProgram,quadBuffer,2);
      u2(nebulaProgram,"uResolution",[canvas.width,canvas.height]);
      u2(nebulaProgram,"uLook",[skyCam.yaw,skyCam.pitch]);
      u1(nebulaProgram,"uTime",t);
      u1(nebulaProgram,"uMotion",motion?1:0);
      u1(nebulaProgram,"uCloseness",clamp(stage*.58,0,1));
      u3(nebulaProgram,"uColor",color);
      const nucleus=project(cam.vp,origin,w,h);
      const corePulse=motion?.79+.21*Math.sin(t*.30+1.3):1;
      u3(nebulaProgram,"uNucleus",nucleus?[nucleus[0]/w,1-nucleus[1]/h,corePulse*smooth((stage-.39)/.54)*(1-.18*smooth(stage-1))]:[-2,-2,0]);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      paintStars(starBuffer,galaxyCount,cloudCount-galaxyCount,skyCam,t,stage);
      paintStars(starBuffer,0,galaxyCount,cam,t,stage);
      const backdrop=smooth((stage-.38)/.69);
      const offset=cloudCount;
      const selected=models.findIndex(m=>m.id===focusedModel);
      const glow=mix(1,.67,backdrop), size=mix(1,.42,backdrop);
      if(selected<0)paintStars(starBuffer,offset,models.length,cam,t,stage,glow,size);
      else{
        if(selected>0)paintStars(starBuffer,offset,selected,cam,t,stage,glow,size);
        if(selected+1<models.length)paintStars(starBuffer,offset+selected+1,models.length-selected-1,cam,t,stage,glow,size);
        const fade=1-smooth((stage-.64)/.23);
        if(fade>0)paintStars(starBuffer,offset+selected,1,cam,t,stage,fade);
      }
      if(sparks.length){
        gl.bindBuffer(gl.ARRAY_BUFFER,flareBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sparks),gl.DYNAMIC_DRAW);
        paintStars(flareBuffer,0,sparks.length/10,cam,t,stage);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      for(const line of lines)if(!line.occluded&&!line.additive)paintLine(line,cam);
      gl.disable(gl.BLEND);gl.depthMask(true);
      for(const body of spheres)paintSphere(body,cam,t);
      if(lines.some(line=>line.occluded)){
        gl.depthMask(false);
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        for(const line of lines)if(line.occluded)paintLine(line,cam);
        gl.depthMask(true);
      }
      if(plume.length){
        gl.depthMask(false);
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
        for(const line of lines)if(line.additive)paintLine(line,cam);
        gl.bindBuffer(gl.ARRAY_BUFFER,flareBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(plume),gl.DYNAMIC_DRAW);
        paintStars(flareBuffer,0,plume.length/10,cam,t,stage);
        gl.depthMask(true);
      }
    }
    return {positions,fit,paint};
  }
  return {tau,clamp,mix,smooth,add,sub,mult,dot,norm,cross,blend,origin,rotateY,camera,project,makeRenderer,modelPositions,random,starPhase};
})();
