/* ===== 씨앗 수비대: 게임 규칙 (화면과 분리) ===== */
const CELL=80,COLS=16,ROWS=7,FW=1280,FH=560,LAST=15,MAXLV=5;
/* 식물: 씨가 퍼지는 방법이 곧 무기 */
const PL={
  bong:{n:'봉숭아',way:'톡 터져서',c:50,dmg:11,cd:1,r:128,hit:3,d:'가까운 시들이 여럿에게 꼬투리를 터뜨려요',fact:'봉숭아 열매는 다 익으면 껍질이 말리며 터져서 씨를 멀리 튕겨 보내요.'},
  min:{n:'민들레',way:'바람에 날려',c:60,dmg:12,cd:.76,r:255,d:'솜털 씨가 멀리까지 날아가 꼭 맞아요',fact:'민들레 씨에는 솜털이 있어서 바람을 타고 멀리 날아가요.'},
  dok:{n:'도깨비바늘',way:'달라붙어서',c:70,dmg:5,cd:1.1,r:175,d:'달라붙어 느리게 만들고 계속 따끔하게 해요',fact:'도깨비바늘 씨에는 가시가 있어서 동물 털이나 옷에 붙어 옮겨 가요.'},
  dan:{n:'단풍나무',way:'빙글 돌며',c:90,dmg:12,cd:1.5,r:205,d:'날개 씨가 빙글 날아갔다 돌아오며 모두 베어요',fact:'단풍나무 씨에는 날개가 있어서 빙글빙글 돌며 천천히 떨어져요.'},
  bam:{n:'밤나무',way:'굴러떨어져',c:110,dmg:30,cd:2.2,r:240,sp:66,d:'밤송이가 쿵! 껍질을 뚫고 넓게 때려요',fact:'밤은 땅에 떨어져 굴러가요. 다람쥐가 묻어 두고 잊어서 싹이 트기도 해요.'},
  san:{n:'산딸기',way:'새가 먹고',c:80,dmg:0,cd:8,r:125,gain:14,d:'새가 물방울을 가져오고, 옆 식물이 빨라져요',fact:'산딸기는 동물이 먹고, 씨는 똥과 함께 나와 다른 곳에서 싹이 터요.'},
  yeon:{n:'연꽃',way:'물에 떠서',c:100,dmg:12,cd:4.4,r:155,push:46,d:'물결을 일으켜 시들이를 뒤로 밀어내요',fact:'연꽃 씨는 물에 떠서 흘러가다가 다른 곳에 자리를 잡아요.'},
  jjil:{n:'찔레',way:'새가 먹고',c:40,dmg:9,cd:1,r:60,d:'튼튼한 가시 울타리로 길을 막아요. 통나무 다리에서만 심어요',fact:'찔레의 빨간 열매는 새가 먹고, 씨는 똥과 함께 멀리 퍼져요.'}
};
const PK=Object.keys(PL),UNLOCK={bong:1,min:1,dok:1,dan:2,bam:4,san:5,yeon:7,jjil:4};
const LVN=['새싹','줄기','꽃봉오리','활짝','황금'];
/* 시들이 */
const EN={
  sid:{n:'시들이',hp:34,v:46,g:6,p:1,s:1,z:25,d:'천천히 걸어와요'},
  bal:{n:'데굴이',hp:23,v:88,g:6,p:1,s:2,z:21,d:'데굴데굴 아주 빨라요'},
  kkp:{n:'껍질이',hp:52,v:40,g:11,p:2,s:5,z:27,arm:2.5,d:'껍질이 단단해요. 밤송이가 잘 통해요'},
  twi:{n:'둘둘이',hp:58,v:44,g:8,p:2.2,s:7,z:27,d:'쓰러지면 둘로 나뉘어요'},
  hap:{n:'하품이',hp:66,v:42,g:13,p:2.5,s:8,z:28,d:'식물을 재워요. 식물을 톡 눌러 깨워 주세요'},
  bor:{n:'보듬이',hp:70,v:41,g:14,p:2.8,s:10,z:27,d:'옆 친구들을 치료해요'},
  ang:{n:'안개이',hp:44,v:54,g:12,p:2,s:11,z:26,d:'안개에 숨어서 가까이 와야 보여요'},
  mini:{n:'꼬마',hp:20,v:62,g:3,p:.6,s:99,z:17,d:''},
  b1:{n:'덤불 대장',hp:560,v:27,g:90,p:20,s:99,z:52,boss:1,d:'화가 나면 갑자기 달려요'},
  b5:{n:'회오리 대장',hp:640,v:29,g:100,p:22,s:99,z:54,boss:1,d:'가장 약한 다리를 골라 노려요. 빈 다리가 없게 해요'},
  b2:{n:'이끼 거인',hp:900,v:23,g:120,p:26,s:99,z:58,boss:1,arm:3,d:'꼬마 시들이를 떨어뜨려요'},
  b3:{n:'가뭄 항아리',hp:1000,v:25,g:140,p:30,s:99,z:54,boss:1,d:'둘레의 식물을 한꺼번에 재워요'},
  b4:{n:'시들 대왕',hp:1500,v:22,g:200,p:40,s:99,z:64,boss:1,arm:3,d:'달리고, 재우고, 꼬마를 불러요'}
};
/* 맵: o 심는 자리 / w 물웅덩이 / t 꾸밈 */
const MAPS=[
  {n:'학교 텃밭',k:'garden',paths:[[[-1,1],[12,1],[12,3],[3,3],[3,5],[14,5]]],g:['..o..o..o..o..t.','..............t.','.oo.oo.oo.oo.o..','t.............t.','.o..oo.oo.oo.o..','................','t...o..o..o..o..']},
  {n:'통나무 다리',k:'bridge',lane:1,paths:[0,1,2,3].map(i=>[[-1.5,.375+i*1.75],[15,.375+i*1.75]]),g:['']},
  {n:'연못 정원',k:'pond',paths:[[[2,-1],[2,5],[6,5],[6,1],[10,1],[10,5],[14,5],[14,1]]],g:['.o.o.t.o.o.ow...','.o.o.........oo.'.slice(0,16),'.o.o.o.o.o.o.o..','.o.owo.owo.owo..','.o.o.o.o.o.o.o..','................','t..o.o..t..o.o.t']},
  {n:'단풍 언덕',k:'maple',paths:[[[-1,1],[5,1],[5,3],[10,3],[10,1],[13,1],[13,5],[7,5]],[[-1,5],[2,5],[2,3],[10,3],[10,1],[13,1],[13,5],[7,5]]],g:['.o.o.o.o..o.o.t.','......o.oo.o..o.','o.oo..oo.o.oo...','t........o.oo.o.','.o.oo.o.oo.oo...','...o.o........o.','.o.o.t..o.o.o.ot']},
  {n:'눈 온실',k:'snow',paths:[[[16,0],[1,0],[1,6],[14,6],[14,2],[4,2],[4,4],[11,4]]],g:['................','..o.o.o.o.o.o.o.','..o............o','..o..o.o.o.o.o..','..o..........o.o','..oo.o.o.o.oo...','................']}
];
MAPS.forEach(m=>{
  m.g=m.g.map(r=>(r+'................').slice(0,16));
  m.P=m.paths.map(p=>{const a=p.map(([c,r])=>[(c+.5)*CELL,(r+.5)*CELL]),s=[];let L=0;for(let i=1;i<a.length;i++){const d=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);s.push({x:a[i-1][0],y:a[i-1][1],dx:(a[i][0]-a[i-1][0])/d,dy:(a[i][1]-a[i-1][1])/d,a:L,l:d});L+=d}return{a,s,L}});
  const on={};m.paths.forEach(p=>{for(let i=1;i<p.length;i++){let[c,r]=p[i-1];const[u,v]=p[i];for(;!m.lane;){on[c+','+r]=1;if(c===u&&r===v)break;c+=Math.sign(u-c);r+=Math.sign(v-r)}}});
  m.on=on;m.plots=[];m.g.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='o'&&!on[c+','+r])m.plots.push({c,r,x:(c+.5)*CELL,y:(r+.5)*CELL})}));
  if(m.lane)m.P.forEach((P,l)=>{for(let j=0;j<8;j++)m.plots.push({x:1112-j*98,y:P.a[0][1],ln:l})});
  m.homes=m.lane?m.P.map(P=>P.a[1]):[m.P[0].a[m.P[0].a.length-1]];m.home=m.homes[0]});
const posAt=(P,d)=>{let s=P.s[0];for(const q of P.s){s=q;if(d<q.a+q.l)break}const t=d-s.a;return[s.x+s.dx*t,s.y+s.dy*t,s.dx,s.dy]};
/* 스테이지 */
const BK=['b1','b5','b2','b3','b4'];
const mapOf=s=>Math.floor((s-1)/3)%5,tierOf=s=>[1,1,2,3,4][Math.min(4,Math.floor((s-1)/3))],bossOf=s=>BK[mapOf(s)],isBoss=s=>s%3===0;
const stageName=s=>s>LAST?`끝없는 밤 ${s-LAST}`:`${MAPS[mapOf(s)].n} ${(s-1)%3+1}`;
const newEnemy=s=>Object.keys(EN).find(k=>EN[k].s===s)||(isBoss(s)?bossOf(s):null);
const HPT=[1.1,1.5,1.85,1.32,1.47,1.75,2.7,3.3,4,4.5,5.4,6.6,7.9,9.6,12];
const hpOf=s=>s<=LAST?HPT[s-1]:HPT[LAST-1]*Math.pow(1.38,s-LAST);
const waveN=s=>s===1?5:s<=5?7:s<=12?7:8;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeWaves(s,R){
  const n=waveN(s),pool=Object.keys(EN).filter(k=>EN[k].s<=s),nw=newEnemy(s),np=MAPS[mapOf(s)].paths.length,out=[];
  for(let w=0;w<n;w++){
    let b=(s<=5?6.4+s*.55:5+Math.min(s,16)*.7)*(1+(s<=5?.24:.28)*w),t=0;const ord=[...Array(np).keys()].sort(()=>R()-.5),q=[],fresh=nw&&!EN[nw].boss&&w>=1;
    let kinds=[fresh&&(w===1||R()<.6)?nw:pool[Math.floor(R()*pool.length)],pool[Math.floor(R()*pool.length)],'sid'];if(s===1)kinds=['sid','sid','sid'];
    let i=0;while(b>0){const k=kinds[Math.min(2,Math.floor(i/4)%3)],el=s>2&&R()<.03+.006*s,c=EN[k].p*(el?2.6:1);q.push({t,k,p:ord[Math.floor(R()*Math.min(np,1+w))],el});b-=c;t+=(k==='bal'?.5:.85)*(w>3?.78:1)*(i%4===3?2:1);i++}
    if(isBoss(s)&&w===n-1){q.push({t:3,k:bossOf(s),p:np>2?1:0})}
    out.push(q)}
  return out}
/* 카드: 한 판을 이길 때마다 셋 중 하나 */
const CARDS={
  water:{n:'빗물 통',d:'시작할 때 물방울 +45',m:3},heart:{n:'튼튼한 뿌리',d:'나무 하트 +2',m:3},crit:{n:'행운의 네 잎',d:'10% 확률로 세 배 피해',m:3},range:{n:'긴 가지',d:'모든 식물 사거리 +8%',m:3},
  cheap:{n:'씨앗 나눔',d:'씨앗 값 8% 할인',m:3},rain:{n:'먹구름 친구',d:'소나기가 30% 빨리 차요',m:3},fast:{n:'아침 햇살',d:'모든 식물 8% 빨라져요',m:3},early:{n:'부지런한 농부',d:'새로 심으면 15% 확률로 2단계',m:3},
  fly:{n:'반딧불 등불',d:'반딧불이 더 자주, 보상도 +50%',m:2},boss:{n:'용감한 새싹',d:'대장과 왕시들이에게 피해 +30%',m:3},
  bong:{n:'꽉 찬 꼬투리',d:'봉숭아가 2마리 더 맞혀요',m:2,u:1},min:{n:'돌풍',d:'민들레 피해 +30%',m:3,u:1},dok:{n:'더 뾰족하게',d:'도깨비바늘 따끔함 +50%',m:3,u:1},dan:{n:'두 날개',d:'단풍 씨를 하나 더 던져요',m:1,u:2},
  bam:{n:'왕밤',d:'밤송이 폭발 넓이 +25%',m:2,u:4},san:{n:'새 친구들',d:'산딸기 물방울 +40%',m:2,u:5},yeon:{n:'큰 물결',d:'연꽃이 40% 더 밀어내요',m:2,u:7}
};
const pickCards=(c,s,R)=>{const L=Object.keys(CARDS).filter(k=>(c[k]||0)<CARDS[k].m&&(CARDS[k].u||0)<=s);const o=[];while(o.length<3&&L.length)o.push(L.splice(Math.floor(R()*L.length),1)[0]);return o};
const LABMAX=6,labCost=l=>2+l*2,labMul=l=>1+.2*l;
const starsOf=(h,m)=>h>=m?3:h>=m*.5?2:1;
const clearScore=(s,h,m)=>s*100+Math.round(s*50*h/m);

class Game{
  constructor(o){
    this.o=o;this.s=o.stage;this.R=rng(o.seed||(Math.random()*1e9|0));this.c=o.cards||{};this.lab=o.lab||{};this.m=MAPS[o.final?4:mapOf(o.stage)];this.res=o.res||null;
    this.fin=!!o.final;this.tier=tierOf(this.s);this.hpk=hpOf(this.s);
    this.water=(this.fin?520:150)+45*(this.c.water||0)+Math.min(this.s,12)*17;this.maxH=10+2*(this.c.heart||0);this.hearts=this.maxH;
    this.w=-1;this.waves=this.fin?[]:makeWaves(this.s,this.R);this.nw=this.fin?999:this.waves.length;this.sp=[];this.wt=0;this.gap=8;this.t=0;
    this.E=[];this.T=[];this.B=[];this.ev=[];this.id=1;this.bought=0;this.rain=0;this.rg=0;this.over=0;this.kills=0;this.score=0;this.by={};this.fly=null;this.ft=14;this.combo=0;this.ct=0;this.woke=0}
  cost(k){return Math.round(PL[k].c*(1-.08*(this.c.cheap||0))*(1+.035*this.bought)/5)*5}
  growCost(p){return Math.round(this.cost(p.k)*Math.pow(2,p.l-1)*1.15/5)*5}
  plot(i){return this.T.find(p=>p.i===i)}
  plant(k,i){ // 심기, 또는 같은 새싹 위에 심어 합치기
    const c=this.cost(k),q=this.plot(i);if(this.water<c)return'물방울이 모자라요';if(q&&(q.k!==k||q.l!==1))return'빈 흙이나 같은 새싹 위에 심어요';
    this.water-=c;this.bought++;if(q){this.up(q);return''}
    const a=this.m.plots[i],p={id:this.id++,k,i,ln:a.ln,x:a.x,y:a.y,l:1,cd:.3,z:0,age:0,val:c,ang:0,kick:0};if(this.c.early&&this.R()<.15*this.c.early)p.l=2;p.hp=this.hpP(p);this.T.push(p);this.ev.push(['plant',p]);return''}
  hpP(p){return(p.k==='jjil'?430*labMul(this.lab.jjil||0):110)*Math.pow(1.9,p.l-1)}
  up(p){p.l++;p.hp=this.hpP(p);p.z=0;p.cd=Math.min(p.cd,.3);p.age=0;this.ev.push(['up',p])}
  grow(p){const c=this.growCost(p);if(p.l>=MAXLV)return'가장 큰 황금 식물이에요';if(this.water<c)return'물방울이 모자라요';this.water-=c;p.val+=c;this.up(p);return''}
  move(p,i){const q=this.plot(i);if(q===p)return'';if(!q){const a=this.m.plots[i];p.i=i;p.ln=a.ln;p.x=a.x;p.y=a.y;this.ev.push(['plant',p]);return''}
    if(q.k===p.k&&q.l===p.l&&q.l<MAXLV){q.val+=p.val;this.T.splice(this.T.indexOf(p),1);this.up(q);return''}
    const j=p.i,a=this.m.plots[i],b=this.m.plots[j];p.i=i;p.ln=a.ln;p.x=a.x;p.y=a.y;q.i=j;q.ln=b.ln;q.x=b.x;q.y=b.y;this.ev.push(['plant',p]);return''}
  sell(p){const v=Math.round(p.val*.7/5)*5;this.water+=v;this.T.splice(this.T.indexOf(p),1);this.ev.push(['sell',p,v]);return v}
  wake(p){if(p.z>0){p.z=0;this.woke++;this.water+=2;this.ev.push(['wake',p]);return true}return false}
  shower(){if(this.rg<1||this.rain>0)return false;this.rg=0;this.rain=6;this.T.forEach(p=>p.z=0);this.ev.push(['rain']);return true}
  callNext(){if(this.w+1>=this.nw||this.sp.length)return 0;const b=Math.max(0,Math.round(this.gap*1.5));this.water+=b;this.gap=0;return b}
  catchFly(){const f=this.fly;if(!f)return null;this.fly=null;const m=1+.5*(this.c.fly||0),r=this.R();let t;if(r<.6){const v=Math.round((22+this.s*3)*m);this.water+=v;t='물방울 +'+v}else if(r<.85){this.rg=Math.min(1,this.rg+.35*m);t='소나기 충전!'}else{const L=this.T.filter(p=>p.l<3);if(L.length){this.up(L[Math.floor(this.R()*L.length)]);t='식물이 쑥!'}else{this.water+=40;t='물방울 +40'}}this.ev.push(['fly',f.x,f.y,t]);return t}
  dmgOf(p){return PL[p.k].dmg*Math.pow(2.15,p.l-1)*labMul(this.lab[p.k]||0)*(p.k==='min'?1+.3*(this.c.min||0):1)}
  rangeOf(p){return PL[p.k].r*(1+.05*(p.l-1))*(1+.08*(this.c.range||0))*(this.m.lane&&p.k!=='san'?(p.k==='bong'?1.7:1.9):1)}
  cdOf(p){let v=PL[p.k].cd*Math.pow(.95,p.l-1)/(1+.08*(this.c.fast||0));if(p.k==='san')return v;if(this.rain>0)v/=2;let a=0;for(const q of this.T)if(q.k==='san'&&q!==p&&q.z<=0&&Math.hypot(q.x-p.x,q.y-p.y)<=this.rangeOf(q))a=Math.max(a,.1+.05*q.l);return v/(1+a)}
  spawn(k,path,d,el,scale){const D=EN[k],hp=D.hp*this.hpk*(el?2.7:1)*(scale||1),e={id:this.id++,k,p:path,d:d||0,hp,mx:hp,v:D.v*(this.m.lane?.62:1)*(.94+this.R()*.12)*(el?.85:1),z:D.z*(el?1.35:1),el:!!el,arm:(D.arm||0)*Math.pow(this.fin?1.08:1.15,this.s-1),sl:0,dot:0,dt:0,by:'',ht:0,off:(this.R()-.5)*26,ph:this.R()*6,t:0,cd:3+this.R()*2,rush:0,sh:this.tier>=2&&!D.boss&&k!=='mini'&&this.R()<.12*(this.tier-1)?2+this.tier:0};this.E.push(e);this.at(e);return e}
  at(e){const[x,y,a,b]=posAt(this.m.P[e.p],e.d);e.x=x-b*e.off;e.y=y+a*e.off;e.dx=a}
  /* 다리마다 앞을 막는 힘을 재서 가장 약한 곳을 골라요. 지금 다리와 비슷하면 그대로 가요 */
  power(l,x){let v=0;for(const p of this.T)if(p.ln===l&&p.x>x-20)v+=(p.k==='jjil'?p.hp/60:p.k==='san'?1:p.k==='yeon'?this.dmgOf(p)/2:this.dmgOf(p)/this.cdOf(p)*(p.k==='bong'||p.k==='bam'?1.6:1))+p.hp/90;return v}
  weakest(x,cur){let b=cur,m=cur<0?1e9:this.power(cur,x)*.85;for(let l=0;l<this.m.P.length;l++){if(l===cur)continue;const v=this.power(l,x);if(v<m){m=v;b=l}}return b}
  hit(e,v,src,o={}){
    if(e.dead)return;if(e.sh>0&&!o.dot){e.sh--;this.ev.push(['sh',e]);if(!o.pierce)return}
    let c=false;if(!o.dot){if(this.res&&this.res===src)v*=.65;if(this.c.crit&&this.R()<.1*this.c.crit){v*=3;c=true}if((e.el||EN[e.k].boss)&&this.c.boss)v*=1+.3*this.c.boss;if(e.arm&&!o.pierce)v=Math.max(v*.5,v-e.arm)}
    v=Math.min(v,e.hp);e.hp-=v;e.ht=.12;this.by[src]=(this.by[src]||0)+v;if(!o.dot)this.ev.push(['hit',e,v,c,src,o.a||0]);if(e.hp<=.01)this.kill(e)}
  kill(e){e.dead=1;const D=EN[e.k],g=Math.round(D.g*(e.el?2.4:1)*(this.fin?.6:1));this.water+=g;this.kills++;this.combo++;this.ct=2.2;this.rg=Math.min(1,this.rg+(D.boss?.4:e.el?.05:.016)*(1+.3*(this.c.rain||0)));this.score+=D.boss?15:e.el?3:e.k==='mini'?.5:1;
    this.ev.push(['die',e,g]);if(e.k==='twi')for(let i=0;i<2;i++){const n=this.spawn('mini',e.p,Math.max(0,e.d-i*24),false,1);n.sh=0}}
  see(e,p,r){if(this.m.lane)return e.p===p.ln&&e.x<p.x+34&&p.x-e.x<=r&&!(e.k==='ang'&&!(e.sl>0)&&p.x-e.x>230)?p.x-e.x:-1;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>r+e.z*.4)return-1;if(e.k==='ang'&&!(e.sl>0)&&d>125)return-1;return d}
  target(p,r,n){const L=[];for(const e of this.E){if(e.dead||e.d<6)continue;if(this.see(e,p,r)>=0)L.push(e)}L.sort((a,b)=>b.d-a.d);return n?L.slice(0,n):L}
  fire(p){if(p.k==='jjil')return true;
    const D=PL[p.k],r=this.rangeOf(p),v=this.dmgOf(p);
    if(p.k==='san'){const g=Math.round(D.gain*Math.pow(1.75,p.l-1)*(1+.4*(this.c.san||0)));this.water+=g;this.ev.push(['gain',p,g]);return true}
    if(p.k==='yeon'){const L=this.target(p,r);if(!L.length)return false;const u=D.push*(1+.14*(p.l-1))*(1+.4*(this.c.yeon||0));L.forEach(e=>{e.d=Math.max(0,e.d-(this.m.lane?1.3:1)*u*(EN[e.k].boss?.2:e.el?.55:1));this.at(e);this.hit(e,v,p.k)});this.ev.push(['wave',p,r]);return true}
    if(p.k==='bong'){const L=this.target(p,r,D.hit+(p.l>=3?1:0)+(p.l>=5?2:0)+2*(this.c.bong||0));if(!L.length)return false;p.ang=Math.atan2(L[0].y-p.y,L[0].x-p.x);this.ev.push(['shot',p]);L.forEach((e,i)=>this.B.push({k:'bong',x:p.x+Math.cos(p.ang)*14,y:p.y-26,e,v,l:p.l,a:Math.atan2(e.y-p.y+26,e.x-p.x)+(i-(L.length-1)/2)*.22,sp:560,t:0}));return true}
    const T=this.target(p,r,4);if(!T.length)return false;const e=T[0];p.ang=Math.atan2(e.y-p.y,e.x-p.x);
    if(p.k==='min'){const n=p.l>=5?4:p.l>=3?2:1;for(let i=0;i<n;i++)this.B.push({k:'min',x:p.x,y:p.y-22,e:T[i%T.length],v:v/(n>2?1.5:n>1?1.15:1),l:p.l,a:p.ang+(i-(n-1)/2)*.7,sp:330,t:0})}
    else if(p.k==='dok'){const n=p.l>=4?3:p.l>=2?2:1;T.slice(0,n).forEach(q=>this.B.push({k:'dok',x:p.x,y:p.y-18,e:q,v,l:p.l,a:p.ang,sp:430,t:0}))}
    else if(p.k==='dan'){const n=1+(p.l>=4?1:0)+(this.c.dan||0);for(let i=0;i<n;i++){const a=p.ang+(i-(n-1)/2)*.45;this.B.push({k:'dan',x:p.x,y:p.y,px:p.x,py:p.y,a,v,l:p.l,r:r*1.05,t:0,hit:{},bk:0})}}
    else if(p.k==='bam'){const[x,y]=posAt(this.m.P[e.p],e.d+(e.sl>0?.55:1)*e.v*.62);this.B.push({k:'bam',x:p.x,y:p.y-26,sx:p.x,sy:p.y-26,tx:x,ty:y,v,l:p.l,t:0,T:.62,sp:D.sp*(1+.07*(p.l-1))*(1+.25*(this.c.bam||0))})}
    this.ev.push(['shot',p]);return true}
  finSpawn(dt){ // 결승: 끝없이 몰려와요
    this.wt-=dt;if(this.wt<=0){const u=Math.min(1.35,this.t/(this.o.len||150)),P=Object.keys(EN).filter(k=>EN[k].s<=Math.max(3,this.s));this.hpk=(1.1+(hpOf(this.s)-1)*.115)*(.6+u*1.7);const k=this.R()<.45?'sid':P[Math.floor(this.R()*P.length)];this.spawn(k,0,0,this.R()<.06);this.wt=.95-.45*u;this.fc=(this.fc||0)+1;if(this.fc%45===0)this.spawn('b'+(1+(this.fc/45|0)%4),0,0,false,.45)}}
  step(dt){
    if(this.over)return;this.t+=dt;if(this.rain>0)this.rain-=dt;if(this.ct>0){this.ct-=dt;if(this.ct<=0)this.combo=0}
    // 물결
    if(this.fin)this.finSpawn(dt);
    else{if(this.sp.length){this.wt+=dt;while(this.sp.length&&this.sp[0].t<=this.wt){const q=this.sp.shift(),e=this.spawn(q.k,q.k==='b5'&&this.m.lane?this.weakest(0,-1):q.p,0,q.el);if(EN[q.k].boss)this.ev.push(['boss',e])}if(!this.sp.length)this.gap=this.w+1<this.nw?13:0}
      else if(this.w+1<this.nw){this.gap-=dt;if(!this.E.length)this.gap=Math.min(this.gap,this.w<0?this.gap:3);if(this.gap<=0){this.w++;this.sp=this.waves[this.w].slice().sort((a,b)=>a.t-b.t);this.wt=0;if(this.w)this.water+=14+this.s*2;this.ev.push(['wavestart',this.w])}}
      else if(!this.E.length){this.over=1;this.ev.push(['win']);return}}
    // 반딧불
    if(this.fly){const f=this.fly;f.t+=dt;f.x+=f.v*dt;f.y=f.by+Math.sin(f.t*2.3)*42;if(f.x<-40||f.x>FW+40)this.fly=null}
    else{this.ft-=dt*(1+.5*(this.c.fly||0));if(this.ft<=0){this.ft=17+this.R()*10;const l=this.R()<.5;this.fly={x:l?-30:FW+30,by:120+this.R()*320,y:200,v:(l?1:-1)*(95+this.R()*35),t:0}}}
    // 시들이
    for(const e of this.E){
      if(e.dead)continue;e.t+=dt;if(e.ht>0)e.ht-=dt;const D=EN[e.k];let v=e.v;
      if(e.sl>0){e.sl-=dt;v*=e.sm||.55}if(this.rain>0)v*=.6;if(e.rush>0){e.rush-=dt;v*=2.4}
      if(this.tier>=4&&e.hp<e.mx*.35&&!D.boss)v*=1.3;if(this.tier>=3&&!D.boss&&e.hp<e.mx)e.hp=Math.min(e.mx,e.hp+e.mx*.008*dt);
      if(e.dt>0){e.dt-=dt;this.hit(e,e.dot*dt,'dok',{dot:1});if(e.dead)continue}
      if(e.aimT>0){e.aimT-=dt;if(e.aimT<=0){const o=e.p;e.oy=e.y;e.p=e.aim;e.hop=.55;e.blk=null;e.aim=null;for(let i=0;i<2;i++)this.spawn('mini',o,Math.max(0,e.d-i*26)).sh=0;this.ev.push(['hop',e])}}
      if(e.k==='b5'&&this.m.lane&&!this.T.some(p=>p.ln===e.p&&p.x>e.x-20))v*=1.9; // 빈 다리에서는 빨라져요
      e.cd-=dt;
      if(e.cd<=0){
        if(e.k==='hap'){e.cd=5.5;const q=this.T.filter(p=>p.z<=0&&Math.hypot(p.x-e.x,p.y-e.y)<150).sort((a,b)=>b.l-a.l)[0];if(q){q.z=6;this.ev.push(['sleep',e,q])}}
        else if(e.k==='bor'){e.cd=1.6;this.E.forEach(q=>{if(q!==e&&!q.dead&&q.hp<q.mx&&Math.hypot(q.x-e.x,q.y-e.y)<105)q.hp=Math.min(q.mx,q.hp+q.mx*.07)});this.ev.push(['heal',e])}
        else if(e.k==='b5'){e.cd=5.5;const w=this.m.lane?this.weakest(e.x,e.p):e.p;if(w!==e.p){e.aim=w;e.aimT=1.7;this.ev.push(['aim',e,w])}else{e.rush=1;this.ev.push(['rush',e])}}
        else if(D.boss){const b=e.k,r=this.R();e.cd=6;if(b==='b1'||(b==='b4'&&r<.34)){e.rush=1.1;this.ev.push(['rush',e])}else if(b==='b2'||(b==='b4'&&r<.67)){for(let i=0;i<3;i++)this.spawn('mini',e.p,Math.max(0,e.d-20-i*22)).sh=0;this.ev.push(['rush',e])}else{this.T.filter(p=>Math.hypot(p.x-e.x,p.y-e.y)<190).slice(0,5).forEach(p=>p.z=6);this.ev.push(['sleepall',e])}}
        else e.cd=9}
      if(this.m.lane){const p=this.T.find(p=>p.ln===e.p&&p.x-e.x>-6&&p.x-e.x<30+e.z);e.blk=p||null;if(p){v=0;e.bt=(e.bt||.5)-dt;if(e.bt<=0){e.bt=.8;p.hp-=(D.boss?70:e.el?22:e.k==='mini'?6:11)*Math.sqrt(this.hpk);this.ev.push(['bite',e,p]);if(p.k==='jjil')this.hit(e,this.dmgOf(p),'jjil',{a:Math.PI});if(p.hp<=0){this.T.splice(this.T.indexOf(p),1);this.ev.push(['wilt',p])}if(e.dead)continue}}}
      e.d+=v*dt;if(e.d>=this.m.P[e.p].L-34){e.dead=1;e.in=1;const h=D.boss?5:e.el?2:1;if(!this.fin){this.hearts=Math.max(0,this.hearts-h)}this.ev.push(['home',e,h]);if(this.hearts<=0){this.over=2;this.ev.push(['lose']);return}continue}
      this.at(e);if(e.hop>0){e.hop-=dt;const u=Math.max(0,e.hop/.55);e.y=e.y+(e.oy-e.y)*u-Math.sin(u*Math.PI)*46}}
    // 식물
    for(const p of this.T){p.age+=dt;if(this.m.lane&&p.hp<this.hpP(p))p.hp=Math.min(this.hpP(p),p.hp+this.hpP(p)*.012*dt);if(p.kick>0)p.kick-=dt;if(p.z>0){p.z-=dt;continue}p.cd-=dt;if(p.cd<=0){if(this.fire(p)){p.cd=this.cdOf(p);p.kick=.18}else p.cd=.08}}
    // 씨앗
    for(const b of this.B){b.t+=dt;
      if(b.k==='min'||b.k==='dok'||b.k==='bong'){if(b.e.dead){const n=this.E.filter(e=>!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<150&&e.k!=='ang')[0];if(!n){b.dead=1;continue}b.e=n}
        const w=Math.atan2(b.e.y-b.y,b.e.x-b.x);let d=w-b.a;d=Math.atan2(Math.sin(d),Math.cos(d));b.a+=Math.max(-1,Math.min(1,d))*Math.min(1,dt*(6+b.t*14));const m=b.sp*dt;b.x+=Math.cos(b.a)*m;b.y+=Math.sin(b.a)*m;
        if(Math.hypot(b.e.x-b.x,b.e.y-b.y)<b.e.z*.7+m){b.dead=1;const e=b.e;if(b.k==='dok'){e.sl=2.6;e.sm=Math.max(.38,.62-.05*b.l)*(EN[e.k].boss?1.3:1);e.dt=3;e.dot=Math.max(e.dt>0?e.dot:0,b.v*1.25*(1+.5*(this.c.dok||0)));e.stk=b.l}this.hit(e,b.v,b.k,{a:b.a})}
        if(b.t>3)b.dead=1}
      else if(b.k==='dan'){const T=.62,u=b.t/T,o=u<1?Math.sin(u*Math.PI/2):Math.cos((u-1)*Math.PI/2);if(u>=1&&!b.bk){b.bk=1;b.hit={}}if(u>=2){b.dead=1;continue}const s=Math.sin(u*Math.PI)*26;b.x=b.px+Math.cos(b.a)*b.r*o-Math.sin(b.a)*s;b.y=b.py+Math.sin(b.a)*b.r*o+Math.cos(b.a)*s;for(const e of this.E)if(!e.dead&&!b.hit[e.id]&&Math.hypot(e.x-b.x,e.y-b.y)<e.z+30){b.hit[e.id]=1;this.hit(e,b.v,'dan',{a:b.a+(b.bk?Math.PI:0)})}}
      else if(b.k==='bam'){const u=b.t/b.T;b.x=b.sx+(b.tx-b.sx)*u;b.y=b.sy+(b.ty-b.sy)*u;b.h=Math.sin(Math.PI*Math.min(1,u))*120;if(u>=1){b.dead=1;this.ev.push(['boom',b.tx,b.ty,b.sp]);for(const e of this.E)if(!e.dead&&Math.hypot(e.x-b.tx,e.y-b.ty)<b.sp+e.z*.5)this.hit(e,b.v,'bam',{pierce:1,a:Math.atan2(e.y-b.ty,e.x-b.tx)})}}}
    this.B=this.B.filter(b=>!b.dead);this.E=this.E.filter(e=>!e.dead)}
  mvp(){return Object.entries(this.by).sort((a,b)=>b[1]-a[1])[0]?.[0]||null}
}
if(typeof module!=='undefined')module.exports={Game,PL,PK,EN,MAPS,UNLOCK,CARDS,pickCards,labCost,LABMAX,rng,LAST,isBoss,bossOf,starsOf,mapOf,posAt,clearScore,waveN,MAXLV,hpOf};
