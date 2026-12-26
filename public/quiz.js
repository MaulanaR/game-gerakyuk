const colors=[['Merah','#ed343d'],['Kuning','#ffda13'],['Biru','#2862ee'],['Hijau','#20ae60'],['Ungu','#9637d3'],['Jingga','#ff841b'],['Merah muda','#ff91cb'],['Cokelat','#964b30'],['Putih','#fff'],['Hitam','#181b2b'],['Abu-abu','#969cac']]
const fruit=['Apel','Jeruk','Pisang','Anggur','Semangka','Stroberi','Nanas','Ceri','Pir','Mangga','Kiwi','Kelapa']
const oval=(x,y,a,b,c,r=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="${c}"/>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function image(i){
 const leaf=path('M48 28Q48 2 78 9Q73 27 48 28','#36a335')
 const stem=path('M46 35L43 9L49 7L52 35','#834127')
 const seed=oval(0,0,1.5,3,'#ffed85')
 const shapes=[
  oval(35,56,27,35,'#ce142c',-12)+oval(62,55,28,36,'#fc3344',14)+stem+leaf,
  oval(50,56,37,36,'#ff9012')+leaf+repeat(9,k=>oval(34+k%3*6,66+Math.floor(k/3)*5,1,1,'#ee6912')),
  path('M9 62 Q53 83 70 13 L81 9 Q101 90 34 87Q12 82 9 62','#f9b817')+path('M9 62Q59 74 70 14L77 12Q77 90 10 70','#ffe64e')+oval(76,12,6,4,'#795431'),
  stem+leaf+repeat(10,k=>oval([24,42,60,78,33,51,69,42,60,51][k],[36,36,36,36,53,53,53,69,69,84][k],13,13,k%2?'#8f43c9':'#6924a5')),
  path('M3 42L50 10L97 42Q54 139 3 42','#199346')+path('M8 39L50 10L92 39Q53 125 8 39','#ddf497')+path('M11 37L50 10L89 37Q53 110 11 37','#fa4157')+repeat(7,k=>oval(23+9*k,42+Math.sin(k*.52)*11,1.7,3,'#412438')),
  path('M50 95C21 80 -14 13 50 26C114 13 79 80 50 95','#f53343')+path('M48 24L26 12L34 27L21 37L45 32L51 45L59 32L80 36L67 24L76 11L54 22L47 8','#2b9b35')+repeat(12,k=>`<g transform="translate(${30+k%4*12} ${43+Math.floor(k/4)*10})">${seed}</g>`),
  path('M50 44L16 5L41 18L51 1L60 18L82 7L62 43','#21955a')+oval(50,61,28,35,'#ffbc1c')+repeat(15,k=>path('M'+(33+k%4*11)+' '+(43+Math.floor(k/4)*12)+'l5 5-5 5-5-5Z','#ef8914')),
  path('M23 71L47 10L54 10L80 70L74 70L50 17L29 71','#337d37')+leaf+oval(28,69,20,21,'#d41443')+oval(72,67,21,21,'#fd3253'),
  stem+leaf+path('M36 34C39 14 62 14 65 34C72 56 89 58 83 81C72 101 26 99 17 79C9 62 29 53 36 34','#a4ce31'),
  path('M16 84C10 63 20 7 70 21C110 41 66 103 16 84','#ffc22b')+oval(63,45,20,23,'#ff9833')+path('M71 29Q31 27 26 5Q58 4 71 29','#32a142'),
  oval(50,52,44,37,'#875030',-19)+oval(50,50,39,32,'#88bc2a',-19)+oval(50,50,15,12,'#e1ed8e')+repeat(18,k=>oval(50+22*Math.cos(k*.349),50+18*Math.sin(k*.349),1.4,2.6,'#21211c',20*k)),
  oval(50,52,42,40,'#764427')+oval(50,40,42,26,'#aa7040')+oval(50,40,36,22,'#fff')+oval(50,40,24,15,'#ddf4fc')
 ]
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+shapes[i]+oval(31,42,4,7,'#ffffff60',28)+'</svg>'
}
const pictures=fruit.map((_,i)=>image(i))
function swatch(i){return '<span class="paint" style="background:'+colors[i][1]+'"></span>'}
export function quizRules(level){
 const turns=5+Math.floor(level/5)
 return {turns,goal:Math.ceil(turns*(.55+.014*level)),period:12-level*.29}
}
export function question(kind,level,n,seed=1){
 let state=seed+level*787+n*3793
 const rand=max=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*max)}
 let size,answer,prompt,art,option,offset=0
 if(kind==='number'){
  size=Math.min(10,4+level);offset=1
  answer=rand(size)
  if(level<=6){
   prompt='Ada berapa bintang?'
   art='<div class="stars">'+repeat(answer+1,()=>'<span>★</span>')+'</div>'
  }else{
   const a=1+rand(level),b=1+rand(level-3)
   const subtract=level>10&&rand(2),multiply=level>16&&!subtract&&rand(2)
   const x=multiply?a%8+2:Math.max(a,b),y=multiply?b%6+2:Math.min(a,b)
   const value=subtract?x-y:multiply?x*y:x+y
   prompt='Berapa hasilnya?';art=x+(subtract?' − ':multiply?' × ':' + ')+y
   size=6;offset=Math.max(0,value-rand(5));answer=value-offset
  }
  option=i=>String(i+offset)
 }else if(kind==='fruit'){
  size=Math.min(12,4+level);answer=rand(size)
  const reverse=level>3&&n%2
  prompt=reverse?'Mana gambar buah ini?':'Apa nama buah ini?'
  art=reverse?fruit[answer]:pictures[answer]
  option=i=>reverse?pictures[i]:fruit[i]
 }else{
  size=Math.min(colors.length,3+level);answer=rand(size)
  const reverse=level>2&&n%2
  if(level>=10&&n%3===2){
   const [x,y,z]=[[0,1,5],[1,2,3],[0,2,4],[0,8,6],[8,9,10]][rand(5)]
   answer=z;prompt='Jika cat ini dicampur?';art=swatch(x)+' + '+swatch(y)
   option=i=>swatch(i)
  }else{
   prompt=reverse?'Pilih warna ini':'Apa nama warna ini?'
   art=reverse?colors[answer][0]:swatch(answer)
   option=i=>reverse?swatch(i):colors[i][0]
  }
 }
 const choices=[answer]
 while(choices.length<3){const x=rand(size);if(!choices.includes(x))choices.push(x)}
 const index=rand(3);[choices[0],choices[index]]=[choices[index],answer]
 return {prompt,art,options:choices.map(option),index}
}
export function quiz(kind,level,num,sfx,finish,child=-1){
 const lanes=document.getElementById('lanes'),progress=document.querySelector('#race progress'),count=document.getElementById('count')
 lanes.replaceChildren()
 const {turns,goal,period:basePeriod}=quizRules(level)
 const period=basePeriod+(child>=0?3:0)
 const seed=Math.floor(Math.random()*1e6)
 let time=-3,last=performance.now(),round=0,frame,paused=false,done=false,show=false
 const players=Array.from({length:num},(_,i)=>{
  const el=document.createElement('div');el.className='pane quiz '+kind
  el.innerHTML='<div class="hud"></div><div class="question"><div class="prompt"></div><div class="art"></div><div class="answers"><button></button><button></button><button></button></div><div class="feedback"></div></div>'
  lanes.append(el)
  const p={el,hud:el.firstChild,coins:0,lives:1,goal:i===child?Math.ceil(goal*.65):goal,lane:1,keys:[...el.querySelectorAll('button')],feedback:el.querySelector('.feedback')}
  p.keys.forEach((b,k)=>b.onclick=()=>{if(!show&&!paused&&time>=0&&p.pick===null){p.lane=k;move(i,0)}})
  return p
 })
 function draw(p,i){
  p.hud.textContent='P'+(i+1)+' • '+p.coins+'/'+p.goal+' poin • '+(round+1)+'/'+turns
  p.keys.forEach((b,k)=>{
   b.className=show&&k===p.q.index?'correct':show&&k===p.pick?'wrong':!show&&k===p.lane?'selected':''
   b.disabled=show||p.pick!==null
  })
  p.feedback.textContent=show?(p.pick===p.q.index?'Benar! +1':'Jawaban benar ditandai hijau'):p.pick!==null?'Jawaban terkunci':'Geser lalu angkat tangan, tekan ↑ atau ketuk jawaban'
 }
 function next(){
  players.forEach((p,i)=>{
   const q=p.q=question(kind,i===child?Math.min(6,Math.ceil(level/3)):level,round,seed)
   p.pick=null;p.el.querySelector('.prompt').textContent=q.prompt
   p.el.querySelector('.art').innerHTML=q.art
   p.keys.forEach((b,k)=>b.innerHTML=q.options[k]);draw(p,i)
  })
 }
 function move(i,d,absolute=false){
  const p=players[i]
  if(!p||show||done||paused||p.pick!==null)return
  if(absolute||d){
   const lane=absolute?1+d:Math.max(0,Math.min(2,p.lane+d))
   if(p.lane===lane)return
   p.lane=lane;sfx('click')
  }else{
   if(time<0)return
   p.pick=p.lane;sfx('knock')
  }
  draw(p,i)
 }
 function key(e){
  if(e.repeat)return
  const k=['a','w','d','arrowleft','arrowup','arrowright'].indexOf(e.key.toLowerCase())
  if(k>=0){e.preventDefault();move(num===2&&k>2?1:0,k%3-1)}
  if(e.code==='Space'){e.preventDefault();move(0,0)}
 }
 function stop(){done=true;cancelAnimationFrame(frame);removeEventListener('keydown',key)}
 function tick(now){
  if(paused||done)return
  time+=Math.max(0,Math.min(.15,(now-last)/1000));last=now
  count.textContent=time<0?Math.ceil(-time):''
  progress.value=show?0:Math.min(1,1-time/period)
  if(!show&&(time>=period||players.every(p=>p.pick!==null))){
   show=true;time=0
   players.forEach((p,i)=>{if(p.pick===p.q.index)p.coins++;draw(p,i)})
   sfx(players.some(p=>p.pick===p.q.index)?'pop':'miss')
  }else if(show&&time>1.8){
   if(++round>=turns){stop();players.forEach(p=>p.lives=Number(p.coins>=p.goal));finish(players);return}
   show=false;time=0;next()
  }
  frame=requestAnimationFrame(tick)
 }
 next();addEventListener('keydown',key);frame=requestAnimationFrame(tick)
 return {move,stop,pause(){paused=true;cancelAnimationFrame(frame)},resume(){paused=false;last=performance.now();frame=requestAnimationFrame(tick)}}
}
