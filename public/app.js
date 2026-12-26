import {quiz,quizRules} from './quiz.js?v=7'
import {configure,settings,sfx,background} from './audio.js?v=8'
import {sports,rules} from './sports.js?v=14'
import {enableTV,disableTV,syncTV,tvStream,mark} from './tv.js?v=9'
import {icon} from './icons.js'
import {camera} from './camera.js?v=14'
import {kit} from './valley.js?v=14'
import {race} from './race.js?v=14'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let chosen=0,family=false,child=1
const role=i=>family?(i===child?'Anak':'Orang tua'):'P'+(i+1)
const progressKey=entry=>(family?'family-':'')+(entry.key||entry.kind)
let level=1,num=1,cam=true,tracker,game,paused=false,ready=false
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
 autoTV=false;enableTV(cameraError,sfx)
}
function speaker(){
 const {enabled,volume,nature}=settings()
 $('sound').innerHTML=icon(enabled&&(volume||nature)?'sound':'mute')
 $('sound').ariaLabel='Pengaturan suara'
}
function soundPanel(close){
 const {volume,nature}=settings()
 modal('Pengaturan suara',`
 <p>Kicauan burung pelan, embusan angin di dedaunan, dan efek permainan tanpa musik.</p>
 <label for="nature">Suara alam <output id="bgVal"></output></label>
 <input type="range" min="0" max="100" id="nature" value="${nature}">
 <label for="effects">Efek permainan <output id="fxVal"></output></label>
 <input type="range" min="0" max="100" id="effects" value="${volume}">
 <button id="mute" class="secondary"></button>
 <button class="primary" id="done">Selesai</button>`,close)
 function refresh(){
  const {enabled,volume,nature}=settings()
  $('mute').textContent=enabled?'Matikan semua suara':'Nyalakan suara'
  $('bgVal').textContent=nature+'%';$('fxVal').textContent=volume+'%'
  speaker()
 }
 $('effects').oninput=$('nature').oninput=()=>{configure(true,+$('effects').value,+$('nature').value);refresh()}
 $('effects').onchange=()=>sfx('pop')
 $('mute').onclick=()=>{configure(!settings().enabled);refresh()}
 $('done').onclick=close
 refresh()
}
speaker()
$('sound').onclick=()=>soundPanel(home)
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click')},true)
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function modal(title,html,close=home){
 $('content').innerHTML='<h2>'+title+'</h2>'+html
 $('close').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 if(!dialog.open)dialog.showModal();syncTV()
}
function stop(){background("home");cancelAdvance();game?.stop();game=null;tracker?.stop();tracker=null;paused=false;ready=false}
function home(){
 stop();dialog.close();$('race').hidden=true;syncTV()
 if(tvStream())mark($('cards').children[chosen])
}
$('help').onclick=()=>modal('Cara Main',`
<p><b>Menu kamera</b><br>Rentangkan tangan ke kiri atau kanan untuk berpindah. Angkat tangan kiri untuk memilih, tangan kanan untuk kembali. Tahan sekitar satu detik lalu turunkan.</p>
<p><b>Saat bermain</b><br>Tahan tangan kanan tinggi selama dua detik untuk jeda. Turunkan lalu angkat lagi untuk memilih game lain. Kalau level berhasil, level berikutnya dimulai otomatis setelah lima detik.</p>
<p><b>Mode Keluarga</b><br>Pilih posisi anak di layar. Anak mendapat tantangan lebih ringan. Cukup satu pemain mencapai target agar keluarga naik level. Berdiri tenang sampai kedua indikator penuh.</p>
<p><b>Posisi pemain</b><br>Usahakan bahu dan pinggang terlihat. Untuk berdua, P1 mulai di kiri layar dan P2 di kanan. Boleh beda jarak. Sisakan ruang untuk bergerak dan jangan saling menutupi sepenuhnya.</p>
<p>Geser badan untuk berpindah. Lompat kecil untuk melewati palang atau tali. Di Badminton, angkat tangan yang memegang raket lebih tinggi dari tangan satunya. Ayunkan saat hijau. Di Basket Mania, rapatkan kedua tangan di dada lalu dorong ke atas saat hijau. Turunkan tangan untuk bersiap lagi.</p>
<p>Tanpa kamera, gunakan tombol layar atau A / W / D untuk P1 dan ← / ↑ / → untuk P2. Saat sendiri, kedua set tombol bisa dipakai.</p>
<p><b>Balap Mobil</b><br>Geser badan untuk menyalip mobil lain. Angkat tangan sebentar untuk turbo. Waktu finis tercepat menang.</p>
<p><b>Tebak Angka, Buah, dan Warna</b><br>Geser badan ke jawaban lalu angkat tangan sebentar. Hasil muncul setelah semua menjawab atau waktu habis.</p>
<p><b>Capai target poin atau finis</b><br>Di badminton, lompat tali, dan basket, kumpulkan poin sebanyak mungkin. Lari-larian punya aturan sendiri.<br>Hindari tumpukan peti dan kumpulkan koin. Kamu punya tiga nyawa. Pemain yang finis menang, lalu jumlah koin menentukan hasil jika sama-sama finis.</p>
<button class="primary" id="go">Kembali</button>`)||($('go').onclick=home)
const games=[
 {name:'Lari-larian',kind:'race',key:'gerakLevel',tip:'Geser badan untuk pindah rel. Lompat saat garis masuk zona hijau. Hindari peti.'},
 {name:'Badminton',kind:'badminton',tip:'Geser ke arah kok. Saat hijau, ayunkan tangan kiri atau kanan. Turunkan tangan setelah memukul.'},
 {name:'Lompat Tali',kind:'rope',tip:'Lompat kecil saat garis putih masuk zona hijau dan muncul LOMPAT SEKARANG!'},
 {name:'Basket Mania',kind:'basket',tip:'Geser ke arah ring. Saat hijau, dorong bola ke atas dengan satu atau dua tangan. Turunkan lalu ulangi.'},
 {name:'Balap Mobil',kind:'car',tip:'Geser badan untuk menyalip. Angkat tangan sebentar untuk turbo. Hindari tabrakan dan raih waktu tercepat.'},
 ...['Angka','Buah','Warna'].map((title,i)=>({name:'Tebak '+title,kind:['number','fruit','color'][i],quiz:true,tip:'Geser badan ke pilihanmu lalu angkat tangan sebentar untuk menjawab.'}))
]
function loadLevel(){
 level=1
 try{level=Math.max(1,Math.min(20,Number(localStorage[progressKey(games[chosen])])||1))}catch{}
}
function choose(i){
 chosen=i;loadLevel();setup()
}
games.forEach(({name,kind},i)=>{
 const card=document.createElement('button');card.className='card'
 const style='background-image:url('+(i<4?'sport':'learn')+'.webp);background-position:center '+(i%4*100/3)+'%'
 card.innerHTML=`<div class="cover" style="${style}"></div><div class="info"><span class="round">${icon('play')}</span><h3>${name}</h3>1–2 Pemain • 20 Level</div>`
 card.onclick=()=>choose(i)
 $('cards').append(card)
})
$('play').onclick=()=>choose(0)
function setup(){
 stop();$('race').hidden=true
 const entry=games[chosen]
 if(['car','race'].includes(entry.kind))kit().catch(()=>{})
 modal(entry.name,`<div class="setup-mode"><small id="tip"></small>
 <label>Mode main</label><div class="options modes"><div id="num"><button>1 Pemain</button><button>2 Pemain</button></div><button id="family">Keluarga</button></div>
 <div id="roles" hidden><label>Posisi anak di layar</label><div class="options" id="side"><button>Kiri · P1</button><button>Kanan · P2</button></div><small id="assist"></small></div>
 <label>Kontrol</label><div class="options" id="control"><button>${icon('camera')}Kamera</button><button>${icon('keys')}Tombol</button></div>
 </div><small id="hint"></small><div class="setup-level"><label>Pilih level</label>
 <div class="levels">${Array.from({length:20},(_,i)=>'<button>'+(i+1)+'</button>').join('')}</div>
 <button class="primary" id="go"></button></div>`)
 function select(css,val,fn){document.querySelectorAll(css+' button').forEach((b,i)=>{
  b.classList.toggle('chosen',i===val);b.setAttribute('aria-pressed',i===val)
  b.onclick=()=>{fn(i);refresh();mark($('go'))}
 })}
 function refresh(){
  select('#num',family?-1:num-1,i=>{num=i+1;if(family){family=false;loadLevel()}})
  $('family').classList.toggle('chosen',family)
  $('family').setAttribute('aria-pressed',family)
  $('family').onclick=()=>{num=2;if(!family){family=true;loadLevel()}refresh();mark($('side').children[child])}
  $('roles').hidden=!family
  select('#side',child,i=>child=i)
  select('#control',cam?0:1,i=>cam=!i);select('.levels',level-1,i=>level=i+1)
  const how=cam?entry.tip:['badminton','basket'].includes(entry.kind)?'Geser dengan ← → atau A D. Saat hijau, tekan ↑ atau W.':entry.tip.replace('angkat tangan setinggi wajah','tekan ↑ atau W').replace('Lompat kecil','Tekan ↑ atau W').replace('Geser badan','Gunakan kiri atau kanan').split(' Turunkan')[0]
  const target=entry.quiz?quizRules(level):['race','car'].includes(entry.kind)?null:rules(entry.kind,level)
  const tip=!cam&&entry.quiz?'Pilih dengan ← → lalu tekan ↑, atau ketuk jawaban.':how.replace('Angkat tangan sebentar',cam?'Angkat tangan sebentar':'Tekan ↑ atau W')
  $('tip').textContent=tip+(target?' Target '+target.goal+' poin.':'')
  if(family){
   $('tip').textContent=tip
   $('assist').textContent=target?'Anak '+Math.ceil(target.goal*.65)+' poin, orang tua '+target.goal+' poin. '+(entry.quiz?'Soal anak lebih mudah dan waktu bertambah 3 detik.':'Waktu gerak anak lebih longgar.'):'Anak 5 nyawa dan lebih sedikit rintangan. Orang tua 3 nyawa.'
  }
  $('hint').textContent=cam?'Video diproses di perangkat. Matikan Mode TV untuk menutup kamera.':num===1?'Gunakan ← ↑ →, A W D, atau tombol di layar.':'P1 pakai A W D, P2 pakai ← ↑ → atau tombol layar.'
  $('go').textContent=cam?'Siapkan Kamera':'Mulai Level '+level
 }
 refresh();$('go').onclick=()=>{cam?prepare():start()}
}
function prepare(){
 stop()
 modal('Kalibrasi otomatis',`<p>${num===1?'Berdiri di tengah.':role(0)+' di kiri, '+role(1)+' di kanan.'} Pastikan bahu dan pinggang terlihat.</p>
 <div id="preview"></div>
 <div class="meters">${Array.from({length:num},(_,i)=>'<div><b>'+role(i)+'</b> <span id="state'+i+'">Cari posisi</span><meter min="0" max="1" value="0" id="meter'+i+'"></meter></div>').join('')}</div><small id="status">Menyiapkan pelacakan tubuh…</small>
 <button id="go" class="primary" disabled>Kalibrasi Manual</button><button class="secondary" id="fallback">Pakai Tombol</button>`,setup)
 $('preview').append($('cam'));$('cam').hidden=false;dialog.scrollTop=0
 $('fallback').onclick=()=>{cam=false;setup();if(autoTV)disableTV()}
 let calibrating=false,started=false
 tracker=camera(num,slots=>{
  if(!started){
   ready=!document.hidden&&slots.every(s=>s.last&&s.age<650)
   if(calibrating)return
   slots.forEach(({p,stable},i)=>{
    $('meter'+i).value=stable
    $('state'+i).textContent=!p?'Cari posisi':stable===1?'Siap':Math.round(stable*100)+'%'
   })
   if(slots.every(s=>s.stable===1)&&!document.hidden){begin();return}
   const justReady=ready&&$('go').disabled
   $('go').disabled=!ready
   if(justReady)mark($('go'))
   $('status').textContent=ready?'Diam sebentar dengan tangan turun. Game mulai otomatis saat siap.':'Posisikan tubuh agar '+(num===2?'kedua pemain terlihat.':'bahu terlihat.')
   return
  }
  if(!game||paused)return
  slots.forEach((slot,i)=>{
   const {input}=slot
   if(!input)return
   game.move(i,input.lane,true)
   if(game.track)game.track(i,slot)
   else if(input.jump)game.move(i,0)
  })
 },!['race','rope'].includes(games[chosen].kind),family?child:-1)
 if($('dock').hidden){autoTV=true;enableTV(cameraError,sfx)}
 const active=tracker
 function begin(){
  tracker.calibrate();started=true;$('race').append($('cam'));start()
 }
 $('go').onclick=()=>{
  calibrating=true;$('go').disabled=true
  const until=performance.now()+2150
  function wait(){
   if(tracker!==active)return
   const left=Math.ceil((until-performance.now())/1000)
   $('status').textContent=ready?'Berdiri tegak dan diam… '+left:'Kembali ke posisi awal untuk kalibrasi.'
   if(left>0||!ready||document.hidden){setTimeout(wait,120);return}
   begin()
  }
  wait()
 }
}
function start(){
 cancelAdvance()
 if(!cam&&autoTV){disableTV();autoTV=false}
 dialog.close();$('race').hidden=false;syncTV();$('stage').textContent='Level '+level
 $('race').classList.toggle('light',cam&&(matchMedia('(pointer: coarse)').matches||navigator.hardwareConcurrency<=4))
 $('race').classList.toggle('dualSport',num===2)
 const entry=games[chosen]
 background(entry.kind)
 const args=[level,num,sfx,results]
 const junior=family?child:-1
 if(entry.quiz)game=quiz(entry.kind,...args,junior)
 else if(['race','car'].includes(entry.kind))game=race(...args,entry.kind==='car',junior)
 else game=sports(entry.kind,...args,junior)
 if(family)document.querySelectorAll('.pane .hud').forEach((el,i)=>el.dataset.role=role(i))
}
function results(players){
 game=null;paused=false
 const won=players.some(p=>p.lives),score=p=>p.coins+Number(p.lives>0)*1000
 background('home');sfx(won?'finish':'miss')
 const car=games[chosen].kind==='car'
 let title=won?(chosen&&!car?'Target tercapai!':'Berhasil finis!'):'Coba lagi, yuk!'
 if(family)title=won?'Keluarga berhasil!':'Coba lagi bersama!'
 else if(num===2&&(won||chosen)){const d=car&&players.every(p=>p.finishTime)?players[1].finishTime-players[0].finishTime:score(players[0])-score(players[1]);title=d?'P'+(d>0?1:2)+' menang!':'Seri!'}
 if(won)try{localStorage[progressKey(games[chosen])]=Math.min(20,level+1)}catch{}
 modal(title,'<p>Level '+level+' / 20</p>'+players.map((p,i)=>'<p>'+role(i)+' • '+p.coins+(car?' koin • '+(p.finishTime?p.finishTime.toFixed(2)+' detik':'Tidak finis'):chosen?' / '+p.goal+' poin':' koin • '+p.lives+' nyawa')+'</p>').join('')+(won&&level<20?'<button class="primary" id="next">Level Berikutnya</button><small id="auto"></small>':'')+'<button class="secondary" id="again">Main Lagi</button><button class="secondary" id="change">Pilih Level</button>')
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
 paused=true;game.pause();background('pause')
 pauseMenu()
}
function pauseMenu(){
 function resume(){background(games[chosen].kind);paused=false;dialog.close();syncTV();game.resume()}
 modal('Jeda','<p>'+(cam?'Angkat tangan kiri untuk lanjut, atau tangan kanan untuk kembali ke koleksi game.':'Siap melanjutkan?')+'</p><button class="primary" id="resume">Lanjut Main</button><button class="secondary" id="change">Atur Ulang</button><button class="secondary" id="mix">Pengaturan suara</button><button class="secondary" id="quit">Beranda</button>',resume)
 $('mix').onclick=()=>{background(games[chosen].kind);soundPanel(()=>{background('pause');pauseMenu()})};$('resume').onclick=resume;$('change').onclick=setup;$('quit').onclick=home
}
$('leave').onclick=home;$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&game){e.preventDefault();pause()}})
window.addEventListener('pagehide',()=>{disableTV();home()})
