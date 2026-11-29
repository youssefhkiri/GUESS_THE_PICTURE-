// ---------- Question database: [id, picture emoji(s), answer, category, optional image URL] ----------
const DB={
easy:[["🐭","Mickey Mouse","Cartoons","Mickey Mouse"],["🧽","SpongeBob SquarePants","Cartoons","SpongeBob SquarePants (character)"],["👸❄️","Elsa","Disney & Pixar","Elsa (Frozen)"],["🦁👑","Simba","Disney & Pixar","Simba"],["🚀","Buzz Lightyear","Disney & Pixar","Buzz Lightyear"],["🤠","Woody","Disney & Pixar","Sheriff Woody"],["🕷️","Spider-Man","Superheroes","Spider-Man"],["🦇","Batman","Superheroes","Batman"],["🍄","Mario","Video Games","Mario"],["🦔💨","Sonic","Video Games","Sonic the Hedgehog (character)"],["🟡⚡","Pikachu","Anime","Pikachu"],["🍯🐻","Winnie the Pooh","Disney & Pixar","Winnie-the-Pooh (character)"],["🧞","Genie","Disney & Pixar","Genie (Aladdin)"],["🐰🥕","Bugs Bunny","Cartoons","Bugs Bunny"]],
medium:[["🍥","Naruto Uzumaki","Anime","Naruto Uzumaki"],["🏴‍☠️👒","Monkey D. Luffy","Anime","Monkey D. Luffy"],["🐉🟠","Goku","Anime","Goku"],["🗡️🧝","Link","Video Games","Link (The Legend of Zelda)"],["🧙‍♂️","Gandalf","Movies","Gandalf"],["🪖🟢","Master Chief","Video Games","Master Chief (Halo)"],["🧪💊","Walter White","TV Series","Walter White (Breaking Bad)"],["🐲👑","Daenerys Targaryen","TV Series","Daenerys Targaryen"],["🤖🌱","WALL-E","Disney & Pixar","WALL-E (character)"],["🥒🧪","Rick Sanchez","TV Series","Rick Sanchez (Rick and Morty)"],["🍫🎩","Willy Wonka","Movies","Willy Wonka"],["🔦🩸","Eleven","TV Series","Eleven (Stranger Things)"],["👊🥚","Saitama","Anime","Saitama (One-Punch Man)"],["🎃💀","Jack Skellington","Movies","Jack Skellington"]],
hard:[["🚬🔫","Spike Spiegel","Anime","Spike Spiegel"],["📓✍️","Light Yagami","Anime","Light Yagami"],["🍎🖤","Ryuk","Anime","Ryuk"],["🦅🗡️","Ezio Auditore","Video Games","Ezio Auditore"],["🪓😡","Kratos","Video Games","Kratos (God of War)"],["🐺⚔️","Geralt of Rivia","Video Games","Geralt of Rivia"],["😈🔫","Dante","Video Games","Dante (Devil May Cry)"],["🍷🧠","Hannibal Lecter","Movies","Hannibal Lecter"],["🫖🔥","Uncle Iroh","Cartoons","Iroh"],["🐀🥋","Master Splinter","Cartoons","Master Splinter"],["🥶🧊","Mr. Freeze","Superheroes","Mr. Freeze"],["🎭📓","Rorschach","Superheroes","Rorschach (comics)"],["🎣🌿","Gon Freecss","Anime","Gon Freecss"],["🌳☔","Totoro","Anime","Totoro"]]};
let id=0;for(const d in DB)DB[d]=DB[d].map(([pic,name,cat,wiki,img])=>({id:++id,pic,name,cat,wiki,img:img||null,diff:d}));
const DIFF={easy:{n:"Easy",e:"🟢",c:"#22c55e",d:"Famous cartoons and animated movie heroes. Super recognizable!"},medium:{n:"Medium",e:"🟡",c:"#eab308",d:"Anime, gaming icons, movie and TV legends."},hard:{n:"Hard",e:"🔴",c:"#ef4444",d:"Rare, obscure and tricky characters. Experts only!"}};
const GR=["linear-gradient(135deg,#7c3aed,#ec4899)","linear-gradient(135deg,#2563eb,#06b6d4)","linear-gradient(135deg,#f97316,#ec4899)","linear-gradient(135deg,#059669,#3b82f6)","linear-gradient(135deg,#a855f7,#3b82f6)"];
const N=10,TIME=10000;
// ---------- Helpers ----------
const $=s=>document.querySelector(s),app=$("#app");
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let name=store.get("gtp_name",""),sound=store.get("gtp_sound",true),G=null,raf=0,nextT=0,ctx=null;
// ---------- Real pictures: Wikipedia lead images (one batched request, cached) ----------
const IMG=store.get("gtp_imgs",{});let imgReady=null;
function loadImages(){
if(imgReady)return imgReady;
const titles=[...new Set(Object.values(DB).flat().filter(q=>q.wiki&&!q.img&&!IMG[q.wiki]).map(q=>q.wiki))],jobs=[];
for(let k=0;k<titles.length;k+=50){
const part=titles.slice(k,k+50);
const url="https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pilicense=any&pithumbsize=640&redirects=1&format=json&origin=*&titles="+encodeURIComponent(part.join("|"));
jobs.push(fetch(url).then(r=>r.json()).then(j=>{
const q=j.query||{},hop={},thumb={};
(q.normalized||[]).concat(q.redirects||[]).forEach(m=>{hop[m.from]=m.to});
Object.values(q.pages||{}).forEach(p=>{if(p.thumbnail)thumb[p.title]=p.thumbnail.source});
part.forEach(t=>{let x=t,n=0;while(hop[x]&&n++<4)x=hop[x];if(thumb[x])IMG[t]=thumb[x]});
}).catch(()=>{}));}
imgReady=Promise.all(jobs).then(()=>store.set("gtp_imgs",IMG));
return imgReady;}
const picOf=q=>q.img||IMG[q.wiki]||null;
function thumb(q){const u=picOf(q);return u?`<img class="th" alt="" src="${esc(u)}" data-e="${q.pic}" onerror="this.replaceWith(document.createTextNode(this.dataset.e))">`:q.pic}
// floating background
$("#bg").innerHTML=Array.from({length:14},(_,i)=>`<span style="left:${Math.random()*100}%;animation-duration:${14+Math.random()*16}s;animation-delay:${-Math.random()*20}s">${["🎮","⭐","🎯","🔥","⚡","🏆","🎲"][i%7]}</span>`).join("");
// ---------- Sound (WebAudio, no files) ----------
function beep(f,d,t="sine",v=.12,delay=0){if(!sound)return;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+delay;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+d)}catch(e){}}
const sfx={click:()=>beep(520,.08,"triangle"),ok:()=>{beep(660,.12,"triangle");beep(880,.2,"triangle",.12,.1)},no:()=>{beep(200,.3,"sawtooth",.1)},warn:()=>beep(900,.08,"square",.06),tick:()=>beep(1200,.06,"square",.08),done:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.25,"triangle",.12,i*.14))};
function setSnd(){$("#snd").textContent=sound?"🔊":"🔇";$("#snd").setAttribute("aria-pressed",sound)}
$("#snd").onclick=()=>{sound=!sound;store.set("gtp_sound",sound);setSnd();sfx.click()};setSnd();
// ---------- Screen helper ----------
function show(html){stop();app.innerHTML=`<div class="scr">${html}</div>`}
function stop(){cancelAnimationFrame(raf);clearTimeout(nextT);raf=0}
function on(sel,fn){const el=app.querySelector(sel);if(el)el.onclick=()=>{sfx.click();fn()}}
function toast(t,c){const d=document.createElement("div");d.id="toast";d.style.color=c||"#fde047";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
function confetti(n=70){const cols=["#a855f7","#3b82f6","#ec4899","#22c55e","#eab308"];for(let i=0;i<n;i++){const d=document.createElement("i");d.className="cf";d.style.cssText=`left:${Math.random()*100}vw;background:${cols[i%5]};animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()*.6}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4800)}}
// ---------- Screens ----------
function home(){
show(`<div class="logo">🎯</div><h1>GUESS THE PICTURE! 🎯</h1><p class="sub">Think fast. Guess smart. Beat the clock!</p>
<div class="card"><div class="chars"><span>🐭</span><span>🍄</span><span>🕷️</span><span>🟡⚡</span><span>🧙‍♂️</span></div>
<div class="how"><div>🖼️<br>Look at the picture</div><div>🤔<br>Pick the right name</div><div>⏱️<br>10 seconds each!</div></div>
<button class="btn" id="go">START PLAYING 🚀</button></div>`);
on("#go",()=>name?pickDiff():askName());}
function askName(){
show(`<div class="card"><h2>Who’s playing? 🎮</h2><input id="nm" maxlength="14" placeholder="Enter your nickname..." value="${esc(name)}" autocomplete="off"><p class="err" id="er"></p><button class="btn" id="ok">LET’S GO! ✨</button><button class="link" id="bk">← Back</button></div>`);
const inp=$("#nm"),sub=()=>{const v=inp.value.trim();if(!v){$("#er").textContent="Please enter a nickname first! 😅";inp.focus();sfx.no();return}name=v;store.set("gtp_name",name);sfx.click();pickDiff()};
inp.focus();inp.onkeydown=e=>{if(e.key==="Enter")sub()};$("#ok").onclick=sub;on("#bk",home);}
function pickDiff(){
const best=store.get("gtp_best",{});
show(`<h2>Welcome, ${esc(name)}! Ready to play? 🔥</h2><p class="sub">Choose your difficulty</p><div class="diffs">${Object.keys(DIFF).map(k=>`<button class="diff" data-k="${k}" style="--c:${DIFF[k].c}"><span class="e">${DIFF[k].e}</span><span><b>${DIFF[k].n}</b><small>${DIFF[k].d}</small><small>🏅 Best: ${best[k]||0}</small></span></button>`).join("")}</div>
<button class="link" id="cn">✏️ Change nickname</button><button class="link" id="hm">🏠 Back to home</button>`);
app.querySelectorAll(".diff").forEach(b=>b.onclick=()=>{sfx.click();start(b.dataset.k)});on("#cn",askName);on("#hm",home);}
// ---------- Game ----------
function start(diff){
const pool=DB[diff],qs=shuf(pool).slice(0,N).map(q=>({...q,opts:shuf([q.name,...shuf(pool.filter(x=>x.name!==q.name)).slice(0,3).map(x=>x.name)])}));
G={diff,qs,i:0,score:0,streak:0,best:0,ok:0,bad:0,rec:[],times:[],lock:false};const me=G;show(`<div class="card"><div class="logo">🖼️</div><h2 id="ldp">Loading pictures…</h2><p class="sub">Get ready!</p></div>`);Promise.race([loadImages(),new Promise(r=>setTimeout(r,4000))]).then(()=>{if(G===me&&app.querySelector("#ldp"))ask()});}
function ask(){
const q=G.qs[G.i];G.lock=false;G.cur=q;
show(`<div class="top"><span class="pill">👤 ${esc(name)}</span><span class="pill">⭐ <span id="sc">${G.score}</span></span><span class="pill">${G.i+1}/${N}</span></div>
<div class="bar"><i id="bar"></i></div>
<div class="pic" id="pic" style="background:${GR[(q.id)%GR.length]}"><span id="em">${q.pic}</span><div class="timer" id="tm"><span id="te">😊</span><span id="tn">10</span></div></div>
<div class="q">WHO IS THIS CHARACTER? 🤔</div>
<div class="ans">${q.opts.map((o,i)=>`<button class="a" data-i="${i}">${esc(o)}</button>`).join("")}</div>
<p class="sub" style="margin-top:12px">🔥 Streak: ${G.streak} · Best: ${G.best} · ✅ ${G.ok} · ❌ ${G.bad}</p>`);
app.querySelectorAll(".a").forEach(b=>b.onclick=()=>pick(+b.dataset.i));
let end=0,lastSec=11;
const EM=s=>s>=6?"😊":["⏰","💀","⚡","😱","😬","😮"][s];
const tick=now=>{
const left=Math.max(0,end-now),sec=Math.ceil(left/1000),el=$("#tm");if(!el)return;
$("#bar").style.width=(left/TIME*100)+"%";$("#tn").textContent=sec;$("#te").textContent=EM(sec);
if(sec!==lastSec){lastSec=sec;if(sec<=3&&sec>0)sfx.tick();else if(sec===5)sfx.warn()}
el.className="timer"+(sec<=3&&sec>0?" d":sec<=5&&sec>0?" w":"");
const pic=$("#pic");pic.classList.toggle("shake",sec===1&&left>0);pic.classList.toggle("flash",sec===1&&left>0);
if(left<=0){timeout();return}
raf=requestAnimationFrame(tick)};
const go=()=>{if(G.lock||G.cur!==q)return;app.querySelectorAll(".a").forEach(b=>b.disabled=false);G.t0=performance.now();end=G.t0+TIME;raf=requestAnimationFrame(tick)};
const u=picOf(q);
if(!u){go();return}
app.querySelectorAll(".a").forEach(b=>b.disabled=true);$("#pic").classList.add("ldg");
const im=new Image();let done=false;
const fin=ok=>{if(done)return;done=true;const p=$("#pic");if(p){if(ok){im.alt="";p.insertBefore(im,p.firstChild);$("#em").style.display="none"}p.classList.remove("ldg")}go()};
im.onload=()=>fin(true);im.onerror=()=>fin(false);setTimeout(()=>fin(false),3500);im.src=u;}
function reveal(sel,timeUp){
const q=G.qs[G.i];app.querySelectorAll(".a").forEach((b,i)=>{b.disabled=true;if(q.opts[i]===q.name)b.classList.add("ok");else if(i===sel)b.classList.add("no");else b.classList.add("dim")});
const p=$("#pic");if(p){p.classList.remove("shake","flash")}
if(timeUp){$("#tn").textContent="0";$("#te").textContent="⏰"}
nextT=setTimeout(()=>{G.i++;G.i>=N?results():ask()},1500);}
function pick(i){
if(G.lock)return;G.lock=true;cancelAnimationFrame(raf);
const q=G.qs[G.i],el=performance.now()-G.t0,right=q.opts[i]===q.name;G.times.push(Math.min(el,TIME));
let pts=0;
if(right){const bonus=Math.round((1-el/TIME)*50);pts=100+Math.max(0,bonus);G.score+=pts;G.ok++;G.streak++;G.best=Math.max(G.best,G.streak);sfx.ok();
if(G.streak===3)toast("🔥 3 IN A ROW!","#fb923c");else if(G.streak===5)toast("⚡ AMAZING!","#fde047");else if(G.streak===N)toast("🏆 PERFECT STREAK!","#fbbf24");else toast("+"+pts,"#4ade80");
if(G.streak>=N)confetti(50)}
else{G.bad++;G.streak=0;sfx.no();toast("❌ Oops!","#f87171")}
G.rec.push({q,chosen:q.opts[i],right,pts,t:el});reveal(i,false);
const s=$("#sc");if(s)s.textContent=G.score;}
function timeout(){
if(G.lock)return;G.lock=true;const q=G.qs[G.i];
G.bad++;G.streak=0;G.times.push(TIME);G.rec.push({q,chosen:null,right:false,pts:0,t:TIME});sfx.no();toast("⏰ TIME’S UP!","#f87171");reveal(-1,true);}
// ---------- Results ----------
function results(){
const acc=Math.round(G.ok/N*100),avg=(G.times.reduce((a,b)=>a+b,0)/G.times.length/1000).toFixed(1);
const [tr,msg]=acc>=90?["🏆","LEGENDARY!"]:acc>=70?["🔥","AMAZING JOB!"]:acc>=40?["⭐","GOOD TRY!"]:["💪","KEEP PRACTICING!"];
const best=store.get("gtp_best",{}),isNew=G.score>(best[G.diff]||0);if(isNew){best[G.diff]=G.score;store.set("gtp_best",best)}
show(`<div class="card"><div class="trophy">${tr}</div><h2 style="font-size:30px">${msg}</h2><p class="sub">${esc(name)} · ${DIFF[G.diff].e} ${DIFF[G.diff].n}${isNew?" · 🎉 NEW HIGH SCORE!":""}</p>
<div class="big" id="fs">0</div>
<div class="stats"><div class="stat"><b>${acc}%</b><small>Accuracy</small></div><div class="stat"><b>${avg}s</b><small>Avg. response</small></div><div class="stat"><b>✅ ${G.ok}</b><small>Correct</small></div><div class="stat"><b>❌ ${G.bad}</b><small>Wrong</small></div><div class="stat"><b>🔥 ${G.best}</b><small>Best streak</small></div><div class="stat"><b>🏅 ${best[G.diff]}</b><small>High score</small></div></div>
<button class="btn" id="pa">PLAY AGAIN 🔁</button><button class="btn alt" id="rv">REVIEW ANSWERS 🔍</button><button class="btn alt" id="cd">CHANGE DIFFICULTY 🎚️</button><button class="btn alt" id="cn">CHANGE NAME ✏️</button><button class="btn alt" id="hm">BACK TO HOME 🏠</button></div>`);
sfx.done();if(acc>=70||isNew)confetti(90);
const f=$("#fs"),t0=performance.now(),tot=G.score,step=n=>{const p=Math.min(1,(n-t0)/1200);f.textContent=Math.round(tot*(1-Math.pow(1-p,3)));if(p<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
const S=G;on("#pa",()=>start(S.diff));on("#rv",()=>review(S));on("#cd",pickDiff);on("#cn",askName);on("#hm",home);}
function review(S){
show(`<div class="card"><h2>Review answers 🔍</h2>${S.rec.map(r=>`<div class="rv ${r.right?"ok":"no"}"><span class="e">${thumb(r.q)}</span><div><b>${esc(r.q.name)}</b><small>${r.chosen===null?"⏰ No answer":r.right?"✅ Correct · +"+r.pts:"❌ You said: "+esc(r.chosen)} · ${(r.t/1000).toFixed(1)}s · ${esc(r.q.cat)}</small></div></div>`).join("")}<button class="btn" id="bk">← Back to results</button></div>`);
on("#bk",()=>{G=S;results()});}
loadImages();
home();
