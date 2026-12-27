// The simple helper: turns a typed sentence into ops. Runs on the device, sends nothing. Fixed rules, not a language model.
const WDN='sunday|monday|tuesday|wednesday|thursday|friday|saturday',WDR='sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?',MON='jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const wdOf=x=>['su','mo','tu','we','th','fr','sa'].indexOf(x.slice(0,2).toLowerCase()),moOf=x=>['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(x.slice(0,3).toLowerCase());
const HINTS={Family:'mom|mum|dad|mother|father|wife|husband|kids?|son|daughter|brother|sister|parents?|grandma|grandpa',Health:'gym|run|running|workout|doctor|dentist|exercise|walk|sleep|vitamins?|medicine|check-?up',Faith:'pray|prayer|quran|church|mosque|masjid|bible',School:'homework|exam|study|class|essay|assignment|quiz',Work:'meeting|report|client|boss|presentation|shift',Home:'groceries|milk|laundry|dishes|clean|trash|rent|repair|shopping',Money:'pay|bills?|budget|bank|tax(?:es)?|savings?',Friends:'friends?|party|hang ?out',Business:'customers?|supplier|sales|invoice',Adventure:'flight|trip|passport|hotel',Creative:'draw|paint|song|video|write'};
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// pulls dates, times, repeats and lengths out of a sentence; what is left becomes the name
function whenIn(text,now){let s=' '+text+' ',date='',at='',days=null,len=0,times=0,part='',m;const today=dkey(now),ds=n=>dkey(plus(now,n));
  const take=re=>{m=re.exec(s);if(m)s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length);return m},num1=x=>/^an?$/i.test(x)?1:/half/i.test(x)?.5:+x;
  if(take(/\b(\d) ?(?:x|times|days) (?:a|per|each) week\b/i))times=Math.min(7,Math.max(1,+m[1]));
  if(take(/\b(?:every ?day|daily|each day)\b/i))days=[0,1,2,3,4,5,6];else if(take(/\b(?:every|each) (morning|afternoon|evening|night)\b/i)){days=[0,1,2,3,4,5,6];part=m[1]}
  else if(take(/\b(?:every |on )?weekdays?\b/i))days=[1,2,3,4,5];else if(take(/\b(?:every |on )weekends?\b/i))days=[0,6];
  else if(take(new RegExp(`\\b(?:every|each) ((?:${WDR})s?(?:(?:,? and |, ?| & )(?:${WDR})s?)*)\\b`,'i'))||take(new RegExp(`\\bon ((?:${WDN})s(?:(?:,? and |, ?| & )(?:${WDN})s)*)\\b`,'i')))days=[...new Set(m[1].split(/,? and |, ?| & /).map(wdOf))].sort();
  if(take(/\bfor (\d+(?:\.\d)?|an?|half an) ?(minutes?|mins?|hours?|hrs?)\b/i))len=Math.round(num1(m[1])*(/^h/i.test(m[2])?60:1));
  if(take(/\bin (\d+|an?|half an) ?(minutes?|mins?|hours?|hrs?|days?|weeks?)\b/i)){const n=num1(m[1]),u=m[2][0].toLowerCase();if(u==='d'||u==='w')date=ds(n*(u==='w'?7:1));else{const d=new Date(now.getTime()+n*(u==='h'?36e5:6e4));date=dkey(d);at=hm(d.getHours()+d.getMinutes()/60)}}
  const md=(mo,d)=>{let y=now.getFullYear(),x=new Date(y,mo,d);if(x.getMonth()!==mo)return'';if(dkey(x)<today)x=new Date(y+1,mo,d);return dkey(x)};
  if(!date&&!days){if(take(/\b(?:on |by )?(\d{4}-\d\d-\d\d)\b/))date=m[1];else if(take(/\b(?:the )?day after tomorrow\b/i))date=ds(2);else if(take(/\b(?:by )?(?:tomorrow|tmrw|tmr)\b/i))date=ds(1);else if(take(/\b(?:by )?tonight\b/i)){date=today;part='evening'}else if(take(/\b(?:by |for )?today\b/i))date=today;else if(take(/\b(?:by )?next week\b/i))date=ds(7);
    else if(take(new RegExp(`\\b(?:on |by )?(${MON})\\.? (\\d{1,2})(?:st|nd|rd|th)?\\b`,'i')))date=md(moOf(m[1]),+m[2]);else if(take(new RegExp(`\\b(?:on |by )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(${MON})\\b`,'i')))date=md(moOf(m[2]),+m[1]);
    else if(take(/\b(?:on |by )?(\d{1,2})\/(\d{1,2})\b/)&&+m[1]<13)date=md(m[1]-1,+m[2]);
    else if(take(new RegExp(`\\b(?:(?:on|by|this) )?next (${WDR})\\b`,'i')))date=dkey(plus(monday(now),7+(wdOf(m[1])+6)%7));
    else if(take(new RegExp(`\\b(?:(?:on|by|this) (${WDR})|(${WDN}|tues?|wed|thurs?|fri|mon))\\b`,'i')))date=ds((wdOf(m[1]||m[2])-now.getDay()+7)%7||7)}
  if(take(/\b(?:in the |this )(morning|afternoon|evening)\b/i)||take(/\bat (night)\b/i)){part=part||m[1];if(!date&&!days&&/this/i.test(m[0]))date=today}
  const H=(h,mi,ap)=>{h=+h;mi=+(mi||0);if(h>23||mi>59)return'';ap=(ap||'').toLowerCase()[0];if(ap==='p'&&h<12)h+=12;else if(ap==='a'&&h===12)h=0;else if(!ap&&h<12){if(/even|after|night/.test(part)||!part&&h>0&&h<8)h+=12}return hm(h+mi/60)};
  if(!at){if(take(/\b(?:from |at )?(\d{1,2})(?::(\d\d))? ?(am|pm)?(?: ?- ?| to | until )(\d{1,2})(?::(\d\d))? ?(am|pm)\b/i)){const e=H(m[4],m[5],m[6]);at=H(m[1],m[2],m[3]||m[6]);if(at>e)at=H(m[1],m[2],'a');len=Math.max(5,Math.round((hrs(e)-hrs(at))*60))||60}
    else if(take(/\b(?:at |by |@ ?)?(\d{1,2})(?::(\d\d))? ?(am|pm|a\.m\.?|p\.m\.?)(?=[\s,.!:]|$)/i)||take(/(?:\bat |\bby |@ ?)(\d{1,2})(?::(\d\d))?(?=[\s,.!]|: |$)/i)||take(/\b(\d{1,2}):(\d\d)\b/))at=H(m[1],m[2],m[3]);
    else if(take(/\b(?:at )?noon\b/i))at='12:00';else if(take(/\b(?:at )?midnight\b/i))at='23:59';else if(part)at={morning:'09:00',afternoon:'15:00',evening:'19:00',night:'20:00'}[part.toLowerCase()]}
  return{rest:s.replace(/\s+/g,' ').trim(),date,at,days,len,times}}
function areaIn(s){for(const a of [...areas()].sort((x,y)=>y.name.length-x.name.length)){const n=rx(a.name),t=s.replace(new RegExp(`(?:^|\\s)(?:to|in|for|under|on) (?:my |the )?${n}(?: area| island| list)?[\\s.!]*$`,'i'),'').replace(new RegExp(`^${n} ?: ?`,'i'),'');if(t!==s)return{a,rest:t.trim(),sure:1}}
  const f=areas().find(a=>new RegExp(`\\b${rx(a.name)}\\b`,'i').test(s))||areas().find(a=>has(HINTS,a.name)&&new RegExp(`\\b(?:${HINTS[a.name]})\\b`,'i').test(s));return{a:f||null,rest:s,sure:0}}
const tidy=s=>{let p;do{p=s;s=s.replace(/^(?:please|hey|ok(?:ay)?|and|also|then|can you|could you|i need to|i have to|i want to|i've got to|i gotta|i should|i must|add|create|make|put|set(?: up)?|schedule|new|tasks?|to-?do|event|reminder|habit|appointment(?= for)|that|to|for|about(?: the)?|an?|:|,|-)(?=[\s:,-]|$)[\s:,-]*/i,'').trim()}while(s!==p&&s);s=s.replace(/(?:\s+(?:on|at|by|for|to|and))+$/i,'').replace(/[\s,.;:!]+$/,'');return s&&s[0].toUpperCase()+s.slice(1)};
let ASK=''; // a half-finished request, waiting for the one missing piece
function understand(text,now=new Date()){let t=text.replace(/[\u2018\u2019]/g,"'").trim();
  if(ASK){const a=areas().find(a=>a.name.toLowerCase()===t.replace(/[.!]$/,'').toLowerCase());t=a?ASK+' in '+a.name:ASK+' '+t;ASK=''}
  const parts=t.split(/\s*[\n;]+\s*|,? (?:and|then) (?=(?:also |then )?(?:please )?(?:remind|add|set|schedule|create|new|make)\b)|\. +(?=\S)/i).map(x=>x.trim()).filter(Boolean).slice(0,10),ops=[],says=[];
  for(const p of parts){const r=one(p,now);ops.push(...r.ops);if(r.say)says.push(r.say)}
  return{say:says.join(' ')||'Added.',ops}}
function one(p,now){const no=say=>({say,ops:[]}),ask=q=>{ASK=p;return no(q)},yes=(...ops)=>({say:'',ops}),low=p.toLowerCase();
  const dn=/^(?:i )?(?:just )?(?:finished|did|completed|done with|mark(?: off)?) (.+?)(?: (?:as )?(?:done|finished|complete))?[.!]?$/i.exec(p);
  if(dn){const w=dn[1].toLowerCase().split(/\W+/).filter(x=>x.length>2&&x!=='the'),c=allOpen().map(x=>[x,w.filter(y=>x.t.toLowerCase().includes(y)).length]).filter(x=>x[1]&&x[1]>=w.length/2).sort((a,b)=>b[1]-a[1]);return c.length?yes({op:'task',id:c[0][0].id,done:true}):no('I could not find that task. Tick it off in its island instead.')}
  if(/\?$/.test(p)||/^(?:what|why|how|who|which|when|where|should|is|are|do|does)\b/i.test(p))return no('I can only add things: tasks, reminders, events, goals, habits and areas. Try "Remind me to call Mom tomorrow at 5pm".');
  if(/^(?:please )?(?:delete|remove|cancel|change|move|rename|edit)\b/i.test(p))return no('I only add things. Tap the item itself to change or delete it.');
  let m;if(m=/^(?:please )?(?:note|capture|write down|inbox)\b(?: that| this)?[\s:,-]+(.+)/i.exec(p))return yes({op:'capture',text:m[1]});
  if(m=/^(?:please )?(?:add |create |make |new )(?:an? )?(?:new )?(?:area|island)(?: (?:for|called|named))?[\s:]+(.+?)[.!]?$/i.exec(p))return yes({op:'add_area',name:tidy(m[1])});
  // a goal keeps its own words, dates included
  if(/\bgoal\b/i.test(p)&&!/\bremind/i.test(p)){let q=p.replace(/^(?:please )?(?:(?:set|add|make|create|new|my|a|an|the|year|yearly|this year) ?)*goal\b/i,'').replace(/^(?:s)?[\s,]*(?:is|this year is)?\b/i,'').trim(),a=null;
    const f=/^(?:for|in) (?:my |the )?(.+?)(?:\s*[:,-]\s*|\s+(?:is )?to\s+)(.+)$/i.exec(q);if(f){a=areas().find(x=>x.name.toLowerCase()===f[1].toLowerCase());if(a)q=f[2]}
    if(!a){const g=areaIn(q);a=g.a;if(g.sure)q=g.rest}q=q.replace(/^[\s:,-]*(?:is |to )*/i,'').replace(/[.!]$/,'');if(!q)return ask('What is the goal?');if(!a)return ask(`Which island is that goal for? ${areas().map(x=>x.name).join(', ')}.`);return yes({op:'goal',area:a.id,text:q[0].toUpperCase()+q.slice(1)})}
  const w=whenIn(p,now),rem=/\bremind(?:er)?\b/i.test(p),today=dkey(now),nowT=hm(now.getHours()+now.getMinutes()/60);
  if(rem){const x=tidy(w.rest.replace(/\b(?:please |can you |could you )?(?:set (?:up )?an? |add an? |a )?remind(?:er)?(?: me)?\b/i,' ').trim());if(!x)return ask('What should I remind you about?');if(!w.at&&!w.date&&!w.days)return ask('When? For example: tomorrow at 5pm, or every day at 8am.');
    const at=w.at||'09:00';let date=w.date;if(!w.days){if(!date)date=at>nowT?today:dkey(plus(now,1));else if(date===today&&at<=nowT)return w.at?no('That time has already passed today. Say it again with a later time.'):ask('What time today?')}return yes({op:'remind',text:x,at,...(w.days?{days:w.days}:{date})})}
  const g=areaIn(w.rest),x=tidy(g.rest),area=g.a?g.a.id:'';if(!x)return no('Tell me what to add, such as "Buy milk tomorrow".');
  if(/\bhabit\b/i.test(p)||w.times||w.days&&!w.at)return S.data.habits.length>=20?no('Twenty habits is the limit.'):S.data.habits.some(h=>h.name.toLowerCase()===x.toLowerCase())?no('You already have that habit.'):yes({op:'habits',list:[...S.data.habits,{name:x,area,goal:w.times||(w.days?w.days.length:7)}]});
  if(w.days)return yes({op:'add_block',days:w.days,at:w.at,minutes:w.len||60,title:x,area});
  if(w.at&&!/\bby\b/i.test(p)&&!/^\W*(?:add )?(?:an? )?(?:task|to-?do)\b/i.test(low)){const date=w.date||(w.at>nowT?today:dkey(plus(now,1)));return yes({op:'add_event',date,at:w.at,minutes:w.len||60,title:x,area})}
  if(area)return yes({op:'add_tasks',area,titles:[x],due:w.date,...(w.len?{minutes:Math.min(600,Math.max(5,w.len))}:{})});
  if(w.date)return ask(`Which island is "${x}" for? ${areas().map(y=>y.name).join(', ')}.`);
  return{say:'I was not sure which island that belongs to, so it is in your Inbox.',ops:[{op:'capture',text:x}]}}
