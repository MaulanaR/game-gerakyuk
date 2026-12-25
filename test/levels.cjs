const { chromium }=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 const result=await p.evaluate(async()=>{
 const {course,race}=await import(new URL('race.js',document.querySelector('script[type=module]').src))
 let frame
 window.requestAnimationFrame=cb=>{frame=cb;return 1}
 document.querySelector('#race').hidden=false
 document.querySelector('#race').style.cssText='width:180px;height:180px'
 const results=[]
 for(let lvl=1;lvl<=20;lvl++){
  let done=false
  const {items}=course(lvl)
  const actions=items.filter(a=>a.type==='coin'||a.type==='bar').map(a=>({...a,when:a.t-(a.type==='coin'?.19:.38)})).sort((a,b)=>a.when-b.when)
  const start=performance.now()
  const game=race(lvl,1,()=>{},ps=>{done=true;results.push(ps[0].lives)})
  for(let ms=0;!done&&ms<70000;ms+=80){
   while(actions.length&&actions[0].when<=ms/1000-3){
    const a=actions.shift()
    if(a.type==='coin')game.move(0,a.l,true)
    else game.move(0,0)
   }
   frame(start+ms)
  }
 }
 return results
 })
 assert.deepEqual(result,Array(20).fill(3))
 console.log('20/20 courses completed, 3 lives remaining on each')
 }finally{await browser.close()}
})()
