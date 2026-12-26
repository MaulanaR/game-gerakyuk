const {chromium}=require('playwright'),assert=require('node:assert/strict')
require('node:fs').mkdirSync('dist',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1024,height:530}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded',timeout:75000})
 const init=()=>{
  document.querySelector('#race').hidden=false
  const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>{if(fn.name==='tick'){window.tick=fn;return -1}return raf(fn)}
  window.framesFor=n=>{while(n--)window.tick(window.t+=40)}
  window.wrists=(i,x,y,pair=false)=>{
   const w=i?.09:.17,h=i?.13:.24,c=i?.75:.25
   const p={kind:'body',w,h,x:c,y:.4}
   p.left={x:c+w*(pair?x-.3:-.58),y:.4-h*(pair?y:-.85)}
   p.right={x:c+w*(pair?x+.3:x),y:.4-y*h}
   window.game.track(i,{p,now:window.t})
  }
 }
 await page.evaluate(init)
 for(const mode of ['glb','canvas']){
 if(mode==='canvas'){
  await page.route('**/arena.glb*',route=>route.abort())
  await page.reload({waitUntil:'domcontentloaded',timeout:75000})
  await page.evaluate(init)
 }
 for(const kind of ['badminton','basket']){
  await page.evaluate(async k=>{
   const {sports}=await import('./sports.js?v=14')
   window.game=sports(k,1,2,()=>{},()=>{},1)
   window.t=performance.now()
  },kind)
  if(mode==='glb')await page.waitForSelector('.pane:nth-child(2) canvas[data-world=glb]')
  else assert.equal(await page.locator('canvas[data-world=glb]').count(),0)
  await page.evaluate(k=>{
   framesFor(105)
   for(let j=0;j<4;j++){
    wrists(0,.92,-.46,k==='basket');wrists(1,.25,-.28);framesFor(3)
   }
  },kind)
  await page.screenshot({path:'dist/'+mode+'-'+kind+'-ready.jpg'})
  await page.evaluate(k=>{
   wrists(0,k==='basket'?.25:-.4,k==='basket'?.65:-.2,k==='basket');framesFor(3)
  },kind)
  await page.screenshot({path:'dist/'+mode+'-'+kind+'-shot.jpg'})
  const scores=await page.locator('.hud').allTextContents()
  assert.match(scores[0],/1\/5/)
  assert.match(scores[1],/0\/4/)
  await page.evaluate(k=>{
   wrists(1,.65,-.42);framesFor(2)
   wrists(1,.55,.36);framesFor(2)
  },kind)
  assert.match(await page.locator('.hud').last().textContent(),/1\/4/)
  await page.evaluate(()=>window.game.stop())
  console.log(mode,kind,'independent gestures and scoring OK')
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
