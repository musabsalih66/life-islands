// Saved state, time, and the one checked function (applyOps) that every change goes through.
// a preview copy keeps its own saved data, so it can never touch the real app's
const COPY=document.documentElement.dataset.copy||'',KEY=APP.key+(COPY&&'.'+COPY),PR=['Fajr','Dhuhr','Asr','Maghrib','Isha'],MOODS=['Rough','Low','Okay','Good','Great'];
const VIEWS={world:'World',today:'Today',plan:'Plan',grow:'Grow',inbox:'Inbox',widget:'Widget',setup:'Your setup'};
const RESERVED=['settings','sidebar','customize','upgrade','downloads','welcome','hub'];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HEX=/^#[0-9a-f]{6}$/i,DAY=/^\d{4}-\d\d-\d\d$/,HM=/^([01]\d|2[0-3]):[0-5]\d$/,AT=/^(([01]\d|2[0-3]):[0-5]\d|(Fajr|Dhuhr|Asr|Maghrib|Isha)([+-]\d{1,3})?)$/;
const str=(v,n)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):null,arr=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const num=(v,a,b,d)=>typeof v==='number'&&v>=a&&v<=b?v:d,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);

// ---------- dates and times
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pday=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const monday=d=>plus(d,-((d.getDay()+6)%7)),nowH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
const clock=h=>{const m=Math.round(h*60),H=Math.floor(m/60)%24;return((H+11)%12+1)+':'+String(m%60).padStart(2,'0')+(H<12?' am':' pm')};
const hm=h=>{const m=Math.round(h*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},hrs=s=>+s.slice(0,2)+ +s.slice(3,5)/60;
const mins=n=>n<60?n+' min':(n/60%1?(n/60).toFixed(1):n/60)+' h';
const say=(d,o)=>d.toLocaleDateString('en-US',o);
// prayer times: ISNA 15/15, standard Asr, worked out on the device in the device's own time zone
function prayers(d){const{lat,lng}=S.data.place,tz=-d.getTimezoneOffset()/60,rad=Math.PI/180,sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad),fix=(a,b)=>((a%b)+b)%b;
  const D=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)/864e5-10957.5-tz/24,g=357.529+.98560028*D,q=280.459+.98564736*D,L=q+1.915*sin(g)+.02*sin(2*g),e=23.439-.00000036*D;
  const ra=Math.atan2(cos(e)*sin(L),cos(L))/rad/15,dec=Math.asin(sin(e)*sin(L))/rad;let eq=fix(q/15,24)-fix(ra,24);if(eq>12)eq-=24;if(eq<-12)eq+=24;
  const noon=12+tz-lng/15-eq,T=a=>Math.acos((-sin(a)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/rad/15,asr=-Math.atan(1/(1+Math.tan(Math.abs(lat-dec)*rad)))/rad;
  return{Fajr:noon-T(15),Dhuhr:noon,Asr:noon+T(asr),Maghrib:noon+T(.833),Isha:noon+T(15)}}
function atHours(at,p){if(HM.test(at))return hrs(at);const m=/^(Fajr|Dhuhr|Asr|Maghrib|Isha)([+-]\d{1,3})?$/.exec(at);return m&&p?p[m[1]]+(+(m[2]||0))/60:null}

// ---------- state
const seed=()=>({name:'',greeting:'Hello',world:'islands',skin:'lagoon',accent:'',motion:'full',counts:true,prayers:false,place:{city:'New York',lat:40.71,lng:-74.01},wake:'07:00',sleep:'22:30',focus:'',habits:[],blocks:[],events:[],reminders:[],hub:[],areas:[]});
const blank=()=>({ready:false,demo:false,step:0,draft:null,done:{},inbox:[],top3:[],log:{},reviews:{},goals:{},miles:{},theme:'',plan:'week',n:0,chat:[],at:0,base:0,float:0,data:seed()});
const pairs=(v,n,m,most)=>arr(v).filter(x=>Array.isArray(x)&&str(x[0],n)&&str(x[1],m)).map(x=>[str(x[0],n),str(x[1],m)]).slice(0,most);
// an area's agent, the requests kept for it, its numbers and its coming-up notes; ex marks the ones that are still examples
function extras(a){const p=Object.values(PRESETS).find(p=>p[0]===a.name);return{agent:str(a.agent,30)||'Helper',ask:(Array.isArray(a.ask)?a.ask:p?p[7]:[]).map(x=>str(x,200)).filter(Boolean).slice(0,6),stats:pairs(a.stats,24,18,4),next:pairs(a.next,18,80,6),ex:arr(a.ex).filter(k=>k==='stats'||k==='next')}}
// Rebuilds a state from anything loaded (this browser, the cloud, a backup file), keeping only values of the right shape.
function clean(raw){const r=obj(APP.upgrade?APP.upgrade(raw):raw),d=obj(r.data),o=blank(),s=seed(),links=l=>arr(l).filter(x=>Array.isArray(x)&&str(x[0],30)&&/^https:\/\//.test(x[1])).map(x=>[str(x[0],30),String(x[1]).slice(0,300)]).slice(0,24);
  const id=v=>/^[\w:.-]{1,60}$/.test(v)?v:null;
  o.data=s;for(const[k,n]of[['name',30],['greeting',40],['focus',160]])s[k]=str(d[k],n)||s[k];
  s.world=d.world==='orbit'?'orbit':'islands';if(has(SKINS,d.skin))s.skin=d.skin;if(HEX.test(d.accent||''))s.accent=d.accent;if(d.motion==='calm')s.motion='calm';s.counts=d.counts!==false;s.prayers=d.prayers===true;
  const pl=obj(d.place);if(num(pl.lat,-60,60)!==undefined&&num(pl.lng,-180,180)!==undefined)s.place={city:str(pl.city,40)||'My place',lat:pl.lat,lng:pl.lng};
  if(HM.test(d.wake))s.wake=d.wake;if(HM.test(d.sleep))s.sleep=d.sleep;s.hub=links(d.hub);
  const seen=new Set;s.areas=arr(d.areas).map(a=>{a=obj(a);const i=id(a.id);if(!i||seen.has(i)||has(VIEWS,i)||!/^[a-z0-9-]+$/.test(i)||!str(a.name,40))return null;seen.add(i);
    return{id:i,name:str(a.name,40),role:str(a.role,60)||'',why:str(a.why,200)||'',c:HEX.test(a.c||'')?a.c:'#0a72d8',icon:has(ICON,a.icon)?a.icon:'star',mark:has(MARKS,a.mark)?a.mark:'hill',ring:a.ring?1:0,links:links(a.links),...extras(a),
      pj:arr(a.pj).map(p=>({name:str(obj(p).name,40)||'Tasks',tasks:arr(obj(p).tasks).map(t=>{t=obj(t);return id(t.id)&&str(t.t,140)?{id:t.id,t:str(t.t,140),due:DAY.test(t.due||'')?t.due:'',min:num(t.min,5,600,30)}:null}).filter(Boolean)})).filter(p=>p.tasks.length)}}).filter(Boolean).slice(0,16);
  const ok=i=>s.areas.some(a=>a.id===i);
  s.habits=arr(d.habits).map(h=>{h=obj(h);return id(h.id)&&str(h.name,40)?{id:h.id,name:str(h.name,40),area:ok(h.area)?h.area:'',goal:num(h.goal,1,7,7)}:null}).filter(Boolean).slice(0,20);
  const slot=b=>{b=obj(b);return id(b.id)&&AT.test(b.at)&&str(b.title,80)?{id:b.id,at:b.at,len:num(b.len,5,960,60),title:str(b.title,80),area:ok(b.area)?b.area:''}:null};
  s.blocks=arr(d.blocks).map(b=>{const x=slot(b);if(!x)return null;x.days=[...new Set(arr(b.days).filter(n=>Number.isInteger(n)&&n>=0&&n<7))];x.skip=arr(b.skip).filter(k=>DAY.test(k)).slice(-60);return x.days.length?x:null}).filter(Boolean).slice(0,60);
  s.events=arr(d.events).map(b=>{const x=slot(b);if(!x||!DAY.test(b.date||''))return null;x.date=b.date;if(id(b.task))x.task=b.task;return x}).filter(Boolean).slice(-1500);
  const old=dkey(plus(new Date(),-7));s.reminders=arr(d.reminders).map(x=>{x=obj(x);const days=[...new Set(arr(x.days).filter(n=>Number.isInteger(n)&&n>=0&&n<7))].sort();return id(x.id)&&str(x.text,120)&&HM.test(x.at)&&(days.length||DAY.test(x.date||'')&&x.date>=old)?{id:x.id,text:str(x.text,120),at:x.at,date:days.length?'':x.date,days}:null}).filter(Boolean).slice(0,40);
  for(const[k,v]of Object.entries(obj(r.miles)))if(id(k)&&DAY.test(v))o.miles[k]=v;
  o.ready=r.ready===true&&s.areas.length>0;o.demo=r.demo===true;o.step=num(r.step,0,5,0);o.draft=r.draft&&!o.ready?obj(r.draft):null;
  for(const[k,v]of Object.entries(obj(r.done)))if(id(k)&&DAY.test(v))o.done[k]=v;
  for(const[k,v]of Object.entries(obj(r.log)))if(DAY.test(k)){const h={};for(const[i,x]of Object.entries(obj(obj(v).h)))if(id(i)&&x)h[i]=1;o.log[k]={h,mood:num(v.mood,1,5,0),energy:num(v.energy,1,5,0),win:str(v.win,300)||'',better:str(v.better,300)||''}}
  for(let[k,v]of Object.entries(obj(r.reviews)))if(DAY.test(k)){v=obj(v);o.reviews[k]={went:str(v.went,1000)||'',hard:str(v.hard,1000)||'',next:str(v.next,1000)||''}}
  for(const a of s.areas)if(str(obj(r.goals)[a.id],160))o.goals[a.id]=str(r.goals[a.id],160);
  o.inbox=arr(r.inbox).map(x=>str(x,300)).filter(Boolean).slice(0,300);o.top3=arr(r.top3).filter(id).slice(0,3);if(['light','dark'].includes(r.theme))o.theme=r.theme;if(['week','month','year'].includes(r.plan))o.plan=r.plan;
  o.n=num(r.n,0,1e9,0);o.at=num(r.at,0,9e15,0);o.base=num(r.base,0,9e15,0);o.float=r.float?1:0;
  o.chat=arr(r.chat).filter(m=>m&&!m.wait&&typeof m.t==='string'&&(m.r==='u'||m.r==='a')).map(m=>({r:m.r,t:m.t.slice(0,1000),...(Array.isArray(m.ch)?{ch:m.ch.map(String).slice(0,40)}:{}),...(typeof m.raw==='string'?{raw:m.raw.slice(0,4000)}:{})})).slice(-30);
  return o}
let S=blank(),DRY=false,LOCAL=true;
try{const t=localStorage.getItem(KEY);if(t){const r=JSON.parse(t);S=clean(r);if(!('ready' in r))localStorage.setItem(KEY+'.old',t)}}catch(e){LOCAL=false}
const fresh=()=>APP.seed?clean(APP.seed()):blank(); // the template opens the first questions, a personal copy its own setup
if(!S.ready&&APP.seed)S=fresh();
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));LOCAL=true}catch(e){LOCAL=false}};
const save=()=>{if(DRY)return;if(S.ready&&!S.demo){S.at=Date.now();award()}keep();if(typeof cloudPush==='function')cloudPush();dispatchEvent(new Event('saved'))};

const areas=()=>S.data.areas,A=id=>S.data.areas.find(a=>a.id===id),skin=()=>SKINS[S.data.skin];
// the northern lights are a night theme unless light is chosen
const isDark=()=>S.theme?S.theme==='dark':(S.ready?S.data.skin:S.draft&&S.draft.skin)==='aurora'||matchMedia('(prefers-color-scheme:dark)').matches;
const calm=()=>S.data.motion==='calm'||matchMedia('(prefers-reduced-motion:reduce)').matches;
const newId=p=>p+(++S.n)+'-'+Date.now().toString(36); // the time part keeps ids from two devices apart
const tasksOf=a=>a.pj.flatMap(p=>p.tasks.map(t=>({...t,p:p.name,a}))),openOf=a=>tasksOf(a).filter(t=>!S.done[t.id]),allOpen=()=>areas().flatMap(openOf);
const taskOf=id=>areas().flatMap(tasksOf).find(t=>t.id===id),frac=a=>{const n=tasksOf(a).length;return n?1-openOf(a).length/n:0};
const lastDays=(n,end=new Date())=>[...Array(n)].map((_,i)=>dkey(plus(end,i-n+1)));
const kept=(h,k)=>!!(S.log[k]&&S.log[k].h[h.id]),logOf=k=>S.log[k]||(S.log[k]={h:{},mood:0,energy:0,win:'',better:''});
// care an area got in the last n days: tasks finished plus habits kept
function care(a,n){const ks=new Set(lastDays(n)),t=tasksOf(a).filter(t=>ks.has(S.done[t.id])).length;let h=0;for(const x of S.data.habits)if(x.area===a.id)for(const k of ks)if(kept(x,k))h++;return t+h}
const lush=a=>Math.min(6,Math.ceil(care(a,28)/3));
// a daily habit counts days in a row; a "4 times a week" habit counts weeks that met the goal. Today or this week never breaks it early.
function streak(h,today=new Date()){let n=0;if(h.goal>=7){let d=today;if(!kept(h,dkey(d)))d=plus(d,-1);while(kept(h,dkey(d))){n++;d=plus(d,-1)}return n}
  const met=m=>[0,1,2,3,4,5,6].filter(i=>kept(h,dkey(plus(m,i)))).length>=h.goal;let m=monday(today);if(met(m))n++;m=plus(m,-7);while(met(m)){n++;m=plus(m,-7)}return n}

// ---------- reminders: once on a date, or on days of the week
function remTimes(n=30,now=new Date()){const out=[];for(const r of S.data.reminders)for(let i=0;i<=n;i++){const d=plus(now,i);if(r.days.length?!r.days.includes(d.getDay()):r.date!==dkey(d))continue;const[h,m]=r.at.split(':');const t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+h,+m);if(t>now)out.push({t:Math.floor(t/6e4),text:r.text})}return out.sort((a,b)=>a.t-b.t).slice(0,200)}
const remWhen=r=>{const k=dkey(),t=clock(hrs(r.at)),n=r.days.length;return(n===7?'Every day':n===5&&!r.days.includes(0)&&!r.days.includes(6)?'Weekdays':n?r.days.map(d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]).join(', '):r.date===k?'Today':r.date===dkey(plus(new Date(),1))?'Tomorrow':say(pday(r.date),{weekday:'short',month:'short',day:'numeric'}))+', '+t};

// ---------- milestones: worked out from what was done, then kept, so deleting a task never takes one away
const doneN=()=>Object.keys(S.done).length,activeDays=()=>new Set([...Object.values(S.done),...Object.keys(S.log).filter(k=>Object.keys(S.log[k].h).length||S.log[k].mood||S.log[k].win)]).size;
const bestRun=()=>{let b=0;for(const h of S.data.habits)if(h.goal>=7)b=Math.max(b,streak(h));return b},reviewsN=()=>Object.values(S.reviews).filter(r=>r.went||r.hard||r.next).length;
const MILES=[['first','First step','Finish your first task','sapling',1,doneN],['days3','Showing up','Use the app on 3 days','boat',3,activeDays],['ten','Ten down','Finish 10 tasks','camp',10,doneN],['checkins','Honest look','Check in 7 times','garden',7,()=>Object.values(S.log).filter(l=>l.mood).length],['run7','Seven in a row','Keep a daily habit for 7 days','mill',7,bestRun],['review','Looking back','Write your first weekly review','school',1,reviewsN],['goals','Pointed somewhere','Set a goal for every area','hub',()=>areas().length,()=>areas().filter(a=>S.goals[a.id]).length],['balance','Whole life','Care for every area within 2 weeks','tree',()=>areas().length,()=>areas().filter(a=>care(a,14)).length],['lush','Full bloom','Grow one island all the way','home',6,()=>Math.max(0,...areas().map(lush))],['days21','Three weeks in','Use the app on 21 days','ship',21,activeDays],['fifty','Fifty done','Finish 50 tasks','towers',50,doneN],['run30','Thirty in a row','Keep a daily habit for 30 days','hill',30,bestRun],['reviews8','Two months of Sundays','Write 8 weekly reviews','stage',8,reviewsN],['hundred','One hundred','Finish 100 tasks','market',100,doneN]];
const mileOf=m=>{const g=typeof m[4]==='function'?m[4]():m[4];return[Math.min(g,m[5]()),g]};
function award(){const got=MILES.filter(m=>{if(S.miles[m[0]])return false;const[n,g]=mileOf(m);return g>0&&n>=g});if(!got.length)return;got.forEach(m=>S.miles[m[0]]=dkey());if(typeof mileToast==='function')mileToast(got)}

// ---------- the day
function dayPlan(d){const k=dkey(d),w=d.getDay(),p=S.data.prayers?prayers(d):null,row=(b,kind)=>({t:atHours(b.at,p),len:b.len,title:b.title,area:b.area,id:b.id,kind,task:b.task});
  return[...(p?PR.map(x=>({t:p[x],len:20,pr:w===5&&x==='Dhuhr'?"Jumu'ah":x,kind:'pr'})):[]),...S.data.blocks.filter(b=>b.days.includes(w)&&!b.skip.includes(k)).map(b=>row(b,'block')),...S.data.events.filter(e=>e.date===k).map(e=>row(e,'event'))]
    .filter(r=>Number.isFinite(r.t)).sort((a,b)=>a.t-b.t)}
// first start (in hours) of a gap of len minutes between from and to that leaves ten minutes around everything busy; null when there is none
function gap(busy,from,to,len){let t=Math.ceil(from*4-1e-9)/4;const L=len/60;for(let i=0;i<200&&t+L<=to+1e-9;i++){const hit=busy.find(b=>t<b.t+b.len/60+1/6&&t+L>b.t-1/6);if(!hit)return t;t=Math.ceil((hit.t+hit.len/60+1/6)*4-1e-9)/4}return null}
function dayEnd(){const w=hrs(S.data.wake),s=hrs(S.data.sleep);return Math.min(24,s<=w?24:s-.5)}
function wanted(k){const set=new Set(S.data.events.filter(e=>e.date===k).map(e=>e.task));
  return[...new Map([...allOpen().filter(t=>t.due&&t.due<=k).sort((a,b)=>a.due<b.due?-1:1),...top3()].map(t=>[t.id,t])).values()].filter(t=>!set.has(t.id)).slice(0,6)}
function planDay(k){const today=dkey(),from=Math.max(hrs(S.data.wake)+.5,k===today?nowH()+1/12:0),out=[],left=[];if(k<today)return{out,left};
  for(const t of wanted(k)){const g=gap(dayPlan(pday(k)),from,dayEnd(),t.min);if(g===null){left.push(t);continue}S.data.events.push({id:newId('e'),date:k,at:hm(g),len:t.min,title:t.t,area:t.a.id,task:t.id});out.push(t)}
  return{out,left}}
function top3(){const all=allOpen(),pick=S.top3.map(id=>all.find(t=>t.id===id)).filter(Boolean),soon=dkey(plus(new Date(),2));
  for(const t of all.filter(t=>t.due&&t.due<=soon).sort((a,b)=>a.due<b.due?-1:1)){if(pick.length>=3)break;if(!pick.includes(t))pick.push(t)}
  for(const a of areas()){if(pick.length>=3)break;const t=openOf(a).map(t=>all.find(x=>x.id===t.id)).find(t=>!pick.includes(t));if(t)pick.push(t)}return pick.slice(0,3)}
function nextUp(){const h=nowH();if(S.data.prayers){const e=Object.entries(prayers(new Date())).find(([,t])=>t>h);if(e){const m=Math.round((e[1]-h)*60);return`${e[0]} in ${m>=60?Math.floor(m/60)+'h '+m%60+'m':m+' min'}`}return'Fajr tomorrow'}
  const r=dayPlan(new Date()).find(r=>r.t>h);return r?`${r.title.length>26?r.title.slice(0,25)+'…':r.title}, ${clock(r.t)}`:'Nothing else booked today'}

// ---------- every change goes through here: forms, look controls and the assistant all send ops
const need=(c,m)=>{if(!c)throw Error(m)},areaOf=id=>{const a=A(id);need(a,`there is no area "${String(id).slice(0,30)}"`);return a};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)||'area';
let pendingGo=null;
const OPS={
 look(o,d){const c=[];
  if(['islands','orbit'].includes(o.world)){d.world=o.world;c.push(o.world+' world')}
  if(has(SKINS,o.skin||'')){d.skin=o.skin;d.accent='';c.push(SKINS[o.skin].name)}
  if(['auto','light','dark'].includes(o.theme)){S.theme=o.theme==='auto'?'':o.theme;c.push(o.theme+' mode')}
  if(o.accent===''||HEX.test(o.accent||'')){d.accent=o.accent;c.push('accent colour')}
  if(str(o.name,30)){d.name=str(o.name,30);c.push('name')}
  if(str(o.greeting,40)){d.greeting=str(o.greeting,40);c.push('greeting')}
  if(['full','calm'].includes(o.motion)){d.motion=o.motion;c.push(o.motion+' motion')}
  if(['on','off'].includes(o.counts)){d.counts=o.counts==='on';c.push('task counts '+o.counts)}
  need(c.length,'nothing to change in the look');return'Look: '+c.join(', ')},
 area(o){const a=areaOf(o.id),c=[];
  for(const[k,n]of[['name',40],['role',60],['why',200],['agent',30]])if(str(o[k],n)){a[k]=str(o[k],n);c.push(k==='why'?'purpose':k)}
  if(Array.isArray(o.ask)){a.ask=o.ask.map(x=>str(x,200)).filter(Boolean).slice(0,6);c.push('requests')}
  if(HEX.test(o.color||'')){a.c=o.color;c.push('colour')}
  if(has(ICON,o.icon||'')){a.icon=o.icon;c.push('icon')}if(has(MARKS,o.landmark||'')){a.mark=o.landmark;c.push('landmark')}
  if(o.ring===0||o.ring===1){a.ring=o.ring;c.push(o.ring?'further out':'close in')}
  need(c.length,'nothing to change in that area');return`${a.name}: ${c.join(', ')}`},
 add_area(o,d){const name=str(o.name,40);need(name,'a new area needs a name');need(d.areas.length<16,'16 areas is the limit');
  let id=slug(name),i=2;while(A(id)||has(VIEWS,id)||RESERVED.includes(id)||/^comment/.test(id))id=slug(name)+'-'+i++;
  d.areas.push({id,name,role:str(o.role,60)||'',why:str(o.why,200)||'',c:HEX.test(o.color||'')?o.color:'#0a72d8',icon:has(ICON,o.icon||'')?o.icon:'star',mark:has(MARKS,o.landmark||'')?o.landmark:'hill',ring:o.ring===0?0:1,links:[],pj:[],...extras({name,agent:o.agent,ask:o.ask})});return'Added the area '+name},
 remove_area(o,d){const a=areaOf(o.id);need(d.areas.length>1,'keep at least one area');const gone=new Set(tasksOf(a).map(t=>t.id));d.areas=d.areas.filter(x=>x!==a);d.blocks=d.blocks.filter(b=>b.area!==a.id);d.events=d.events.filter(e=>e.area!==a.id);d.habits.forEach(h=>{if(h.area===a.id)h.area=''});S.top3=S.top3.filter(x=>!gone.has(x));return'Removed the area '+a.name},
 add_tasks(o){const a=areaOf(o.area),ts=arr(o.titles).map(t=>str(t,140)).filter(Boolean).slice(0,20);need(ts.length,'no task titles given');
  const pn=str(o.project,40)||'Tasks';let p=a.pj.find(p=>p.name.toLowerCase()===pn.toLowerCase());if(!p)a.pj.push(p={name:pn,tasks:[]});
  ts.forEach(t=>p.tasks.push({id:newId('t'),t,due:DAY.test(o.due||'')?o.due:'',min:num(o.minutes,5,600,30)}));return`${a.name}: added ${ts.length} task${ts.length>1?'s':''}`},
 task(o,d){for(const a of d.areas)for(const p of a.pj){const i=p.tasks.findIndex(t=>t.id===o.id);if(i<0)continue;const t=p.tasks[i],c=[];
   if(o.remove===true){p.tasks.splice(i,1);if(!p.tasks.length)a.pj=a.pj.filter(x=>x!==p);delete S.done[t.id];S.top3=S.top3.filter(x=>x!==t.id);d.events=d.events.filter(e=>e.task!==t.id);return'Removed the task: '+t.t}
   if(str(o.title,140)){t.t=str(o.title,140);d.events.forEach(e=>{if(e.task===t.id)e.title=t.t.slice(0,80)});c.push('renamed')}
   if(o.due===''||DAY.test(o.due||'')){t.due=o.due;c.push(o.due?'due '+o.due:'no due date')}
   if(num(o.minutes,5,600)){t.min=o.minutes;c.push(mins(o.minutes))}
   if(typeof o.done==='boolean'){if(o.done)S.done[t.id]=S.done[t.id]||dkey();else delete S.done[t.id];c.push(o.done?'done':'reopened')}
   if(typeof o.star==='boolean'){S.top3=S.top3.filter(x=>x!==t.id&&!S.done[x]&&taskOf(x));if(o.star)S.top3=[...S.top3,t.id].slice(-3);c.push(o.star?'in today\'s three':'out of today\'s three')}
   need(c.length,'nothing to change in that task');return`Task ${c.join(', ')}: ${t.t}`}
  throw Error('that task was not found')},
 links(o,d){const hub=o.area==='hub',a=hub?null:areaOf(o.area),cur=hub?d.hub:a.links,ls=arr(o.links).map(l=>[str(l&&l.label,30),str(l&&l.url,300)]).filter(([l,u])=>l&&/^https:\/\//.test(u||''));
  need(ls.length||o.replace===true,'no usable https links given');const out=(o.replace===true?ls:[...cur.filter(([l])=>!ls.some(x=>x[0]===l)),...ls]).slice(0,24);if(hub)d.hub=out;else a.links=out;return`${hub?'Your apps':a.name}: ${out.length} links`},
 stats(o){const a=areaOf(o.area);a.stats=pairs(arr(o.stats).map(s=>[s&&s.label,s&&s.value!=null?String(s.value):'']),24,18,4);a.ex=a.ex.filter(k=>k!=='stats');return`${a.name}: numbers updated`},
 next(o){const a=areaOf(o.area);a.next=pairs(arr(o.items).map(s=>[str(s&&s.when,18)||'Soon',s&&s.title]),18,80,6);a.ex=a.ex.filter(k=>k!=='next');return`${a.name}: coming up updated`},
 goal(o){const a=areaOf(o.area);S.goals[a.id]=str(o.text,160)||'';return`${a.name}: year goal set`},
 focus(o,d){d.focus=str(o.text,160)||'';return'What you are working on: '+(d.focus||'cleared')},
 habits(o,d){const l=arr(o.list).map(x=>typeof x==='string'?{name:x}:obj(x)).filter(x=>str(x.name,40)).slice(0,20);need(l.length||o.clear===true,'no habits given');
  d.habits=l.map(x=>{const name=str(x.name,40),old=d.habits.find(h=>h.id===x.id||h.name.toLowerCase()===name.toLowerCase());return{id:old?old.id:newId('h'),name,area:A(x.area)?x.area:old&&x.area===undefined?old.area:'',goal:num(x.goal,1,7,old?old.goal:7)}});return`Habits: ${d.habits.length}`},
 schedule(o,d){const bl=arr(o.blocks).map(b=>{b=obj(b);const at=String(b.at||'').replace(/\s/g,'');return{id:newId('b'),days:[...new Set(arr(b.days).filter(x=>Number.isInteger(x)&&x>=0&&x<7))],at,len:num(b.minutes,5,960,60),title:str(b.title,80),area:A(b.area)?b.area:'',skip:[]}}).filter(b=>b.days.length&&b.title&&AT.test(b.at)).slice(0,60);
  need(bl.length||o.clear===true,'no usable blocks given');d.blocks=bl;return`Weekly rhythm: ${bl.length} blocks`},
 add_event(o,d){const at=String(o.at||'').replace(/\s/g,'');need(DAY.test(o.date||'')&&AT.test(at),'an event needs a date and a time');const t=o.task?taskOf(o.task):null,title=str(o.title,80)||(t&&t.t.slice(0,80));need(title,'an event needs a title');
  const e={id:newId('e'),date:o.date,at,len:num(o.minutes,5,960,t?t.min:60),title,area:A(o.area)?o.area:t?t.a.id:''};if(t)e.task=t.id;d.events.push(e);return`${say(pday(o.date),{weekday:'short',month:'short',day:'numeric'})}: ${title}`},
 add_block(o,d){const days=[...new Set(arr(o.days).filter(x=>Number.isInteger(x)&&x>=0&&x<7))],at=String(o.at||'').replace(/\s/g,''),title=str(o.title,80);need(days.length&&title&&AT.test(at),'a weekly entry needs days, a time and a title');need(d.blocks.length<60,'60 weekly entries is the limit');d.blocks.push({id:newId('b'),days,at,len:num(o.minutes,5,960,60),title,area:A(o.area)?o.area:'',skip:[]});return`Every week: ${title}`},
 remind(o,d){const text=str(o.text,120),at=String(o.at||''),days=[...new Set(arr(o.days).filter(x=>Number.isInteger(x)&&x>=0&&x<7))].sort(),old=d.reminders.find(r=>r.id===o.id);need(text&&HM.test(at)&&(days.length||DAY.test(o.date||'')),'a reminder needs words, a time and a day');need(old||d.reminders.length<40,'40 reminders is the limit');const r={id:old?old.id:newId('r'),text,at,date:days.length?'':o.date,days};if(old)Object.assign(old,r);else d.reminders.push(r);return`Reminder, ${remWhen(r)}: ${text}`},
 remove_reminder(o,d){const r=d.reminders.find(r=>r.id===o.id);need(r,'that reminder was not found');d.reminders=d.reminders.filter(x=>x!==r);return'Removed the reminder: '+r.text},
 remove_event(o,d){const e=d.events.find(e=>e.id===o.id);need(e,'that event was not found');d.events=d.events.filter(x=>x!==e);return'Removed from the calendar: '+e.title},
 plan_day(o){const k=DAY.test(o.date||'')?o.date:dkey(),r=planDay(k);need(r.out.length,r.left.length?'no free time left that day':'nothing to place that day');return`Planned ${r.out.length} task${r.out.length>1?'s':''}`+(r.left.length?`; ${r.left.length} did not fit`:'')},
 hours(o,d){need(HM.test(o.wake||'')||HM.test(o.sleep||''),'give a wake or sleep time');if(HM.test(o.wake||''))d.wake=o.wake;if(HM.test(o.sleep||''))d.sleep=o.sleep;return`Day runs ${clock(hrs(d.wake))} to ${clock(hrs(d.sleep))}`},
 prayer_times(o,d){if(typeof o.on==='boolean')d.prayers=o.on;if(num(o.lat,-60,60)!==undefined&&num(o.lng,-180,180)!==undefined)d.place={city:str(o.city,40)||'My place',lat:o.lat,lng:o.lng};return d.prayers?'Prayer times shown for '+d.place.city:'Prayer times hidden'},
 capture(o){const t=str(o.text,300);need(t,'nothing to capture');S.inbox.unshift(t);return'Captured to the inbox'},
 go(o){need(has(VIEWS,o.view||'')||A(o.view),'no such view');pendingGo=o.view;return'Opened '+(VIEWS[o.view]||A(o.view).name)},
 reset(){need(APP.seed,'use Start over in Your setup');S.data=fresh().data;return'Restored the original setup'}
};
function applyOps(ops){const out=[];for(const o of arr(ops).slice(0,40)){try{need(o&&has(OPS,o.op||''),'unknown change');out.push(OPS[o.op](o,S.data))}catch(e){out.push('Skipped: '+e.message)}}save();return out}

// ---------- first setup: turns the answers into a world
const HOMECITY=(()=>{try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone,n=z.split('/').pop().replace(/_/g,' ');return has(CITIES,n)?n:({Riyadh:'Makkah',Kolkata:'Delhi',Calcutta:'Delhi'})[n]||'New York'}catch(e){return'New York'}})(); // a first guess from the device's time zone
const draft0=()=>({name:'',greeting:'Hello',areas:['family','health','self','work'],own:[],skin:'lagoon',wake:'07:00',sleep:'22:30',busy:true,busyName:'Work or school',busyDays:[1,2,3,4,5],busyFrom:'09:00',busyTo:'17:00',prayers:false,city:HOMECITY,focus:'',habits:['Move for 20 minutes','Read 10 pages'],apps:[]});
function buildWorld(D){const o=blank(),keepTheme=S.theme;o.theme=keepTheme;S=o;const d=o.data;Object.assign(d,{name:str(D.name,30)||'friend',greeting:str(D.greeting,40)||'Hello',skin:has(SKINS,D.skin)?D.skin:'lagoon',focus:str(D.focus,160)||'',prayers:D.prayers===true});
  if(HM.test(D.wake))d.wake=D.wake;if(HM.test(D.sleep))d.sleep=D.sleep;if(has(CITIES,D.city))d.place={city:D.city,lat:CITIES[D.city][0],lng:CITIES[D.city][1]};
  const ids={};for(const k of arr(D.areas))if(has(PRESETS,k)){const[name,role,color,icon,landmark,ring,ts]=PRESETS[k];OPS.add_area({name,role,color,icon,landmark,ring},d);const a=d.areas[d.areas.length-1];ids[k]=a.id;OPS.add_tasks({area:a.id,project:'Starter ideas',titles:ts})}
  const cs=['#0a72d8','#C8621B','#1F9D55','#A848D0','#D6315B'];arr(D.own).forEach((n,i)=>{if(str(n,40)&&d.areas.length<16)OPS.add_area({name:n,color:cs[i%5],icon:'star',landmark:'hill',ring:1},d)});
  if(!d.areas.length)OPS.add_area({name:'My life',ring:0},d);
  if(arr(D.habits).length)OPS.habits({list:arr(D.habits).filter(h=>str(h,40)).map(h=>has(HABITS,h)?{name:h,area:ids[HABITS[h][0]],goal:HABITS[h][1]}:{name:h,goal:7})},d);
  if(D.busy&&arr(D.busyDays).length&&HM.test(D.busyFrom)&&HM.test(D.busyTo)){const len=Math.round((hrs(D.busyTo)-hrs(D.busyFrom))*60);if(len>=5)OPS.schedule({blocks:[{days:D.busyDays,at:D.busyFrom,minutes:len,title:str(D.busyName,80)||'Busy',area:ids.work||ids.school||''}]},d)}
  d.hub=arr(D.apps).filter(a=>has(APPS,a)).map(a=>[a,APPS[a]]);o.ready=true;o.draft=null;S=clean(o)}
function buildDemo(){buildWorld({...draft0(),name:'Sam',greeting:'Welcome back',areas:['family','health','self','school','work','money','friends','creative','community'],skin:'lagoon',focus:'Finish what I start',habits:['Sleep by my bedtime','Move for 20 minutes','Read 10 pages','Practise a skill','Message or call family'],apps:['Google Calendar','Gmail','Spotify','Notion'],busyName:'Class and work'});
  OPS.stats({area:'school',stats:[{label:'Classes',value:'5'},{label:'Next exam',value:'Friday'}]});OPS.stats({area:'health',stats:[{label:'Sleep',value:'7h 10m'},{label:'Workouts',value:'3 of 4'}]});areas().forEach(a=>{if(a.stats.length)a.ex=['stats']});
  S.demo=true;const t=new Date();S.data.habits.forEach((h,j)=>{for(let i=0;i<56;i++)if((i*7+j*5+i*i)%10<(h.goal>=7?8:6)-Math.floor(i/14))logOf(dkey(plus(t,-i))).h[h.id]=1});
  for(let i=1;i<14;i++)Object.assign(logOf(dkey(plus(t,-i))),{mood:2+(i*i+i)%4,energy:2+(i*5)%4,win:i===1?'Finished the reading before dinner':'',better:i===1?'Start earlier tomorrow':''});
  areas().forEach((a,i)=>{const ts=tasksOf(a);if(i%2===0)S.done[ts[0].id]=dkey(plus(t,-(i%5)));else ts[0]&&OPS.task({id:ts[0].id,due:dkey(plus(t,i%4))},S.data)});
  const add=(n,at,minutes,title,area)=>OPS.add_event({date:dkey(plus(t,n)),at,minutes,title,area},S.data);add(0,'18:00',60,'Dinner together','family');add(1,'17:30',45,'Gym','health');add(2,'18:30',90,'Study group','school');add(4,'10:00',120,'Volunteer morning','community');add(9,'19:00',120,'Game night','friends')}

// self-check on a throwaway copy: times, gaps, streaks, bad input and a full setup. It saves nothing.
(()=>{const was=S;DRY=true;try{
  console.assert(atHours('25:00')===null&&atHours('Isha-15',{Isha:19})===18.75&&hm(9.5)==='09:30','times');
  console.assert(gap([{t:9,len:60}],8,12,60)===10.25&&gap([{t:9,len:60}],9,10.5,60)===null&&gap([],8.1,10,30)===8.25,'gaps');
  buildWorld({...draft0(),areas:Object.keys(PRESETS),habits:Object.keys(HABITS),own:['World']});
  console.assert(areas().length===14&&areas().every(a=>ICON[a.icon]&&MARKS[a.mark])&&!A('world')&&S.data.habits.length===14&&S.data.blocks.length===1,'setup');
  const h={id:'x',goal:7},w={id:'y',goal:2},t=new Date(2026,5,10);for(let i=1;i<4;i++)logOf(dkey(plus(t,-i))).h.x=1;for(const i of[2,7,9])logOf(dkey(plus(t,-i))).h.y=1;console.assert(streak(h,t)===3&&streak(w,t)===1,'streaks',streak(h,t),streak(w,t));
  const r=applyOps([{op:'area',id:'health',color:'red;x',name:'Body'},{op:'area',id:'nope',name:'x'},{op:'links',area:'health',links:[{label:'Bad',url:'javascript:alert(1)'}]},{op:'constructor'},{op:'add_event',date:'2026-06-10',at:'17:00',title:'Run',area:'health'}]);
  console.assert(A('health').name==='Body'&&A('health').c===PRESETS.health[2]&&[1,2,3].every(i=>/^Skipped/.test(r[i]))&&S.data.events.length===1,'change checker',r);
  const bad=clean({ready:true,data:{areas:[{id:'a"><img',name:'x'},{id:'ok',name:'Fine',c:'"onload=1',links:[['x','javascript:1']]}],skin:'__proto__'}});console.assert(bad.data.areas.length===1&&bad.data.areas[0].c==='#0a72d8'&&!bad.data.areas[0].links.length&&bad.data.skin==='lagoon','loader');
  S.reviews['2026-06-08']={went:'Fine',hard:'',next:''};console.assert(clean(JSON.parse(JSON.stringify(S))).reviews['2026-06-08'].went==='Fine','a saved review loads again');
  console.assert(JSON.stringify(clean(JSON.parse(JSON.stringify(S))))===JSON.stringify(clean(S)),'round trip');
}finally{S=was;DRY=false}})();
