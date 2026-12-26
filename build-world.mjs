// Original flat-shaded mesh kit. Run node build-world.mjs to regenerate the GLB.
import {writeFileSync} from 'node:fs'
const gltf={asset:{version:'2.0',generator:'GerakYuk mesh kit'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}]}
const parts=[]
let offset=0,vertices,indices,map
const pi=Math.PI,cos=Math.cos,sin=Math.sin
function view(bytes,target,stride){
 const id=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target,byteStride:stride})-1
 const pad=(4-bytes.length%4)%4
 parts.push(bytes,Buffer.alloc(pad));offset+=bytes.length+pad
 return id
}
function mesh(name,build){
 vertices=[];indices=[];map=new Map()
 build()
 const v=Buffer.alloc(vertices.length*16),min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
 vertices.forEach(([point,rgb],i)=>{
  point.forEach((x,j)=>{
   v.writeFloatLE(x,i*16+j*4)
   const f=Math.fround(x)
   min[j]=Math.min(min[j],f);max[j]=Math.max(max[j],f)
   v[i*16+12+j]=Math.round(rgb[j]**2/255)
  })
  v[i*16+15]=255
 })
 if(vertices.length>65535)throw Error(name)
 const bufferView=view(v,34962,16),count=vertices.length
 const POSITION=gltf.accessors.push({bufferView,componentType:5126,count,type:'VEC3',min,max})-1
 const COLOR_0=gltf.accessors.push({bufferView,byteOffset:12,componentType:5121,normalized:true,count,type:'VEC4'})-1
 const index=gltf.accessors.push({bufferView:view(Buffer.from(new Uint16Array(indices).buffer),34963),componentType:5123,count:indices.length,type:'SCALAR'})-1
 const mesh=gltf.meshes.push({name,primitives:[{attributes:{POSITION,COLOR_0},indices:index,material:0}]})-1
 gltf.nodes.push({name,mesh,translation:[(mesh%6)*18,0,Math.floor(mesh/6)*18]})
 gltf.scenes[0].nodes.push(mesh)
}
function face(color,points,shade=1){
 const rgb=[0,2,4].map(i=>Math.min(255,Math.round(parseInt(color.slice(i,i+2),16)*shade)))
 const ids=points.map(p=>{
  const key=p.join(',')+':'+rgb
  if(!map.has(key))map.set(key,vertices.push([p,rgb])-1)
  return map.get(key)
 })
 for(let i=2;i<ids.length;i++)indices.push(ids[0],ids[i-1],ids[i])
}
function loft(c,a,b){
 for(let i=0;i<a.length;i++){
  const j=(i+1)%a.length,dx=a[j][0]-a[i][0],dz=a[j][2]-a[i][2]
  face(c,[a[i],b[i],b[j],a[j]],.83+.16*(dz-dx)/(Math.hypot(dx,dz)||1))
 }
 face(c,b,1.1);face(c,a,.68)
}
function ring(x,y,z,w,d,cut=0){
 const a=w/2,b=d/2,t=Math.min(cut,a*.95,b*.95)
 return (cut?[[-a+t,-b],[a-t,-b],[a,-b+t],[a,b-t],[a-t,b],[-a+t,b],[-a,b-t],[-a,-b+t]]:[[-a,-b],[a,-b],[a,b],[-a,b]]).map(([u,v])=>[x+u,y,z+v])
}
function box(c,x,y,z,w,h,d,cut=0,top=1,dz=0){
 loft(c,ring(x,y-h/2,z,w,d,cut),ring(x,y+h/2,z+dz,w*top,d*top,cut*top))
}
function circle(x,y,z,r,n=7,rz=r,phase=0){
 return Array.from({length:n},(_,i)=>[x+cos(i*2*pi/n+phase)*r,y,z+sin(i*2*pi/n+phase)*rz])
}
function cone(c,x,y,z,r,h,t=0,n=7){
 const a=circle(x,y,z,r,n)
 if(t)loft(c,a,circle(x,y+h,z,t,n))
 else a.forEach((p,i)=>face(c,[p,[x,y+h,z],a[(i+1)%n]],.86-.16*cos((i+.5)*2*pi/n)))
}
function stone(c,x,y,z,r,h,n=7){
 const a=circle(x,y-h*.41,z,r*.65,n),b=circle(x,y,z,r,n,r,.31),d=circle(x,y+h*.42,z,r*.59,n)
 loft(c,a,b);loft(c,b,d)
}
function plane(c,x,y,z,w,d){face(c,ring(x,y,z,w,d))}
function beam(c,x,y,z,X,Y,Z,r){
 const len=Math.hypot(X-x,Y-y)||1,u=(Y-y)*r/len,v=(x-X)*r/len
 const cross=(a,b,d)=>[[a-u,b-v,d-r],[a+u,b+v,d-r],[a+u,b+v,d+r],[a-u,b-v,d+r]]
 loft(c,cross(x,y,z),cross(X,Y,Z))
}
const sides=[-1,1],white='fff8dd',dark='233045',black='182132',red='ff4134',gold='ffb41e',cyan='15cce8'
const sports=process.argv.includes('--arena')
if(sports){
 const {arena}=await import('./build-arena.mjs')
 arena({mesh,box,stone,beam,cone,plane,circle,face,sides,pi})
}else{
mesh('shadow',()=>face('363348',circle(0,0,0,1,12,.74)))
mesh('coin',()=>{
 const rim=(r,z)=>circle(0,0,0,r,12).map(([x,_,y])=>[x,y,z])
 loft('f39916',rim(.415,-.065),rim(.415,.065))
 for(const s of sides){
  face('ffda26',rim(.4,.071*s))
  face('ffad13',rim(.315,.078*s))
  const points=Array.from({length:10},(_,i)=>{
   const r=i%2?.13:.27;return [r*sin(i*pi/5),r*cos(i*pi/5),s*.09]
  })
  points.forEach((p,i)=>face('fff69b',[[0,0,s*.09],p,points[(i+1)%10]]))
 }
})
mesh('bar',()=>{
 for(const s of sides){
  box(dark,s*.91,.45,0,.14,.9,.18)
  box('f59323',s*.91,.1,0,.38,.2,.52)
 }
 box(red,0,.81,0,2.3,.63,.25,.04)
 for(let i=-2;i<=2;i++){
  const x=i*.42
  face(white,[[x-.22,.52,.13],[x,.52,.13],[x+.22,1.1,.13],[x,1.1,.13]])
 }
})
mesh('wall',()=>{
 for(let i=0;i<2;i++){
  const y=.74+i*1.48
  box('a9562e',0,y,0,2.14,1.46,1.68,.1)
  for(const s of sides){
   box('ffc464',s*1,y,.87,.15,1.46,.12)
   box('ef9743',0,y+s*.65,.88,2,.16,.13)
   beam('ffb449',s*.84,y-.54,.94,-s*.84,y+.54,.94,.075)
  }
 }
})
// Separate animated parts, with open space between jacket and helmet.
for(const [id,c,trim] of [['sun','ff6630','ffc832'],['sea','1686ed','36e6e0']]){
 mesh(id+'Body',()=>{
  box(c,0,1.07,0,.64,.7,.44,.105,1.15)
  box(dark,0,.75,0,.6,.2,.41,.07)
  for(const s of sides)box(dark,s*.22,1.15,.25,.09,.49,.095)
  box('155879',0,1.08,.34,.54,.54,.24,.08)
  box('1ac5bc',0,1.18,.46,.48,.26,.1,.04)
  box(trim,0,1.05,.52,.13,.095,.04)
  box('0b7999',0,.94,.465,.41,.13,.07)
 })
 mesh(id+'Head',()=>{
  box('bd6f45',0,1.74,0,.61,.42,.54,.12,1.1)
  box('462837',0,1.81,.06,.68,.34,.57,.12)
  box(c,0,2,0,.8,.22,.73,.16,.85)
  box(trim,0,2.14,0,.68,.09,.61,.15,.55)
  box(trim,0,1.91,-.37,.72,.075,.44,.1)
  box(trim,0,1.96,.364,.33,.08,.032)
  for(const s of sides)box('f79a60',s*.34,1.72,0,.08,.15,.11)
 })
 mesh(id+'Arm',()=>{
  box(c,0,-.16,0,.245,.37,.31,.045,.94)
  box(trim,0,-.34,0,.25,.08,.3)
  box('ffae76',0,-.49,-.06,.19,.26,.2,.035,1,.06)
  box(white,0,-.6,-.15,.215,.19,.245,.04)
 })
 mesh(id+'Leg',()=>{
  box('303b65',0,-.3,0,.26,.56,.32,.055,1.1)
  box(white,0,-.576,0,.245,.12,.27)
  box(c,0,-.69,-.08,.31,.19,.49,.07)
  box(white,0,-.78,-.08,.325,.07,.52,.06)
 })
}

function tire(x,z){
 const side=(r,a)=>circle(0,0,0,r,10).map(([u,_,v])=>[a,.38+u,z+v])
 loft(black,side(.38,x-.17),side(.38,x+.17))
 face('95b6c9',side(.23,x+Math.sign(x)*.18))
 face(dark,side(.13,x+Math.sign(x)*.19))
}
for(const [id,c] of [['coral','fa3528'],['blue','168aff'],['taxi','ffb219'],['mint','10b895'],['plum','ae58de']]){
 const hero=id==='coral'||id==='blue'
 mesh(id,()=>{
  box(black,0,.31,0,1.98,.25,3.47,.22)
  box(c,0,.63,0,2.13,.55,3.6,.24,.97)
  box(c,0,.94,0,2.04,.13,3.4,.23,.9)
  box('204366',0,1.23,.02,1.82,.5,2.22,.16,.69,.06)
  box(c,0,1.49,.08,1.41,.105,1.43,.15,.95)
  box(dark,0,.73,1.78,1.95,.26,.095,.03)
  box(white,0,.46,1.816,.52,.16,.04)
  for(const s of sides){
   for(const z of [-1.09,1.09])tire(s*.93,z)
   box(black,s*.62,.275,1.756,.43,.16,.12)
   box('acbcc4',s*.62,.28,1.826,.26,.1,.08)
   box('fc243f',s*.698,.76,1.837,.52,.17,.05)
   box('ffb889',s*.695,.775,1.868,.39,.055,.02)
   box(c,s*1.05,1.07,-.54,.26,.155,.29,.04)
   box(white,s*.7,.715,-1.78,.47,.18,.08)
   if(hero){
    box(white,s*.175,1.552,.08,.195,.012,1.2)
    box(white,s*.175,1.012,1.31,.195,.012,.38)
    box(dark,s*.735,1.104,1.46,.09,.3,.13)
    box(c,s*.98,1.265,1.49,.075,.22,.46,.03)
   }
  }
  if(hero){
   box(dark,0,1.245,1.5,2,.095,.35,.055)
   box(c,0,1.3,1.51,1.97,.04,.34)
  }
 })
}
mesh('flame',()=>{
 for(const s of sides){
  for(const [r,d,c] of [[.14,1.08,'0bdeff'],[.095,.69,white]]){
   const x=s*.62
   face(c,[[x-r,.28,0],[x,.32,d],[x+r,.28,0],[x,.4,0]])
   face(c,[[x-r,.28,0],[x,.32,d],[x+r,.28,0]])
  }
 }
})
mesh('highway',()=>{
 plane('485970',0,0,0,8.96,12)
 for(const s of sides){
  plane('fdf1cf',s*4.61,.01,0,.54,12)
  plane(white,s*4.1,.01,0,.09,12)
  for(let i=0;i<4;i++){
   plane('ff5034',s*4.61,.02,-5.25+i*3,.54,1.5)
   plane('fff9ed',s*1.46,.012,-5.25+i*3,.115,1.55)
  }
 }
})
mesh('track',()=>{
 plane('ac683c',0,0,0,9.1,12)
 for(let k=0;k<12;k++)plane(k%2?'e09554':'edaa60',0,.01,k-5.5,9,.58)
 for(const x of [-2.92,0,2.92])for(const s of sides){
  const a=x+s*.91
  box('5a4451',a,.055,0,.24,.08,12)
  plane('dce6ed',a,.104,0,.17,12)
  plane('92a8bd',a+.056,.107,0,.065,12)
 }
})
mesh('palm',()=>{
 cone('a06136',0,0,0,.24,4.25,.139)
 for(let i=0;i<9;i++){
  const a=i*2.4,dx=sin(a),dz=cos(a),r=2.2+i%3*.35
  const p=[0,4.1,0],q=[dx*r,3.24+i%3*.39,dz*r],m=[dx*1.33,4.7,dz*1.33]
  for(const s of sides){
   const k=[m[0]+s*dz*.49,4.33,m[2]-s*dx*.49]
   face(s===1?'79c633':'38a55a',[p,k,m]);face(s===1?'57bc33':'248458',[m,k,q])
  }
 }
 for(const s of sides)stone('8e532e',s*.18,3.95,0,.22,.59,5)
})
mesh('pine',()=>{
 cone('7b4633',0,0,0,.28,1.3,.2,5)
 for(let i=0;i<3;i++)cone(['187559','1d9d5a','65c83f'][i],0,.86+i*1.04,0,1.54-.22*i,2.6,0,7)
})
mesh('meadow',()=>{
 for(const s of sides){
  box('e5b373',s*5,.74,0,.15,.15,12)
  box('b67645',s*5,.43,0,.13,.1,12)
  for(let j=0;j<3;j++){
   const z=j*4-5
   box('9f6032',s*5,.5,z,.18,1,.18)
   box(white,s*5,1,z,.2,.12,.2)
   stone(j%2?'70be2a':'4fab38',s*6,.32,z,1.05,1.4,6)
   for(let k=0;k<3;k++)cone(k===1?'ffb827':white,s*(4.67+.07*k),.14,z+k*.26,.12,.2,0,4)
  }
 }
})
mesh('seaside',()=>{
 for(const s of sides){
  box('c7d5d7',s*5.6,.64,0,.15,.19,12)
  for(let i=0;i<3;i++){
   const z=i*4-4
   box('fef9e0',s*5.6,.39,z,.24,.78,.24)
   box('ff7540',s*5.6,.81,z,.24,.17,.24)
   stone(i%2?'9fd339':'55b939',s*6.72,.2,z,1,1.3,6)
  }
 }
})
mesh('cabin',()=>{
 box('fff2bf',0,1.65,0,5.4,3.3,4)
 box('e94530',0,4.17,0,6.3,1.92,4.86,0,.35)
 box('914a33',0,1,2.01,1.1,2,.1)
 box('b25232',1.7,4.4,0,.63,2,.57)
 for(const x of [-1.62,1.62]){
  box(white,x,1.76,2.02,1.25,1.4,.18)
  box('257e9a',x,1.76,2.12,1,1.16,.05)
  box(white,x,1.76,2.16,.1,1.16,.06)
 }
})
mesh('light',()=>{
 for(let i=0;i<5;i++)cone(i%2?'ff5036':'fff5df',0,i*2,0,2.1-i*.19,2,1.91-i*.19,9)
 cone('1c4355',0,10,0,1.7,.34,1.7,9)
 cone('ffda4a',0,10.34,0,1,1.4,1,9)
 cone('ef4123',0,11.74,0,1.58,1.8,0,9)
 stone('8e9196',0,0,0,4.5,3)
})
mesh('mountain',()=>{
 cone('398a91',0,0,0,1,1,0,8)
 cone('defffa',0,.74,0,.27,.28,0,8)
})
mesh('hill',()=>stone('54b85d',0,0,0,1,1.9))
mesh('island',()=>stone('3aa99b',0,0,0,1,1.6))
mesh('cloud',()=>{
 stone('ffffff',0,0,0,1,1.52)
 stone('ffffff',-1,-.12,0,.74,1)
 stone('ffffff',1,-.14,0,.6,.85)
})
mesh('balloon',()=>{
 const a=circle(0,0,0,1,12),b=circle(0,-1.43,0,.31,12),d=circle(0,.72,0,.67,12)
 for(let i=0;i<12;i++){
  const j=(i+1)%12,c=i%2?'ff5d33':'fff4ce'
  face(c,[a[i],a[j],b[j],b[i]],.93);face(c,[a[i],a[j],d[j],d[i]])
 }
 face(red,d);box('8d5032',0,-1.79,0,.54,.43,.54)
})
mesh('flag',()=>{
 box(white,0,1.9,0,.105,3.8,.105)
 for(let i=0;i<3;i++)box([red,white,'ffad13'][i],0,3.5-i*.72,0,.62,.73,.135)
})
mesh('field',()=>plane('8cd244',0,0,0,2,2))
mesh('sand',()=>plane('ffda87',0,0,0,2,2))
mesh('seaWater',()=>plane('17c7d5',0,0,0,2,2))
mesh('shimmer',()=>plane('92eeec',0,0,0,2,2))
mesh('finish',()=>{
 for(const s of sides)box(dark,4.47*s,2.6,0,.24,5.2,.24)
 for(let j=0;j<2;j++)for(let k=-8;k<=8;k++)box((j+k)%2?white:black,k*.54,4.6+j*.54,0,.54,.54,.18)
})
}
gltf.buffers=[{byteLength:offset}]
const json=Buffer.from(JSON.stringify(gltf)),meta=Buffer.alloc((json.length+3)&~3,32)
json.copy(meta)
const u32=(...values)=>Buffer.from(new Uint32Array(values).buffer)
const glb=Buffer.concat([u32(0x46546c67,2,28+meta.length+offset,meta.length,0x4e4f534a),meta,u32(offset,0x004e4942),...parts])
writeFileSync(sports?'public/arena.glb':'public/valley.glb',glb)
console.log(gltf.meshes.length,'meshes,',glb.length,'bytes')
