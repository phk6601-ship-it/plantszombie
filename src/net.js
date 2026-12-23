/* ===== 연결: Firebase(paperboom) 또는 ?demo 시험 모드 ===== */
const FB={apiKey:"AIzaSyBGeoUHm3P6_SnodXkL4pPe0ELxBKow7WE",authDomain:"paperboom.firebaseapp.com",databaseURL:"https://paperboom-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"paperboom",storageBucket:"paperboom.firebasestorage.app",messagingSenderId:"128502426641",appId:"1:128502426641:web:433b6d35066051f076d5b0"};
const ROOT='santa/d'; // 산타 간식 포차 칸을 함께 써서 Firebase 규칙을 고치지 않아도 돼요
const Q=new URLSearchParams(location.search),DEMO=Q.has('demo'),TRIAL=!!window.SEED_TRIAL;
let ROOM=/^\d{4}$/.test(Q.get('c')||'')?Q.get('c'):'';
const PW='1234',HOURS12=12*3600e3;
const CFG0={auto:true,sound:true},FINT=150,KIDS=25; // FINT: 결승이 이쯤에 끝나도록 대왕의 힘을 맞추는 기준(초), 화면에는 안 보여요
const STATE0={open:false,openAt:0,paused:0,phase:'lobby',startAt:0,endAt:0,gid:1,seq:1};
const loadJS=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>j(new Error('load'));document.head.appendChild(s)});
const NET={off:0,now:()=>Date.now()+NET.off,db:null};
const store={get:k=>{try{return JSON.parse(localStorage.getItem('seed-'+k)||'null')}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem('seed-'+k):localStorage.setItem('seed-'+k,JSON.stringify(v))}catch(e){}}};
let FDB=null;
async function netInit(){
  if(DEMO){NET.db=demoDB();return}
  if(!FDB){const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';await loadJS(V+'app-compat.js');await Promise.all([loadJS(V+'database-compat.js'),loadJS(V+'auth-compat.js')]);
    firebase.initializeApp(FB);await firebase.auth().signInAnonymously();const d=firebase.database();d.ref('.info/serverTimeOffset').on('value',s=>{NET.off=s.val()||0});FDB=d}
  const d=FDB,base=ROOT+ROOM+'/';
  NET.db={on:(p,cb,err)=>{const r=d.ref(base+p),f=r.on('value',s=>cb(s.val()),e=>err&&err(e));return()=>r.off('value',f)},get:p=>d.ref(base+p).get().then(s=>s.val()),set:(p,v)=>d.ref(base+p).set(v),update:(p,v)=>d.ref(base+p).update(v),remove:p=>d.ref(base+p).remove(),tx:(p,f)=>d.ref(base+p).transaction(f),conn:cb=>d.ref('.info/connected').on('value',s=>cb(!!s.val())),bye:(p,v)=>d.ref(base+p).onDisconnect().update(v)}}
/* 시험 모드: 같은 브라우저의 다른 탭과 localStorage로 주고받아요 */
function demoDB(){
  const K='seed-demo-'+ROOM,subs=[],read=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){return{}}},at=(o,p)=>p.split('/').reduce((a,k)=>a==null?undefined:a[k],o);
  const putv=(p,v)=>{const o=read(),ks=p.split('/');let a=o;ks.slice(0,-1).forEach(k=>{if(typeof a[k]!=='object'||!a[k])a[k]={};a=a[k]});const l=ks[ks.length-1];if(v==null)delete a[l];else a[l]=v;localStorage.setItem(K,JSON.stringify(o));fire()};
  const fire=()=>{const o=read();subs.forEach(s=>{const v=at(o,s.p),j=JSON.stringify(v===undefined?null:v);if(j!==s.j){s.j=j;s.cb(JSON.parse(j))}})};
  addEventListener('storage',e=>{if(e.key===K)fire()});const later=f=>new Promise(r=>setTimeout(()=>{f();r()},15));
  return{on:(p,cb)=>{const s={p,cb};subs.push(s);setTimeout(fire,10);return()=>{const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}},get:async p=>at(read(),p)??null,set:(p,v)=>later(()=>putv(p,v)),
    update:(p,v)=>later(()=>{const o=Object.assign({},at(read(),p)||{});for(const k in v)if(v[k]===null)delete o[k];else o[k]=v[k];putv(p,o)}),remove:p=>later(()=>putv(p,null)),tx:(p,f)=>later(()=>{const r=f(at(read(),p)??null);if(r!==undefined)putv(p,r)}),conn:cb=>cb(true),bye(){}}}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172?(c%28?a:b):b};
const scoreOf=p=>Object.values((p&&p.best)||{}).reduce((a,b)=>a+(+b||0),0);
const topOf=p=>Math.max(0,...Object.keys((p&&p.best)||{}).map(k=>+k.slice(1)));
const COLORS=['#ef6b73','#f0924a','#e6b422','#63b35c','#34a596','#4a9bd6','#7480dd','#b06fd0','#e06aa8','#8d7a6a'];
/* ===== 소리 (모두 즉석에서 만들어요) ===== */
const SND={on:true,ctx:null,m:null};
function actx(){if(!SND.ctx){try{SND.ctx=new(window.AudioContext||window.webkitAudioContext)();SND.m=SND.ctx.createGain();SND.m.gain.value=.45;SND.m.connect(SND.ctx.destination)}catch(e){return null}}if(SND.ctx.state==='suspended')SND.ctx.resume();return SND.ctx}
function tone(f,d=.12,o={}){if(!SND.on)return;const c=actx();if(!c)return;const t=c.currentTime+(o.at||0),g=c.createGain(),s=c.createOscillator();s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.2,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(g);g.connect(SND.m);s.start(t);s.stop(t+d+.02)}
let NB=null;function noise(d=.2,o={}){if(!SND.on)return;const c=actx();if(!c)return;if(!NB){NB=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=NB;s.loop=true;f.type=o.ft||'highpass';f.frequency.value=o.f||2500;g.gain.setValueAtTime(o.v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(SND.m);s.start(t);s.stop(t+d)}
const LT={};const lim=(k,ms,f)=>{const n=performance.now();if(n-(LT[k]||0)<ms)return;LT[k]=n;f()};
const sfx={tap:()=>tone(700,.05,{type:'sine',v:.1}),no:()=>tone(200,.14,{to:150,type:'square',v:.06}),plant:()=>{tone(300,.12,{to:560,v:.18});noise(.12,{ft:'lowpass',f:900,v:.2})},
  up:l=>[523,659,784,1047].forEach((f,i)=>tone(f*(1+.06*(l||1)),.17,{at:i*.055,v:.14})),pop:()=>lim('pop',90,()=>{noise(.05,{ft:'bandpass',f:1500,v:.13});tone(420,.05,{to:700,v:.06})}),puff:()=>lim('puff',110,()=>tone(880,.07,{to:1250,type:'sine',v:.035})),tick:()=>lim('tick',110,()=>tone(1500,.03,{type:'square',v:.018})),spin:()=>lim('spin',160,()=>tone(480,.16,{to:760,type:'sine',v:.05})),boom:()=>lim('boom',120,()=>{noise(.3,{ft:'lowpass',f:620,v:.55});tone(150,.26,{to:42,type:'sine',v:.42})}),wave:()=>lim('wave',200,()=>noise(.4,{ft:'bandpass',f:700,v:.12})),
  smack:k=>lim('smack',55,()=>{const h={bong:[1100,260],min:[1900,420],dok:[1500,330],dan:[1300,300],jjil:[1200,240]}[k]||[800,200];noise(.09,{ft:'lowpass',f:h[0],v:.34});tone(h[1],.1,{to:h[1]*.42,type:'square',v:.07})}),throw:()=>lim('throw',90,()=>tone(260,.1,{to:560,type:'sine',v:.07})),bite:()=>lim('bite',160,()=>noise(.07,{ft:'bandpass',f:700,v:.2})),wilt:()=>{tone(300,.4,{to:110,v:.14});noise(.2,{ft:'lowpass',f:500,v:.2})},
  die:()=>lim('die',70,()=>{tone(620,.16,{to:150,type:'square',v:.07});noise(.1,{ft:'lowpass',f:900,v:.22})}),gain:()=>lim('gain',150,()=>[1175,1568].forEach((f,i)=>tone(f,.09,{at:i*.05,type:'sine',v:.07}))),zz:()=>tone(330,.35,{to:190,type:'sine',v:.13}),wake:()=>[659,988].forEach((f,i)=>tone(f,.1,{at:i*.06,v:.13})),hurt:()=>{tone(220,.3,{to:90,type:'sawtooth',v:.1});noise(.2,{ft:'lowpass',f:700,v:.2})},
  boss:()=>[147,139,131,98].forEach((f,i)=>tone(f,.34,{at:i*.2,type:'sawtooth',v:.09})),rain:()=>{noise(1.6,{f:3000,v:.12});[392,523,659,784].forEach((f,i)=>tone(f,.3,{at:i*.09,type:'sine',v:.12}))},fly:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,.1,{at:i*.05,type:'sine',v:.09})),wavego:()=>[294,392].forEach((f,i)=>tone(f,.2,{at:i*.13,v:.12})),
  win:()=>[523,659,784,659,784,1047].forEach((f,i)=>tone(f,.26,{at:i*.12,v:.16})),lose:()=>[440,392,330,262].forEach((f,i)=>tone(f,.3,{at:i*.18,v:.14})),card:()=>[784,988,1175].forEach((f,i)=>tone(f,.14,{at:i*.06,v:.13})),go:()=>tone(1047,.35,{v:.18})};
/* 배경 음악: 다섯 음으로 그때그때 지어내는 잔잔한 밤 노래 */
const mus={on:false,h:0,i:0,p:4};
function music(on){mus.on=on;clearInterval(mus.h);if(!on)return;const N=[0,2,4,7,9,12,14,16],B=[0,-3,-5,-7];mus.h=setInterval(()=>{if(!SND.on||document.hidden)return;const i=mus.i++,b=B[Math.floor(i/16)%4],hz=n=>262*Math.pow(2,n/12);if(i%8===0)tone(hz(b-12),1.1,{type:'sine',v:.09});if(i%8===4)tone(hz(b-5),.7,{type:'sine',v:.05});if(i%2===0||Math.random()<.25){if(Math.random()<.78){mus.p=Math.max(0,Math.min(7,mus.p+Math.round((Math.random()-.5)*4)));tone(hz(N[mus.p]),.42,{v:.045})}}},230)}
