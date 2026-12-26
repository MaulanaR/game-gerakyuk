const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 await p.route('**/fixture',r=>r.fulfill({path:'test/body.webp',contentType:'image/webp'}))
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 const result=await p.evaluate(async()=>{
 const {sensor}=await import('./sensor.js')
 const img=new Image();img.src='/fixture';await img.decode()
 const c=document.createElement('canvas');c.videoWidth=c.width=640;c.videoHeight=c.height=480
 const ctx=c.getContext('2d'),read=await sensor(c)
 const result=[]
 for(let mode of [0,1,2,3,4,5]){
 ctx.drawImage(img,0,0,640,480)
 ctx.fillStyle='#ccc'
 if(mode===1||mode===2){ctx.fillRect(0,0,320,128);ctx.fillRect(320,0,320,146)}
 if(mode===3)ctx.fillRect(320,0,320,480)
 if(mode===4)ctx.fillRect(0,0,640,480)
 let f;for(let j=0;j<5;j++)f=read(false,2,false)
 result.push(f.found.map(a=>[a.kind,...[a.x,a.y,a.w,a.h].map(x=>Math.round(x*100)),!!a.left,!!a.right]))
 }
 return result
 })
 const counts=result.map(found=>found.filter(a=>a[0]==='body').length)
 require('node:assert/strict').deepEqual(counts,[2,2,2,1,0,2])
 console.log('Torso recognition with and without faces, occlusion and return OK')
 }finally{await browser.close()}
})()
