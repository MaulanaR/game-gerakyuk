const {chromium}=require('playwright'),assert=require('node:assert/strict')
require('node:fs').mkdirSync('dist',{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:844,height:390}})
 p.on('pageerror',console.error)
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 for(const i of [2,4,3]){
  await p.click('.card:nth-child('+i+')')
  await p.click('#family');await p.click('#control button:last-child');await p.click('#go')
  if(i!==3)await p.waitForSelector('.pane:last-child [data-world=glb]')
  await p.waitForSelector('.pane:first-child .timing[data-state=go]')
  await p.screenshot({path:'dist/arena'+i+'.jpg'})
  await p.keyboard.press('w');await p.keyboard.press('ArrowUp')
  await p.waitForFunction(()=>document.querySelectorAll('.timing[data-state=hit]').length===2,null,{timeout:1500})
  await p.click('#leave')
 }
 console.log('Family timing and points OK')
 }finally{await b.close()}
})()
