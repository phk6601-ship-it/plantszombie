/* ===== 학생 화면 ===== */
const SOLO=TRIAL||Q.has('teacher'),MEK='me-'+ROOM+(DEMO?'-demo'+(Q.get('s')||''):'')+(SOLO?'-solo':'');
let S=Object.assign({},STATE0),CFG=Object.assign({},CFG0),me=null,online=SOLO,ready=false,FN=null,G=null,scr='',W=1280,H=720,FY=64,DPR=1,armed=null,drag=null,sel=null,paused=false,guide=0,warned=0,IM=[],CP=[],stopT=0,stopC=0;const SPD=1.35; // 빠르기는 늘 같아요

const DEV=(()=>{let d=store.get('dev');if(!d){d=Math.random().toString(36).slice(2,12);store.set('dev',d)}return d+(Q.get('s')||'')})();
const clock=()=>S.paused||NET.now(),expired=()=>S.open&&S.openAt&&NET.now()-S.openAt>HOURS12;
const cv=$('#cv'),g=cv.getContext('2d');let bg=null,bgM=null;
const keyMove=o=>{const n={};for(const k in o||{}){const i=+k.slice(1);n['s'+(i>3?i+3:i)]=o[k]}return n}; // 새 맵이 4번 자리에 들어가서 예전 기록을 뒤로 옮겨요
const newMe=o=>{if(o.best&&o.v!==2){o.best=keyMove(o.best);o.stars=keyMove(o.stars)}return Object.assign({v:2,best:{},stars:{},lab:{},cards:{},seen:{},sd:0,res:null},o)};
$('#icH').innerHTML=HEART;$('#icW').innerHTML=DROP;
/* ---- 화면 크기 ---- */
function layout(){const vw=innerWidth,vh=innerHeight;H=Math.max(720,Math.min(900,Math.round(1280*vh/vw)));const k=Math.min(vw/W,vh/H),s=$('#stage');s.style.width=W+'px';s.style.height=H+'px';s.style.transform=`scale(${k}) translate(-50%,-50%)`;DPR=Math.min(2,Math.max(1,k*(window.devicePixelRatio||1)));SPR=2;cv.width=W*DPR;cv.height=H*DPR;FY=62+Math.round((H-62-98-FH)/2);bgM=null;if(G)drawBg()}
function drawBg(){if(bgM===G.m)return;bgM=G.m;bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const b=bg.getContext('2d');b.scale(DPR,DPR);drawMap(b,G.m,W,H,FY)}
addEventListener('resize',layout);
const show=n=>{scr=n;for(const k of['bat','map','lab','dex','join'])$('#'+k).hidden=k!==n};
let tipH=0;function tip(t,ms=2200){const e=$('#tip');e.textContent=t;e.style.top=(G&&G.m.lane?FY+257:76)+'px';e.classList.remove('off');clearTimeout(tipH);if(ms)tipH=setTimeout(()=>e.classList.add('off'),ms)}
function banner(a,b=''){const e=$('#ban');e.innerHTML=`${a}<small>${b}</small>`;e.hidden=true;void e.offsetWidth;e.hidden=false;clearTimeout(banner.h);banner.h=setTimeout(()=>e.hidden=true,2100)}
/* ---- 저장 ---- */
function save(now){if(!me)return;me.score=scoreOf(me);store.set(MEK,me);if(SOLO||!NET.db)return;const lv=G&&!G.over?{s:G.fin?99:G.s,w:G.w+1,n:G.nw,h:G.hearts}:null;
  NET.db.update('players/p'+me.num,{num:me.num,name:me.name,color:me.color,dev:DEV,gid:S.gid,on:true,at:NET.now(),score:me.score,v:2,best:me.best,stars:me.stars,lab:me.lab,cards:me.cards,seen:me.seen,sd:me.sd,res:me.res,lv,fin:me.fin||null}).catch(()=>{})}
/* ---- 스테이지 지도 ---- */
const thumb={};function mapImg(i){if(!thumb[i]){const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.scale(.5,.5);const m=MAPS[i];drawMap(x,m,1280,720,80);x.save();x.translate(0,80);m.homes.forEach(h=>drawHome(x,h[0],h[1],1,0,0,m.lane?.72:1));x.restore();thumb[i]=c.toDataURL('image/jpeg',.8)}return thumb[i]}
function openMap(){G=null;show('map');const t=topOf(me),n=t+1;
  $('#mTop').innerHTML=`<span id="mT"></span><span>점수 ${me.score||0}</span><span><i class="ic">${SEED}</i>${me.sd}</span><button class="btn g" id="gL">씨앗 연구소${canLab()?' !':''}</button><button class="btn w" id="gD">도감</button>${SOLO&&!TRIAL?'':''}`;
  $('#gL').onclick=()=>{sfx.tap();openLab()};$('#gD').onclick=()=>{sfx.tap();openDex()};
  $('#map h1').textContent=n>LAST?'끝없는 밤에 도전!':'어디를 지킬까요?';
  $('#wl').innerHTML=MAPS.map((m,i)=>{const a=i*3+1,lk=n<a;return`<div class="wd ${lk?'lk':''}" style="background-image:url(${mapImg(i)})"><h2>${m.n}${lk?' (잠김)':''}</h2><div class="st">${[0,1,2].map(j=>{const s=a+j,z=me.stars['s'+s]||0,nw=s===n;return`<button class="nd ${nw?'now':''}" data-s="${s}" ${s>n?'disabled':''}>${isBoss(s)?'대장전':s}<small>${s<=t?[1,2,3].map(q=>`<i class="${q<=z?'':'n'}">${SEED}</i>`).join(''):nw?'도전!':''}</small>${isBoss(s)?`<em style="background-image:url(${imgOf('e',BK[i],Math.min(4,i+1))})"></em>`:''}</button>`}).join('')}</div></div>`}).join('')
   +`<div class="wd ${n>LAST?'':'lk'}" style="background-image:url(${mapImg(4)})"><h2>끝없는 밤${n>LAST?'':' (잠김)'}</h2><div class="st"><button class="nd ${n>LAST?'now':''}" data-s="${Math.max(n,LAST+1)}" ${n>LAST?'':'disabled'} style="font-size:23px">${n>LAST?`${n-LAST}단계 도전!`:'다섯 곳을 모두 지키면 열려요'}</button></div></div>`;
  $$('#wl [data-s]').forEach(b=>b.onclick=()=>{sfx.tap();brief(+b.dataset.s)})}
/* 시작 전 안내: 새 시들이와 내성 */
function brief(s){const nw=newEnemy(s),bk=nw&&(EN[nw].boss||s>1)?nw:null,un=PK.filter(k=>UNLOCK[k]===s&&s>1&&k!=='jjil'),r=s===topOf(me)+1?me.res:null,box=(img,a,b,c)=>`<div style="width:238px;background:${c};border-radius:20px;padding:12px"><div style="height:104px;background:url(${img}) center/contain no-repeat"></div><div style="font-size:25px">${a}</div><div style="font-size:18px;line-height:1.25;color:#5d4b55">${b}</div></div>`;
  const L=[];un.forEach(k=>L.push(box(imgOf('p',k,2),'새 씨앗! '+PL[k].n,PL[k].d,'#dff2d8')));if(bk)L.push(box(imgOf('e',bk,tierOf(s)),(EN[bk].boss?'':'새로운 ')+EN[bk].n,EN[bk].d,'#e5dcef'));if(r)L.push(box(imgOf('p',r,1,1),PL[r].n+' 내성','지난번에 많이 써서 시들이가 익숙해졌어요. 다른 씨앗도 섞어요!','#fbe3d2'));if(s===4)L.unshift(box(imgOf('p','jjil',3),'곧은 다리 네 줄!','다리 위에 줄줄이 심어 길을 막아요. 찔레 울타리를 앞에 세워요','#dff2d8'));if((s-1)%3===0&&tierOf(s)>tierOf(s-1)&&s<=LAST)L.unshift(box(imgOf('e','sid',tierOf(s)),'시들이가 진화했어요',['','','나뭇잎 방패를 든 시들이가 나와요','뿔이 나고 다친 곳이 천천히 나아요','서리를 두르고, 다치면 더 빨라져요'][tierOf(s)],'#e5dcef'));
  if(!L.length)L.push(box(imgOf('e','sid',1),'시들이가 와요','어린나무에 닿기 전에 막아 주세요','#e5dcef'));
  $('#pop').innerHTML=`<div class="card"><h2 style="font-size:40px">${stageName(s)}</h2><div style="display:flex;gap:14px;justify-content:center;margin:18px 0 22px">${L.slice(0,4).join('')}</div><button class="btn w" id="p0">돌아가기</button> <button class="btn" id="p1" style="font-size:32px;padding:13px 46px">시작!</button></div>`;$('#pop').hidden=false;$('#p0').onclick=()=>{sfx.tap();$('#pop').hidden=true};$('#p1').onclick=()=>{$('#pop').hidden=true;start(s)}}
/* ---- 연구소 ---- */
const labOpen=k=>UNLOCK[k]<=topOf(me)+1,canLab=()=>PK.some(k=>k!=='san'&&labOpen(k)&&(me.lab[k]||0)<LABMAX&&labCost(me.lab[k]||0)<=me.sd);
function openLab(){show('lab');$('#lab').innerHTML=`<div class="hd"><h1>씨앗 연구소</h1><span><i class="ic">${SEED}</i>별씨 ${me.sd}개</span><button class="btn" id="lx">돌아가기</button></div><div class="lg">${PK.map(k=>{const o=labOpen(k),l=me.lab[k]||0,c=labCost(l);return`<div class="lc ${o?'':'lk'}"><i class="p" style="background-image:url(${imgOf('p',k,Math.min(5,1+Math.ceil(l*.67)))})"></i><h3>${PL[k].n}</h3><p>${o?PL[k].d:`${stageName(UNLOCK[k])}에서 만나요`}</p>${o&&k!=='san'?`<div class="dots">${Array.from({length:LABMAX},(_,i)=>`<u class="${i<l?'on':''}"></u>`).join('')}</div><button class="btn g" data-k="${k}" ${l>=LABMAX||c>me.sd?'disabled':''}>${l>=LABMAX?'끝까지 연구했어요':`${k==='jjil'?'튼튼함':'피해'} +20% · 별씨 ${c}`}</button>`:o?'<p>옆 식물을 빠르게 해 줘요</p>':''}</div>`}).join('')}<div class="lc" style="background:#dff2d8;grid-column:span 2"><h3 style="margin-top:4px">내 능력 카드</h3><p style="font-size:18px;text-align:left;width:100%;overflow:auto;line-height:1.45">${Object.keys(me.cards).map(k=>`${CARDS[k].n}${me.cards[k]>1?' ×'+me.cards[k]:''}`).join('<br>')||'한 곳을 지킬 때마다 카드를 한 장 골라요'}</p></div></div>`;
  $('#lx').onclick=()=>{sfx.tap();openMap()};$$('#lab [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,l=me.lab[k]||0;if(labCost(l)>me.sd)return;me.sd-=labCost(l);me.lab[k]=l+1;sfx.up(l);save();openLab()})}
function openDex(){show('dex');const n=topOf(me)+1;$('#dex').innerHTML=`<div class="hd"><h1>도감: 씨앗은 어떻게 퍼질까?</h1><button class="btn" id="dx">돌아가기</button></div><div class="sc">${PK.map(k=>{const o=UNLOCK[k]<=n;return`<div class="dc ${o?'':'q'}"><i style="background-image:url(${imgOf('p',k,3)})"></i><h3>${o?PL[k].n:'?'}</h3><p>${o?PL[k].fact:'아직 만나지 못했어요'}</p></div>`}).join('')}${Object.keys(EN).filter(k=>k!=='mini').map(k=>{const o=me.seen[k];return`<div class="dc e ${o?'':'q'}"><i style="background-image:url(${imgOf('e',k,1)})"></i><h3>${o?EN[k].n:'?'}</h3><p>${o?EN[k].d:'아직 만나지 못했어요'}</p></div>`}).join('')}</div>`;$('#dx').onclick=()=>{sfx.tap();openMap()}}
/* ---- 전투 시작 ---- */
let FXs=[],TX=[],RG=[],hurt=0,shake=0,acc=0,trK='',saveT=0;
function start(s,fin){
  G=new Game({stage:s,lab:me.lab,cards:me.cards,res:!fin&&s===topOf(me)+1?me.res:null,final:fin,len:CFG.finalLen*SPD});G.seq=S.seq;FXs=[];TX=[];RG=[];armed=drag=sel=null;hurt=shake=acc=0;paused=false;$('#sel').hidden=true;$('#pop').hidden=true;$('#tip').classList.add('off');bgM=null;drawBg();show('bat');trK='';tray();
  $('#fb').hidden=!fin;$('#wv').style.visibility=fin?'hidden':'';$('#bM').hidden=!!fin;$('#hS').textContent=fin?'모두의 결승':stageName(s);
  $$('#wv s').forEach(e=>e.remove());if(!fin){for(let i=1;i<G.nw;i++){const e=document.createElement('s');e.style.left=i/G.nw*100+'%';$('#wv').appendChild(e)}$('#wv em').style.backgroundImage=isBoss(s)?`url(${imgOf('e',bossOf(s),tierOf(s))})`:''}
  IM=[];CP=[];stopT=0;guide=s===1&&!fin&&!me.best.s1?1:0;if(guide)tip('봉숭아를 끌어다 길 옆 흙에 심어요',0);banner(fin?'시들 대왕이 왔어요!':stageName(s),fin?'우리 반이 함께 물리쳐요':`물결 ${G.nw}번을 막아요`);if(fin)sfx.boss();else sfx.go();save()}
function tray(){const n=G.fin?99:Math.max(G.s,topOf(me)+1),L=PK.filter(k=>k!=='jjil'||G.m.lane).map(k=>{const o=UNLOCK[k]<=n;return`<button class="sd ${o?'':'lk'} ${G.res===k?'rs':''}" data-k="${k}" ${o?'':'disabled'}><i style="background-image:url(${imgOf('p',k,2)})"></i><b>${o?PL[k].n.replace('도깨비바늘','도깨비<br>바늘'):'?'}</b><span>${o?G.cost(k):UNLOCK[k]+'번부터'}</span></button>`});
  $('#tray').innerHTML=L.join('')+`<button id="rain"><u></u><i>${CLOUD}</i><span>소나기</span></button><button id="nx">다음 물결<small></small></button>`;
  $$('.sd:not(.lk)').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const k=b.dataset.k;sel=null;if(G.water<G.cost(k)){sfx.no();tip('물방울이 모자라요',1100);armed=null;return}const p=pos(e);drag={k,x:p.x,y:p.y,sx:p.x,sy:p.y,mv:false,was:armed===k};armed=k;sfx.tap()}));
  $('#rain').onclick=()=>{if(G.shower())sfx.rain();else{sfx.no();tip('시들이를 물리치면 소나기가 차올라요',1500)}};$('#nx').onclick=()=>{const b=G.callNext();if(b||G.gap===0){sfx.wavego();tip(`용감해요! 물방울 +${b}`,1300)}}}
/* ---- 손 조작 ---- */
const pos=e=>{const r=$('#stage').getBoundingClientRect(),k=r.width/W;return{x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k-FY}};
const plotAt=(x,y)=>{let b=-1,d=G.m.lane?62:46;G.m.plots.forEach((p,i)=>{const q=Math.hypot(p.x-x,p.y-y);if(q<d){d=q;b=i}});return b};
function tryPlant(k,i){const m=G.plant(k,i);if(m){sfx.no();tip(m,1400);return false}if(guide===1&&G.T.length){guide=2;tip('좋아요! 같은 새싹 위에 또 심으면 합쳐져요',0)}else if(guide===2&&G.T.some(p=>p.l>1)){guide=3;tip('식물을 누르면 물방울로 더 키울 수 있어요',3800)}if(G.water<G.cost(k))armed=null;return true}
cv.addEventListener('pointerdown',e=>{if(!live())return;e.preventDefault();const p=pos(e);if(G.fly&&Math.hypot(G.fly.x-p.x,G.fly.y-p.y)<54){G.catchFly();return}
  const i=plotAt(p.x,p.y),t=i>=0?G.plot(i):null;sel=null;
  if(t&&t.z>0){G.wake(t);return}
  if(armed){if(i>=0)tryPlant(armed,i);else armed=null;return}
  if(t)drag={p:t,x:p.x,y:p.y,sx:p.x,sy:p.y,mv:false}});
addEventListener('pointermove',e=>{if(!drag||!G)return;const p=pos(e);drag.x=p.x;drag.y=p.y;if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>14)drag.mv=true});
const drop=e=>{if(!drag||!G)return;const d=drag;drag=null;if(e.type==='pointercancel')return;const i=plotAt(d.x,d.y);
  if(d.k){if(d.mv){if(i>=0)tryPlant(d.k,i);armed=null}else if(d.was)armed=null;return}
  if(!G.T.includes(d.p))return;if(d.mv){if(i>=0&&i!==d.p.i){const l=G.T.length;G.move(d.p,i);if(G.T.length<l&&guide===2){guide=3;tip('식물을 누르면 물방울로 더 키울 수 있어요',3800)}}}else{sel=d.p;sfx.tap()}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('contextmenu',e=>e.preventDefault());
let selK='';function selDraw(){const e=$('#sel');if(!sel||!G.T.includes(sel)){sel=null;if(!e.hidden)e.hidden=true;selK='';return}const p=sel,c=G.growCost(p),v=Math.round(p.val*.7/5)*5,k=[p.id,p.l,c,v,G.water>=c,p.i,p.k==='jjil'?Math.round(p.hp/20):0].join();if(k===selK)return;selK=k;e.hidden=false;
  e.innerHTML=`<h3>${PL[p.k].n}<span style="background:${RIM[p.l-1]}">${LVN[p.l-1]}</span></h3><p>${p.k==='jjil'?`튼튼함 ${Math.round(p.hp)}`:p.k==='san'?`물방울 ${Math.round(PL.san.gain*Math.pow(1.75,p.l-1))}개씩`:`힘 ${Math.round(G.dmgOf(p))}`} · ${PL[p.k].way} 퍼져요</p><div><button id="s1" ${p.l>=MAXLV||G.water<c?'disabled':''}>${p.l>=MAXLV?'다 컸어요':`키우기<br>${c}`}</button><button class="x" id="s2">뽑기<br>+${v}</button></div>`;
  const x=p.x+48+236>W?p.x-48-236:p.x+48,y=Math.max(70,Math.min(H-98-150,p.y+FY-74));e.style.left=x+'px';e.style.top=y+'px';$('#s1').onclick=()=>{const m=G.grow(p);if(m){sfx.no();tip(m)}};$('#s2').onclick=()=>{G.sell(p);sel=null;sfx.plant()}}
/* ---- 효과 ---- */
const burst=(x,y,c,n,v=150,z=5)=>{for(let i=0;i<n&&FXs.length<260;i++){const a=Math.random()*TAU,s=v*(.4+Math.random()*.8);FXs.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-50,t:0,T:.45+Math.random()*.35,c:Array.isArray(c)?c[i%c.length]:c,z:z*(.6+Math.random()*.8),r:Math.random()*6})}};
const text=(x,y,t,c,z=20)=>{if(TX.length<46)TX.push({x,y,s:t,c,z,t:0})};
const impact=(x,y,k,r,a=0)=>{if(IM.length<34)IM.push({x,y,k,r,a:a+Math.random(),t:0,T:.2})};
function events(){for(const e of G.ev){const[k,a,b,c]=e;
  if(k==='shot'){a.k==='min'?sfx.puff():a.k==='dok'?sfx.tick():a.k==='dan'?sfx.spin():a.k==='bong'?sfx.pop():sfx.throw();if(a.k!=='bam')impact(a.x+Math.cos(a.ang)*24,a.y-22+Math.sin(a.ang)*20,a.k,.34+.05*a.l,a.ang)}
  else if(k==='hit'){const src=e[4],an=e[5],big=src==='bam'||c,n=performance.now();a.kt=.16;a.kx=Math.cos(an);a.ky=Math.sin(an);a.kp=EN[a.k].boss?5:big?26:src==='dan'?18:14;
    if(src!=='yeon'){impact(a.x-Math.cos(an)*a.z*.4,a.y-Math.sin(an)*a.z*.4,src,(big?1.05:.62)*(a.z/27)**.5,an);burst(a.x,a.y,[SC[src]||'#fff','#fff8dc',TC[G.tier-1][0]],big?8:5,big?270:200,big?9:7)}
    sfx.smack(src);if(c){text(a.x,a.y-a.z-8,Math.round(b)+'!','#ffd15c',40);if(n-stopC>350){stopC=n;stopT=.045;shake=Math.max(shake,.16)}}else if(b>=3&&n-(a.tn||0)>110){a.tn=n;text(a.x+(Math.random()-.5)*22,a.y-a.z-4,Math.round(b),'#fff',big?32:25)}}
  else if(k==='bite'){sfx.bite();b.kick=.12;burst(b.x-24,b.y-10,['#8fd06f','#5a9a4e'],3,130,6)}else if(k==='wilt'){sfx.wilt();burst(a.x,a.y-10,['#a5794f','#7d5b3c','#d3b276'],18,190,8);text(a.x,a.y-40,'시들었어요','#ffb0a0',24);if(sel===a)sel=null}
  else if(k==='sh')burst(a.x,a.y,['#c5e08a','#8fb95f'],4,120,5);
  else if(k==='die'){sfx.die();me.seen[a.k]=1;const D=EN[a.k];burst(a.x,a.y,TC[G.tier-1].concat('#e6dcff'),D.boss?60:a.el?24:12,D.boss?380:230,D.boss?14:8);impact(a.x,a.y,'min',D.boss?2.4:a.el?1.3:.85);if(CP.length<22)CP.push({k:a.k,tr:G.tier,x:a.x,y:a.y,sc:a.z/D.z,vx:(a.kx||-.6)*(D.boss?120:290)+(Math.random()-.5)*90,vy:-(D.boss?260:330)-Math.random()*90,r:0,vr:(Math.random()<.5?-1:1)*(7+Math.random()*6),t:0});if(D.boss)stopT=.12;text(a.x,a.y-10,'+'+b,'#a9e6fb',D.boss?36:19);if(D.boss){shake=.5;sfx.win();banner(D.n+' 물리침!')}if(G.combo>=10&&G.combo%10===0)text(a.x,a.y-44,G.combo+'연속!','#ffb0c6',28)}
  else if(k==='boom'){sfx.boom();RG.push({x:a,y:b,r:c*1.25,t:0,T:.34,c:'#f7dca4',w:1});impact(a,b,'bam',c/40);burst(a,b,['#a6b957','#8d4a31','#f7dca4','#6b4438'],20,330,10);shake=Math.max(shake,.17);const n=performance.now();if(n-stopC>420){stopC=n;stopT=.04}}
  else if(k==='wave'){sfx.wave();RG.push({x:a.x,y:a.y,r:G.m.lane?b*.62:b,t:0,T:.6,c:'#8fe0f2',w:2,rn:G.m.lane});burst(a.x,a.y,['#8fe0f2','#dff7ff','#5bbbe0'],18,300,10)}
  else if(k==='gain'){sfx.gain();text(a.x,a.y-54,'+'+b,'#a9e6fb',24)}
  else if(k==='plant'){sfx.plant();burst(a.x,a.y+18,['#8a6650','#5a3f3b'],9,110,5)}
  else if(k==='up'){sfx.up(a.l);burst(a.x,a.y-16,['#ffd15c','#fff',RIM[a.l-1]],18+a.l*4,190,5);RG.push({x:a.x,y:a.y,r:62,t:0,T:.45,c:RIM[a.l-1]});text(a.x,a.y-66,LVN[a.l-1]+'!',RIM[a.l-1],25);if(a.l===5)banner('황금 '+PL[a.k].n+'!')}
  else if(k==='sleep'){sfx.zz();RG.push({x:b.x,y:b.y,r:46,t:0,T:.5,c:'#b6a8d8'});if(!me.tz){me.tz=1;tip('쿨쿨… 잠든 식물을 톡 눌러 깨워요!',3200)}}else if(k==='sleepall'){sfx.zz();RG.push({x:a.x,y:a.y,r:190,t:0,T:.7,c:'#f0a56b'});tip('식물들이 지쳤어요. 톡톡 눌러 깨워요!',2200)}
  else if(k==='wake'){sfx.wake();burst(a.x,a.y-30,['#ffd15c','#fff'],8,130,4)}else if(k==='heal')RG.push({x:a.x,y:a.y,r:105,t:0,T:.6,c:'#a8dcae'});
  else if(k==='rush'){shake=.2;text(a.x,a.y-a.z,'우르르!','#ff9a8a',28)}else if(k==='aim'){sfx.zz();tip(`회오리 대장이 ${b+1}번째 다리를 노려요! 얼른 막아요`,2600)}else if(k==='hop'){shake=.35;sfx.boom();burst(a.x,a.y,['#b3abd6','#a5794f','#fff'],22,300,9)}else if(k==='boss'){sfx.boss();banner(EN[a.k].n,EN[a.k].d);shake=.4}
  else if(k==='home'){if(!G.fin){sfx.hurt();hurt=.5;shake=.25;const h=G.m.homes[a.p]||G.m.home;text(h[0],h[1]-80,'-'+b,'#ff8a8a',34)}}
  else if(k==='wavestart'){sfx.wavego();if(a)tip(a===G.nw-1?'마지막 물결이에요!':`${a+1}번째 물결`,1500)}
  else if(k==='fly'){sfx.fly();burst(a,b,['#ffe45c','#fff'],16,170,5);text(a,b-20,c,'#ffe45c',28)}else if(k==='rain')banner('소나기!','식물이 두 배로 빨라져요');
  else if(k==='win')setTimeout(won,900,G);else if(k==='lose'){sfx.lose();setTimeout(lost,900,G)}}G.ev.length=0}
/* ---- 결과 ---- */
function won(g0){if(G!==g0||!live(1))return;const s=G.s,k='s'+s,st=starsOf(G.hearts,G.maxH),first=!me.best[k],old=me.stars[k]||0,add=(first?3:0)+Math.max(0,st-old),sc=clearScore(s,G.hearts,G.maxH);me.best[k]=Math.max(me.best[k]||0,sc);me.stars[k]=Math.max(old,st);me.sd+=add;const mv=G.mvp();if(first)me.res=mv;sfx.win();
  const C=first?pickCards(me.cards,s,Math.random):[];me.pick=C.length?C:null;save();
  $('#pop').innerHTML=`<div class="card"><h2 style="font-size:44px">${stageName(s)} 지켜 냈어요!</h2><div style="display:flex;justify-content:center;gap:9px;margin:8px 0">${[1,2,3].map(q=>`<i style="width:58px;height:58px;${q<=st?'':'filter:grayscale(1) opacity(.25)'}">${SEED}</i>`).join('')}</div><p style="font-size:22px">점수 ${sc}${add?` · 별씨 +${add}`:''}${mv?` · 오늘의 활약 ${PL[mv].n}`:''}</p>${C.length?`<h3 style="font-size:27px;margin-top:12px">카드를 한 장 골라요</h3><div class="cs">${cardsH(C)}</div>`:'<br><button class="btn" id="w1">계속하기</button>'}</div>`;$('#pop').hidden=false;pickBind()}
const cardsH=C=>C.map(k=>`<button class="cc" data-c="${k}"><i ${PL[k]?`style="background-image:url(${imgOf('p',k,4)})"`:''}>${PL[k]?'':CIC[k]||SEED}</i><b>${CARDS[k].n}</b>${CARDS[k].d}<em>${me.cards[k]?`지금 ${me.cards[k]}장`:'새 카드'}</em></button>`).join('');
function pickBind(){const w=$('#w1');if(w)w.onclick=()=>{$('#pop').hidden=true;openMap()};$$('.cc').forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(!me.pick)return;me.cards[k]=(me.cards[k]||0)+1;me.pick=null;sfx.card();save();$('#pop').hidden=true;openMap()})}
function lost(g0){if(G!==g0||!live(1))return;const h=G.w+1>=G.nw/2;if(h)me.sd++;save();$('#pop').innerHTML=`<div class="card"><h2 style="font-size:42px">나무가 시들어 버렸어요</h2><p style="font-size:24px;margin:12px 0 20px">${G.w+1}번째 물결까지 막았어요.${h?' 별씨 +1':''}<br>${canLab()?'연구소에서 식물을 키우고 다시 도전해요!':['길이 꺾이는 곳에 심으면 더 많이 맞혀요','같은 식물 둘을 합치면 훨씬 강해져요','느리게 만드는 도깨비바늘을 섞어 보세요'][Math.floor(Math.random()*3)]}</p><button class="btn w" id="l0">지도로</button> ${canLab()?'<button class="btn g" id="l2">연구소</button> ':''}<button class="btn" id="l1">다시 도전</button></div>`;$('#pop').hidden=false;const s=G.s;$('#l0').onclick=()=>{$('#pop').hidden=true;openMap()};$('#l1').onclick=()=>start(s);if($('#l2'))$('#l2').onclick=()=>{$('#pop').hidden=true;G=null;openLab()}}
$('#bM').onclick=()=>{paused=true;$('#pop').innerHTML='<div class="card"><h2 style="font-size:36px;margin-bottom:20px">지금 나가면 이번 판은 사라져요</h2><button class="btn w" id="o0">나가기</button> <button class="btn" id="o1">계속 지키기</button></div>';$('#pop').hidden=false;$('#o0').onclick=()=>{$('#pop').hidden=true;openMap()};$('#o1').onclick=()=>{$('#pop').hidden=true;paused=false}};
/* ---- 그리기 ---- */
function draw(t){
  g.setTransform(DPR,0,0,DPR,0,0);g.drawImage(bg,0,0,W,H);g.save();if(shake>0)g.translate(Math.sin(t*70)*shake*12,Math.cos(t*83)*shake*9);g.translate(0,FY);
  const dk=drag&&drag.mv?drag:null,ak=armed||(dk&&dk.k),dp=dk&&dk.p,hi=dk?plotAt(dk.x,dk.y):-1;
  if(ak||dp)G.m.plots.forEach((p,i)=>{const q=G.plot(i),ok=ak?(q?q.k===ak&&q.l===1:1):q!==dp;if(!ok)return;const mg=q&&(ak||(q.k===dp.k&&q.l===dp.l&&q.l<5));if(q&&!mg)return;g.globalAlpha=.5+.3*Math.sin(t*6);el(g,p.x,p.y+20,34,17);str(g,mg?'#ffd15c':'#dff7c8',mg?6:4);g.globalAlpha=1});
  const rg=(x,y,r,p)=>{if(G.m.lane&&p!=='san'){rr(g,Math.max(0,x-r),y-44,Math.min(x,r)+34,88,18);fil(g,'rgba(255,255,255,.17)');str(g,'rgba(255,255,255,.7)',3);return}el(g,x,y,r);fil(g,'rgba(255,255,255,.13)');g.setLineDash([10,8]);str(g,'rgba(255,255,255,.75)',3);g.setLineDash([])};
  if(sel)rg(sel.x,sel.y,G.rangeOf(sel),sel.k);if(hi>=0&&(ak||dp)){const p=G.m.plots[hi];rg(p.x,p.y,dp?G.rangeOf(dp):G.rangeOf({k:ak,l:1}),dp?dp.k:ak)}
  for(const e of G.E)if(e.aimT>0){const y=G.m.P[e.aim].a[0][1],u=.35+.3*Math.sin(t*14);g.globalAlpha=u;rr(g,e.x-40,y-44,1200-e.x,88,18);fil(g,'#ff6b6b');g.globalAlpha=1;for(let i=0;i<3;i++){const x=e.x+40+i*46+Math.sin(t*10)*8;line(g,[[x,y-18],[x+18,y],[x,y+18]],'#fff',8)}}
  const O=[];for(const p of G.T)O.push([p.y+22,0,p]);for(const e of G.E)O.push([e.y+e.z,1,e]);G.m.homes.forEach(h=>O.push([h[1]+24,2,h]));O.sort((a,b)=>a[0]-b[0]);
  for(const[,k,o]of O){
    if(k===2){drawHome(g,o[0],o[1]-6,G.fin?1:G.hearts/G.maxH,t,hurt,G.m.lane?.72:1);continue}
    if(k===0){const p=o,a=Math.min(1,p.age/.3),z=a<1?.4+.6*a+Math.sin(a*Math.PI)*.3:1,b=Math.sin(t*2.6+p.id)*.025,q=p.kick>0?p.kick/.18*.24:0,mx=G.hpP(p);g.globalAlpha=p===dp?.35:1;
      if(p.l>1){el(g,p.x,p.y+21,27,11);str(g,RIM[p.l-1],4)}if(p.l===5){g.globalAlpha*=.5+.2*Math.sin(t*4);el(g,p.x,p.y+18,38,19);str(g,'#ffe9a0',4);g.globalAlpha=p===dp?.35:1}
      put(g,plantSp(p.k,p.l,p.z>0?1:G.rain>0?2:0),p.x,p.y+22,z*(1+b+q),z*(1-b-q),p.z>0?.1:0);if(G.m.lane&&p.hp<mx*.98){rr(g,p.x-24,p.y+31,48,7,3);fil(g,'rgba(20,10,30,.65)');rr(g,p.x-24,p.y+31,Math.max(3,48*p.hp/mx),7,3);fil(g,p.hp<mx*.35?'#ff7a6b':'#9be08a')}if(p.z>0){g.font='26px Jua';g.fillStyle='#e4dcff';for(let i=0;i<2;i++){const u=(t*.7+i*.5)%1;g.globalAlpha=1-u;g.fillText('z',p.x+16+u*14,p.y-36-u*26)}g.globalAlpha=1}g.globalAlpha=1;continue}
    const e=o,kk=e.kt>0?e.kt/.16:0,ox=e.x,oy=e.y;e.x+=(e.kx||0)*(e.kp||0)*kk;e.y+=(e.ky||0)*(e.kp||0)*kk*.6;const w=e.blk?Math.sin(t*16)*.7:Math.sin(e.t*e.v*.16+e.ph),D=EN[e.k],hid=e.k==='ang'&&!(e.sl>0);el(g,e.x,e.y+e.z*.95,e.z*.8,e.z*.26);fil(g,'rgba(18,10,26,.3)');
    g.save();if(hid)g.globalAlpha=.42;const sc=e.z/D.z,s=enemySp(e.k,G.tier,w>0?1:-1);put(g,e.ht>0?enemyHit(e.k,G.tier,w>0?1:-1):s,e.x,e.y-Math.abs(w)*3,sc*(e.dx<-.1?-1:1)*(1+w*.03+kk*.22),sc*(1-w*.03-kk*.2),e.k==='bal'?e.d*.045*(e.dx<-.1?-1:1):w*.06);
    if(e.k==='bal')eyes(g,e.x,e.y-2,e.z/30,1);if(e.el){leaf(g,e.x-3,e.y-e.z*1.05,-Math.PI/2-.45,17,6,'#ffd15c');leaf(g,e.x+3,e.y-e.z*1.05,-Math.PI/2+.45,17,6,'#ffd15c')}
    if(e.sl>0){for(let i=0;i<3;i++)line(g,[[e.x-9+i*8,e.y-4+i%2*7],[e.x-4+i*8,e.y-11+i%2*7]],'#5b3e4b',2.8)}if(e.sh>0){for(let i=0;i<e.sh;i++)leaf(g,e.x+Math.cos(t*2+i*TAU/e.sh)*e.z*1.05,e.y+Math.sin(t*2+i*TAU/e.sh)*e.z*.7,t*2+i*TAU/e.sh+1.5,15,6,'#9fcf6a','#5f8f45')}g.restore();
    if(e.hp<e.mx){const w2=D.boss?110:e.el?56:38,y=e.y-e.z*1.3-6;rr(g,e.x-w2/2,y,w2,D.boss?10:6,3);fil(g,'rgba(20,10,30,.6)');rr(g,e.x-w2/2,y,Math.max(3,w2*e.hp/e.mx),D.boss?10:6,3);fil(g,D.boss?'#ff7a6b':e.el?'#ffd15c':'#ff9a8a')}e.x=ox;e.y=oy}
  for(const c of CP){const u=c.t/.7;g.globalAlpha=Math.max(0,1-u*u);put(g,enemyHit(c.k,c.tr,1),c.x,c.y,c.sc*(1-u*.35),c.sc*(1-u*.35),c.r)}g.globalAlpha=1;
  for(const b of G.B)shot(g,b);
  for(const m of IM){const u=m.t/m.T,z=m.r*(.45+.75*Math.sqrt(u));g.globalAlpha=1-u*u;put(g,boomSp(m.k),m.x,m.y,z,z,m.a)}g.globalAlpha=1;
  for(const r of RG){const u=r.t/r.T;g.globalAlpha=1-u;el(g,r.x-(r.rn?r.r*u:0),r.y,r.r*(.25+.75*u),r.rn?46:0);str(g,r.c,r.w===2?18*(1-u*.5):r.w?12:7);if(r.w===2&&!r.rn){el(g,r.x,r.y,r.r*(.05+.7*u));str(g,'#dff7ff',10)}g.globalAlpha=1}
  for(const f of FXs){g.globalAlpha=Math.max(0,1-f.t/f.T*.8);g.fillStyle=f.c;g.save();g.translate(f.x,f.y);g.rotate(f.r+f.t*6);g.fillRect(-f.z/2,-f.z/3,f.z,f.z*.7);g.restore()}g.globalAlpha=1;
  if(G.fly)drawFly(g,G.fly.x,G.fly.y,t);
  g.textAlign='center';for(const f of TX){g.globalAlpha=Math.min(1,2.2-f.t*2.6);g.font=f.z+'px Jua, sans-serif';g.lineWidth=5;g.strokeStyle='rgba(30,16,40,.75)';g.lineJoin='round';g.strokeText(f.s,f.x,f.y-f.t*46);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-f.t*46)}g.globalAlpha=1;g.textAlign='left';
  if(dk){g.globalAlpha=.85;put(g,plantSp(ak||dp.k,dp?dp.l:1,2),dk.x,dk.y+10,1.12);g.globalAlpha=1}
  if(G.rain>0){g.strokeStyle='rgba(190,230,250,.55)';g.lineWidth=2.500;g.beginPath();for(let i=0;i<70;i++){const x=(i*97+t*140)%(W+60)-30,y=((i*53)%100/100*H+t*900)%(H+60)-FY-30;g.moveTo(x,y);g.lineTo(x-5,y+24)}g.stroke()}
  if(guide===1&&!drag){const p=G.m.plots[7],u=(t*.55)%1,x=70+(p.x-70)*u,y=H-FY-60+(p.y-(H-FY-60))*u;g.globalAlpha=Math.sin(u*Math.PI);put(g,plantSp('bong',1,2),x,y,1.1);el(g,x+10,y+10,15);fil(g,'rgba(255,255,255,.75)');g.globalAlpha=1}
  g.restore()}
/* ---- 매 순간 ---- */
const live=x=>!!G&&(x||!G.over)&&!paused&&$('#lock').hidden&&($('#pop').hidden||x);
let last=performance.now(),hk={};
const setT=(id,v)=>{if(hk[id]!==v){hk[id]=v;$(id).textContent=v}};
function loop(n){requestAnimationFrame(loop);let dt=Math.min(.05,(n-last)/1000);last=n;tick();if(!G||scr!=='bat')return;const run=live();
  if(run){if(guide===1&&!G.T.length)G.gap=8;acc+=dt*SPD*(window.FAST||1);if(stopT>0){stopT-=dt;acc=0}let c=0;while(acc>=1/60&&c<14){G.step(1/60);acc-=1/60;c++}if(c>=14)acc=0;events()}
  if(shake>0)shake-=dt;if(hurt>0)hurt-=dt;for(const f of FXs){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.ng)f.vy+=420*dt}FXs=FXs.filter(f=>f.t<f.T);for(const m of IM)m.t+=dt;IM=IM.filter(m=>m.t<m.T);for(const c of CP){c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=900*dt;c.r+=c.vr*dt}CP=CP.filter(c=>c.t<.7);if(G)for(const e of G.E)if(e.kt>0)e.kt-=dt;for(const f of TX)f.t+=dt;TX=TX.filter(f=>f.t<.85);for(const f of RG)f.t+=dt;RG=RG.filter(f=>f.t<f.T);
  draw(n/1000);if(!G)return;selDraw();
  setT('#hH',G.fin?'끝까지!':G.hearts);setT('#hW',G.water);const k=PK.map(k=>G.cost(k)).join();if(k!==trK){trK=k;$$('.sd:not(.lk)').forEach(b=>b.querySelector('span').textContent=G.cost(b.dataset.k))}
  $$('.sd:not(.lk)').forEach(b=>{const no=G.water<G.cost(b.dataset.k);b.classList.toggle('no',no);b.classList.toggle('on',armed===b.dataset.k)});
  $('#rain u').style.height=G.rg*100+'%';$('#rain').classList.toggle('go',G.rg>=1);const cn=!G.fin&&G.w+1<G.nw&&!G.sp.length;$('#nx').disabled=!cn;if(hk.nx!==(cn?Math.ceil(G.gap):-1)){hk.nx=cn?Math.ceil(G.gap):-1;$('#nx small').textContent=cn?`${hk.nx}초 뒤 · +${Math.round(G.gap*1.5)}`:G.fin?'결승 중':G.w+1>=G.nw?'마지막!':'몰려와요'}
  if(!G.fin){const q=G.w<0?0:(G.w+(G.sp.length?1-G.sp.length/G.waves[G.w].length:1))/G.nw;$('#wv u').style.width=q*100+'%'}
  if(n-saveT>(G.fin?1500:4000)&&run){saveT=n;if(G.fin)me.fin={seq:G.seq,n:Math.round(G.score*10)/10};save()}}
/* ---- 선생님 신호 ---- */
let lkK='';function lockSet(a,b,img){const k=a?a+b+img:'';if(k===lkK)return;lkK=k;const L=$('#lock');L.hidden=!a;if(a){L.children[0].style.backgroundImage=`url(${img})`;L.children[1].textContent=a;L.children[2].innerHTML=b;drag=null;armed=null}}
function tick(){
  if(SOLO){if(me&&!scr)openMap();return}
  if(!me||!ready)return;const c=clock(),slp=imgOf('p','min',2,1);
  if(!online)return lockSet('인터넷을 다시 연결하고 있어요','잠깐만 기다려요',slp);
  if(!S.open||expired())return lockSet('지금은 쉬는 시간','선생님이 켜면 다시 할 수 있어요',slp);
  if(S.paused)return lockSet('잠깐 멈춤','선생님을 봐 주세요',slp);
  if(S.phase==='lobby')return lockSet(`${me.name}${jo(me.name,'아','야')}, 준비됐나요?`,'선생님이 시작하면 함께 출발해요',imgOf('p','bong',3,2));
  if(S.phase==='end')return lockSet('모두 정말 잘했어요!',`내 점수 ${me.score||0}점 · ${topOf(me)}번째 스테이지까지 지켰어요<br>TV를 봐 주세요`,imgOf('p','dan',5,2));
  if(S.phase==='play'){const l=(S.endAt-c)/1000;if(l<=0)return lockSet('시간이 다 됐어요!','곧 모두의 결승이 시작돼요',imgOf('p','bam',3,2));lockSet('');if(!scr||(G&&G.fin))openMap();const t=mmss(l);if(scr==='bat')setT('#hT',t);else if($('#mT'))$('#mT').textContent='남은 시간 '+t;if(l<60&&warned!==S.seq){warned=S.seq;tip('1분 남았어요!',2500)}return}
  if(S.phase==='final'){if(c<S.startAt)return lockSet(Math.ceil((S.startAt-c)/1000)+'','모두의 결승! 시들 대왕을 함께 물리쳐요',imgOf('e','b4',4));if(c>S.endAt){if(G&&G.fin&&!G.sent){G.sent=1;me.fin={seq:G.seq,n:Math.round(G.score*10)/10};save()}return lockSet('결승 끝!','TV에서 결과를 확인해요',imgOf('p','yeon',5,2))}
    lockSet('');if(!G||!G.fin||G.seq!==S.seq)start(Math.max(1,Math.min(LAST,topOf(me)+1)),true);setT('#hT',mmss((S.endAt-c)/1000));const f=FN&&FN.seq===S.seq?FN:null,p=f?Math.min(1,f.n/f.need):0;$('#fb u').style.width=(1-p)*100+'%';$('#fb span').textContent=p>=1?'시들 대왕을 물리쳤어요! 끝까지 신나게!':`시들 대왕의 힘 ${Math.max(1,Math.round((1-p)*100))}%`}}
/* ---- 들어오기 ---- */
function joinRoom(err=''){show('join');const J=$('#join');J.style.backgroundImage=`linear-gradient(rgba(20,30,40,.35),rgba(20,30,40,.55)),url(${mapImg(0)})`;
  J.innerHTML=`<div class="card"><div style="display:flex;justify-content:center;gap:2px;margin:-6px 0 2px">${['bong','min','dan','yeon'].map(k=>`<div style="width:96px;height:92px;background:url(${imgOf('p',k,3,2)}) center/contain no-repeat"></div>`).join('')}</div><h1>씨앗 수비대</h1><p style="font-size:22px;margin:4px 0 16px">TV에 나온 방 번호 4자리를 넣어요</p><input class="inp" id="rc" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="방 번호"><div id="err">${err}</div><button class="btn" id="rg" style="width:100%;font-size:32px">들어가기</button><button id="rt" style="margin-top:18px;font-size:19px;color:#6b5960;text-decoration:underline;min-height:44px">선생님: 방 만들기</button></div>`;
  const go=()=>{const v=$('#rc').value.trim();if(!/^\d{4}$/.test(v)){$('#err').textContent='숫자 4개를 넣어요';return}Q.set('c',v);location.search=Q.toString()};$('#rg').onclick=go;$('#rc').addEventListener('keydown',e=>{if(e.key==='Enter')go()});$('#rt').onclick=()=>location.href='teacher.html'+(DEMO?'?demo':'')}
function joinMe(P){show('join');const J=$('#join');J.style.backgroundImage=`linear-gradient(rgba(20,30,40,.35),rgba(20,30,40,.55)),url(${mapImg(0)})`;let n=0;
  J.innerHTML=`<div class="card" style="width:680px"><h2 style="font-size:34px">내 번호와 이름을 알려 주세요</h2><div class="nums">${Array.from({length:30},(_,i)=>`<button data-n="${i+1}" class="${P['p'+(i+1)]?'us':''}">${i+1}</button>`).join('')}</div><input class="inp" id="nm" maxlength="6" placeholder="이름" autocomplete="off" style="font-size:34px"><div id="err"></div><button class="btn" id="jg" style="width:100%;font-size:30px">시작하기</button></div>`;
  $$('.nums button').forEach(b=>b.onclick=()=>{n=+b.dataset.n;$$('.nums button').forEach(x=>x.classList.toggle('on',x===b));const p=P['p'+n];if(p)$('#nm').value=p.name;sfx.tap()});
  $('#nm').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)$('#jg').click()});$('#jg').onclick=async()=>{const nm=$('#nm').value.trim();if(!n||!nm){$('#err').textContent='번호를 고르고 이름을 써요';return}const old=await NET.db.get('players/p'+n).catch(()=>null);if(old&&old.dev!==DEV&&old.on&&NET.now()-old.at<15000){$('#err').textContent=`${n}번은 다른 태블릿에서 하고 있어요`;return}
    me=newMe(old&&old.gid===S.gid?{v:old.v,best:old.best||{},stars:old.stars||{},lab:old.lab||{},cards:old.cards||{},seen:old.seen||{},sd:old.sd||0,res:old.res||null}:{});Object.assign(me,{num:n,name:nm,color:COLORS[(n-1)%10],gid:S.gid});scr='';show('');save();listen()}}
let offP=null;function listen(){NET.db.bye('players/p'+me.num,{on:false});if(offP)offP();let got=false;offP=NET.db.on('players/p'+me.num,p=>{if(p)got=true;else if(got&&me){got=false;me=null;G=null;store.set(MEK,null);lockSet('');$('#pop').hidden=true;NET.db.get('players').then(P=>joinMe(P||{}))}})}
async function boot(){
  layout();try{await Promise.race([document.fonts.load('20px Jua'),new Promise(r=>setTimeout(r,2500))])}catch(e){}requestAnimationFrame(loop);setInterval(tick,400);
  if(SOLO){const go=()=>{S.open=true;S.phase='play';me=newMe(store.get(MEK)||{});me.num=0;me.name='선생님';show('');scr='';if(TRIAL)addEventListener('pointerdown',()=>{if(!mus.on)music(true)},{once:true})};
    if(TRIAL)return go();$('#pop').innerHTML='<div class="card"><h2 style="font-size:32px;margin-bottom:14px">선생님 비밀번호</h2><input class="inp" id="pw" type="password" inputmode="numeric"><div id="err"></div><button class="btn" id="pg">시연하기</button></div>';$('#pop').hidden=false;$('#pg').onclick=()=>{if($('#pw').value===PW){$('#pop').hidden=true;go()}else $('#err').textContent='비밀번호가 달라요'};$('#pw').addEventListener('keydown',e=>{if(e.key==='Enter')$('#pg').click()});$('#pw').focus();return}
  if(!ROOM)return joinRoom();
  try{await netInit()}catch(e){return joinRoom('인터넷에 연결하지 못했어요. 다시 해 볼까요?')}
  const st=await NET.db.get('state').catch(()=>null);if(!st)return joinRoom(`${ROOM}번 방이 없어요. 번호를 확인해요`);S=Object.assign({},STATE0,st);
  NET.db.conn(v=>{online=v;if(v&&me)save()});NET.db.on('cfg',v=>{CFG=Object.assign({},CFG0,v||{});SND.on=CFG.sound!==false});NET.db.on('fin',v=>FN=v);
  NET.db.on('state',v=>{if(!v){me=null;store.set(MEK,null);G=null;lockSet('');$('#pop').hidden=true;return joinRoom('방이 닫혔어요')}const o=S;S=Object.assign({},STATE0,v);ready=true;
    if(me&&me.gid!==S.gid){me=Object.assign(newMe({}),{num:me.num,name:me.name,color:me.color,gid:S.gid});G=null;scr='';show('');$('#pop').hidden=true;save()}if(o.phase!==S.phase){$('#pop').hidden=true;if(S.phase!=='play'&&S.phase!=='final')G=null;if(S.phase==='final')G=null;scr='';show('')}});
  const m=store.get(MEK),P=await NET.db.get('players').catch(()=>null)||{};if(m&&m.num&&m.gid===S.gid&&P['p'+m.num]&&P['p'+m.num].dev===DEV){me=newMe(m);show('');scr='';save();listen()}else joinMe(P)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.fin&&live()&&SOLO)$('#bM').onclick()});
boot();
