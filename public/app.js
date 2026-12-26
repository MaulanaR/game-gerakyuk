import {sports,rules} from './sports.js'
import {enableTV,disableTV,syncTV,tvStream,mark} from './tv.js?v=3'
import {icon} from './icons.js'
import {camera} from './camera.js?v=3'
import {race} from './race.js'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let chosen=0
let audio,sound=true,level=1,num=1,cam=true,tracker,game,paused=false,ready=false
try{level=Math.max(1,Math.min(20,Number(localStorage.gerakLevel)||1));sound=localStorage.gerakSound!=='off'}catch{}
function beep(a,b){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime
 o.frequency.value=a;o.frequency.exponentialRampToValueAtTime(b,t+.12)
 v.gain.value=.065;v.gain.exponentialRampToValueAtTime(.0001,t+.16)
 o.connect(v).connect(audio.destination);o.start();o.stop(t+.17)
}
$('tv').ariaLabel='Mode TV'
let advance,autoTV=false
function cancelAdvance(){
 clearInterval(advance);advance=null
 if($('auto'))$('auto').textContent='Lanjut otomatis dibatalkan'
}
document.addEventListener('menu-navigation',cancelAdvance)
dialog.addEventListener('pointerdown',cancelAdvance)
dialog.addEventListener('keydown',cancelAdvance)
function cameraError(e){
 console.warn(e);stop();$('race').hidden=true
 modal('Kamera belum siap','<p>Periksa izin kamera atau tutup aplikasi lain yang sedang memakainya.</p><button class="primary" id="retry">Coba Lagi</button><button class="secondary" id="keys">Pakai Tombol</button>')
 $('retry').onclick=prepare;$('keys').onclick=()=>{cam=false;setup()}
}
function turnOff(){if(tracker)home();disableTV();autoTV=false}
$('off').onclick=turnOff
$('tv').onclick=()=>{
 if(!$('dock').hidden)return turnOff()
 autoTV=false;enableTV(cameraError,beep)
}
function speaker(){
 $('sound').innerHTML=icon(sound?'sound':'mute')
 $('sound').ariaLabel=sound?'Matikan suara':'Nyalakan suara'
}
speaker()
$('sound').onclick=()=>{sound=!sound;speaker();beep(480,750);try{localStorage.gerakSound=sound?'on':'off'}catch{}}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function modal(title,html,close=home){
 $('content').innerHTML='<h2>'+title+'</h2>'+html
 $('close').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 if(!dialog.open)dialog.showModal();syncTV()
}
function stop(){cancelAdvance();game?.stop();game=null;tracker?.stop();tracker=null;paused=false;ready=false}
function home(){
 stop();dialog.close();$('race').hidden=true;syncTV()
 if(tvStream())mark($('cards').children[chosen])
}
$('help').onclick=()=>modal('Cara Main',`
<p><b>Menu kamera</b><br>Rentangkan tangan ke kiri atau kanan untuk berpindah. Angkat tangan kiri untuk memilih, tangan kanan untuk kembali. Tahan sekitar satu detik lalu turunkan.</p>
<p><b>Saat bermain</b><br>Tahan tangan kanan tinggi selama dua detik untuk jeda. Turunkan lalu angkat lagi untuk memilih game lain. Kalau level berhasil, level berikutnya dimulai otomatis setelah lima detik.</p>
<p><b>Posisi pemain</b><br>Usahakan bahu dan pinggang terlihat. Untuk berdua, P1 mulai di kiri layar dan P2 di kanan. Boleh beda jarak. Sisakan ruang untuk bergerak dan jangan saling menutupi sepenuhnya.</p>
<p>Geser badan untuk berpindah. Lompat kecil untuk melewati palang atau tali. Saat penanda hijau di badminton dan basket, angkat tangan sebentar lalu turunkan.</p>
<p>Tanpa kamera, gunakan tombol layar atau A / W / D untuk P1 dan ← / ↑ / → untuk P2. Saat sendiri, kedua set tombol bisa dipakai.</p>
<p><b>Capai target poin atau finis</b><br>Di badminton, lompat tali, dan basket, kumpulkan poin sebanyak mungkin. Lari-larian punya aturan sendiri.<br>Hindari tumpukan peti dan kumpulkan koin. Kamu punya tiga nyawa. Pemain yang finis menang, lalu jumlah koin menentukan hasil jika sama-sama finis.</p>
<button class="primary" id="go">Kembali</button>`)||($('go').onclick=home)
const games=[
 {name:'Lari-larian',kind:'race',key:'gerakLevel',tip:'Geser badan untuk pindah rel. Lompat melewati palang dan hindari peti.'},
 {name:'Badminton',kind:'badminton',tip:'Ikuti arah kok. Saat penanda masuk zona hijau, angkat tangan setinggi wajah untuk memukul. Turunkan sebelum pukulan berikutnya.'},
 {name:'Lompat Tali',kind:'rope',tip:'Lompat kecil setiap penanda masuk zona hijau agar tali lewat di bawah kaki.'},
 {name:'Basket Mania',kind:'basket',tip:'Geser badan ke arah ring, lalu angkat tangan setinggi wajah saat penanda masuk zona hijau. Turunkan sebelum lemparan berikutnya.'}
]
function choose(i){
 chosen=i;level=1
 const entry=games[i]
 try{level=Math.max(1,Math.min(20,Number(localStorage[entry.key||entry.kind])||1))}catch{}
 setup()
}
games.forEach(({name,kind},i)=>{
 const card=document.createElement('button');card.className='card'
 const style=i===1?'background-image:url(badminton.webp);background-size:cover':'background-position:center '+Math.max(0,i-1)*50+'%'
 card.innerHTML=`<div class="cover" style="${style}"></div><div class="info"><span class="round">${icon('play')}</span><h3>${name}</h3>1–2 Pemain • 20 Level</div>`
 card.onclick=()=>choose(i)
 $('cards').append(card)
})
$('play').onclick=()=>choose(0)
function setup(){
 stop();$('race').hidden=true
 const entry=games[chosen]
 modal(entry.name,`<small id="tip"></small>
 <label>Jumlah pemain</label><div class="options" id="num"><button>1 Pemain</button><button>2 Pemain</button></div>
 <label>Kontrol</label><div class="options" id="control"><button>${icon('camera')}Kamera</button><button>${icon('keys')}Tombol</button></div>
 <small id="hint"></small><label>Pilih level</label>
 <div class="levels">${Array.from({length:20},(_,i)=>'<button>'+(i+1)+'</button>').join('')}</div>
 <button class="primary" id="go"></button>`)
 function select(css,val,fn){document.querySelectorAll(css+' button').forEach((b,i)=>{
  b.classList.toggle('chosen',i===val);b.setAttribute('aria-pressed',i===val)
  b.onclick=()=>{fn(i);refresh();mark($('go'))}
 })}
 function refresh(){
  select('#num',num-1,i=>num=i+1);select('#control',cam?0:1,i=>cam=!i);select('.levels',level-1,i=>level=i+1)
  const how=cam?entry.tip:entry.tip.replace('angkat tangan setinggi wajah','tekan ↑ atau W').replace('Lompat kecil','Tekan ↑ atau W').replace('Geser badan','Gunakan kiri atau kanan').split(' Turunkan')[0]
  $('tip').textContent=how+(chosen?' Target '+rules(entry.kind,level).goal+' poin.':'')
  $('hint').textContent=cam?'Kamera tetap aktif untuk navigasi menu hingga Mode TV dimatikan. Video diproses di perangkat ini.':num===1?'Gunakan ← ↑ →, A W D, atau tombol di layar.':'P1 pakai A W D, P2 pakai ← ↑ → atau tombol layar.'
  $('go').textContent=cam?'Siapkan Kamera':'Mulai Level '+level
 }
 refresh();$('go').onclick=()=>{beep(350,600);cam?prepare():start()}
}
function prepare(){
 stop()
 modal('Siapkan Kamera',`<p>${num===1?'Berdiri di tengah.':'P1 mulai di kiri, P2 di kanan. Boleh berbeda jarak.'} Usahakan bahu dan pinggang terlihat. Sisakan ruang untuk bergerak.</p>
 <div id="preview"></div><small id="status">Menyiapkan pelacakan tubuh…</small>
 <button id="go" class="primary" disabled>Kalibrasi & Mulai</button><button class="secondary" id="fallback">Pakai Tombol</button>`,setup)
 $('preview').append($('cam'));$('cam').hidden=false
 $('fallback').onclick=()=>{cam=false;setup();if(autoTV)disableTV()}
 let calibrating=false,started=false
 tracker=camera(num,slots=>{
  if(!started){
   ready=slots.every(s=>s.last&&s.age<1200)
   if(calibrating)return
   const justReady=ready&&$('go').disabled
   $('go').disabled=!ready
   if(justReady)mark($('go'))
   $('status').textContent=ready?'Siap! Berdiri tegak dan turunkan tangan setelah memilih mulai.':'Posisikan tubuh agar '+(num===2?'kedua pemain terlihat.':'bahu terlihat.')
   return
  }
  if(!game||paused)return
  slots.forEach(({input},i)=>{
   if(!input)return
   game.move(i,input.lane,true)
   if(input.jump)game.move(i,0)
  })
 },['badminton','basket'].includes(games[chosen].kind))
 if($('dock').hidden){autoTV=true;enableTV(cameraError,beep)}
 const active=tracker
 $('go').onclick=()=>{
  calibrating=true;$('go').disabled=true;$('fallback').disabled=true
  const until=performance.now()+2150
  function wait(){
   if(tracker!==active)return
   const left=Math.ceil((until-performance.now())/1000)
   $('status').textContent=ready?'Berdiri tegak dan diam… '+left:'Kembali ke posisi awal untuk kalibrasi.'
   if(left>0||!ready){setTimeout(wait,120);return}
   tracker.calibrate();started=true;$('race').append($('cam'));start()
  }
  wait()
 }
}
function start(){
 cancelAdvance()
 if(!cam&&autoTV){disableTV();autoTV=false}
 dialog.close();$('race').hidden=false;syncTV();$('stage').textContent='Level '+level
 $('race').classList.toggle('dualSport',!!chosen&&num===2)
 game=chosen?sports(games[chosen].kind,level,num,beep,results):race(level,num,beep,results)
}
function results(players){
 game=null;paused=false
 const won=players.some(p=>p.lives),score=p=>p.coins+Number(p.lives>0)*1000
 let title=won?(chosen?'Target tercapai!':'Berhasil finis!'):'Coba lagi, yuk!'
 if(num===2&&(won||chosen)){const d=score(players[0])-score(players[1]);title=d?'P'+(d>0?1:2)+' menang!':'Seri!'}
 if(won)try{localStorage[games[chosen].key||games[chosen].kind]=Math.min(20,level+1)}catch{}
 modal(title,'<p>Level '+level+' / 20</p>'+players.map((p,i)=>'<p>P'+(i+1)+' • '+p.coins+(chosen?' / '+p.goal+' poin':' koin • '+p.lives+' nyawa')+'</p>').join('')+(won&&level<20?'<button class="primary" id="next">Level Berikutnya</button><small id="auto"></small>':'')+'<button class="secondary" id="again">Main Lagi</button><button class="secondary" id="change">Pilih Level</button>')
 if($('next')){
  let left=5
  const message=()=>$('auto').textContent='Level '+(level+1)+' otomatis dalam '+left+' detik'
  $('next').onclick=()=>{level++;start()}
  message()
  advance=setInterval(()=>{
   if(document.hidden)return
   if(--left<=0)$('next').click()
   else message()
  },1000)
 }
 $('again').onclick=start;$('change').onclick=setup
}
function pause(){
 if(!game||paused)return
 paused=true;game.pause()
 function resume(){paused=false;dialog.close();syncTV();game.resume()}
 modal('Jeda','<p>'+(cam?'Angkat tangan kiri untuk lanjut, atau tangan kanan untuk kembali ke koleksi game.':'Siap melanjutkan?')+'</p><button class="primary" id="resume">Lanjut Main</button><button class="secondary" id="change">Atur Ulang</button><button class="secondary" id="quit">Beranda</button>',resume)
 $('resume').onclick=resume;$('change').onclick=setup;$('quit').onclick=home
}
$('leave').onclick=home;$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&game){e.preventDefault();pause()}})
window.addEventListener('pagehide',()=>{disableTV();home()})
