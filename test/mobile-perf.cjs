const {chromium}=require('playwright')
const assert=require('node:assert/strict')
require('node:fs').mkdirSync('dist',{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('landmark'))console.log(m.text().slice(0,150))})
 await p.route('**/body.webp',r=>r.fulfill({path:'test/body.webp',contentType:'image/webp'}))
 await p.addInitScript(()=>{
  window.presented=[]
  const sky=WebGLRenderingContext.prototype.drawArrays
  WebGLRenderingContext.prototype.drawArrays=function(...args){
   if(this.canvas.matches?.('.pane:first-child canvas[data-world=glb]'))presented.push(performance.now())
   return sky.apply(this,args)
  }
  navigator.mediaDevices.getUserMedia=async()=>{
   const img=new Image();img.src='/body.webp';await img.decode()
   const c=document.createElement('canvas');c.width=640;c.height=480
   const ctx=c.getContext('2d')
   setInterval(()=>ctx.drawImage(img,0,0,640,480),50)
   return c.captureStream(20)
  }
 })
 if(process.env.NO_WORKER)await p.addInitScript(()=>window.Worker=undefined)
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:3})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.click(process.env.SPORT?'.card:nth-child('+process.env.SPORT+')':process.env.CAR?'.card:nth-child(5)':'#play');await p.click('#family');await p.click('#go')
 await p.waitForSelector('#preview')
 await p.waitForSelector('#go:enabled',{timeout:90000})
 console.log('preview',await p.locator('#cam').boundingBox())
 await p.screenshot({path:'dist/setup.jpg'})
 await p.waitForSelector('#race:not([hidden])',{timeout:20000})
 await p.waitForTimeout(1500)
 const stats=await p.evaluate(()=>new Promise(resolve=>{
  presented.length=0
  const d=[],start=performance.now()
  let prev
  function step(t){
   if(prev)d.push(t-prev)
   prev=t
   if(t-start<6000)return requestAnimationFrame(step)
   d.sort((a,b)=>a-b)
   resolve({fps3d:Math.round(presented.length*1000/(t-start)),frames:d.length,p95:d[Math.floor(.95*d.length)],long:d.filter(t=>t>50).length,glb:document.querySelectorAll('canvas[data-world=glb]').length,mode:document.body.dataset.tracking,canvas:document.querySelector('.pane canvas').width})
  }
  requestAnimationFrame(step)
 }))
 console.log(stats)
 assert(stats.frames>0)
 if(!process.env.NO_WORKER)assert.equal(stats.glb,2)
 assert.equal(stats.mode,process.env.NO_WORKER?'local':'worker')
 }finally{await b.close()}
})()
