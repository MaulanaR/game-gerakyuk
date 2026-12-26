export function arena({mesh,box,stone,beam,cone,plane,circle,face,sides,pi}){
 const white='fff8e8',ink='202740',red='ff4831',lime='bdff39',gold='ffbe21'
 for(const panda of [true,false]){
  const fur=panda?white:'bf6c35',paw=panda?ink:'91482c'
  mesh(panda?'panda':'bear',()=>{
   stone(fur,0,1.61,0,.645,1.25,10)
   for(const s of sides){
    stone(paw,s*.455,2.01,0,.22,.52)
    stone('ff9486',s*.455,2.02,.157,.124,.29)
    if(panda)stone(ink,s*.244,1.68,.551,.176,.48)
    stone(ink,s*.238,1.68,.679,.086,.25)
    stone(white,s*.238-.023,1.727,.757,.034,.084,5)
    stone('ff9182',s*.397,1.52,.493,.092,.14)
   }
   stone(panda?white:'ffce8a',0,1.48,.636,.204,.34)
   stone(ink,0,1.55,.825,.079,.13)
   stone('aa3741',0,1.424,.834,.053,.093)
  })
  mesh(panda?'paw':'arm',()=>{box(paw,0,0,0,.24,.54,.25,.06);stone(paw,0,.265,0,.162,.36)})
 }
 for(const [id,c] of [['jade','00bfab'],['sky','3089ff'],['rose','ff5265']]){
  mesh(id,()=>{
   box(c,0,.68,0,.84,.56,.66,.16,.83)
   box(ink,0,.385,0,.76,.16,.55,.09)
   box(white,0,.49,.333,.53,.06,.03)
   box(gold,0,.712,.317,.21,.18,.06,.015)
  })
 }
 mesh('one',()=>{
  box(white,0,0,0,.065,.28,.025)
  box(white,-.04,.104,0,.09,.062,.025)
 })
 mesh('two',()=>{
  for(const y of [-.114,0,.114])box(white,0,y,0,.2,.055,.025)
  for(const s of sides)box(white,s*.073,s*.057,0,.055,.12,.025)
 })
 mesh('shoe',()=>{
  box(ink,0,.235,0,.226,.26,.27,.04)
  box(red,0,.126,.075,.325,.17,.47,.06)
  box(white,0,.045,.075,.34,.075,.49,.06)
 })
 mesh('ball',()=>{
  stone('ff7315',0,0,0,.324,.76,10)
  cone(ink,0,-.019,0,.331,.038,.331,12)
  for(const s of sides)beam(ink,0,-.26,s*.23,0,.26,s*.23,.021)
  box(ink,0,0,.319,.033,.22,.022)
 })
 mesh('birdie',()=>{
  stone('fff9c5',0,0,0,.142,.35)
  cone(white,0,.03,0,.1,.37,.26,9)
  cone(red,0,.07,0,.143,.077,.167)
  cone('36b7f3',0,.36,0,.26,.057,.27)
 })
 function loop(c,r,y,vertical){
  const pts=circle(0,y,0,r,16)
  for(let j=0;j<16;j++){
   const a=pts[j],b=pts[(j+1)%16]
   if(vertical)beam(c,a[0],y+a[2],0,b[0],y+b[2],0,.038)
   else box(c,a[0],y,a[2],.19,.079,.175)
  }
 }
 mesh('racket',()=>{
  box(ink,0,.256,0,.087,.56,.09)
  for(let j=-2;j<=2;j++){
   const l=Math.sqrt(.34**2-(j*.12)**2)
   box(white,0,.84+j*.12,0,l*2,.023,.025)
   box(white,j*.12,.84,0,.023,l*2,.025)
  }
  loop(red,.35,.84,true)
 })
 mesh('hoop',()=>{
  box(ink,0,1.65,-.52,.137,3.3,.14)
  box(ink,0,3.38,-.46,2.02,1.44,.14,.05)
  box(white,0,3.38,-.38,1.91,1.32,.04)
  box(red,0,3.28,-.34,.94,.7,.05)
  box(white,0,3.28,-.3,.8,.59,.05)
  for(let i=-3;i<=3;i++)for(const s of sides)beam(white,i*.115,3,.23,i*.077+s*.085,2.44,.17,.019)
  loop(red,.426,3,false)
 })
 mesh('net',()=>{
  for(let i=-18;i<=18;i++)box('e5ffe9',i*.25,.94,0,.017,1.19,.02)
  for(let i=0;i<6;i++)box('e5ffe9',0,.37+i*.22,0,9,.018,.02)
  box(white,0,1.56,0,9.2,.1,.06)
  for(const s of sides)box(ink,4.6*s,.8,0,.12,1.6,.12)
 })
 for(const [id,c] of [['wood','f1a256'],['grass','10b49a']]){
  mesh(id,()=>{
   plane(c,0,0,0,60,42)
   for(let i=-8;i<6;i++)plane(id==='wood'?'ffb967':'1fc6a8',0,.01,i*2,10,1)
   for(let i=-1;i<=2;i++)plane(white,(i-.5)*2.7,.025,0,.06,21)
   for(const z of [-9,-5,-1,1.56])plane(white,0,.03,z,8.2,.065)
   for(let j=0;j<3;j++)box(['27598a','4289b1','55b1d7'][j],0,.42+j*.8,-12-j*1.4,52,.84,1.4)
   for(let k=-18;k<=18;k++)box([red,white,gold,'22cdbc'][Math.abs(k)%4],k*1.28,.54,-11.23,1.23,.75,.13)
  })
 }
 mesh('tree',()=>{cone('92552d',0,0,0,.21,3,.17);stone('299c54',0,3,0,1.5,4);stone('6bcb35',0,4,0,1,3)})
 mesh('hill',()=>stone('58b7aa',0,0,0,1,2))
 mesh('shadow',()=>face('394565',circle(0,0,0,.66,12,.38)))
 mesh('target',()=>{face(lime,circle(0,0,0,1,16,.65));face('116257',circle(0,.01,0,.86,16,.51))})
 mesh('arrow',()=>face(gold,[[-.31,.33,0],[.31,.33,0],[0,0,0]]))
}
