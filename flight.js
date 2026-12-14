"use strict";

const {tau,clamp,mix,smooth,add,sub,mult,dot,norm,cross,blend,origin,rotateY,camera,project,makeRenderer,modelPositions,random,starPhase}=Space;
const list=globalThis.CELESTIAL_MODELS??[];
const pairs=globalThis.CELESTIAL_PAIRS??{};
const $=(id)=>document.getElementById(id);
const categories={
  video:{label:"视频",rgb:[1,.72,.42],css:"#e6bc80"},
  image:{label:"图像",rgb:[.73,.80,.94],css:"#becced"},
  agent:{label:"创作 Agent",rgb:[.58,.80,.88],css:"#a0cbd9"},
  audio:{label:"音频",rgb:[.64,.89,.70],css:"#a9dcb3"}
};
const types={strength:"长处",limit:"局限",workflow:"用法"};
const canvas=$("sky");
let renderer=null;
try { renderer=makeRenderer(canvas,list,categories); }
catch(e){console.warn(e.message);$("fallback").hidden=false;}
canvas.addEventListener("webglcontextlost",event=>{
  event.preventDefault();
  renderer=null;
  $("fallback").hidden=false;
});
canvas.addEventListener("webglcontextrestored",()=>{
  try{renderer=makeRenderer(canvas,list,categories);$("fallback").hidden=true;}
  catch(e){console.warn(e.message);}
});
const positions=renderer?.positions??modelPositions(list);
const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
const state={
  model:null,planet:null,stage:0,target:0,range:1,yaw:0,pitch:0,
  elapsed:0,last:null,motion:!motionQuery.matches,galaxyAngle:0,
  ui:"",selection:"",queryCategory:"all",suppress:false,pointers:new Map(),orbitTime:0,
  pair:null,pairBlend:0,pairOpen:false,pairTime:0,compareTrigger:null,pairSwap:null
};
const markerEntries=new Map();
const starFilters={default:"", "moss-live":"同传 同声传译 葡语", "seedance-2-5":"即梦 字节", "kling-4":"可灵", "magi-2":"沙东 运镜", "nano-banana-3":"谷歌 改图", "moss-image":"模思 海报", "seed-audio-15":"翻配 音效", "moss-transcribe":"转写 会议"};
let recentFrame=null;

function element(tag,className,txt) {
  const el=document.createElement(tag);
  if(className)el.className=className;
  if(txt!==undefined)el.textContent=txt;
  return el;
}
function action(className,txt,cb){
  const el=element("button",className,txt);
  el.type="button";
  el.onclick=cb;
  return el;
}
function sourceLink(source){
  const link=element("a","read-source",source.label+" ↗");
  link.href=source.url;
  link.target="_blank";
  link.rel="noopener noreferrer";
  return link;
}

function setMotion(on){
  state.motion=on;
  $("motion").setAttribute("aria-pressed",String(on));
  $("motion-label").textContent=on?"动态开启":"动态关闭";
  if(!on)state.stage=state.target;
}
setMotion(state.motion);

function focusGalaxy(){
  clearComparison();
  state.target=0;
  state.range=1;
  if(!state.motion||!renderer)state.stage=0;
}
function focusStar(model){
  if(!model)return;
  clearComparison();
  if(state.model!==model){
    state.model=model;
    state.planet=null;
  }
  state.range=1;
  state.target=1;
  if(!state.motion||!renderer)state.stage=1;
}
function focusPlanet(index){
  if(!state.model?.planets[index])return;
  state.planet=index;
  state.range=1;
  state.target=2;
  if(!state.motion||!renderer)state.stage=2;
}
function focusSystem(){
  if(!state.model)return;
  if(state.pairOpen){closeComparison();return;}
  state.target=1;
  state.range=1;
  if(!state.motion||!renderer)state.stage=1;
}

function adjust(amount){
  if(state.pairOpen){
    if(amount<-.025)closeComparison();
    return;
  }
  if(state.pairBlend>0)return;
  if(!state.model||state.stage<.07&&state.target===0){
    state.range=clamp(state.range*Math.exp(-amount*.5),.66,1.55);
    return;
  }
  const max=state.planet===null?1:2;
  state.target=clamp(state.target+amount,0,max);
  if(!state.motion||!renderer)state.stage=state.target;
}
function up(){
  if(state.pairOpen)closeComparison();
  else if (state.target>1.015)focusSystem();
  else focusGalaxy();
}
function forward(){
  if(state.pairOpen)return;
  if (!state.model||state.target<.06)focusStar(list[0]);
  else if(state.target<.94)focusSystem();
  else if(state.target<1.95)focusPlanet(state.planet??0);
}

function markers(level,model){
  const key=level+"-"+(level==="galaxy"?"":model?.id);
  if(state.selection===key)return;
  state.selection=key;
  markerEntries.clear();
  $("targets").replaceChildren();
  function put(id,name,look,fn,extra=""){
    const btn=action("marker "+extra,undefined,()=>{
      if(!state.suppress)fn();
    });
    btn.setAttribute("aria-label",name);
    btn.title=name;
    btn.style.setProperty("--tint",look);
    btn.append(element("span","marker-label",name));
    markerEntries.set(id,btn);
    $("targets").append(btn);
  }
  if(level==="galaxy"){
    const featured=new Set(["seedance-2-5","nano-banana-3","magi-2","gpt-63-astra","moss-live","moss-image","seed-audio-15"]);
    list.forEach(m=>put(m.id,m.name,categories[m.group].css,()=>focusStar(m),
      featured.has(m.id)?"named galaxy-marker featured":"named galaxy-marker secondary"));
  } else if(level==="system"){
    if(pairs[model.id])put("comet","彗星 · "+pairs[model.id].targetName,"#bfefff",openComparison,"named comet");
    model.planets.forEach((p,i)=>put(i,p.label,planetStyles[i%3].tint,()=>focusPlanet(i),"named"));
  }
}

function drawReading(level,model,index){
  const key=level+model?.id+(level==="planet"?index:"");
  if(state.ui===key)return;
  state.ui=key;
  const landing=level==="galaxy";
  const comparison=level==="comparison";
  $("flight").dataset.level=level;
  $("arrival").hidden=!landing;
  $("reading").hidden=landing||comparison;
  $("comparison").hidden=!comparison;
  $("pair-labels").hidden=!comparison;
  $("scale-label").textContent=comparison?"彗星航迹":landing?"银河总览":level==="planet"?"行星近轨":"恒星系统";
  $("help").textContent=comparison?(nextPairModel()?"点击远星继续 · 向外滚动或 Esc 返回":"滚轮向外或 Esc 返回恒星系"):landing?"拖动旋转 · 点击星体 · 滚轮缩放":level==="planet"?"拖动观察 · 滚轮向外返回":"点击行星 · 滚轮向外返回";
  $("crumbs").replaceChildren(action("", "银河",focusGalaxy));
  if(landing)return;
  $("crumbs").append(element("span","","/"),action("",model.name,focusSystem));
  if(comparison){
    $("crumbs").append(element("span","","/"),element("span","","同任务对照"));
    $("comparison").focus({preventScroll:true});
    return;
  }
  const reading=$("reading");
  if(level==="system"){
    const jump=element("div","satellites");
    model.planets.forEach((p,i)=>jump.append(action("text-button",p.label+" ↗",()=>focusPlanet(i))));
    if(pairs[model.id])jump.append(action("text-button","☄ 对照 "+pairs[model.id].targetName,openComparison));
    reading.replaceChildren(element("p","kicker",categories[model.group].label+"  /  恒星系统"),
      element("h2","",model.name),element("p","",model.description),jump);
  }else{
    const planet=model.planets[index];
    if(!planet)return;
    $("crumbs").append(element("span","","/"),element("span","",planet.label));
    const close=action("text-button","← 返回恒星系",focusSystem);
    reading.replaceChildren(element("p","kicker",(types[planet.kind]??planet.kind)+"  /  "+model.name),
      element("h2","",planet.title),element("p","",planet.body));
    if(planet.source)reading.append(sourceLink(planet.source));
    const navigation=element("div","satellites");
    navigation.append(close);
    reading.append(navigation);
  }
}

const planetStyles=[
  {rgb:[.34,.66,.68],tint:"#9dccd0",size:.60,type:0,incline:.13,a:4.6,period:24,phase:1.05},
  {rgb:[.73,.45,.32],tint:"#e0aa88",size:.75,type:2,incline:-.27,a:6.25,period:33,phase:3.52},
  {rgb:[.54,.63,.42],tint:"#bcce93",size:.53,type:0,incline:.35,a:8.55,period:48,phase:5.26}
];
const ellipsePoint=(a,b,height,theta)=>[a*Math.cos(theta),height*Math.sin(theta),b*Math.sin(theta)];
const addOrbit=(origin, style, angle) => add(origin,ellipsePoint(style.a,style.a*.79,style.a*style.incline,angle));

const cometSeeds=Array.from({length:490},(_,i)=>{
  const sample=random(490123+i*98351);
  return {phase:sample(),angle:sample()*tau,width:Math.sqrt(sample()),size:sample(),
    drift:sample(),life:.68+sample()*.84,ion:i<305};
});

function cometPlume(path,center,angle,time,reveal,points,lines,spread=1,trail=1,sizeScale=1){
  const head=path(angle);
  points.push(...head,.18,.56,1,142*sizeScale,.68*reveal,5,.4);
  points.push(...head,.37,.77,1,77*sizeScale,1.92*reveal,5,.2);
  points.push(...head,.89,.98,1,35*sizeScale,2.40*reveal,6,.2);
  points.push(...head,.95,1,1,14*sizeScale,2.10*reveal,6,.05);
  for(let i=0;i<6;i++){
    const start=i*.045*trail;
    const route=[];
    for(let j=0;j<=5;j++){
      const at=path(angle+start+j*.009*trail);
      route.push(...at);
      if(i<4)points.push(...at,.33,.71,1,(11+i*2)*sizeScale,reveal*.51*Math.pow(1-i/4,1.7),5,j*.13);
    }
    lines.push({coords:route,tint:[.45,.79,1,reveal*.78*Math.pow(1-i/6,1.9)],additive:true});
  }
  for(const p of cometSeeds){
    const clock=time/(p.ion?2.08:3.05)/p.life+p.phase;
    const age=clock-Math.floor(clock);
    const past=path(angle+age*(p.ion?.43:.68)*p.life*trail);
    const away=norm(sub(past,center));
    const swirl=p.angle+time*(p.ion?3.1:1.6)+age*2.6;
    const spray=p.width*(p.ion?.071+.31*age:.10+.91*age)*spread;
    const drift=(.10+p.drift*(p.ion?.43:1.35))*age*spread;
    const wave=Math.sin(age*9-time*5+p.phase*3)*.096*age;
    const point=[
      past[0]+away[0]*(drift+wave)-away[2]*Math.cos(swirl)*spray,
      past[1]+away[1]*drift+Math.sin(swirl)*spray,
      past[2]+away[2]*(drift+wave)+away[0]*Math.cos(swirl)*spray
    ];
    const fade=smooth(age/.09)*Math.pow(1-age,p.ion?1.45:1.7)*reveal;
    const tint=p.ion?[.27+p.size*.42,.66+p.size*.30,1]:[1,.67+p.size*.22,.38+p.size*.40];
    const size=(2.25+p.size*(p.ion?4.7:4.5))*(1+age*.39)*Math.sqrt(sizeScale);
    points.push(...point,...tint,size,fade*(p.ion?1.30:.59),6,p.phase);
  }
  return head;
}

function externalPosition(id){
  const key=Array.from(id).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  const sample=random(key);
  const angle=tau*sample(), radius=50+55*sample();
  return [Math.cos(angle)*radius,(sample()-.5)*9,Math.sin(angle)*radius*.84];
}

function pairGeometry(near,pair){
  const far=positions.get(pair.targetId)??externalPosition(pair.targetId);
  const axis=sub(near,far), gap=Math.hypot(...axis);
  return {near,far,axis,gap};
}

const orbitReach=1.78;
function pairCamera(geometry,aspect,small){
  const {axis,gap}=geometry;
  const halfField=Math.tan(Math.PI/7.4);
  const offset=small?[-.40,.35]:[-.46,.135];
  const room=orbitReach/(halfField*aspect*(1+offset[0]-.07));
  const d=Math.max(room,clamp(gap*.18,small?9.45:7.85,small?12.8:10.4));
  const span=gap/(d+gap);
  const turn=Math.atan(halfField*aspect*(small?.90:1.29)/span);
  const yaw=Math.atan2(axis[0],axis[2])+turn;
  // Keep the far star above the comparison text, even for pairs with a large height difference.
  const flat=Math.hypot(axis[0],axis[2])*Math.cos(turn);
  const lift=Math.atan(halfField*(small?.32:.47));
  const pitch=Math.atan2(axis[1],flat)+lift+Math.asin(clamp(d*Math.sin(lift)/Math.hypot(flat,axis[1]),0,1));
  return {distance:d,yaw,pitch,offset};
}

const farApproach=angle=>smooth(((1-Math.cos(angle))*.5-.74)/.20);

function pairOrbit({near,axis},{yaw,pitch,distance}){
  const front=[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
  // Construct one ellipse on the plane of the near star, aligned to the two projected centres.
  const depthGap=dot(axis,front), farScale=distance/(distance+depthGap);
  const projected=mult(sub(mult(front,depthGap),axis),farScale);
  const span=Math.hypot(...projected), along=norm(projected), across=cross(front,along);
  const width=span+orbitReach;
  const minor=.96*width/(2*Math.sqrt(orbitReach*span));
  // Tilt the near pass so the upper arc recedes and the lower arc passes in front.
  const nearScale=.93+(.93-farScale)*orbitReach/span;
  const tilt=.79*Math.sqrt(nearScale*farScale);
  return angle=>{
    const t=(1-Math.cos(angle))*.5, s=Math.sin(angle);
    const tilted=1/(mix(nearScale,farScale,t)-tilt*s);
    // Move the entire far turn behind the star along the viewing rays.
    // Its projection stays elliptical, including both sides of the eclipse.
    const scale=mix(tilted,1.2/farScale,farApproach(angle));
    const point=add(mult(along,width*t-orbitReach),mult(across,minor*s));
    return add(near,add(mult(point,scale),mult(front,distance*(1-scale))));
  };
}

function initialCometPhase(pair,shot,w,h){
  const cam=camera(pair.near,shot.distance,shot.yaw,shot.pitch,w/h,shot.offset);
  const near=project(cam.vp,pair.near,w,h), far=project(cam.vp,pair.far,w,h);
  const small=w<741;
  let nearest=Infinity, phase=1.13;
  for(let i=0;i<96;i++){
    const angle=tau*i/96;
    const p=project(cam.vp,pair.curve(angle),w,h);
    const next=project(cam.vp,pair.curve(angle+.14),w,h);
    if(!p||!next)continue;
    const distance=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):Infinity;
    if(distance(p,near)<h*.5*cam.f*1.31/shot.distance+26||distance(p,far)<37)continue;
    if(p[1]<h*.13||p[1]>h*.56||p[0]<w*.07||p[0]>w*.94)continue;
    const approach=angle<Math.PI?0:Math.min(w,h)*.28;
    const cost=Math.hypot(p[0]-w*(small?.68:.57),p[1]-h*(small?.25:.28))+(distance(next,p)<10?45:0)+approach;
    if(cost<nearest){nearest=cost;phase=angle;}
  }
  return phase;
}

function makeScene(t,frame){
  const {w,h}=frame;
  const ratio=w/Math.max(h,1), small=w<741;
  const s=state.stage, deep=smooth(s-1);
  const scale=Math.max(0,s), inSystem=smooth(scale/.94);
  const systemPosition=state.model?positions.get(state.model.id):origin;
  const localStars=state.model?.planets.map((_,i)=>{
    const p=planetStyles[i%planetStyles.length];
    return addOrbit(systemPosition,p,p.phase+state.orbitTime/p.period*tau);
  })??[];
  const island=state.planet===null?systemPosition:localStars[state.planet];
  const baseFocus=blend(origin,systemPosition,inSystem);
  const focus=blend(baseFocus,island??baseFocus,deep);
  const far=(ratio<.9?278+113*(.9-ratio)/.5:204)*state.range;
  const mid=small?33:27;
  const close=state.planet===null?mid:planetStyles[state.planet%3].size*(small?5.8:4.3);
  const flight=s<1?Math.pow(clamp(s,0,1),1.06):clamp(s-1,0,1);
  let distance = s<1 ? Math.exp(mix(Math.log(far),Math.log(mid),flight)) : Math.exp(mix(Math.log(mid),Math.log(close),flight));
  let offset=small?[mix(.04,.02,inSystem),mix(.30,.17,inSystem)]:[mix(.31,.17,inSystem),mix(.02,.06,deep)];
  const radialYaw=Math.atan2(systemPosition[0],systemPosition[2]);
  const overviewYaw=.06-state.galaxyAngle;
  const coreSide=small?.17:.43;
  const yawDelta=radialYaw+coreSide-overviewYaw;
  const systemTurn=Math.atan2(Math.sin(yawDelta),Math.cos(yawDelta));
  const systemYaw=overviewYaw + systemTurn*inSystem;
  const toSun=state.planet===null?[0,0,1]:sub(systemPosition,island??systemPosition);
  const orbitYaw=Math.atan2(toSun[0],toSun[2]) + 1.10;
  const turn=Math.atan2(Math.sin(orbitYaw-systemYaw),Math.cos(orbitYaw-systemYaw));
  let yaw=systemYaw + state.yaw + turn*deep;
  let pitch=clamp(mix(.87,small?.41:.52,inSystem)-.26*deep+state.pitch,-1.43,1.43);
  const framing=smooth(state.pairBlend);
  const pair=state.pair&&state.model&&framing>0 ? pairGeometry(systemPosition,state.pair) : null;
  if(pair){
    const shot=pairCamera(pair,ratio,small);
    pair.curve=pairOrbit(pair,shot);
    if(!state.pairPosition||state.pairPosition.w!==w||state.pairPosition.h!==h){
      state.pairPosition={w,h,phase:initialCometPhase(pair,shot,w,h)};
    }
    yaw+=Math.atan2(Math.sin(shot.yaw-yaw),Math.cos(shot.yaw-yaw))*framing;
    pitch=mix(pitch,shot.pitch,framing);
    distance=Math.exp(mix(Math.log(distance),Math.log(shot.distance),framing));
    offset=blend(offset,shot.offset,framing);
  }
  const cam=camera(focus,distance,yaw,pitch,ratio,offset);
  const skyCam=camera(rotateY(focus,state.galaxyAngle),distance,yaw+state.galaxyAngle,pitch,ratio,offset);
  const color=state.model?blend([.65,.69,.63],categories[state.model.group].rgb,inSystem):[.65,.69,.63];
  const spheres=[], lines=[], sparks=[], plume=[];
  let comet=null;
  const showSystem=state.model && s>.58;
  if(showSystem){
    const reveal=smooth((s-.58)/.35);
    const bright=norm([.56,.40,.73]);
    const rgb=blend(color,[1,.66,.31],.62);
    const startSize=1.31*reveal;
    const primaryPhase=starPhase(state.model.id);
    spheres.push({position:systemPosition,color:rgb,radius:startSize,type:1,light:bright,seed:.55,phase:primaryPhase});
    const coreGlow=Math.min(625,Math.max(81,h*cam.f/distance*3.95));
    sparks.push(...systemPosition,...rgb,coreGlow,.78*reveal,1,primaryPhase);
    sparks.push(...systemPosition,...rgb,coreGlow*1.16,(.39+.16*framing)*reveal,7,primaryPhase);
    state.model.planets.forEach((_,i)=>{
      const p=planetStyles[i%3], body=localStars[i];
      let orbit=[];
      for(let j=0;j<112;j++)orbit.push(...addOrbit(systemPosition,p,tau*j/112));
      if(framing>.73)return;
      lines.push({coords:orbit,tint:[.72,.79,.74,.29*reveal*(1-deep*.73)*(1-framing)],closed:true});
      const radius=p.size*reveal*(1-smooth(framing/.73));
      if(radius>0)spheres.push({position:body,color:p.rgb,radius,type:p.type,light:norm(sub(systemPosition,body)),seed:i*1.72+.6});
      if(i===1){
        for (const [r,a] of [[1.06,.24],[1.12,.15],[1.18,.14],[1.24,.19],[1.30,.075]]){
          let ring=[];
          for(let j=0;j<75;j++)ring.push(...add(body,ellipsePoint(r,r,.32,tau*j/75)));
          lines.push({coords:ring,tint:[.85,.68,.53,a*reveal*(1-smooth(framing/.73))],closed:true});
        }
      }
    });
    if(pairs[state.model.id]){
      const path=(phase)=>add(systemPosition,ellipsePoint(10.1,7.4,3.2,phase));
      if(framing<.82)comet=cometPlume(path,systemPosition,2.34-state.orbitTime*.22,
        state.orbitTime,reveal*(1-smooth(framing/.82)),plume,lines);
    }
    if(pair){
      const targetTint=categories[state.pair.targetGroup]?.rgb??[.59,.83,1.];
      const cool=blend(targetTint,[.58,.82,1.],.73);
      const radius=clamp((pair.gap+distance)*.017,.56,1.78)*smooth(framing/.65);
      const route=[];
      for(let i=0;i<320;i++)route.push(...pair.curve(tau*i/320));
      lines.push({coords:route,tint:[.55,.76,.85,.43*framing],closed:true,occluded:true});
      const distantPhase=starPhase(state.pair.targetId);
      sparks.push(...pair.far,...cool,134,.87*framing,1,distantPhase);
      sparks.push(...pair.far,...cool,112,1.04*framing,7,distantPhase);
      if(radius>.001)spheres.push({position:pair.far,color:cool,radius,type:1,light:bright,seed:.55,cool:1,phase:distantPhase});
      const revealRoute=smooth((framing-.35)/.65);
      if(revealRoute>0){
        const angle=state.pairPosition.phase-Math.max(0,state.pairTime-.30)*.35;
        // Point sprites use CSS pixels. Fit the distant glow to the projected stellar disc.
        const farHit=project(cam.vp,pair.far,w,h);
        const farSize=farHit?clamp(h*cam.f*radius/(142*farHit[2]),.18,.55):.35;
        const size=mix(1,farSize,farApproach(angle));
        cometPlume(pair.curve,pair.far,angle,state.pairTime,revealRoute,plume,lines,.75,.78,size);
      }
    }
  }
  const scene={cam,skyCam,t,stage:s,color,spheres,lines,sparks,plume,motion:state.motion,focusedModel:state.model?.id,
    localStars,comet,pair,w,h,farRadius:pair?clamp((pair.gap+distance)*.017,.56,1.78):0};
  return state.pairSwap?travelScene(scene,state.pairSwap):scene;
}

// Keep the chosen star in view from its original off-axis position to the next close-up.
function travelScene(scene,{from,progress}){
  const {w,h,pair,cam:end}=scene, start=from.cam;
  const star=pair.near, hit=project(start.vp,star,from.w,from.h);
  const move=smooth(progress), turn=smooth((progress-.15)/.70);
  const delta=end.yaw-start.yaw;
  const yaw=start.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*turn;
  const pitch=mix(start.pitch,end.pitch,turn);
  const offset=blend(start.offset,end.offset,move);
  const endDistance=Math.hypot(...sub(end.eye,star));
  const distance=Math.exp(mix(Math.log(hit[2]),Math.log(endDistance),move));
  const right=[Math.cos(yaw),0,-Math.sin(yaw)];
  const up=[-Math.sin(pitch)*Math.sin(yaw),Math.cos(pitch),-Math.sin(pitch)*Math.cos(yaw)];
  const x=(1+start.offset[0]-2*hit[0]/from.w)*w/h;
  const y=start.offset[1]-1+2*hit[1]/from.h;
  const focus=add(star,mult(add(mult(right,x),mult(up,y)),(1-move)*distance/start.f));
  scene.cam=camera(focus,distance,yaw,pitch,w/h,offset);
  scene.skyCam=camera(rotateY(focus,state.galaxyAngle),distance,yaw+state.galaxyAngle,pitch,w/h,offset);

  // The old foreground recedes before the next orbit appears. The destination
  // keeps its identity and changes continuously from cool to warm.
  const departing=progress<.5, context=departing?from:scene;
  const fade=departing?1-smooth(progress/.23):smooth((progress-.78)/.22);
  const initial=from.spheres.at(-1), primary=scene.spheres[0];
  const tracked={...primary,radius:mix(initial.radius,primary.radius,move),
    color:blend(initial.color,primary.color,move),cool:1-move};
  const other=departing?from.spheres[0]:scene.spheres.at(-1);
  const outside=departing?from.sparks.slice(0,20):scene.sparks.slice(-20);
  const halo=blend(from.sparks.slice(-20),scene.sparks.slice(0,20),move);
  for(const i of [7,17])outside[i]*=fade;
  scene.sparks=halo.concat(outside);
  scene.spheres=[tracked];
  if(fade>.001)scene.spheres.push({...other,radius:other.radius*fade});
  scene.lines=fade?context.lines.map(line=>({...line,tint:[...line.tint.slice(0,3),line.tint[3]*fade]})):[];
  scene.plume=fade?context.plume.map((v,i)=>i%10===7?v*fade:v):[];
  return scene;
}

function placeGalaxyLabels(markers,w,h){
  const mobile=w<741;
  const occupied=[];
  const candidates=[[0,15],[0,-25],[0,31],[0,-41],[26,14],[-26,14],[29,-24],[-29,-24],[0,48],[0,-54]];
  const ordered=markers.slice().sort((a,b)=>Number(b.node.classList.contains("featured"))-Number(a.node.classList.contains("featured")));
  for(const mark of ordered){
    const {node,label,x,y}=mark;
    if(label.dataset.layout!==String(mobile)){
      label.dataset.layout=String(mobile);
      label.dataset.width=String(label.offsetWidth+4);
    }
    const width=Number(label.dataset.width);
    const height=mobile?14:16;
    let best=null;
    for(const [dx,dy] of candidates){
      const cx=clamp(x+dx,10+width/2,w-10-width/2);
      const left=cx-width/2, right=left+width;
      const top=y+dy, bottom=top+height;
      if(top<66||bottom>h-(mobile?53:61))continue;
      const crossesHero=mobile?bottom>h-258&&left<w-52:top<h*.80&&bottom>h*.37&&left<Math.min(410,w*.32);
      if(crossesHero)continue;
      const textConflict=occupied.reduce((sum,b)=>
        sum+Math.max(0,Math.min(right+3,b.right)-Math.max(left-3,b.left))*Math.max(0,Math.min(bottom+2,b.bottom)-Math.max(top-2,b.top)),0);
      const starConflict=markers.reduce((sum,m)=>
        sum+(m!==mark&&m.x>left-6&&m.x<right+6&&m.y>top-5&&m.y<bottom+5?1:0),0);
      const score=textConflict+starConflict*250+Math.abs(dx)*.06+Math.abs(dy-15)*.045;
      if(!best||score<best.score)best={left,right,top,bottom,cx,score};
    }
    const selected=best??{cx:clamp(x,10+width/2,w-10-width/2),top:y+15};
    if(best)occupied.push(best);
    label.style.marginLeft=(selected.cx-x).toFixed(1)+"px";
    label.style.top=(node.offsetHeight/2+selected.top-y).toFixed(1)+"px";
  }
}

function placeMarkers(level,scene){
  const {cam,w,h,localStars,comet}=scene;
  const safe=(x,y)=>x>16&&x<w-16&&y>76&&y<h-68&&
    !(level==="galaxy"&&(w<741?y>h-260:x<Math.min(410,w*.32)&&y>h*.37&&y<h*.82)) &&
    !(level==="system"&&w<741&&y>h-235);
  const labels=[];
  const galaxyLabels=[];
  const isFlying=Math.abs(state.target-state.stage)>.105;
  for(const [id,node] of markerEntries) {
    const point=level==="galaxy"?positions.get(id):id==="comet"?comet:localStars[id];
    const hit=point?project(cam.vp,point,w,h):null;
    const ok=Boolean(hit&&safe(hit[0],hit[1])&&!isFlying&&renderer&&state.pairBlend<.22);
    node.hidden=!ok;
    if(!ok)continue;
    node.style.left=hit[0].toFixed(1)+"px";
    node.style.top=hit[1].toFixed(1)+"px";
    if(node.classList.contains("named")){
      const label=node.querySelector(".marker-label");
      if(level==="galaxy"){
        galaxyLabels.push({node,label,x:hit[0],y:hit[1]});
        continue;
      }
      const width=label.textContent.length*(w<741?5.1:6.1)+6;
      const collides=labels.some(data=>Math.abs(data.x-hit[0])<(data.width+width)/2+5&&Math.abs(data.y-hit[1])<19);
      const labelShift=clamp(hit[0],width/2+10,w-width/2-10)-hit[0];
      label.style.marginLeft=labelShift+"px";
      label.style.opacity=collides?"0":"";
      if(!collides)labels.push({x:hit[0],y:hit[1],width});
    }
  }
  if(galaxyLabels.length)placeGalaxyLabels(galaxyLabels,w,h);
}

function placePairLabels(scene){
  const {pair,cam,w,h}=scene;
  if(!pair||$("pair-labels").hidden)return;
  const labels=$("pair-labels").children;
  const leaving=state.pairSwap?.progress<.5;
  const source=leaving?state.pairSwap.from:scene;
  const stars=[[source.pair.near,1.31],[source.pair.far,source.farRadius]];
  stars.forEach(([point,radius],index)=>{
    const hit=project(cam.vp,point,w,h), label=labels[index];
    label.hidden=!hit||!renderer;
    if(!hit)return;
    const size=h*.5*cam.f*radius/hit[2];
    const name=label.firstElementChild??label;
    const half=name.offsetWidth*.5, x=clamp(hit[0],half+12,w-half-12);
    const y=hit[1]+size+(w<741?9:13);
    if(name===label){
      label.style.left=x+"px";
      label.style.top=y+"px";
      return;
    }
    // Put the projected sphere, its glow and the caption inside one native hit box.
    const reach=Math.max(w<741?40:50,size*1.45+13);
    const left=Math.max(0,Math.min(hit[0]-reach,x-half-12));
    const right=Math.min(w,Math.max(hit[0]+reach,x+half+12));
    const top=hit[1]-reach, bottom=Math.max(hit[1]+reach,y+name.offsetHeight+12);
    Object.assign(label.style,{left:left+"px",top:top+"px",width:(right-left)+"px",height:(bottom-top)+"px"});
    name.style.left=(x-left)+"px";
    name.style.top=(y-top)+"px";
    label.style.setProperty("--star-x",(hit[0]-left)+"px");
    label.style.setProperty("--star-y",(hit[1]-top)+"px");
    label.style.setProperty("--star-size",Math.max(44,2*size+16)+"px");
  });
}

function frame(now){
  requestAnimationFrame(frame);
  const dt=state.last===null ? .016 : Math.min((now-state.last)/1000,.05);
  state.last=now;
  if(state.motion){
    state.elapsed+=dt;
    state.galaxyAngle=(state.galaxyAngle+dt*tau/720)%tau;
  }
  if(state.pairSwap){
    const trip=state.pairSwap;
    trip.progress=state.motion&&renderer?clamp((now-trip.start)/1450,0,1):1;
    if(trip.progress>=.5&&!trip.arrived){
      trip.arrived=true;
      renderComparison();
    }
    if(trip.progress===1){
      state.pairSwap=null;
      delete $("flight").dataset.travel;
      if(trip.returnToSystem)closeComparison();
    }
  }
  const pairGoal=state.pairOpen?1:0;
  state.pairBlend=state.motion&&renderer?mix(state.pairBlend,pairGoal,1-Math.exp(-4.6*dt)):pairGoal;
  if(Math.abs(state.pairBlend-pairGoal)<.0015)state.pairBlend=pairGoal;
  if(state.motion&&state.pairOpen&&(!state.pairSwap||state.pairSwap.progress>.78))state.pairTime+=dt;
  if(state.pairBlend===0&&!state.pairOpen)state.pair=null;
  const flying=Math.abs(state.target-state.stage)>.003;
  if(state.motion && state.planet===null && !flying && state.stage>.85 && !state.pairOpen)state.orbitTime+=dt*.48;
  const speed=state.target<state.stage?4.4:4.2;
  state.stage=state.motion&&renderer?mix(state.stage,state.target,1-Math.exp(-speed*dt)):state.target;
  if(Math.abs(state.stage-state.target)<.0015)state.stage=state.target;
  if(state.stage===0&&state.target===0){
    state.model=null;state.planet=null;
  } else if(state.stage===1&&state.target===1){
    state.planet=null;
  }
  const comparing=state.pairOpen&&state.pairBlend>.71;
  const level=comparing?"comparison":state.stage<.72||!state.model?"galaxy":state.stage>1.73&&state.planet!==null?"planet":"system";
  if(!state.pairSwap||state.pairSwap.arrived)drawReading(level,state.model,state.planet);
  markers(level,state.model);
  if(comparing){
    const phase=state.pairSwap?.progress;
    const fade=state.pairSwap?(phase<.5?1-smooth(phase/.2):smooth((phase-.78)/.22)):smooth((state.pairBlend-.71)/.27);
    $("comparison").style.opacity=fade;
    $("pair-labels").style.opacity=fade;
  }
  if(state.compareTrigger&&!state.pairOpen&&state.pairBlend<.14){
    const trigger=state.compareTrigger;
    state.compareTrigger=null;
    if(trigger.isConnected)trigger.focus({preventScroll:true});
    else if(level==="system")document.querySelector("#reading .satellites button:last-child")?.focus({preventScroll:true});
  }
  $("pull-out").disabled=!state.model;
  $("pull-in").disabled=level==="planet"&&state.target>1.95;
  const size=renderer?renderer.fit():{w:canvas.clientWidth,h:canvas.clientHeight};
  if(!size.w||!size.h)return;
  try{
    recentFrame=makeScene(state.elapsed,size);
    if(renderer)renderer.paint(recentFrame);
    placeMarkers(level,recentFrame);
    placePairLabels(recentFrame);
  }catch(err){
    if(renderer){console.warn(err.message);renderer=null;$("fallback").hidden=false;}
  }
}

function clearComparison(){
  updateComparisonLink(null);
  state.pairSwap=null;
  delete $("flight").dataset.travel;
  state.pairOpen=false;
  state.pair=null;
  state.pairBlend=0;
  state.compareTrigger=null;
}

function closeComparison(){
  if(state.pairSwap){
    state.pairSwap.returnToSystem=true;
    return;
  }
  state.pairOpen=false;
  updateComparisonLink(null);
  if(!state.motion||!renderer)state.pairBlend=0;
}

function openComparison(event){
  const data=pairs[state.model?.id];
  if(!data||state.pairOpen)return;
  state.pair=data;
  state.pairOpen=true;
  state.target=1;
  state.compareTrigger=event?.currentTarget??document.activeElement;
  state.pairTime=0;
  state.pairPosition=null;
  renderComparison();
}

function nextPairModel(){
  const id=state.pair?.targetId;
  return pairs[id]&&list.find(model=>model.id===id);
}

function followPairStar(){
  const next=nextPairModel();
  if(!next||!state.pairOpen||state.pairSwap)return;
  const canFly=renderer&&state.motion&&recentFrame?.pair&&
    project(recentFrame.cam.vp,recentFrame.pair.far,recentFrame.w,recentFrame.h);
  if(canFly){
    state.pairSwap={from:recentFrame,start:performance.now(),progress:0};
    $("flight").dataset.travel="";
  }
  state.model=next;
  state.planet=null;
  state.stage=state.target=1;
  state.yaw=state.pitch=0;
  state.pair=pairs[next.id];
  state.pairBlend=1;
  state.pairTime=0;
  state.pairPosition=null;
  state.compareTrigger=$("pair-labels").lastElementChild;
  if(!canFly)renderComparison();
}

function renderComparison(){
  updateComparisonLink(state.model.id);
  const data=state.pair;
  const names=[state.model.name,data.targetName];
  const next=nextPairModel();
  const far=next?action("pair-caption far",undefined,followPairStar):element("span","pair-caption far",names[1]);
  if(next){
    far.append(element("span","star-name",names[1]));
    far.title="飞往 "+names[1]+" 的彗星对照";
    far.setAttribute("aria-label",far.title);
  }
  $("pair-labels").replaceChildren(element("span","pair-caption",names[0]),far);
  const area=$("comparison");
  area.tabIndex=-1;
  const heading=element("h2","",data.headline);
  heading.id="comparison-headline";
  const reads=element("div","comparison-reads");
  data.accounts.forEach(({value,detail},index)=>{
    const read=element("div","comparison-read"+(index===1?" far":""));
    const copy=element("div");
    const name=element("small","",names[index]);
    if(index===1&&next){
      const link=action("pair-follow",names[1],followPairStar);
      link.title=far.title;
      link.setAttribute("aria-label",far.title);
      name.replaceChildren(link);
    }
    copy.append(name,element("strong","",value),element("p","",detail));
    read.append(element("i"),copy);
    reads.append(read);
  });
  const actions=element("div","comparison-actions");
  const back=action("comparison-back","← 返回恒星系",closeComparison);
  actions.append(back);
  if(data.sources?.length){
    const details=element("details"), proof=element("div","proof");
    details.append(element("summary","","查看来源"));
    for(const link of data.sources)proof.append(sourceLink(link));
    details.append(proof);
    actions.append(details);
  }
  area.replaceChildren(element("p","kicker",data.eyebrow),heading,
    element("p","comparison-summary",data.summary),reads,actions);
  area.scrollTop=0;
}

function refreshDirectory(){
  const words=$("query").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results=list.filter(model=>{
    const info=[model.name,model.id,categories[model.group].label,starFilters[model.id]??""].join(" ").toLowerCase();
    return (state.queryCategory==="all"||state.queryCategory===model.group)&&words.every(word=>info.includes(word));
  });
  const cards=results.map(model=>{
    const item=action("result",undefined,()=>{$("directory").close();focusStar(model);});
    item.style.setProperty("--tint",categories[model.group].css);
    item.append(element("i"),element("span","",model.name));
    return item;
  });
  $("results").replaceChildren(...(cards.length?cards:[element("p","","没有匹配的恒星。")]));
  $("categories").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.group===state.queryCategory)));
}
for(const [id,category] of [["all",{label:"全部"}],...Object.entries(categories)]){
  const item=action("",category.label,()=>{state.queryCategory=id;refreshDirectory();});
  item.dataset.group=id;
  $("categories").append(item);
}
function openDirectory(){
  if($("directory").open)return;
  $("query").value="";
  state.queryCategory="all";
  refreshDirectory();
  $("directory").showModal();
  $("query").focus();
}
$("query").addEventListener("input",refreshDirectory);
$("query").addEventListener("keydown",event=>{
  if(event.key==="Enter")$("results").querySelector("button")?.click();
  if(event.key==="ArrowDown"){$("results").querySelector("button")?.focus();event.preventDefault();}
});
for(const modal of document.querySelectorAll("dialog")){
  modal.querySelector("[data-close]").onclick=()=>modal.close();
  modal.addEventListener("click",event=>{
    if(event.target!==modal)return;
    const box=modal.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)modal.close();
  });
}

$("home").onclick=focusGalaxy;
$("reset-view").onclick=()=>{state.yaw=0;state.pitch=0;focusGalaxy();};
$("launch").onclick=()=>focusStar(list[0]);
$("open-index").onclick=openDirectory;
$("pull-in").onclick=forward;
$("pull-out").onclick=up;
$("motion").onclick=()=>setMotion(!state.motion);
motionQuery.addEventListener("change",e=>setMotion(!e.matches));

let zoomOut=0,lastOutward=0;
$("flight").addEventListener("wheel",event=>{
  const scrollable=event.target.closest(".reading,.comparison");
  if(scrollable&&scrollable.scrollHeight>scrollable.clientHeight+1){
    const atBottom=scrollable.scrollTop+scrollable.clientHeight>=scrollable.scrollHeight-1;
    if(!state.pairOpen||event.deltaY<=0||!atBottom)return;
  }
  event.preventDefault();
  const pixels=event.deltaY*(event.deltaMode===1?17:event.deltaMode===2?180:1);
  if(state.pairOpen){
    const now=performance.now();
    zoomOut=pixels>0?pixels+(now-lastOutward<180?zoomOut:0):0;
    lastOutward=now;
    if(zoomOut>=12){
      zoomOut=0;
      closeComparison();
    }
    return;
  }
  adjust(clamp(-pixels*.00195,-.38,.38));
},{passive:false});

canvas.addEventListener("pointerdown",e=>{
  if(state.pairOpen)return;
  if(e.pointerType==="mouse"&&e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  state.suppress=false;
  canvas.classList.add("dragging");
});
canvas.addEventListener("pointermove",e=>{
  const previous=state.pointers.get(e.pointerId);
  if(!previous)return;
  const others=[...state.pointers.entries()].filter(([id])=>id!==e.pointerId);
  const next={x:e.clientX,y:e.clientY};
  state.pointers.set(e.pointerId,next);
  if(others.length){
    const p=others[0][1];
    const old=Math.hypot(previous.x-p.x,previous.y-p.y);
    const current=Math.hypot(next.x-p.x,next.y-p.y);
    if(old>5&&current>5) adjust(Math.log(current/old)*1.35);
  }else{
    const dx=next.x-previous.x,dy=next.y-previous.y;
    state.yaw-=dx*.0047;
    state.pitch=clamp(state.pitch+dy*.0039,-1.28,.71);
    if(Math.abs(dx)+Math.abs(dy)>3)state.suppress=true;
  }
});
for(const event of ["pointerup","pointercancel","lostpointercapture"]){
  canvas.addEventListener(event,e=>{
    state.pointers.delete(e.pointerId);
    if(!state.pointers.size)canvas.classList.remove("dragging");
    setTimeout(()=>{state.suppress=false;},0);
  });
}
window.addEventListener("keydown",event=>{
  if (document.querySelector("dialog[open]")||event.target?.matches("input,textarea"))return;
  if (event.key==="/"){event.preventDefault();openDirectory();}
  if (event.key==="Escape")up();
  if (event.key==="+"||event.key==="=")forward();
  if (event.key==="-")up();
});
// Open a shared comparison directly. Unparameterized visits still start at the galaxy.
function updateComparisonLink(id){
  if(!/^https?:$/.test(location.protocol))return;
  const url=new URL(location.href);
  if(url.searchParams.get("compare")===id)return;
  if(id)url.searchParams.set("compare",id);
  else url.searchParams.delete("compare");
  history.replaceState(null,"",url);
}
function openLinkedComparison(){
  const id=new URLSearchParams(location.search).get("compare");
  const model=list.find(m=>m.id===id&&pairs[m.id]);
  if(!model)return;
  state.model=model;
  state.stage=state.target=state.pairBlend=1;
  openComparison();
}
openLinkedComparison();
requestAnimationFrame(frame);
