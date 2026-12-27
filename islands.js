// The sea: one picture per island on a painted, moving sea, with a camera that flies between the whole map and one island.
// It only draws. Every island, name, count and tree comes from the saved state in core.js.
const SEA=(()=>{
  const sea=$('#sea'),scene=$('.scene',sea),water=$('.water',sea),sky=$('.air',sea),ctx=water.getContext('2d'),air=sky.getContext('2d'),routes=$('.routes',sea),box=$('.places',sea);
  const TAU=Math.PI*2,{sin,cos,hypot,min,max,floor,round}=Math,cap=(x,a,b)=>min(b,max(a,x));
  let W=0,H=0,stack=false,pos={},hubAt=[0,0,100],nodes={},cx=0,cy=0,z=1,cam=0,raf=0,prev=0,time=4,on=false,sel='',sig='',drag=null,travel=0,ports=[],back=[0,0,1],pinch=0,born=false;
  let seed=892;const rnd=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
  const waves=Array.from({length:340},()=>[rnd(),rnd(),.22+rnd()*.9,rnd()*TAU]),birds=Array.from({length:8},()=>[rnd(),rnd(),.5+rnd()*.54,rnd()*5]),puffs=Array.from({length:28},()=>[rnd()*1.6-.8,rnd()*.75-.385,.26+rnd()*.42]);
  const img=k=>`art/${has(MARKS,k)||k==='hub'?k:'hill'}.webp`;
  const ROTOR=`<svg class="rotor" viewBox="-54 -54 108 108" aria-hidden="true">${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M-1 0V-49H2V0Z" fill="#663f2b"/><path d="M1-47H13L9-11H1Z" stroke="#86552a" stroke-width="1.5" fill="#fff7dc"/><path d="M1-38H12M1-28H10M1-20H9" stroke="#bd8d56" stroke-width="1.5"/></g>`).join('')}<circle r="6" fill="#8b3c25"/><circle r="3.5" fill="#ffb332"/></svg>`;
  const SHORE=[165,15,145,35,190,-10]; // where trees grow, in degrees around the grass; 90 is the front

  // ---------- where the islands go
  const split=k=>({0:[],1:[1],2:[2],3:[1,2],4:[2,2],5:[2,3],6:[3,3],7:[2,3,2],8:[3,2,3]})[k];
  // rows of islands with today's lighthouse in the middle. Returns the hub and the others, nearest to it first.
  function slots(n){
    let rows,hr;const low=H<520&&W>669; // a phone on its side: two rows
    if(stack){const up=split(floor(n/2)),dn=split(n-floor(n/2)).slice().reverse();rows=[...up,1,...dn];hr=up.length}
    else if(low){const t=n+1;hr=0;rows=t<4?[t]:[t>>1,t-(t>>1)]}
    else{const t=n+1,mid=t<=11?3:5,rest=max(0,t-mid),up=floor(rest/2);rows=[...(up?[up]:[]),min(t,mid),...(rest?[rest-up]:[])];hr=up?1:0}
    const above=$$('.hud>*').filter(e=>e.matches('.banner,.next')&&getComputedStyle(e).position!=='fixed').pop(),top=above?above.getBoundingClientRect().bottom+4:$('#view').offsetTop+(W<1020&&!low?66:6),foot=H-(W<600?76:W<840?84:96)-44,cols=max(...rows),R=rows.length,wide=low?W:min(W,H*1.95);
    const w=min(300,(stack?W*(cols>2?.35:.39):min(wide*.27,(W-(low?110:0))*.94/cols)*.92),max(72,(foot-top-(R-1)*28)/(.665+(R-1)*(stack?.68:.82)))),y0=top+.45*w,gapY=R>1?min((foot-.215*w-y0)/(R-1),w*1.18):0,off=(foot-.215*w-y0-gapY*(R-1))/2;
    const out=[];let hub;
    rows.forEach((c,r)=>{const step=stack?(c>2?W*.325:W*(r%2?.6:.52)):min(wide*(low?1:c>3?.25:.3),(W-w*1.06-(r===R-1&&c>3||low?150:0))/max(1,c-1));
      for(let i=0;i<c;i++){const k=i-(c-1)/2,odd=(i+r)%2?1:-1,bow=stack?(c>2&&!k?(r===hr-1?-.09:.07):-.02*odd):r===hr?.03*odd:(r<hr?1:-1)*(abs(k)-.6)*.07+.02*odd,p=[W/2+k*step+(stack||!k?0:odd*w*.05),y0+off+r*gapY+bow*w,w];
        if(r===hr&&i===floor(c/2)){p[0]=c%2?W/2:p[0];p[1]+=w*(stack?0:.05);p[2]=w*1.14;hub=p}else out.push(p)}});
    return{hub,out:out.sort((a,b)=>hypot(a[0]-hub[0],a[1]-hub[1])-hypot(b[0]-hub[0],b[1]-hub[1]))}}
  const abs=Math.abs;
  function layout(){const as=areas(),s=slots(as.length),n0=as.filter(a=>!a.ring).length,read=(p,q)=>abs(p[1]-q[1])>p[2]*.4?p[1]-q[1]:p[0]-q[0],inn=s.out.slice(0,n0).sort(read),out=s.out.slice(n0).sort(read);
    hubAt=s.hub;pos={hub:hubAt};as.forEach(a=>pos[a.id]=(a.ring?out:inn).shift());
    const list=Object.entries(pos);
    list.forEach(([id,[x,y,w]])=>{const b=nodes[id];if(b){Object.assign(b.style,{width:w+'px',height:w+'px',left:x-w/2+'px',top:y-.65*w+'px'});b.style.setProperty('--z',round(y))}});
    const near=min(...list.map(([,p])=>min(W*.9,...list.filter(([,q])=>q!==p&&abs(q[1]-p[1])<p[2]*.35).map(([,q])=>abs(q[0]-p[0])))));sea.style.setProperty('--tw',max(84,near-8)+'px');sea.classList.toggle('tight',near<150);
    nudge();
    routes.setAttribute('viewBox',`0 0 ${W} ${H}`);const[hx,hy]=hubAt;
    routes.innerHTML=as.map((a,i)=>{const[x,y]=pos[a.id],dx=x-hx,dy=y-hy,o=(i%2?-1:1)*.17;return`<path d="M${hx} ${hy} Q${hx+dx*.48+dy*o} ${hy+dy*.48-dx*o} ${x} ${y}"/>`}).join('');
    // the two boats sail in the most open water
    ports=[];for(let k=0;k<2;k++){let best=null;for(let i=2;i<=18;i++)for(let j=2;j<=18;j++){const x=W*i/20,y=H*j/20,vh=hubAt[2];if(y<$('#view').offsetTop+20||y>H-150)continue;const d=min(...list.map(([,p])=>hypot(x-p[0],(y-p[1])*1.5)-p[2]*.5),...ports.map(p=>hypot(x-p[0],y-p[1])-vh*1.4),(x-20)*1.2,(W-20-x)*1.2);if(!best||d>best[2])best=[x,y,d]}if(best)ports.push(best)}
  }

  // ---------- the islands themselves
  function build(){const as=areas(),seen={},gone=nodes;nodes={};box.innerHTML='';
    const make=(id,mark,c,flip)=>{const b=document.createElement('button');b.className='place';b.dataset.go=id==='hub'?'today':id;b.dataset.isle=id;b.style.setProperty('--c',c);
      b.innerHTML=`<span class="halo"></span><span class="model"><img draggable="false" alt="" src="${img(mark)}"${flip?' class="flip"':''}>${mark==='mill'?ROTOR:id==='hub'?'<span class="lens"></span>':''}<span class="grown"></span></span><span class="tag"></span>`;box.append(b);nodes[id]=b};
    make('hub','hub','#ffdb6c');as.forEach(a=>{const n=seen[a.mark]=(seen[a.mark]||0)+1;make(a.id,a.mark,a.c,n%2===0&&a.mark!=='mill')});return gone}
  // keep every name on the screen and clear of the map buttons
  function nudge(){for(const[id,[x,y]]of Object.entries(pos)){const t=nodes[id]&&$('.tag',nodes[id]);if(!t)continue;const h=t.offsetWidth/2+6,right=W-(W>669&&y>H-300?74:0);t.style.setProperty('--dx',round(max(h-x,min(0,right-h-x)))+'px')}}
  function labels(){const gold=new Set(top3().map(t=>t.id)),show=S.data.counts;
    for(const a of areas()){const b=nodes[a.id];if(!b)continue;const op=openOf(a),n=op.length,g=lush(a);b.setAttribute('aria-label',`${a.name}, ${n} waiting`);
      $('.tag',b).innerHTML=`<i></i><span>${esc(a.name)}</span>${n&&show?`<em>${n}</em>`:''}`;
      const gems=show?op.slice(0,8):[]; // one flag stone per open task along the front shore; today's three are gold
      $('.grown',b).innerHTML=SHORE.slice(0,g).map(d=>`<img alt="" src="art/sapling.webp" style="left:${50+36*cos(d*TAU/360)}%;top:${66+14*sin(d*TAU/360)}%">`).join('')+gems.map((t,k)=>{const d=(90+(k-(gems.length-1)/2)*9)*TAU/360;return`<b class="${gold.has(t.id)?'gold':''}" style="left:${50+41*cos(d)}%;top:${64.5+17*sin(d)}%"></b>`}).join('')}
    const n=gold.size;$('.tag',nodes.hub).innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.sun}"/></svg><span>Today</span>${n&&show?`<em>${n}</em>`:''}`;nodes.hub.setAttribute('aria-label',`Today, ${n} of three things left`);if(W)nudge()}

  // ---------- painting
  const noise=(x,y)=>{const d=sin(x*127.1+y*311.7)*43758.54;return d-floor(d)};
  const field=(x,y)=>{const p=floor(x),q=floor(y);let a=x-p,b=y-q;a*=a*(3-2*a);b*=b*(3-2*b);return(noise(p,q)*(1-a)+noise(p+1,q)*a)*(1-b)+(noise(p,q+1)*(1-a)+noise(p+1,q+1)*a)*b};
  let shine=null;
  function glints(){const c=document.createElement('canvas'),w=c.width=650,h=c.height=440,g=c.getContext('2d'),im=g.createImageData(w,h);
    for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){const x=k/44,y=j/22,a=field(x,y),r=field(x*4+a,y*4+a*1.5),b=field(x/2,y/4),l=(a-.5)*.9+(r-.5)*.43+(b-.5)*1.15,u=l>0;im.data[i]=u?207:0;im.data[i+1]=u?255:90;im.data[i+2]=u?236:164;im.data[i+3]=abs(l)*(u?40:25)+max(0,.16-abs(r-.51))*52}
    g.putImageData(im,0,0);return c}
  function cloud(x,y,r,op){ctx.save();ctx.translate(x,y);ctx.scale(r,r*.72);ctx.globalAlpha=op;for(const[a,b,k]of puffs){const g=ctx.createRadialGradient(a-.05,b-.06,k*.2,a,b,k);g.addColorStop(0,'#fff');g.addColorStop(.66,'#f7fdfff0');g.addColorStop(.87,'#effaffad');g.addColorStop(1,'#ebfcff00');ctx.fillStyle=g;ctx.fillRect(a-k,b-k,2*k,2*k)}ctx.restore()}
  function paint(){if(!W||!on)return;const night=isDark(),f=ctx.createLinearGradient(0,0,W*.1,H);skin()[night?'seaD':'sea'].forEach((c,i)=>f.addColorStop([0,.26,.59,1][i],c));
    ctx.globalAlpha=1;ctx.fillStyle=f;ctx.fillRect(0,0,W,H);ctx.globalAlpha=night?.5:1;ctx.drawImage(shine||(shine=glints()),0,0,W,H);ctx.globalAlpha=1;
    for(const[x,y,r,a]of[[.08,.04,.41,.5],[1.1,.08,.35,.25],[.42,.53,.38,.25],[.052,.92,.42,.13]]){const g=ctx.createRadialGradient(x*W,y*H,0,x*W,y*H,W*r);g.addColorStop(0,`rgba(185,255,245,${night?a*.2:a})`);g.addColorStop(1,'rgba(182,249,240,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    for(const[x,y,r,o]of[[-.08,.12,.17,.48],[1.06,.145,.167,.57],[-.118,.723,.168,.34],[1.125,.855,.168,.39],[-.012,1.06,.174,.54],[.955,1.09,.166,.45]])cloud(x*W,y*H,r*min(1140,W),night?.05:o)}
  function draw(t){if(!W)return;const g=air;g.clearRect(0,0,W,H);g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=1.4;
    for(const[x,y,k,p]of waves){const u=x*W+5*sin(t*.57+p),v=y*H+1.8*cos(p+t*.76),l=k*cap(W*.008,3.6,9),a=.5+.5*sin(t*1.5+p+y*64);g.globalAlpha=(.12+.33*a)*k;g.beginPath();g.moveTo(u-l,v);g.quadraticCurveTo(u,v-1.4*a,u+l,v);g.stroke();if(k>1&&a>.82){g.globalAlpha=4*(a-.82);g.beginPath();g.moveTo(u,v-3);g.lineTo(u,v+2);g.stroke()}}
    g.save();g.translate(cx,cy);g.scale(z,z);
    Object.entries(pos).forEach(([id,[x,y,w]],i)=>{if(sel&&id!==sel)return;for(let j=0;j<3;j++){const f=(t*.26+i*.29+j/3)%1;g.globalAlpha=.63*(1-f);g.lineWidth=1.5-f;g.beginPath();
      for(let a=0;a<=96;a++){const q=TAU*a/96,k=1+.043*sin(4*q+i)+.022*cos(7*q+i)+.01*sin(13*q+t),X=x+cos(q)*w*(.43+.155*f)*k,Y=y+sin(q)*w*(.196+.09*f)*k;if(!a||sin(5*q+i+t*.35)<-.33||sin(q)<-.1&&abs(cos(q))<.86)g.moveTo(X,Y);else g.lineTo(X,Y)}g.stroke()}});
    boats.forEach((b,j)=>{const p=ports[j];b.hidden=!p||!!sel;if(b.hidden)return;const q=t*(j?.16:.125)+j*3,amp=cap(p[2]*.5,8,W*.047),u=p[0]+sin(q)*amp,v=p[1]+amp*.4*sin(1.8*q),w=cap(W*.053,27,62),h=cos(q)<0?-1:1;
      Object.assign(b.style,{left:u+'px',top:v+'px',width:w+'px',transform:`translate(-50%,-63%) scaleX(${h}) rotate(${3*sin(t*1.86)}deg)`});g.lineWidth=1;for(let k=0;k<4;k++){const a=(k/4+t*.32)%1;g.beginPath();g.ellipse(u-a*h*w*.38,v+.05*w,w*(.32+a*.31),w*(.09+a*.071),0,0,TAU);g.globalAlpha=(1-a)*.55;g.stroke()}});
    for(const a of areas()){if(a.mark!=='tree'||!pos[a.id]||sel&&sel!==a.id)continue;const[X,Y,w]=pos[a.id];for(let j=0;j<14;j++){const f=(t*.19+j*.247)%1;g.beginPath();g.fillStyle=j%2?'#ffe0ec':'#ff95bd';g.globalAlpha=sin(f*Math.PI);g.ellipse(X+w*(.2*sin(j*71)+.21*f+.034*cos(j+t*2)),Y+w*(-.37+.45*f+.07*cos(j*25)),w*.012,w*.0065,t*1.7+j,0,TAU);g.fill()}}
    g.restore();g.strokeStyle=isDark()?'#f8ffff':'#246483';
    for(const[x,y,k,p]of birds){const u=((x+t*.015*k)%1.16-.08)*W,v=H*(.15+y*.63)+13*sin(p+.52*t),m=sin(p+t*4.61);g.lineWidth=1.65*k;g.globalAlpha=.75;g.beginPath();g.moveTo(u-8*k,v-m*3*k);g.quadraticCurveTo(u-4*k,v-3*k,u,v+2*k);g.quadraticCurveTo(u+3*k,v-k*3,u+8*k,v-3.5*m*k);g.stroke()}
    g.globalAlpha=1}
  function tick(t){if(!on||calm()||document.hidden){raf=0;prev=0;return}if(t-prev>31){if(prev)time+=min(.06,(t-prev)/1000);prev=t;draw(time)}raf=requestAnimationFrame(tick)}
  const run=()=>{if(!on)return;if(calm())draw(time);else if(!raf)raf=requestAnimationFrame(tick)};
  document.addEventListener('visibilitychange',run);

  // ---------- camera
  function look(x,y,k){cx=x;cy=y;z=k;scene.style.transform=`translate3d(${x}px,${y}px,0) scale(${k})`;scene.style.setProperty('--iz',1/k**.84);sea.classList.toggle('zoomed',k>1.01&&!sel);if(calm())draw(time)}
  function fly(x=0,y=0,k=1,ms=700){cancelAnimationFrame(cam);const a=[cx,cy,z],t0=performance.now();if(calm()||!ms)return look(x,y,k);
    (function step(){const u=cap((performance.now()-t0)/ms,0,1),f=1-(1-u)**4*(1+4*u);look(a[0]+(x-a[0])*f,a[1]+(y-a[1])*f,a[2]+(k-a[2])*f);if(u<1)cam=requestAnimationFrame(step)})()}
  const sheet=()=>W<670;
  function pointAt(id,ms=780){const p=pos[id];if(!p)return;const[x,y,w]=p,sh=sheet(),free=W-min(424,W*.46+16)-8,tx=sh?W/2:free*.51,ty=sh?H*.235:H*.56,k=min(sh?W*.62:free*.88,H*(sh?.44:.72),540)/w;fly(tx-x*k,ty-y*k,k,ms)}
  function zoom(f,x=W/2,y=H*.51,ms=390){const k=cap(z*f,1,2.5);fly(cap(x-(x-cx)*k/z,W-W*k,0),cap(y-(y-cy)*k/z,H-H*k,0),k,ms)}
  function size(){const w=sea.clientWidth,h=sea.clientHeight;if(!w||!h)return;W=w;H=h;stack=W/H<.81||W<510;document.body.classList.toggle('sheet',sheet());back=[0,0,1];
    const d=min(2,devicePixelRatio||1);for(const[c,g]of[[water,ctx],[sky,air]]){c.width=round(W*d);c.height=round(H*d);g.setTransform(d,0,0,d,0,0)}
    if(!on)return;layout();paint();if(sel)pointAt(sel,0);else fly(0,0,1,0);draw(time)}
  new ResizeObserver(()=>{if(sea.clientWidth!==W||sea.clientHeight!==H)size()}).observe(sea);

  // ---------- pointer: tap an island to open it. Zoomed in, drag to pan. Two fingers, or Ctrl and the wheel, to zoom.
  const pts=new Map;
  sea.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);travel=0;pinch=0;if(sel||z<=1.01)return drag=null;cancelAnimationFrame(cam);drag=[e.clientX,e.clientY,cx,cy,e.pointerId]});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2&&!sel){const[a,b]=[...pts.values()],n=hypot(a[0]-b[0],a[1]-b[1]),r=sea.getBoundingClientRect();if(pinch)zoom(n/pinch,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top,0);pinch=n;travel=99;drag=null;return}
    if(!drag||e.pointerId!==drag[4])return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];travel=max(travel,hypot(dx,dy));if(travel>6)look(cap(drag[2]+dx,W-W*z,0),cap(drag[3]+dy,H-H*z,0),z)});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{pts.delete(e.pointerId);drag=null;pinch=0});
  sea.addEventListener('click',e=>{if(travel>6){e.stopPropagation();e.preventDefault()}travel=0;if(sel&&!e.target.closest('.place')){location.hash='world'}},true);
  sea.addEventListener('wheel',e=>{if(sel||!e.ctrlKey)return;e.preventDefault();const r=sea.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.012),e.clientX-r.left,e.clientY-r.top,0)},{passive:false});

  const boats=[0,1].map(()=>{const b=document.createElement('div');b.className='boat';b.innerHTML='<img src="art/boat.webp" alt="" draggable="false">';scene.append(b);return b});
  const pop=()=>{born=true;if(calm())return;Object.values(nodes).forEach((b,i)=>b.animate([{opacity:0,scale:'.73',translate:'0 12px'},{opacity:1,scale:'1.025',offset:.74},{opacity:1,scale:'1',translate:'0 0'}],{duration:710,delay:i?90+50*i:0,easing:'cubic-bezier(.2,.74,.22,1)',fill:'backwards'}))};
  // where = '' (not showing), 'world' or an island's id
  function show(where){const was=on,old=sel;on=!!where;sea.hidden=!on;sel=on&&where!=='world'?where:'';sea.classList.toggle('focused',!!sel);sea.classList.remove('dive');
    if(!on)return;const now=JSON.stringify(areas().map(a=>[a.id,a.mark,a.c,a.ring]))+!!S.demo,fresh=now!==sig;if(fresh){sig=now;build()}labels();
    if(sea.clientWidth!==W||sea.clientHeight!==H||!W)size();else if(fresh||!was){layout();paint();draw(time)}
    Object.entries(nodes).forEach(([id,b])=>{b.classList.toggle('active',id===sel);b.tabIndex=sel?-1:0});
    if(sel){if(!old)back=[cx,cy,z];if(sel!==old||fresh)pointAt(sel,was&&born?780:0)}else if(old)fly(...back,690);else if(!was)fly(0,0,1,0);
    if(!born)pop();else if(!was&&!sel&&!calm())sea.animate([{opacity:0,scale:'1.025'},{opacity:1,scale:'1'}],{duration:500,easing:'cubic-bezier(.2,.74,.22,1)'});
    run()}
  return{show,labels(){if(on)labels()},fit(){if(on&&W){layout();draw(time)}},paint(){paint();if(on&&calm())draw(time);run()},home(){fly()},zoom,img,focus(id){const b=nodes[id];if(b)b.focus({preventScroll:true})},
    // opening Today sails into the lighthouse first
    dive(then){const[x,y,w]=hubAt,k=max(1.7,min(H*.87,W*.84)/w);sea.classList.add('dive');fly(W/2-x*k,H*.59-y*k,k,530);setTimeout(()=>{if(sea.classList.contains('dive'))then()},430)}}
})();
