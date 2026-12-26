const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 const result=await p.evaluate(async()=>{
 const {race,course}=await import('./race.js?v=4'),{quiz,question,quizRules}=await import('./quiz.js')
 let frame
 window.requestAnimationFrame=f=>{frame=f;return 1}
 document.querySelector('#race').hidden=false
 document.querySelector('#race').style.cssText='width:360px;height:340px'
 const results=[]
 for(let level=1;level<=20;level++){
  const plan=course(level,true)
  const queue=plan.items.filter(a=>a.type==='coin').map(a=>({...a,t:a.t+.29*(2.35-level*.062)}))
  let done=false
  const game=race(level,2,()=>{},ps=>{
   done=true;results.push(ps.every(p=>p.lives===3&&p.finishTime&&p.coins>0)&&ps[0].finishTime<ps[1].finishTime)
  },true)
  const start=performance.now()
  for(let ms=0;!done&&ms<60000;ms+=80){
   if(ms>3200&&ms%4080===0)game.move(0,0)
   const t=(ms/1000-3)
   const boostTime=Math.floor(ms/4080-1)*1.28+Math.min(1.28,(ms%4080)*.001)
   for(let i=0;i<2;i++){
    const clock=t+(i||ms<=4080?0:.45*boostTime)
    const next=queue.find(a=>a.t>=clock-.08)
    if(next)game.move(i,next.l,true)
   }
   frame(start+ms)
  }
 }
 const random=Math.random
 for(const kind of ['number','fruit','color'])for(let level=1;level<=20;level++){
  const {turns,goal}=quizRules(level)
  let done=false
  Math.random=()=>.123456
  const game=quiz(kind,level,2,()=>{},ps=>{
   done=true;results.push(ps[0].coins===turns&&ps[0].lives===1&&ps[1].coins===0&&ps[1].lives===0)
  })
  Math.random=random
  let now=performance.now()
  for(let i=0;i<40;i++)frame(now+=100)
  for(let n=0;n<turns&&!done;n++){
   const q=question(kind,level,n,123456)
   if(new Set(q.options).size!==3||goal>turns)throw Error('Invalid question')
   game.move(0,q.index-1,true);game.move(0,0)
   if(document.querySelector('.correct'))throw Error('Early answer reveal')
   game.move(1,(q.index+1)%3-1,true);game.move(1,0)
   for(let i=0;i<22&&!done;i++)frame(now+=100)
  }
 }
 return results
 })
 console.log('Levels passed:',result.filter(Boolean).length,'of',result.length,'failed indexes',result.map((v,i)=>v?null:i).filter(x=>x!==null))
 assert.deepEqual(result,Array(80).fill(true))
 }finally{await b.close()}
})()
