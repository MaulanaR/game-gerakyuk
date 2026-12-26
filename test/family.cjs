const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/body.webp',r=>r.fulfill({path:'test/body.webp',contentType:'image/webp'}))
 await p.addInitScript(()=>{
  navigator.mediaDevices.getUserMedia=async()=>{
   const img=new Image();img.src='/body.webp';await img.decode()
   const el=document.createElement('canvas');el.width=640;el.height=480
   const ctx=el.getContext('2d')
   setInterval(()=>{
    ctx.drawImage(img,0,0,640,480)
    ctx.fillStyle='#ccc';ctx.fillRect(0,0,640,128)
    if(!window.both)ctx.fillRect(320,0,320,480)
   },50)
   return el.captureStream(20)
  }
 })
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 p.setDefaultTimeout(14000)
 await p.click('#play');await p.click('#family');await p.click('#go')
 await p.waitForSelector('#meter0')
 await p.waitForFunction(()=>[...document.querySelectorAll('meter')].some(m=>m.value===1),null,{timeout:90000})
 assert(await p.locator('#preview').isVisible())
 await p.evaluate(()=>window.both=true)
 await p.waitForSelector('.pane:nth-child(2)')
 await p.waitForFunction(()=>document.querySelector('.hud').textContent.includes('♥'))
 assert.match(await p.locator('.hud').last().textContent(),/♥♥♥♥♥/)
 await p.click('#leave')
 console.log('Automatic start with two bodies and no manual confirmation OK')
 await p.click('#play');await p.click('#go')
 await p.waitForSelector('#preview')
 await p.waitForFunction(()=>!document.querySelector('#race').hidden)
 await p.click('#leave')
 console.log('Both players present from camera startup OK')
 for(let i=1;i<=8;i++){
  await p.click('.card:nth-child('+i+')')
  await p.click('#control button:last-child')
  await p.click('#side button:first-child')
  await p.click('.levels button:last-child')
  await p.click('#go')
  await p.waitForFunction(()=>document.querySelectorAll('.hud').length===2&&document.querySelector('.hud').textContent)
  const [a,b]=await p.locator('.hud').allTextContents()
  assert.equal(await p.locator('.hud').first().getAttribute('data-role'),'Anak')
  if(i===1||i===5){assert.match(a,/♥♥♥♥♥/);assert.match(b,/♥♥♥ /)}
  else assert(+a.match(/\/(\d+)/)[1]<+b.match(/\/(\d+)/)[1])
  console.log(i,a,b)
  await p.click('#leave')
 }
 await p.click('.card:nth-child(6)')
 await p.click('.levels button:nth-child(10)')
 await p.evaluate(async()=>{
  const {question,quizRules}=await import('./quiz.js?v=7')
  const random=Math.random,raf=requestAnimationFrame
  let frame,t=performance.now()
  window.requestAnimationFrame=fn=>{frame=fn;return -1}
  Math.random=()=>.123456
  document.querySelector('#go').click()
  Math.random=random
  for(let k=0;k<40;k++)frame(t+=100)
  for(let n=0;n<quizRules(10).turns;n++){
   const [child,adult]=document.querySelectorAll('.answers')
   child.children[question('number',4,n,123456).index].click()
   adult.children[(question('number',10,n,123456).index+1)%3].click()
   for(let k=0;k<22&&!document.querySelector('dialog[open]');k++)frame(t+=100)
  }
  window.requestAnimationFrame=raf
 })
 assert.match(await p.locator('dialog h2').textContent(),/Keluarga berhasil/)
 assert.equal(await p.evaluate(()=>localStorage['family-number']),'11')
 assert.equal(await p.evaluate(()=>localStorage.number),undefined)
 await p.click('#next')
 assert.equal(await p.locator('#stage').textContent(),'Level 11')
 assert.equal(await p.locator('.hud').first().getAttribute('data-role'),'Anak')
 console.log('Child-only win advances team, preserving roles and separate progress')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
