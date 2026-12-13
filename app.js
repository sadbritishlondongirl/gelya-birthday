'use strict'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const pages=all('section'),video=$('#film'),music=$('#audio'),back=$('#back')
let page=0,track=0,wantMusic=false,decided=false,fireTimer
const tracks=[['ароматические соли для ванны))','stool.jpg',80.09],['пельмени','lol.jpg',67.37],['хоууулиии XD','laser.jpg',118.65]]
function synced(){
 $('#play').textContent=music.paused?'▶':'Ⅱ'
 $('#play').setAttribute('aria-label',music.paused?'Включить музыку':'Пауза')
}
function listen(){
 if(!video.paused||!wantMusic)return
 music.play().catch(e=>{if(e.name!=='AbortError'){wantMusic=false;synced()}})
}
function selectTrack(i){
 track=(i+3)%3
 const [name,pic,len]=tracks[track]
 music.src=(track+1)+'.mp3'
 $('#title').textContent='0'+(track+1)+'. '+name
 $('#cover img').src=pic
 $('#seek').max=len;$('#seek').value=0
 all('.track').forEach((el,j)=>el.classList.toggle('on',j===track))
 decided=wantMusic=true
 if(!video.paused)video.pause()
 listen()
}
function toggle(){
 decided=true
 if(!music.paused){wantMusic=false;music.pause()}
 else{wantMusic=true;if(!video.paused)video.pause();listen()}
}
function list(open){
 $('#list').hidden=!open
 $('#cover').setAttribute('aria-expanded',open)
}
music.volume=.65
music.onended=()=>selectTrack(track+1)
music.onplay=music.onpause=synced
music.ontimeupdate=()=>{
 const t=music.currentTime
 $('#seek').value=t
 $('#timer').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
$('#seek').oninput=e=>{if(Number.isFinite(music.duration))music.currentTime=+e.target.value}
$('#volume').oninput=e=>music.volume=e.target.value/100
$('#prev').onclick=()=>selectTrack(track-1)
$('#next').onclick=()=>selectTrack(track+1)
$('#play').onclick=toggle
$('#cover').onclick=$('#about').onclick=()=>list($('#list').hidden)
$('.close').onclick=()=>list(false)
all('.track').forEach((b,i)=>b.onclick=()=>{selectTrack(i);list(false)})
$('.track').classList.add('on')
video.onplay=()=>music.pause()
video.onpause=()=>{if(wantMusic)listen()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('aside'))list(false)})
function rain(){
 if(reduced)return
 const layer=$('#burst');layer.replaceChildren()
 for(let i=0;i<30;i++){
  const f=document.createElement('i')
  f.textContent=['♥','?','★','100','♥','ДР'][i%6]
  f.style.left=Math.random()*100+'%';f.style.color=['red','yellow','#4affda'][i%3]
  layer.append(f)
  f.animate([{transform:'translateY(0)'},{transform:'translateY(134vh) rotate('+Math.random()*560+'deg)'}],{duration:1700+Math.random()*1800,delay:Math.random()*570}).onfinish=()=>f.remove()
 }
}
function go(i){
 if(!pages[i]||page===i)return
 clearTimeout(fireTimer);list(false);$('#burst').replaceChildren()
 if(!decided){decided=wantMusic=true;listen()}
 if(page===3){video.pause();if(wantMusic)listen()}
 pages[page].hidden=true;page=i
 pages[page].hidden=false;document.body.dataset.scene=i;back.hidden=page===0
 pages[i].tabIndex=-1;pages[i].focus({preventScroll:true})
 window.scrollTo(0,0)
 if(i===3){music.pause();if(video.ended)video.currentTime=0;video.play().catch(()=>{if(video.paused)listen()})}
 if(i===4)loadGifts()
 if(i===6){fireTimer=setTimeout(rain,1280);heart.warm()}
 if(i===7&&!reduced)heart.roll(.043)
 if(i===8)rain()
}
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
back.onclick=()=>go(page-1)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#list').hidden)list(false);else if(!document.fullscreenElement)go(page-1)}})
function model(node,key,n,degree,start){
 let pos=start,grip=null,raf,warmed=false
 const frames=[],normal=x=>(Math.round(x)%n+n)%n
 function fetchAt(k){
  if(!frames[k]){let pic=new Image();pic.src='objects/'+key+k*degree+'.webp';frames[k]=pic}
  return frames[k]
 }
 function warm(){
  if(warmed)return
  warmed=true
  let t=0
  const task=setInterval(()=>{fetchAt(normal(pos+t));fetchAt(normal(pos-t));if(++t>n/2)clearInterval(task)},40)
 }
 function draw(angle){
  pos=angle;const k=normal(pos),pic=fetchAt(k)
  const update=()=>{if(k===normal(pos)){node.src=pic.src;node.setAttribute('aria-valuenow',k*degree)}}
  if(pic.complete)update();else pic.onload=update
 }
 function roll(speed){
  cancelAnimationFrame(raf)
  if(reduced){draw(pos+n*.25);return}
  let t0=performance.now()
  function update(t){
   if(grip||Math.abs(speed)<.001||node.closest('section').hidden)return
   const dt=Math.min(48,t-t0);t0=t
   draw(pos+speed*dt);speed*=Math.exp(-dt/495);raf=requestAnimationFrame(update)
  }
  raf=requestAnimationFrame(update)
 }
 node.onpointerdown=e=>{
  warm();cancelAnimationFrame(raf)
  if(!decided&&key==='st'){decided=wantMusic=true;listen()}
  node.setPointerCapture(e.pointerId)
  grip={x:e.clientX,initial:pos,time:performance.now(),speed:0}
 }
 node.onpointermove=e=>{
  if(!grip)return
  const v=grip.initial+(grip.x-e.clientX)*n/Math.max(160,node.clientWidth*.8)
  const now=performance.now()
  grip.speed=Math.max(-.12,Math.min(.12,(v-pos)/Math.max(14,now-grip.time)))
  grip.time=now;draw(v)
 }
 node.onpointerup=e=>{
  if(!grip)return
  const tap=Math.abs(e.clientX-grip.x)<6
  const speed=tap?n/454:grip.speed
  grip=null;roll(speed)
  if(key==='heart')$('#heartLine').textContent='это тебе'
 }
 node.onpointercancel=()=>grip=null
 node.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){
   e.preventDefault();warm();cancelAnimationFrame(raf)
   if(e.key.startsWith('Arrow'))draw(pos+(e.key==='ArrowLeft'?-1:1))
   else roll(n/454)
  }
 }
 return {warm,roll}
}
const stool=model($('#seat'),'st',36,10,2),heart=model($('#heart'),'heart',60,6,0)
window.addEventListener('load',stool.warm)
let id=0
$('#idbtn').onclick=()=>{
 if(id===3){go(2);return}
 id++
 $('#document').classList.add('present')
 $('#passport').src=['gel-full.jpg','4.jpg','4.jpg'][id-1]
 $('#passport').alt=id===1?'Фото Гели':'Фото Гели крупным планом'
 if(id===3)$('#document').classList.add('done')
 $('#order').textContent=['наверное у нее да)','или у нее)))','ну хорошо))'][id-1]
 $('#idbtn').textContent=['нее))','даааа))','тыка)'][id-1]
}
let matched=false,slide
function compare(n){
 $('#range').value=n
 $('#compare').style.setProperty('--split',n+'%')
 if(!matched){
  matched=true
  $('#groupLine').textContent='ПРОСТО ПЕРЕОДЕЛИСЬ'
  $('#match').textContent='видео пруф'
 }
}
$('#range').oninput=e=>{cancelAnimationFrame(slide);compare(+e.target.value)}
$('#match').onclick=()=>{
 if(matched){go(3);return}
 const st=performance.now()
 function move(t){
  const x=reduced?1:Math.min(1,(t-st)/1970)
  compare(Math.round(x<.4?92*(1-x/.4):x<.78?(x-.4)/.38*100:100-50*(x-.78)/.22))
  if(x<1)slide=requestAnimationFrame(move)
 }
 move(st)
}
const preload=[]
function loadGifts(){
 if(preload.length)return
 for(let k=0;k<9;k++){let im=new Image();im.src='objects/gift'+k*10+'.webp';preload.push(im)}
}
const boxes=all('.box')
boxes.forEach((b,i)=>{
 b.onclick=()=>{
  if(b.disabled)return
  b.disabled=true
  b.setAttribute('aria-label',['Бургер','100 лей','Сухарики'][i])
  let j=0
  function unbox(){
   if(j>=9||reduced){b.classList.add('open');return}
   b.querySelector('.parcel').src=preload[(j+i*3)%9].src
   j++;setTimeout(unbox,38)
  }
  unbox()
  const count=boxes.filter(e=>e.disabled).length
  $('#giftLine').textContent=['я попробовал. норм','сто лей. пересчитай','буженина пикантная'][i]
  if(count===3){
   $('#giftTitle').textContent='все тебе'
   $('#giftLine').textContent='но тока в джпг'
   $('#toCake').hidden=false
  }
 }
})
all('.fire').forEach(b=>b.onclick=()=>{
 b.disabled=true
 if(all('.fire').every(f=>f.disabled)){
  $('#wish').textContent='СБУДЕТСЯ'
  $('#hint').textContent='я договорился'
  $('#who').hidden=false;rain()
 }
})
// Restore the original page copy, including edits made in index.html.
const initialLabels = [
 '#order', '#idbtn', '#groupLine', '#match', '#giftTitle',
 '#giftLine', '#wish', '#hint', '#heartLine'
].map(selector => {
 const element = $(selector)
 return [element, element.textContent]
})
const giftLabels = boxes.map(box => box.getAttribute('aria-label'))

$('#restart').onclick=()=>{
 cancelAnimationFrame(slide)
 id=0
 matched=false
 $('#document').classList.remove('present','done')
 $('#range').value=$('#range').defaultValue
 $('#compare').style.setProperty('--split',$('#range').value+'%')
 for(const [element, text] of initialLabels) element.textContent=text
 boxes.forEach((box,i)=>{
  box.disabled=false
  box.classList.remove('open')
  box.setAttribute('aria-label',giftLabels[i])
 })
 $('#toCake').hidden=true
 all('.fire').forEach(b=>b.disabled=false)
 $('#who').hidden=true
 video.currentTime=0
 go(0)
}
