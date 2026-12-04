"use strict";
// GALLERY (photos are edited in gallery-data.js)
const grid=document.getElementById('photo-grid');
const labels={challenge:'The challenge',solutions:'Solutions',behind:'Behind the scenes'};
galleryPhotos.forEach((p,i)=>{
  const card=document.createElement('article');card.className='photo-card in'+(i%5===0?' wide':'');card.dataset.category=p.category;card.dataset.index=i;
  const btn=document.createElement('button');btn.className='photo-open';btn.type='button';btn.setAttribute('aria-label','Open '+p.title);
  const img=document.createElement('img');img.src=p.src;img.alt=p.description;img.loading='lazy';
  const tag=document.createElement('span');tag.className='badge-cat '+p.category;tag.textContent=labels[p.category]||p.category;
  btn.append(img,tag);btn.addEventListener('click',()=>openPhoto(i));
  const info=document.createElement('div');info.className='info';
  const a=document.createElement('span');a.textContent='Photo by '+p.author;
  const h=document.createElement('h3');h.textContent=p.title;
  const d=document.createElement('p');d.textContent=p.description;
  info.append(a,h,d);card.append(btn,info);grid.append(card);
});
document.querySelectorAll('.filter').forEach(f=>{
  const c=f.dataset.filter,n=c==='all'?galleryPhotos.length:galleryPhotos.filter(p=>p.category===c).length;
  const sp=document.createElement('span');sp.className='count';sp.textContent=n;f.append(sp);
  f.addEventListener('click',()=>{
    document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===f);x.setAttribute('aria-pressed',String(x===f))});
    document.querySelectorAll('.photo-card').forEach((k,j)=>{
      k.hidden=c!=='all'&&k.dataset.category!==c;
      k.classList.remove('in');if(!k.hidden){void k.offsetWidth;k.style.animationDelay=(j*40)+'ms';k.classList.add('in')}
    });
  });
});
const lb=document.getElementById('lightbox'),lbImg=document.getElementById('lb-img');let cur=0,lastFocus=null;
const visible=()=>[...document.querySelectorAll('.photo-card')].filter(c=>!c.hidden).map(c=>+c.dataset.index);
function show(i){const p=galleryPhotos[i],list=visible();cur=i;lbImg.src=p.src;lbImg.alt=p.description;
  document.getElementById('lb-cap').textContent=p.title+' — '+p.description+' ('+p.author+')';
  document.getElementById('lb-count').textContent=(list.indexOf(i)+1)+' / '+list.length}
function openPhoto(i){lastFocus=document.activeElement;show(i);lb.hidden=false;document.body.style.overflow='hidden';document.getElementById('lb-close').focus()}
function closePhoto(){lb.hidden=true;document.body.style.overflow='';if(lastFocus)lastFocus.focus()}
function go(d){const list=visible();if(!list.length)return;const pos=list.indexOf(cur);show(list[(pos+d+list.length)%list.length])}
document.getElementById('lb-close').addEventListener('click',closePhoto);
document.getElementById('lb-prev').addEventListener('click',()=>go(-1));
document.getElementById('lb-next').addEventListener('click',()=>go(1));
lb.addEventListener('click',e=>{if(e.target===lb)closePhoto()});
document.addEventListener('keydown',e=>{if(lb.hidden)return;
  if(e.key==='Escape')closePhoto();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);
  else if(e.key==='Tab'){const f=['lb-close','lb-prev','lb-next'].map(id=>document.getElementById(id)),k=f.indexOf(document.activeElement);
    e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
let sx=0;lb.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(dx<0?1:-1)});

// QUIZ: answer is the index (starting at 0) of the correct option
const questions=[
 {q:'What should you do with leftover chemicals such as paint or cleaning products?',options:['Pour them down the drain','Take them to a hazardous-waste collection point','Throw them into a river'],answer:1,explanation:'Hazardous waste must be collected separately so it does not reach our water.'},
 {q:'Which habit helps keep plastic out of rivers and lakes?',options:['Using a reusable bottle','Buying more single-use bottles','Leaving litter near the shore'],answer:0,explanation:'Reusing bottles means less plastic that can end up in nature.'},
 {q:'Why is water pollution dangerous for fish?',options:['It makes fish grow faster','It can lower oxygen and add harmful substances','It has no effect'],answer:1,explanation:'Pollution can reduce oxygen and poison the water, so fish get sick or die.'},
 {q:'What can a river clean-up action achieve?',options:['It removes waste before it harms wildlife','It makes the river dry up','Nothing at all'],answer:0,explanation:'Removing waste early protects animals and keeps water cleaner.'}];
let qi=0,score=0,done=false;
const $=id=>document.getElementById(id);
function showQ(){done=false;const q=questions[qi];
  $('q-progress').textContent='Question '+(qi+1)+' of '+questions.length;$('q-score').textContent='Score: '+score;
  $('q-bar').style.width=(qi/questions.length*100)+'%';$('q-text').textContent=q.q;
  $('q-options').replaceChildren();$('q-feedback').textContent='';$('q-next').hidden=true;
  q.options.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.addEventListener('click',()=>pick(i));$('q-options').append(b)})}
function pick(i){if(done)return;done=true;const q=questions[qi];if(i===q.answer)score++;
  [...$('q-options').children].forEach((b,k)=>{b.disabled=true;if(k===q.answer)b.classList.add('correct');else if(k===i)b.classList.add('wrong')});
  $('q-feedback').textContent=(i===q.answer?'Correct! ':'Not quite. ')+q.explanation;$('q-score').textContent='Score: '+score;
  $('q-next').hidden=false;$('q-next').textContent=qi===questions.length-1?'See my results →':'Next question →'}
$('q-next').addEventListener('click',()=>{qi++;if(qi<questions.length)showQ();else{
  $('q-text').hidden=$('q-options').hidden=$('q-next').hidden=true;$('q-feedback').textContent='';$('q-bar').style.width='100%';
  $('q-finish').hidden=false;$('q-result').textContent='You scored '+score+' out of '+questions.length+'!'}});
$('q-restart').addEventListener('click',()=>{qi=0;score=0;$('q-text').hidden=$('q-options').hidden=false;$('q-finish').hidden=true;showQ()});
showQ();

// SURVEY: votes are saved only in this visitor's browser (localStorage)
const KEY='sdg6-poll-demo-v1',choices=['Reuse a bottle','Join a clean-up','Save water'];
const empty=()=>Object.fromEntries(choices.map(c=>[c,0]));
let votes;try{votes=Object.assign(empty(),JSON.parse(localStorage.getItem(KEY)))}catch{votes=empty()}
function drawVotes(){const total=choices.reduce((s,c)=>s+(votes[c]||0),0),box=$('poll-bars');box.replaceChildren();
  choices.forEach(c=>{const pct=total?Math.round(votes[c]/total*100):0;const row=document.createElement('div');row.className='poll-row';
    const top=document.createElement('div');const n=document.createElement('span');n.textContent=c;const v=document.createElement('span');v.textContent=votes[c]+' vote(s) · '+pct+'%';top.append(n,v);
    const t=document.createElement('div');t.className='track';const f=document.createElement('div');f.className='poll-fill';f.style.width=pct+'%';t.append(f);row.append(top,t);box.append(row)})}
$('poll-vote').addEventListener('click',()=>{const s=document.querySelector('input[name="poll"]:checked');if(!s){alert('Please choose one answer first.');return}
  votes[s.value]++;try{localStorage.setItem(KEY,JSON.stringify(votes))}catch{}$('poll').hidden=true;$('poll-results').hidden=false;drawVotes()});
$('poll-reset').addEventListener('click',()=>{votes=empty();try{localStorage.removeItem(KEY)}catch{}$('poll').hidden=false;$('poll-results').hidden=true;document.querySelectorAll('input[name="poll"]').forEach(x=>x.checked=false)});

// GAME v2: waves, coins, upgrade shop, two bosses and a sanitation fact when you lose (detailed sprites unchanged)
(function(){
  const $g=id=>document.getElementById(id);
  const river=$g('river'),flash=$g('g-msg'),over=$g('g-over'),sub=$g('g-sub'),title=over.querySelector('.g-title'),factBox=$g('g-fact'),
    startBtn=$g('g-start'),shop=$g('g-shop'),shopList=$g('shop-items'),shopSub=$g('g-shop-sub'),nextBtn=$g('g-next'),
    bossBar=$g('boss-bar'),bossName=$g('boss-name'),bossHp=$g('boss-hp'),drone=$g('g-drone');
  const LIVES=3,HEAL=8; // LIVES: how many lives you start with
  const kinds=[['jb','0 0 30 70',26],['jg','0 0 80 70',46],['jc','0 0 40 56',32],['jcup','0 0 40 50',34],['jbarrel','0 0 40 52',38],['jtire','0 0 50 50',42],['jshoe','0 0 60 36',50],['jrings','0 0 50 30',42]];
  const WAVES=[{t:25},{t:25},{boss:0},{t:30},{t:30},{boss:1}];
  const BOSSES=[{name:'PLASTIC KRAKEN',hp:28,hue:0},{name:'SEWAGE BEAST',hp:48,hue:85}];
  const UPG=[
    {id:'net',name:'WIDE NET',desc:'Tap catches nearby waste',cost:[10,20,35]},
    {id:'drone',name:'CLEAN-UP DRONE',desc:'Catches waste for you',cost:[15,25,40]},
    {id:'slow',name:'SLOW CURRENT',desc:'Waste floats slower',cost:[12,22,34]},
    {id:'harpoon',name:'POWER HARPOON',desc:'More damage to bosses',cost:[15,28,45]},
    {id:'heart',name:'EXTRA HEART',desc:'+1 max life and heal',cost:[20,40]}];
  const FACTS=[
    ['DID YOU KNOW','Wastewater treatment plants clean used water so it can safely return to rivers and the sea.'],
    ['SOLUTION','Never flush wet wipes, plastics or medicines. They clog pipes and pollute water.'],
    ['SOLUTION','Pour used cooking oil into a bottle and take it to a collection point, never down the drain.'],
    ['SOLUTION','Take leftover paint and chemicals to a hazardous-waste collection point.'],
    ['SOLUTION','Fix dripping taps and leaking toilets: small leaks waste a lot of water over time.'],
    ['DID YOU KNOW','About 85 % of people in Slovenia use safely managed sanitation (2024).'],
    ['DID YOU KNOW','About 82 % of household wastewater in Slovenia is safely treated (2024).'],
    ['DID YOU KNOW','In Slovenia, small agglomerations are far less connected to public sewers (51.6 %) than large ones (92.7 %), end of 2020.'],
    ['SOLUTION','Septic tanks and small home treatment plants must be emptied and maintained regularly.'],
    ['SOLUTION','Wash your hands with soap: good sanitation and hygiene stop diseases from spreading.'],
    ['DID YOU KNOW','Safe sanitation protects drinking water, rivers and the sea from human waste.'],
    ['SOLUTION','Use a reusable bottle and put litter in a bin. Waste left near rivers ends up in the sea.'],
    ['SOLUTION','Rain gardens and green spaces soak up rainwater, so sewers overflow less in heavy rain.']];
  const BOSS_ART='<defs><radialGradient id="kb" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#8f8f4c"/><stop offset="1" stop-color="#3b3a1c"/></radialGradient></defs>'
   +'<g fill="none" stroke="#2f7d5a" stroke-width="10" stroke-linecap="round"><path d="M60 170c-30 20-40 40-30 56M100 190c-14 20-6 30-14 40M160 190c14 20 6 30 14 40M200 170c30 20 40 40 30 56"/></g>'
   +'<g stroke="#9be8c0" stroke-width="1.4" opacity=".7" fill="none"><path d="M44 196l12-6M38 210l14-8M214 196l-12-6M222 210l-14-8M92 212l8-6M168 212l-8-6"/></g>'
   +'<ellipse cx="130" cy="110" rx="110" ry="84" fill="url(#kb)" stroke="#262510" stroke-width="4"/>'
   +'<g transform="translate(22 44) rotate(-25) scale(1.4)"><use href="#jb"/></g><g transform="translate(176 38) rotate(20) scale(1.1)"><use href="#jg"/></g>'
   +'<g transform="translate(36 120) scale(1.2)"><use href="#jtire"/></g><g transform="translate(184 116) rotate(15) scale(1.2)"><use href="#jbarrel"/></g>'
   +'<g transform="translate(104 24) rotate(-8)"><use href="#jcup"/></g><g transform="translate(112 156) rotate(6)"><use href="#jshoe"/></g>'
   +'<circle cx="100" cy="92" r="16" fill="#fff"/><circle cx="160" cy="92" r="16" fill="#fff"/><circle cx="104" cy="95" r="7" fill="#c0272d"/><circle cx="156" cy="95" r="7" fill="#c0272d"/>'
   +'<path d="M80 72l38 16-2 9-36-11Z M180 72l-38 16 2 9 36-11Z" fill="#1a1a0c"/>'
   +'<path d="M84 132q46 38 92 0q-46 12-92 0Z" fill="#1a0c0c"/><path d="M92 134l6 12 6-9 6 12 6-9 6 12 6-9 6 12 6-9 6 12 6-9 6 8" fill="none" stroke="#fff" stroke-width="3"/>';
  const pad=(n,l)=>String(n).padStart(l,'0');
  let best=0;try{best=+localStorage.getItem('sdg6-best')||0}catch{}
  const fresh=()=>({wave:0,score:0,coins:0,lives:LIVES,max:LIVES,up:{net:0,drone:0,slow:0,harpoon:0,heart:0},items:[],running:false,tLeft:0,spawnIn:0,boss:null,droneT:2,last:0,raf:0});
  let st=fresh(),bossEl=null,ft=0;
  function hud(){
    $g('g-score').textContent='SCORE '+pad(st.score,4);$g('g-coin').textContent='COINS '+st.coins;
    $g('g-wave').textContent='WAVE '+Math.max(1,st.wave)+'/'+WAVES.length;
    $g('g-time').textContent=st.boss?'BOSS':'TIME '+pad(Math.ceil(Math.max(0,st.tLeft)),2);
    $g('g-pol').textContent='LIFE '+'♥'.repeat(st.lives)+'♡'.repeat(Math.max(0,st.max-st.lives));
    river.style.setProperty('--p',(st.max-st.lives)/st.max)}
  function say(t){flash.textContent=t;clearTimeout(ft);ft=setTimeout(()=>{flash.textContent=''},1500)}
  function mk(fishy){
    const el=document.createElement('button');el.type='button';el.className='item'+(fishy?' fishy':'');
    if(fishy){el.setAttribute('aria-label','Fish – do not click');el.innerHTML='<svg viewBox="0 -4 120 66" width="64"><use href="#tail"/><use href="#body"/></svg>'}
    else{const k=kinds[Math.floor(Math.random()*kinds.length)];el.setAttribute('aria-label','Waste – click to remove');
      el.innerHTML='<svg viewBox="'+k[1]+'" width="'+Math.round(k[2]*(.9+Math.random()*.4))+'" style="transform:rotate('+Math.round(Math.random()*70-35)+'deg)"><use href="#'+k[0]+'"/></svg>'}
    return el}
  function spawn(x,y,fishy){
    const el=mk(fishy),it={el,fishy,x,y,v:(55+Math.random()*50)*(1+(st.wave-1)*.17)*(1-.08*st.up.slow)};
    el.style.top=y+'px';el.style.transform='translateX('+x+'px)';
    el.addEventListener('pointerdown',e=>{e.preventDefault();hit(it)});
    river.append(el);st.items.push(it);return it}
  function drop(it,pop){it.gone=true;st.items=st.items.filter(i=>i!==it);if(pop){it.el.classList.add('pop');setTimeout(()=>it.el.remove(),300)}else it.el.remove()}
  function gain(){st.coins++;st.score+=10;hud()}
  function hit(it){if(!st.running||it.gone)return;drop(it,true);if(it.fishy)lose('you hit a fish!');else gain()}
  function lose(r){if(!st.running)return;st.lives--;hud();if(st.lives<=0)finish(false,r);else say('Careful – '+r)}
  // wide net: a tap also catches waste around the pointer
  river.addEventListener('pointerdown',e=>{
    if(!st.running||st.up.net<1||e.target.closest('.g-over'))return;
    const R=[0,46,76,106][st.up.net],rc=river.getBoundingClientRect(),cx=e.clientX,cy=e.clientY;
    const ring=document.createElement('div');ring.className='net-ring';
    ring.style.cssText='left:'+(cx-rc.left-R)+'px;top:'+(cy-rc.top-R)+'px;width:'+2*R+'px;height:'+2*R+'px';river.append(ring);setTimeout(()=>ring.remove(),380);
    st.items.slice().forEach(it=>{if(it.fishy||it.gone)return;const b=it.el.getBoundingClientRect();
      if(Math.hypot(b.left+b.width/2-cx,b.top+b.height/2-cy)<=R+14){drop(it,true);gain()}})});
  function fireDrone(){
    const c=st.items.filter(i=>!i.fishy&&!i.gone&&i.x>0).sort((a,b)=>b.x-a.x)[0];
    drone.classList.add('fire');setTimeout(()=>drone.classList.remove('fire'),180);if(c){drop(c,true);gain()}}
  // bosses
  function makeBoss(i){
    const B=BOSSES[i],w=Math.round(Math.min(230,river.clientWidth*.34));
    bossEl=document.createElement('button');bossEl.type='button';bossEl.className='item boss';bossEl.setAttribute('aria-label','Boss – click to attack');
    bossEl.innerHTML='<svg viewBox="0 0 260 230" width="'+w+'" style="filter:hue-rotate('+B.hue+'deg) saturate(1.2)">'+BOSS_ART+'</svg>';
    bossEl.addEventListener('pointerdown',e=>{e.preventDefault();hurtBoss()});river.append(bossEl);
    st.boss={i,hp:B.hp,max:B.hp,w,h:w*230/260,t:0,y:20,burst:1.2};bossBar.hidden=false;bossName.textContent=B.name;bossHp.style.width='100%'}
  function hurtBoss(){
    if(!st.boss||!st.running)return;const b=st.boss;b.hp=Math.max(0,b.hp-(1+st.up.harpoon));st.score+=5;
    bossEl.classList.add('hit');setTimeout(()=>bossEl&&bossEl.classList.remove('hit'),110);
    bossHp.style.width=(100*b.hp/b.max)+'%';hud();if(b.hp<=0){say('BOSS DEFEATED!');waveClear()}}
  function updateBoss(dt){
    const b=st.boss,angry=b.hp<b.max/2;b.t+=dt;
    const amp=Math.max(0,(river.clientHeight-b.h-50)/2);b.y=24+amp+Math.sin(b.t*(angry?2.2:1.4))*amp;
    bossEl.style.transform='translateY('+b.y+'px)';
    b.burst-=dt;
    if(b.burst<=0){const n=angry?5:3;for(let k=0;k<n;k++)spawn(b.w-34,b.y+b.h*.3+Math.random()*b.h*.35,Math.random()<.2);b.burst=angry?1.5:2.3}}
  // flow of the game
  function frame(t){
    if(!st.running)return;const dt=Math.min(.05,(t-st.last)/1000||0);st.last=t;
    if(st.boss)updateBoss(dt);
    else{st.tLeft-=dt;st.spawnIn-=dt;if(st.spawnIn<=0){spawn(-80,10+Math.random()*(river.clientHeight-100),Math.random()<.25);st.spawnIn=Math.max(.4,1.05-(st.wave-1)*.09)}}
    if(st.up.drone>0){st.droneT-=dt;if(st.droneT<=0){fireDrone();st.droneT=[0,2.4,1.7,1.1][st.up.drone]}}
    const w=river.clientWidth;
    for(const it of st.items.slice()){it.x+=it.v*dt;it.el.style.transform='translateX('+it.x+'px)';
      if(it.x>w){drop(it,false);if(!it.fishy){lose('a piece of waste got away!');if(!st.running)return}}}
    hud();
    if(!st.boss&&st.tLeft<=0){st.tLeft=0;return waveClear()}
    st.raf=requestAnimationFrame(frame)}
  function clearField(){st.items.forEach(i=>i.el.remove());st.items=[];if(bossEl){bossEl.remove();bossEl=null}st.boss=null;bossBar.hidden=true;river.classList.remove('playing')}
  function startWave(){
    st.wave++;const cfg=WAVES[st.wave-1];clearField();drone.hidden=st.up.drone<1;st.droneT=1.2;
    if(cfg.boss!==undefined){makeBoss(cfg.boss);say('BOSS! '+BOSSES[cfg.boss].name)}else{st.tLeft=cfg.t;st.spawnIn=.5;say('WAVE '+st.wave)}
    st.running=true;over.hidden=true;shop.hidden=true;river.classList.add('playing');hud();st.last=performance.now();st.raf=requestAnimationFrame(frame)}
  function waveClear(){
    st.running=false;cancelAnimationFrame(st.raf);const boss=WAVES[st.wave-1].boss!==undefined;clearField();
    st.score+=100*st.wave;st.coins+=5*st.wave+(boss?25:0);hud();
    if(st.wave>=WAVES.length)return finish(true,'');
    renderShop();shop.hidden=false;shop.scrollTop=0}
  function renderShop(){
    shopSub.textContent='WAVE '+st.wave+' CLEARED · COINS '+st.coins+(WAVES[st.wave].boss!==undefined?' · BOSS NEXT!':'');shopList.replaceChildren();
    UPG.forEach(u=>{
      const lv=st.up[u.id],max=u.cost.length,maxed=lv>=max,c=maxed?0:u.cost[lv],card=document.createElement('button');
      card.type='button';card.className='shop-item';card.disabled=maxed||st.coins<c;
      card.innerHTML='<b>'+u.name+'</b><span>'+u.desc+'</span><i>'+'■'.repeat(lv)+'□'.repeat(max-lv)+'</i><em>'+(maxed?'MAX':c+' COINS')+'</em>';
      card.addEventListener('click',()=>{st.coins-=c;st.up[u.id]++;if(u.id==='heart'){st.max++;st.lives++}renderShop()});shopList.append(card)});
    const h=document.createElement('button');h.type='button';h.className='shop-item';h.disabled=st.lives>=st.max||st.coins<HEAL;
    h.innerHTML='<b>HEAL ♥</b><span>Restore 1 life</span><i>&nbsp;</i><em>'+HEAL+' COINS</em>';
    h.addEventListener('click',()=>{st.coins-=HEAL;st.lives++;renderShop()});shopList.append(h);hud()}
  function finish(won,reason){
    st.running=false;cancelAnimationFrame(st.raf);clearField();drone.hidden=true;flash.textContent='';
    best=Math.max(best,st.score);try{localStorage.setItem('sdg6-best',best)}catch{}
    const f=FACTS[Math.floor(Math.random()*FACTS.length)];
    title.innerHTML=won?'You <span>win!</span>':'Game <span>over</span>';
    sub.textContent=(won?'You cleaned the river!':'You lost: '+reason)+' Wave '+st.wave+' · Score '+st.score+' · Best '+best;
    factBox.innerHTML='<b>'+f[0]+':</b> '+f[1];factBox.hidden=false;
    over.classList.add('ended');startBtn.textContent=won?'▶ PLAY AGAIN':'↻ TRY AGAIN';shop.hidden=true;over.hidden=false;hud();startBtn.focus()}
  startBtn.addEventListener('click',()=>{st=fresh();factBox.hidden=true;startWave()});
  nextBtn.addEventListener('click',startWave);
  hud();
})();

// BEFORE / AFTER slider
const ba=document.getElementById('ba'),baRange=document.getElementById('ba-range');
baRange.addEventListener('input',()=>ba.style.setProperty('--x',baRange.value+'%'));

// FACTS: count up the numbers and fill the bars when the section scrolls into view
(function(){const nums=document.querySelectorAll('[data-count]'),bars=document.querySelectorAll('.fbar>i'),sec=document.getElementById('facts');if(!sec)return;
  const run=el=>{const to=+el.dataset.count,t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0)};
  const go=()=>{nums.forEach(run);bars.forEach(b=>b.style.width=b.dataset.w+'%')};
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){nums.forEach(n=>n.textContent='0');
    const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){go();io.disconnect()}},{threshold:.25});io.observe(sec)}
  else{bars.forEach(b=>b.style.width=b.dataset.w+'%')}
})();

// FISH: build the animated fish in the background
document.querySelectorAll('.fish svg').forEach((s,i)=>{s.setAttribute('viewBox','0 -4 120 66');
  s.innerHTML='<use href="#tail" class="tail" style="animation-delay:-'+(i*0.37).toFixed(2)+'s"/><use href="#body"/>'});
