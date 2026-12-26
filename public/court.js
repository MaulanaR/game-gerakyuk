const tau=Math.PI*2
const clamp=n=>Math.max(0,Math.min(1,n))
export function court(canvas,kind,player){
 const c=canvas.getContext('2d',{alpha:false})
 const ratio=Math.min(canvas.closest('.light')?1:1.35,1050/canvas.clientWidth,850/canvas.clientHeight)
 const w=canvas.width=canvas.clientWidth*ratio,h=canvas.height=canvas.clientHeight*ratio
 const scale=Math.min(w/560,h/650),W=w/scale,H=h/scale
 const rope=kind==='rope',basket=kind==='basket',bad=kind==='badminton'
 const ink='#192b50',white='#fffdf3',fur=basket?'#ab5528':white,limb=bad?ink:fur
 const team=player?'#f0537f':rope?'#9655eb':basket?'#2374ee':'#00ac88'
 const sky=rope?'#a799ff':basket?'#ff9768':'#55c5ff',ground=rope?'#dfadf7':basket?'#ef9654':'#38c898'
 function oval(x,y,a,b,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill()
 }
 function line(x,y,a,b,color,size=3){
  c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function box(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function text(msg,x,y,size,color=ink){
  c.font='700 '+size+'px Fredoka, sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(msg,x,y)
 }
 function ball(x,y,r){
  oval(x,y,r+2,r+2,'#743216');oval(x,y,r,r,'#ff7826');oval(x-3,y-5,r*.74,r*.62,'#ff9c35')
  line(x-r,y,x+r,y,'#823011',2);line(x,y-r,x,y+r,'#823011',2)
  for(const d of [-1,1]){
   c.beginPath();c.moveTo(x+d*r*.72,y-r*.7);c.quadraticCurveTo(x+d*r*.1,y,x+d*r*.72,y+r*.7);c.stroke()
  }
 }
 function racket(x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  line(0,0,0,-62,ink,7)
  oval(0,-79,25,32,'#215ce2');oval(0,-79,20,27,'#ecffff')
  for(let i=-12;i<=12;i+=6){
   line(i,-99,i,-59,'#8cb6e3',1.5);line(-16,i-79,16,i-79,'#8cb6e3',1.5)
  }
  c.restore()
 }
 function mascot(x,y,s,action,back=false,tilt=0,grip=null){
  c.save();c.translate(x,y);c.scale(s,s)
  if(tilt){c.translate(-20*tilt,-36);c.rotate(tilt*1.49);c.translate(0,36)}
  for(const d of [-1,1]){
   oval(d*14,-16,10,16,limb);oval(d*17,-6,15,8,'#ed3546');oval(d*17,-3,15,4,white)
   if(grip&&(grip.side===d||grip.both))continue
   const handY=-44-(rope?tilt*(d>0?24:12):action*23)
   line(d*16,-45,d*43,handY,limb,15);oval(d*43,handY,10,10,limb)
   if(bad&&d===1)racket(43,handY,(back?.85:.95)-action*1.14)
  }
  oval(0,-40,26,28,team);oval(0,-62,15,5,ink);text(player?'2':'1',0,-30,25,white)
  // The head moves with the shirt, keeping a narrow strip of clear space.
  c.translate(0,8)
  for(const d of [-1,1]){
   oval(d*26,-133,rope?11:14,rope?33:14,limb,d*.24)
   oval(d*26,-133,rope?5:8,rope?25:8,'#ffadab',d*.24)
  }
  oval(0,-110,41,31,fur)
  if(!back){
   for(const d of [-1,1]){
    if(bad)oval(d*16,-111,12,14,ink,d*-.4)
    if(tilt>.6){line(d*16-5,-114,d*16+4,-111,ink,3);line(d*16+4,-111,d*16-5,-107,ink,3)}
    else{oval(d*16,-111,6,8,ink);oval(d*16-2,-114,2.5,3,white)}
    oval(d*25,-98,6,3,'#ff928d')
   }
   oval(0,-98,13,9,basket?'#ffd092':white);oval(0,-102,5,3,ink)
   oval(0,-95,5,3,'#b83f46')
  }
  c.restore()
 }
 function scenery(){
  const grad=c.createLinearGradient(0,0,0,320);grad.addColorStop(0,sky);grad.addColorStop(1,'#fff7d7')
  box(-W/2,0,W,H,grad)
  oval(-W*.29,163,46,46,'#fff3a9')
  for(let i=-6;i<=6;i++){
   let x=i*W/10
   for(let k=-1;k<=1;k++)oval(x*2+k*27,142+Math.cos(i*11)*36+Math.abs(k)*9,32,19,'#ffffffb0')
   oval(x,325,W*.13,110+Math.cos(i*4)*51,rope?'#ab83db':basket?'#e8817c':'#48b99b')
  }
  for(let i=-13;i<=13;i++){
   const x=i*W/24
   oval(x,317,W*.053,47+Math.sin(i*14)*16,rope?'#865fb0':basket?'#bc5071':'#148b7c')
   
  }
  for(let i=-12;i<=12;i++)oval(i*W/24,322,W*.037,23+Math.cos(i*5)*13,rope?'#d9a1ee':basket?'#ee854c':'#92d644')
  box(-W/2,323,W,H,ground)
  for(let i=0;i<18;i++)box(-W/2,323+i*25,W,12,'#ffffff0d')
  for(let d of [-1,1])line(145*d,335,d*322,610,white,4)
  for(let y of [335,428,573])line(-150-(y-335)*.65,y,150+(y-335)*.65,y,white,4)
  if(bad){
   mascot(0,351,.64,0,false)
   box(-234,320,468,62,'#18476566')
   for(let i=-232;i<=232;i+=10)line(i,320,i,382,'#e1efffaa',1)
   for(let i=321;i<=382;i+=10)line(-234,i,234,i,'#e1efffaa',1)
   line(-234,320,234,320,white,6)
   for(let d of [-1,1])line(d*234,313,d*234,402,ink,8)
  }
 }
 c.scale(scale,scale);c.translate(W/2,0);c.lineCap='round'
 box(-W/2,0,W,H,sky)
 const top=(H-650)*.52
 c.translate(0,top);scenery()
 const bg=document.createElement('canvas');bg.width=w;bg.height=h;bg.getContext('2d').drawImage(canvas,0,0)
 return (p,n,t,lane,radius,label,time,period)=>{
  c.drawImage(bg,-W/2,-top,W,H)
  const x=p.x*157,tx=lane*157,played=p.attempt===n,ok=p.hit===n,elapsed=time-p.action
  const pulse=Math.sin(Math.PI*clamp(elapsed/.57))
  const age=time-p.trip
  const falling=rope&&age<.65
  if(!rope)for(let d=-1;d<=1;d++){
   oval(d*157,532,62,15,d===lane?'#ffdf38':'#ffffff44')
   if(d===lane)oval(d*157,532,52,10,ground)
  }
  if(basket){
   line(tx,244,tx,337,ink,12)
   box(tx-58,190,116,75,ink);box(tx-53,195,106,65,white)
   box(tx-25,214,50,36,'#fa5040');box(tx-21,218,42,28,white)
   for(let j=-3;j<=3;j++){
    line(tx+j*10,248,tx+j*6,290,white,2);line(tx+j*10,248,tx-j*6,290,white,2)
   }
   line(tx-32,248,tx+32,248,'#e63925',7)
  }
  if(falling){
   const f=clamp(age/.29),rise=clamp((age-.39)/.26)
   const tilt=f*f*(1-rise*rise*(3-2*rise))
   const impact=age-.29
   const bounce=impact>=0?Math.sin(Math.PI*clamp(impact/.13))*7:0
   const lift=Math.sin(Math.PI*f)*15+bounce
   oval(x+12*tilt,531,45+45*tilt,10,'#10294750')
   c.strokeStyle='#ec3a81';c.lineWidth=7;c.beginPath()
   c.moveTo(-55,487+tilt*23);c.quadraticCurveTo(-150,555,-38,531)
   c.quadraticCurveTo(40,533,74,505+tilt*22);c.stroke()
   mascot(x,530-lift,1,0,false,tilt)
   if(impact>=0&&impact<.28){
    c.save();const a=impact/.28;c.globalAlpha=1-a
    for(let k=0;k<9;k++)oval(21+(k-4)*(15+14*a),528-(12+k%3*15)*Math.sin(a*3),5+8*a,4+6*a,white)
    c.restore()
   }
   return
  }
  oval(x,531,45,10,'#10294750')
  const jump=rope?Math.sin(Math.PI*clamp(elapsed/(period*.49)))*78:0
  const angle=(t-.87)*tau
  function drawRope(){
   c.strokeStyle='#ff397c';c.lineWidth=7;c.beginPath();c.moveTo(-43,486-jump)
   const y=486+Math.cos(angle)*51-Math.max(0,-Math.cos(angle))*140
   c.bezierCurveTo(-182,y,-102,y,0,y);c.bezierCurveTo(102,y,182,y,43,486-jump);c.stroke()
  }
  if(rope&&t<.37)drawRope()
  const grip=p.grip,release=p.release
  mascot(x,530-jump,1,pulse,!rope,0,grip)
  if(grip){
   for(const s of [-1,1])if(grip.both||s===grip.side){
    const hx=x+grip.x*57+(basket?s*11:0),hy=530-grip.y*57
    line(x+s*16,485,hx,hy,limb,14);oval(hx,hy,9,10,limb)
    if(bad)racket(hx,hy,grip.tilt)
   }
  }
  if(rope&&t>=.37)drawRope()
  if(basket){
   const f=played?clamp((elapsed-(release ? .08 : 0))/(period*.18)):0
   const goal=ok?tx:p.shot*157+(p.shot===lane?76:0)
   const hand=played&&f>0?release:grip
   const startX=hand?(played?hand.origin*157:x)+hand.x*57:(played?p.shot*157:x)+46
   const startY=hand?530-hand.y*57:475
   const bx=startX*(1-f)+goal*f
   if(f<1||!played)ball(bx,startY*(1-f)+260*f-550*f*(1-f),23-7*f)
   else if(elapsed/period<.32)ball(goal,262+(elapsed/period-.18)*870,16)
  }
  if(bad){
   const incoming=clamp(t/.67),outgoing=clamp(elapsed/(period*.2))
   const f=ok?1-outgoing:incoming
   const hand=played?release:grip
   const impact=hand?hand.x*57+79*Math.sin(hand.tilt):60
   const depth=hand?271-hand.y*57-79*Math.cos(hand.tilt):132
   const bx=(tx+impact)*f,by=259+depth*f-420*f*(1-f)+(ok?0:Math.max(0,t-.68)*610)
   if(!ok||outgoing<1){
    c.save();c.translate(bx,by);c.rotate((ok?Math.PI:0)-lane*.32)
    for(let k=-2;k<=2;k++)line(0,0,k*7,-28,white,7)
    line(-11,-19,11,-19,'#a0b5d1',3);oval(0,0,10,9,ink);oval(0,2,8,6,'#ffec59');c.restore()
   }
  }
 }
}
