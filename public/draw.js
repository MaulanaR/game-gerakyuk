// Artwork in local coordinates. Static scenery is painted once per resize.
function oval(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function poly(c,color,...a){
 c.fillStyle=color;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.fill()
}
function sprite(w,h,paint){
 const b=document.createElement('canvas');b.width=w;b.height=h;paint(b.getContext('2d'));return b
}
const tree=sprite(240,320,c=>{
 poly(c,'#854727',101,320,138,320,124,94,106,99)
 for(let i=0;i<9;i++)rect(c,108,130+i*21,16,13,'#cf793b')
 for(let i=0;i<9;i++){
  c.save();c.translate(116,97);c.rotate(i*.71)
  c.fillStyle=i%2?'#33ad52':'#63cf36';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(36,-60,114,15);c.quadraticCurveTo(45,8,0,0);c.fill()
  poly(c,'#198a46',0,0,52,-6,114,15,45,21);c.restore()
 }
 for(let i=0;i<3;i++)oval(c,101+i*18,109+i%2*15,12,14,'#9a512c')
})
const coin=sprite(90,90,c=>{
 oval(c,45,47,44,43,'#d76e01');oval(c,45,43,43,42,'#ffed63');oval(c,45,43,36,35,'#ffac00')
 c.translate(45,43);let a=[];for(let i=0;i<10;i++){let r=i%2?15:30;a.push(Math.sin(i*.628)*r,-Math.cos(i*.628)*r)}poly(c,'#fff788',...a)
})
function runner(c,t,j,p){
 const s=Math.sin(t*18),coat=p?'#8245d9':'#00afbc',dark='#562817'
 c.translate(0,-Math.abs(s)*4-j*92)
 for(const d of [-1,1]){
  const stride=j?d:s*d
  oval(c,d*14,-23-stride*7,10,18,'#3d4261')
  oval(c,d*15,-12-stride*8,12,12,'#e73731')
  oval(c,d*15,-9-stride*8,11,6,'#fff6e5')
  oval(c,d*32,-44+stride*8,11,16,coat,-d*.45)
  oval(c,d*37,-34+stride*8,9,10,'#ff9722')
 }
 oval(c,0,-45,29,30,coat)
 c.lineWidth=10;c.lineCap='round'
 for(let i=0;i<14;i++){
  c.strokeStyle=i%4<2?'#ff9418':dark;c.beginPath()
  for(let k=i;k<=i+1;k++)c.lineTo(k*3.4,-33+Math.sin(k*.28)*13-k*1.35+s*k*.55)
  c.stroke()
 }
 oval(c,0,-60,32,12,p?'#b882ff':'#34e3de')
 c.translate(0,-21);for(const d of [-1,1]){
  oval(c,d*31,-111,16,16,dark);oval(c,d*31,-110,11,11,'#ffaf36')
 }
 oval(c,0,-90,44,33,'#ed7516');oval(c,0,-94,43,30,'#ff9d1c')
 for(const d of [-1,1]){
  poly(c,dark,d*42,-101,d*44,-89,d*21,-94)
  poly(c,dark,d*42,-84,d*37,-76,d*19,-84)
  poly(c,dark,d*20,-121,d*13,-123,d*13,-107)
 }
 poly(c,dark,-6,-124,6,-124,0,-100)
}
function backdrop(w,h){
 return sprite(w,h,c=>{
  const grad=c.createLinearGradient(0,0,0,h*.32);grad.addColorStop(0,'#36c8ff');grad.addColorStop(1,'#fffede');rect(c,0,0,w,h,grad)
  for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)oval(c,w*(.1+i*.22)+k*h*.06,h*(.09+i%2*.07)+Math.abs(k)*h*.02,Math.min(w*.1,h*.075),h*.04,'#fff')
  for(let n=0;n<3;n++)for(let i=0;i<12;i++)oval(c,i*w/11,h*.32,Math.max(w*.12,h*.045),h*(.11+.055*Math.cos(i*5+n)-n*.025),['#6fced0','#3bbc80','#91db40'][n])
  rect(c,0,h*.29,w,h,'#8cd43d')
 })
}
function vehicle(c,paint,boost){
 function box(x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath()
  if(c.roundRect)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
  c.fill()
 }
 oval(c,0,-4,58,11,'#14193466')
 for(const d of [-1,1])box(d*42-11,-31,22,34,5,'#152037')
 box(-43,-72,86,52,20,paint)
 box(-35,-68,70,34,13,'#193350')
 poly(c,'#5b8aa9',-27,-64,26,-64,10,-49,-31,-46)
 box(-55,-47,110,40,11,paint)
 box(-49,-17,98,12,5,'#263449')
 box(-11,-44,22,25,2,'#fff5ce')
 for(const d of [-1,1]){
  box(d*32-15,-38,30,13,6,'#89182d')
  box(d*32-11,-35,22,7,4,'#ffb193')
  box(d*30-5,-55,10,10,2,'#1d2640')
  oval(c,d*31,-10,7,5,'#758296')
  if(boost)poly(c,'#53eeff',d*31-7,-9,d*31+7,-9,d*31,29)
 }
 box(-53,-60,106,9,4,'#202949')
 box(-53,-60,106,4,2,paint)
}
export function renderer(canvas,car=false){
 const c=canvas.getContext('2d',{alpha:false})
 let w,h,bg
 const resize=()=>{
  const ratio=Math.min(canvas.closest('.light')?1:1.35,1000/canvas.clientWidth,850/canvas.clientHeight)
  w=canvas.width=Math.max(1,canvas.clientWidth*ratio);h=canvas.height=Math.max(1,canvas.clientHeight*ratio);bg=backdrop(w,h)
 }
 resize()
 return {resize,paint(player,items,time,speed,index){
  const center=w/2,gap=Math.min(w*.293,h*.37),unit=Math.min(gap/126,h/590)
  const y=z=>h*(.285+.52*z),x=(lane,z)=>center+lane*gap*z
  c.drawImage(bg,0,0)
  function strip(l,r,a,b,col){poly(c,col,x(l,a),y(a),x(r,a),y(a),x(r,b),y(b),x(l,b),y(b))}
  const dist=time*speed
  if(car){
   strip(-1.65,1.65,0,1.4,'#fff8e1')
   strip(-1.52,1.52,0,1.4,'#515f78')
   for(let i=24;i>=-1;i--){
    const z=1/(1+(i*2-dist%2)*.113)
    for(const d of [-1,1]){
     strip(d*.5-.022,d*.5+.022,z,z+.115*z*z,'#fff')
     strip(d*1.52,d*1.65,z,z+.115*z*z,'#f34336')
    }
   }
  }else{
  strip(-1.63,1.63,0,1.4,'#e9ab6b')
  strip(-1.5,1.5,0,1.4,'#a56441')
  for(let i=36;i>=-2;i--){
   const z=1/(1+(i-dist%1)*.113)
   strip(-1.5,1.5,z,z+.052*z*z,i%2?'#d99050':'#db9658')
  }
  for(let l=-1;l<=1;l++)for(let d of [-.32,.32]){
   strip(l+d-.05,l+d+.05,0,1.4,'#604639')
   strip(l+d-.035,l+d+.035,0,1.4,'#9da6bd')
   strip(l+d-.03,l+d,0,1.4,'#fcf9ec')
  }
  }
  for(let i=10;i>=0;i--){
   const z=1/(1+(i*5-dist%5)*.113)
   for(const d of [-1,1]){
    const a=x(2.06*d,z),b=y(z),r=Math.min(h*.56,gap*1.76)*z
    c.drawImage(tree,a-r*.375,b-r,r*.75,r)
    oval(c,a,b,r*.24,r*.07,'#46aa37')
    for(let k=-1;k<=1;k++)oval(c,a+r*k*.12,b-r*.05,r*.055,r*.09,'#acdf29',k*.54)
   }
  }
  function tiger(){
   c.save();c.translate(x(player.x,1),y(1));c.scale(unit,unit)
   oval(c,0,0,42,10,'#4a241d73')
   if(player.hit>0&&Math.floor(time*10)%2)c.globalAlpha=.45
   if(car){
    const ratio=gap/(150*unit)
    c.scale(ratio,ratio);c.rotate((player.lane-player.x)*.13)
    vehicle(c,index?'#008aff':'#fa4137',player.boost>0)
   }else runner(c,time,player.height,index)
   c.restore()
  }
  let drawn=false
  for(let i=items.length-1;i>=0;i--){
   const a=items[i],distance=(a.t-time)*speed
   if(distance>46||distance< -2.6||a.taken)continue
   if(distance<0&&!drawn){tiger();drawn=true}
   const z=1/(1+distance*.113),u=gap*z/120
   c.save();c.translate(x(a.l,z),y(z));c.scale(u,u)
   oval(c,0,0,38,7,'#50231350')
   if(a.type==='coin'){
    const r=16+Math.abs(Math.cos(time*4+a.t))*8;c.drawImage(coin,-r,-61,2*r,48)
   }else if(car){vehicle(c,a.l===0?'#ffab24':a.l<0?'#ab70eb':'#25ba91',false)}else if(a.type==='wall'){
    for(let n=0;n<2;n++){
     let b=-82*(n+1);rect(c,-47,b,94,83,'#773817');rect(c,-42,b+5,84,73,'#f5ad50');rect(c,-34,b+13,68,57,'#af5429')
     for(const d of [-1,1])poly(c,'#ec9239',-39*d,b+9,-25*d,b+9,39*d,b+73,25*d,b+73)
    }
   }else{
    for(const d of [-40,32])rect(c,d,-56,9,56,'#443647')
    rect(c,-52,-57,104,37,'#ae3024');rect(c,-52,-57,104,32,'#ff4931')
    for(let k=-49;k<40;k+=26)poly(c,'white',k,-25,k+12,-25,k+24,-57,k+12,-57)
   }
   c.restore()
  }
  if(!drawn)tiger()
 }}
}


