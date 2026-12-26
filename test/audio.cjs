const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.addInitScript(()=>{
 const start=AudioBufferSourceNode.prototype.start
 window.calls=[]
 AudioBufferSourceNode.prototype.start=function(when,...args){
  if(this.loop||this.buffer?.duration>2.2)calls.push({loop:this.loop,length:this.buffer.duration,delay:when-this.context.currentTime,node:this})
  return start.call(this,when,...args)
 }
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(dest,...args){
  if(dest===this.context.destination&&!window.tap){
   const ctx=this.context
   const tap=window.tap=ctx.createScriptProcessor(4096,1,1)
   window.parts=[];window.rate=ctx.sampleRate
   tap.onaudioprocess=e=>window.parts.push(e.inputBuffer.getChannelData(0).slice())
   connect.call(this,tap);connect.call(tap,dest)
  }
  return connect.call(this,dest,...args)
 }
 })
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173')
 await p.click('#sound')
 await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/birds.mp3')))
 await p.waitForTimeout(1200)
 const mix=await p.evaluate(async()=>{
 const {sfx,configure,background}=await import('./audio.js?v=8')
 for(const scene of ['race','badminton','rope','basket','car','number','fruit','color','home'])background(scene)
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 window.parts=[]
 await wait(700)
 const rms=()=>Math.max(...parts.map(a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)))
 const bed=rms()
 for(const effect of ['click','knock','step','move','jump','rope','racket','basket','fall','miss','pop','finish']){
  sfx(effect);await wait(440)
 }
 const active=rms(),data=parts.slice()
 await wait(2700)
 const loops=calls.filter(c=>c.loop).length
 const claps=calls.filter(c=>Math.abs(c.length-2.5)<.05).length
 const leaf=calls.find(c=>Math.abs(c.length-4.8)<.05)
 background('car')
 sfx('turbo');await wait(550)
 const speed=calls.find(c=>c.loop&&c.length<10)?.node.playbackRate.value
 background('pause')
 await wait(1000);window.parts=[];await wait(450)
 const paused=rms()
 background('home')

 configure(false);await wait(400);window.parts=[];await wait(400)
 return {bed,active,loops,claps,leaf:leaf?.delay,speed,paused,silent:rms(),rate,samples:data.flatMap(a=>Array.from(a,x=>Math.round(32767*x)))}
 })
 assert.deepEqual(await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname).filter(path=>path.endsWith('.mp3')).sort()),['/birds.mp3','/clap.mp3','/leaves.mp3','/motor.mp3'])
 const {samples,rate,...levels}=mix
 console.log(levels)
 assert(levels.loops===2&&levels.claps===1&&levels.leaf>=5.95&&levels.leaf<=20&&levels.speed>1.2&&levels.paused<.00001)
 assert(levels.active>levels.bed&&levels.bed>.00001&&levels.silent<.00001)
 if(process.env.REVIEW_AUDIO)require('node:fs').writeFileSync('test/listen.pcm',Buffer.from(new Int16Array(samples).buffer))
 console.log('Mix sample rate',rate)
 }finally{await b.close()}
})()
