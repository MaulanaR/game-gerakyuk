import {renderer as flat} from './draw.js?v=9'

// Small reader for the interleaved, indexed GLB produced by build-world.mjs.
let data
export async function load(url='./valley.glb?v=10'){
 const response=await fetch(url)
 if(!response.ok)throw Error('GLB unavailable')
 const file=await response.arrayBuffer(),dv=new DataView(file)
 if(dv.getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB')
 const length=dv.getUint32(12,true)
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,length)))
 const meshes={}
 for(const {name,primitives:[p]} of gltf.meshes){
  const pos=gltf.accessors[p.attributes.POSITION],indices=gltf.accessors[p.indices]
  meshes[name]={v:gltf.bufferViews[pos.bufferView].byteOffset,i:gltf.bufferViews[indices.bufferView].byteOffset,count:indices.count}
 }
 return {meshes,bytes:new Uint8Array(file,28+length)}
}
export function kit(){
 if(!data)data=load().catch(e=>{data=null;throw e})
 return data
}
const vertex=`
attribute vec3 point;
attribute vec4 color;
uniform vec4 view,loc,turn;
uniform vec3 size;
uniform vec2 roll;
uniform float flash;
varying lowp vec3 shade;
void main(){
 vec3 p=point*size;
 p.yz=mat2(turn.z,turn.w,-turn.w,turn.z)*p.yz;
 p.xz=mat2(turn.x,turn.y,-turn.y,turn.x)*p.xz;
 p.xy=mat2(roll.x,roll.y,-roll.y,roll.x)*p.xy;
 p+=loc.xyz;
 float depth=view.z-p.z;
 gl_Position=vec4((p.x-loc.w)*view.x,(p.y-view.w)*view.y+.49*depth,depth*1.004-.41,depth);
 vec3 lit=mix(sqrt(color.rgb),vec3(1.,.85,.7),flash);
 shade=mix(lit,vec3(.75,.91,1.),smoothstep(15.,110.,depth)*.79);
}`
const fragment=`
precision mediump float;
varying lowp vec3 shade;
void main(){gl_FragColor=vec4(shade,1.);}`
const skyVertex=`
attribute vec2 point;
varying vec2 at;
void main(){at=point;gl_Position=vec4(point,1.,1.);}`
const skyFrag=`
precision mediump float;
varying vec2 at;
uniform float ratio;
void main(){
 vec2 p=(at-vec2(.45,.76))*vec2(ratio,1.);
 float r=dot(p,p);
 vec3 sky=mix(vec3(.9,.97,1.),vec3(.13,.72,.99),smoothstep(.37,1.07,at.y));
 sky+=vec3(.32,.16,.05)*(1.-smoothstep(.0,.12,r));
 gl_FragColor=vec4(mix(sky,vec3(1.,.99,.78),1.-smoothstep(.0038,.0042,r)),1.);
}`
function program(gl,vs,fs,names){
 const id=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(type)
  gl.shaderSource(s,code);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(id,s);gl.deleteShader(s)
 }
 gl.bindAttribLocation(id,0,'point');gl.bindAttribLocation(id,1,'color')
 gl.linkProgram(id)
 if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id))
 const p={id}
 for(const name of names)p[name]=gl.getUniformLocation(id,name)
 return p
}
function upload(gl,target,bytes){
 const buffer=gl.createBuffer()
 gl.bindBuffer(target,buffer);gl.bufferData(target,bytes,gl.STATIC_DRAW)
 return buffer
}
export function create({meshes,bytes}){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,depth:true,stencil:false,powerPreference:'low-power'})
 if(!gl)throw Error('No WebGL')
 const model=program(gl,vertex,fragment,['view','loc','turn','size','flash','roll'])
 const sky=program(gl,skyVertex,skyFrag,['ratio'])
 const triangle=upload(gl,gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]))
 const geometry=upload(gl,gl.ARRAY_BUFFER,bytes)
 upload(gl,gl.ELEMENT_ARRAY_BUFFER,bytes)
 gl.enableVertexAttribArray(0)
 canvas.dataset.world='glb'
 const result={canvas,gl,draw,start(f,h){
  skybox(canvas.width,canvas.height)
  gl.uniform4f(model.view,2*f/canvas.width,2*f/canvas.height,9,h)
  gl.uniform1f(model.flash,0)
 }}
 let follow=0,previous,angle
 function draw(name,x,y,z,w=1,h=w,d=w,yaw=0,pitch=0,roll=0){
  if(angle!==roll){gl.uniform2f(model.roll,Math.cos(roll),Math.sin(roll));angle=roll}
  const m=meshes[name]
  if(previous!==m){
   gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,m.v)
   gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,16,m.v+12)
   previous=m
  }
  gl.uniform4f(model.loc,x,y,z,follow)
  gl.uniform3f(model.size,w,h,d)
  gl.uniform4f(model.turn,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch))
  gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,m.i)
 }
 function skybox(w,h){
  gl.viewport(0,0,w,h)
  gl.disable(gl.DEPTH_TEST)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.useProgram(sky.id)
  gl.bindBuffer(gl.ARRAY_BUFFER,triangle)
  gl.disableVertexAttribArray(1)
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  gl.uniform1f(sky.ratio,w/h)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.enable(gl.DEPTH_TEST)
  gl.useProgram(model.id)
  gl.bindBuffer(gl.ARRAY_BUFFER,geometry)
  gl.enableVertexAttribArray(1)
  previous=null
 }
 const sides=[-1,1]
 result.paint=(p,items,time,speed,i,car,duration)=>{
  const w=canvas.width,h=canvas.height,dist=time*speed,x=p.x*2.92
  const focal=Math.min(h*1.04,w*1.08),cam=Math.max(car?7.8:6.6,10.8*focal/w)
  const height=(car?.452:.525)*cam*h/focal
  follow=x*.18
  skybox(w,h)
  gl.uniform4f(model.view,2*focal/w,2*focal/h,cam,height)
  gl.uniform1f(model.flash,0)
  // Distant scenery stays anchored while the foreground moves past.
  for(let k=-4;k<=4;k++){
   const r=Math.abs(k)
   draw(car?'island':'mountain',k*18,-2,-75+(r%2)*6,15+r,car?13+r%3*6:14+r%3*4,13)
   if(k%2===0)draw('cloud',k*17+8,16+r%3*3,-58,6,3,4)
  }
  draw('balloon',-9,10+Math.sin(time*1.3)*.32,-34,1.36)
  if(car){
   draw('seaWater',0,-.44,-44,115,1,58)
   draw('sand',0,-.045,-39,8.4,1,50)
   for(let j=0;j<14;j++)draw('shimmer',(j%2?1:-1)*(10+j%5*3),-.41,5-j*3+dist%3,1.7,1,.18)
  }else draw('field',0,-.04,-44,110,1,58)
  for(let j=0;j<7;j++)draw(car?'highway':'track',0,0,dist%12-j*12)
  for(const side of sides){
   if(!car)for(let j=0;j<4;j++)draw('hill',side*(16+j%2*3),-.45,dist%18-j*18-8,10,7+j%2*4,13)
   const landmark=(dist+(side>0?0:27))%74-64
   draw(car?'light':'cabin',side*(car?14:10),0,landmark,car?.77:1)
   for(let k=0;k<8;k++){
    const z=dist%14-k*7+side*1.45
    if(z>6)continue
    if(car||Math.abs(z-landmark)>3.5)draw(car?'palm':'pine',side*(6.7+k%2*1.3),0,z,k%2?1.18:.92)
    if(!car&&Math.abs(z-3-landmark)>4.2)draw('pine',side*(10+k%2*2),0,z-3,k%2?1.2:1.65)
    if(car&&k%2)draw('flag',side*5.28,0,z-2)
   }
  }
  for(let j=0;j<5;j++)draw(car?'seaside':'meadow',0,0,dist%12-j*12)
  const goal=(time-duration)*speed
  if(goal>-60)draw('finish',0,0,goal)
  for(const item of items){
   const distance=(item.t-time)*speed
   if(distance>51)break
   // Align the bumpers and the runner's feet with the existing hit time.
   const z=-distance-(item.type==='coin'?0:car?3.21:item.type==='wall'?.95:.16)
   if(item.taken||z>3.1||item.collided)continue
   const a=item.l*2.92
   if(item.type==='coin'){
    draw('coin',a,1.05+Math.sin(time*3+item.t)*.09,z,1,1,1,Math.sin(time*3+item.t)*1.05)
   }else{
    draw('shadow',a,.12,z,1.29,1,car?2.38:1.5)
    if(car)draw(['plum','taxi','mint'][item.l+1],a,.07,z,.88)
    else draw(item.type,a,.13,z)
   }
  }
  draw('shadow',x,.125,0,car?1.2:.63,1,car?2.27:.76)
  const flash=p.hit>0&&Math.floor(time*10)%2
  if(flash)gl.uniform1f(model.flash,.56)
  if(car){
   const steer=(p.lane-p.x)*.24
   draw(i?'blue':'coral',x,.075,0,.93,.93,.93,steer)
   if(p.boost>0)draw('flame',x,.075,1.69,.93,.93,.7+.4*Math.sin(time*29))
  }else{
   const id=i?'sea':'sun',jump=p.height,run=Math.sin(time*(10+speed*.28))
   const y=.13+jump*1.61+Math.abs(run)*.096
   draw(id+'Body',x,y,0)
   // Keep the gap visible even from the steeper portrait camera.
   const lift=Math.max(0,(height-y-1.42)/cam*.46-.025)
   draw(id+'Head',x,y+lift,-.065)
   for(const s of sides){
    draw(id+'Leg',x+s*.164,y+.82,0,1,1,1,0,s*(jump*.79+(1-jump)*run*.86))
    draw(id+'Arm',x+s*.435,y+1.32,0,1,1,1,0,-s*(jump*1.32+(1-jump)*run*.98))
   }
  }
 }
 return result
}

// Reuse up to two contexts across retries and automatic level changes.
const pool=[]
export function renderer(original,car,duration,index){
 const pane=original.parentElement
 const light=!!pane.closest('.light')||matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4
 const budget=light?380000:930000
 let active=true,world,fallback,scale=1,lastDraw=-Infinity,slow=0,lastTick=0
 function resize(){
  if(fallback)fallback.resize()
  if(!world)return
  const c=world.canvas,w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight)
  const factor=scale*Math.min(light?1:1.3,Math.sqrt(budget/(w*h)))
  c.width=Math.round(w*factor)||1;c.height=Math.round(h*factor)||1
 }
 function detach(){
  if(!world)return
  world.canvas.removeEventListener('webglcontextlost',recover)
  world.canvas.replaceWith(original)
  world=null
 }
 function recover(){
  detach()
  pool[index]=null
  if(active&&!fallback)fallback=flat(original,car)
 }
 kit().then(assets=>{
  if(!active)return
  world=pool[index]??=create(assets)
  if(world.gl.isContextLost())return recover()
  fallback=null
  original.replaceWith(world.canvas)
  world.canvas.addEventListener('webglcontextlost',recover)
  resize()
 }).catch(e=>{if(active){console.warn('Mode ringan:',e.message);recover()}})
 return {
  resize,
  stop(){
   active=false
   world?.canvas.removeEventListener('webglcontextlost',recover)
  },
  paint(p,items,t,speed,i,now){
   if(!world){
    fallback??=flat(original,car)
    return fallback.paint(p,items,t,speed,i)
   }
   const elapsed=now-lastTick
   lastTick=now
   if(elapsed>45&&elapsed<1000)slow++
   else slow=Math.max(0,slow-1)
   if(slow>=12){
    slow=0
    if(scale>.65){scale*=.8;resize()}
    else if(elapsed>80){recover();return}
   }
   if(now-lastDraw<(light?31:14))return
   lastDraw=now
   world.paint(p,items,t,speed,i,car,duration)
  }
 }
}
