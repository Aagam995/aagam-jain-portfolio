{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='secondlooklearn1',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const M={concern:'Raises concern',reassure:'Reassures',little:'Proves little'},Q={strong:'Strongest',partial:'Partly right',weak:'Weak'},C=['Guessing','Fairly sure','Certain'],OUT={strong:'Strong call',partial:'Partly there',weak:'Costly call'};
const ICON={flag:'M6 21V4h11l-2 4 2 4H6',arrow:'M5 12h14M13 6l6 6-6 6',back:'M19 12H5M11 6l-6 6 6 6',check:'M5 13l4 4L19 7',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',x:'M6 6l12 12M18 6L6 18',msg:'M4 5h16v11H9l-5 4z',clock:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6',link:'M9 15l6-6M10 6l2-2a4 4 0 016 6l-2 2M14 18l-2 2a4 4 0 01-6-6l2-2',scale:'M12 4v16M7 20h10M4 8h16M4 8l-2 6h5zM20 8l-3 6h5z',next:'M9 6l6 6-6 6',ring:'M12 4a8 8 0 100 16 8 8 0 000-16',ask:'M9 9a3 3 0 114 3c-1 .5-1 1-1 2M12 18v.01',plus:'M12 5v14M5 12h14'};
const I=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const img=(k,alt=1,pos=50)=>PIC[k]?`<img src="img/${k}.jpg" alt="${alt?E(PIC[k][1]):''}" draggable="false" style="object-position:${+pos||0}% 50%">`:'';
const ring=(n,d,c)=>`<div class="ring" style="--v:${d?n/d*100:0};--c:${c}"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40" pathLength="100"/>${n?'<circle cx="46" cy="46" r="40" pathLength="100"/>':''}</svg>${d?n+'/'+d:'–'}</div>`;
const unit=(n,u)=>n+' '+E(n==1?u.replace(/s$/,''):u);
const bits=t=>t.split(/(?<=[.!?]["”]?)\s+|\n+/).filter(Boolean);

const play0=c=>({c,stage:'brief',clues:{},spot:{},trail:{},feel:{},pair:[],first:null,open:[],marks:{},fin:null,cc:null,tw:null,twp:null});
let S={play:null,log:[]};
const A=v=>Array.isArray(v)?v.slice(0,20):[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const STAGES=[['look','Investigate'],['link','Connect'],['decide','Decide']];
const load=d=>{try{if(!d)return;const c=CASES.find(c=>c.id==d.play?.c?.id);let p=c?{...play0(null),...d.play,c}:null; // cases always play in their latest version
 if(p){p.open=A(p.open).filter(i=>c.evs[i]);p.pair=A(p.pair).filter(i=>p.open.includes(i));if(p.stage=='link'&&p.open.length<2)p.stage='look'}
 S={play:p,log:A(d.log)}}catch{}};

// Pop-ups
const dlg=$('modal');dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('[data-x]'))shut()});
// Pop-ups grow out of the card that opened them, and shrink back into it.
let from=null;
const grow=(back)=>{const c=from&&$(from);if(!c||calm()||!dlg.animate)return null;const a=c.getBoundingClientRect(),b=dlg.getBoundingClientRect();const k=[{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width},${a.height/b.height})`,opacity:.2},{transform:'none',opacity:1}];return dlg.animate(back?k.reverse():k,{duration:back?240:420,easing:'cubic-bezier(.22,.9,.3,1)'})};
const pop=(html,id,wire)=>{Lab.stop();from=id;dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;grow();wire?.()};
const shut=()=>{if(!dlg.open)return;Lab.stop();const a=grow(true),end=()=>{dlg.close();$(from)?.focus({preventScroll:true})};if(a)a.onfinish=end;else end()};
dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});
// Short bursts of brand-coloured circles
const burst=(x,y,n=14,far=90)=>{if(calm())return;for(let i=0;i<n;i++){const d=document.createElement('i'),a=Math.PI*2*i/n,q=far*(.5+Math.random()),z=6+Math.random()*12;d.className='bit';d.style.cssText=`left:${x}px;top:${y}px;width:${z}px;height:${z}px;background:${['#FF025C','#76EEFF','#FFCF2D','#FF7600','#fff'][i%5]}`;document.body.append(d);d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q+far*.35}px) scale(0)`,opacity:0}],{duration:700+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=()=>d.remove()}};

// Case helpers
const used=p=>p.open.reduce((n,i)=>n+(p.c.evs[i]?.cost||0),0),left=p=>p.c.budget-used(p);
const more=p=>p.c.evs.some((e,i)=>!p.open.includes(i)&&e.cost<=left(p));
const latest=p=>p.c.msgs.filter(m=>m.at<=used(p)).at(-1);
const msg=m=>m?`<div class="msg">${img(m.img,0)}<p><strong>${E(m.who)}</strong>${E(m.text)}</p></div>`:'';
const stagesOf=c=>STAGES.filter(s=>s[0]!='link'||c.clash.length);
const can=(p,s)=>s=='look'||(s=='link'?p.open.length>1:p.open.length>0);
const opts=(n,leg,c,val)=>`<fieldset><legend>${E(leg)}</legend><div class="opts">${c.opts.map((o,i)=>`<label class="opt"><input type="radio" name="${n}" id="${n}${i}" value="${i}" ${val===i?'checked':''}><span>${E(o.text)}</span></label>`).join('')}</div></fieldset>`;
const conf=val=>`<fieldset><legend>How sure are you?</legend><div class="conf">${C.map((t,i)=>`<label><input type="radio" name="cc" id="cc${i}" value="${i}" ${val===i?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const pri=(id,t,dis,x='')=>`<button class="pri" id="${id}" ${dis?'disabled':''} ${x}><span>${t}</span>${I('arrow')}</button>`;
const tell=e=>(e.spots.find(x=>x.c)?.t||bits(e.body).find(b=>e.clue&&b.includes(e.clue))||'').replace(/^["“]|[."”]+$/g,'');

// Dashboard
function dash(){
 const p=S.play,live=p&&p.stage!='end',all=CASES,sum=k=>S.log.reduce((n,l)=>n+(+l[k]||0),0);
 const card=c=>{const best=S.log.filter(l=>l.id==c.id),here=live&&p.c.id==c.id,b=['strong','partial','weak'].find(q=>best.some(l=>l.q==q));return `<li><button class="case glass" data-case="${E(c.id)}">${img(c.img,0)}<span class="cap"><span class="row"><span class="tag">${E(c.topic||'General')}</span>${here?'<span class="tag hint">In progress</span>':b?`<span class="tag ${b}">${OUT[b]}</span>`:''}</span><b>${E(c.title||'Untitled case')}</b><small>${c.evs.length} clues, ${unit(c.budget,c.unit)} to decide</small></span><span class="go">${I('arrow')}</span></button></li>`};
 const next=CASES.find(c=>!S.log.some(l=>l.id==c.id));
 $('v-learn').innerHTML=`<div class="hero"><div><h1 tabindex="-1">Everything looks fine. Take a second look.</h1><p>Open the clues, spot what doesn't add up and make the call. Then see how an expert would have read it.</p>${pri('hero',live?'Continue your case':S.log.length?(next?'Play the next case':'Play again'):'Start a case')}</div>
 <div class="lens" id="lens">${img('hero',1,42)}<i class="o1"></i><i class="o2"></i><i class="o3"></i></div></div>
 <div class="band"><h2>Choose a case</h2><ul class="cases">${all.map(card).join('')}</ul>${S.log.length?`<div class="glass sum"><h3>Your progress</h3><div class="prog">${[[sum('g'),sum('k'),'#FF4D8B','Key clues found'],[sum('r'),sum('rt'),'#76EEFF','Readings that match the expert'],[S.log.filter(l=>l.q=='strong').length,S.log.length,'#FFCF2D','Strong decisions']].map(m=>`<div class="meter">${ring(m[0],m[1],m[2])}<strong>${m[3]}</strong></div>`).join('')}</div></div>`:''}
 <p class="s foot">Cases, companies and people are fictional. Expert readings are draft samples and need expert review before training use. Illustrations and the hotline voice were generated with AI.</p></div>`;
}

// Case screens. Each one asks for one thing.
let anim=false;
const bar=p=>{const c=p.c,st=stagesOf(c),n=st.findIndex(s=>s[0]==p.stage),l=left(p);return `<div class="cb glass"><button class="quiet exit" id="exit" aria-label="Exit case">${I('back')}<span>Exit</span></button>${n<0?`<strong class="t">${E(c.title||'Untitled case')}</strong>`:`<ol class="steps" aria-label="Steps">${st.map((s,i)=>`<li><button id="st-${s[0]}" data-go="${s[0]}" ${s[0]==p.stage?'aria-current="step"':''} ${can(p,s[0])?'':'disabled'}>${i<n?I('check'):''}${s[1]}</button></li>`).join('')}</ol>`}<div class="time" role="img" aria-label="${unit(l,c.unit)} left of ${c.budget}"><div class="dial" id="dial" style="--v:${used(p)/c.budget*100}"></div><span>${l}<span class="w"> ${E(l==1?c.unit.replace(/s$/,''):c.unit)} left</span></span></div></div>`};
const dock=(a,b)=>`<div class="fade" aria-hidden="true"></div><div class="dock glass">${a}${b}</div>`;
function next(p){const n=p.open.length,link=p.c.clash.length;
 if(!n)return '';
 if(link&&n<2&&more(p))return '';
 return link&&n>1?pri('fwd','Compare the clues',0,'data-to="link"'):pri('fwd','Make your decision',0,'data-to="decide"')}
function caseView(){const p=S.play,c=p.c,a=anim?'in':'';let h='';
 if(p.stage=='brief')h=`<div class="wrap brief ${a}"><figure class="cover">${img(c.img)}</figure><div class="glass"><h1 tabindex="-1">${E(c.title||'Untitled case')}</h1><p>${E(c.brief).replace(/\n\s*\n/g,'</p><p>')}</p>${msg(latest(p))}${opts('first','What does your instinct say?',c,p.first)}<div class="act">${pri('start','Start investigating',p.first==null)}</div></div></div>`;
 if(p.stage=='look')h=`<div class="wrap ${a}"><div class="head look"><div class="ttl"><h1 tabindex="-1">Open the clues that matter</h1><p class="lead">${p.open.length?next(p)?`${p.open.length} of ${c.evs.length} opened`:'Open one more clue to compare.':'Tap a clue to open it.'}</p></div><div aria-live="polite" id="talk">${msg(latest(p))}</div></div><ul class="ev">${c.evs.map((e,i)=>{const o=p.open.includes(i),no=!o&&e.cost>left(p);return `<li style="--i:${i}"><button class="clue glass ${o?'read':''}" id="e${i}" data-e="${i}" ${no?'disabled':''}><span class="ph">${img(e.img||c.img,0,e.pos)}</span><span class="cap"><b>${E(e.title)}</b><small>${o?p.marks[i]?`<span class="tag ${p.marks[i]}">${M[p.marks[i]]}</span>`:'Opened. What does it tell you?':no?'Not enough time left':'Takes '+unit(e.cost,c.unit)}</small></span><span class="go">${I(o?p.marks[i]?'check':'eye':'lock')}</span></button></li>`}).join('')}</ul></div>${next(p)?dock('',next(p)):''}`;
 if(p.stage=='link')h=`<div class="wrap ${a}"><h1 tabindex="-1">Which two can't both be true?</h1><p class="lead">Tap two cards, or drag a line from one to the other.</p><div class="board" id="board"><svg aria-hidden="true"></svg>${p.open.map((i,k)=>`<button class="pin glass" id="p${i}" data-pin="${i}" aria-pressed="${p.pair.includes(i)}" style="--i:${k}"><span class="ph">${img(c.evs[i].img||c.img,0,c.evs[i].pos)}</span><span class="cap"><b>${E(c.evs[i].title)}</b><span>${E(c.evs[i].body)}</span>${p.marks[i]?`<span class="tag ${p.marks[i]}">${M[p.marks[i]]}</span>`:''}</span><em aria-hidden="true">${I(p.pair.includes(i)?'check':'link')}</em></button>`).join('')}</div><p class="vh" aria-live="polite">${p.pair.length==2?'Connected: '+p.pair.map(i=>E(c.evs[i].title)).join(' and '):p.pair.length?E(c.evs[p.pair[0]].title)+' selected. Choose one more.':''}</p></div>${dock(`<button id="toev" aria-label="Back to clues">${I('back')}<span>Clues</span></button>`,p.pair.length==2?pri('fwd','Make your decision',0,'data-to="decide"'):`<button id="fwd" data-to="decide">${p.pair.length?'Choose one more, or skip':'I can\'t see it. Skip'}</button>`)}`;
 if(p.stage=='decide')h=`<div class="wrap thin ${a}"><h1 tabindex="-1">Make the call</h1><div class="glass pad">${opts('fin',c.question,c,p.fin)}${conf(p.cc)}<div class="act">${pri('commit','Lock in my decision',p.fin==null||p.cc==null)}</div></div></div>`;
 if(p.stage=='end')h=results(p,a);
 $('v-learn').innerHTML=(p.stage=='end'?'':bar(p))+h;
 if(p.stage=='link')wires(anim);
 if(p.stage=='end')Lab.wireReplay($('replay'),track(p),moves(c));
}
const FEEL=['Not safe','Doubtful','Unsure','Fairly safe','Safe'],near=(e,x,y)=>{let b=null,n=15;e.spots.forEach((s,j)=>{const q=Math.hypot(s.x-x,(s.y-y)*.56);if(q<n){n=q;b=j}});return b};
const noticed=(p,i,e)=>p.clues[i]!=null?'You noticed: <strong>'+E(e.spots[p.clues[i]]?.t)+'</strong>':p.spot[i]?'You marked a spot, but nothing there stands out. Try another, or move on.':'Move the glass around. Mark the one thing that doesn\'t fit.';
function clue(i){const p=S.play,c=p.c,e=c.evs[i],sp=e.spots.length,kinds=Object.keys(M).filter(k=>k!='reassure'||c.evs.some(x=>x.mean=='reassure')),m=p.spot[i];
 const pic=sp?`<div class="shot full look" id="pic" tabindex="0" role="group" aria-label="${E(PIC[e.img||c.img][1])} Use the arrow keys to move the magnifying glass and Enter to mark a spot.">${img(e.img||c.img,0,e.pos)}${Lab.lensHtml()}<span class="mark" id="mk" ${m?`style="left:${m.x}%;top:${m.y}%"`:'hidden'}></span></div>`:e.tool?'':`<div class="shot">${img(e.img||c.img,1,e.pos)}</div>`;
 return `<button class="icon quiet x" data-x aria-label="Close">${I('x')}</button>${pic}<div class="pad ${e.tool?'nopic':''}">${sp?`<p class="found" id="fnd" aria-live="polite">${noticed(p,i,e)}</p><div class="row tools"><button id="mkb">${I('eye')}Mark this spot</button><details><summary>Choose from a list instead</summary><div class="row">${e.spots.map((s,j)=>`<button data-c="${j}" aria-pressed="${p.clues[i]===j}">${E(s.t)}</button>`).join('')}</div></details></div>`:''}<h2 id="mt" tabindex="-1">${E(e.title)}</h2>${e.audio?Lab.audioHtml(e.audio):`<p class="body">${E(e.body)}</p>`}${Lab.toolHtml(e.tool)}
 <h3>What does it tell you?</h3><div class="row two">${kinds.map(k=>`<button id="m${k}" data-m="${k}" aria-pressed="${p.marks[i]==k}">${I(k=='concern'?'flag':k=='little'?'ring':'check')}${M[k]}</button>`).join('')}</div>
 <h3 class="gq" id="gq">How safe does ${E(c.gauge||'the obvious answer')} feel now?</h3><div class="feel" role="group" aria-labelledby="gq">${FEEL.map((t,k)=>`<button id="f${k}" data-f="${k*25}" aria-pressed="${p.feel[i]===k*25}">${t}</button>`).join('')}</div></div>`}
// Adds behaviour to the clue that is open
function wireClue(){const p=S.play,i=cur,e=p.c.evs[i];Lab.wireTool(dlg,e.tool);Lab.wireAudio(dlg,e.audio);if(!e.spots.length)return;
 const mark=(x,y,j=near(e,x,y))=>{p.spot[i]={x,y};p.clues[i]=j;const m=$('mk');m.hidden=false;m.style.left=x+'%';m.style.top=y+'%';$('fnd').innerHTML=noticed(p,i,e);dlg.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===j));save()};
 $('mkb').onclick=Lab.wireLens($('pic'),p.trail[i]??=[],(x,y)=>mark(x,y));dlg.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const s=e.spots[b.dataset.c];mark(s.x,s.y,+b.dataset.c)})}
function wireRoute(i){const p=S.play,e=p.c.evs[i];if(!e.path.length)return;const run=()=>Lab.playRoute($('pic'),e.path,p.trail[i],[...dlg.querySelectorAll('.route li')]);$('rt').onclick=run;run()}
let cur=0;
function stats(p){const c=p.c,keys=c.evs.map((e,i)=>e.key?i:-1).filter(i=>i>=0),mk=p.open.filter(i=>p.marks[i]);return{k:keys.length,g:keys.filter(i=>p.open.includes(i)).length,rt:mk.length,r:mk.filter(i=>p.marks[i]==c.evs[i].mean).length,m:c.clash.length&&p.pair.length==2?c.clash.some(k=>k.a!=k.b&&p.pair.includes(k.a)&&p.pair.includes(k.b)):null}}
// The expert starts undecided at 50. Each clue the learner opened shifts that by its own amount.
const moves=c=>c.evs.some(e=>e.move);
const track=p=>{let x=50;return p.open.map(i=>{const e=p.c.evs[i];x=Math.max(2,Math.min(98,x+e.move));return{title:e.title,you:p.feel[i]??null,ex:x,note:e.note}})};
function results(p,a){const c=p.c,o=c.opts[p.fin],s=stats(p),best=c.opts.find(x=>x.q=='strong'),thin=s.k&&s.g/s.k<.5;
 const read=o.q=='strong'?(thin?'You reached the expert\'s decision, but on thin evidence.':p.cc==2?'You were certain, and right to be.':'You were right. You can trust that reasoning more.'):p.cc==2?'You felt certain, but the expert would disagree. That is a useful blind spot to find in practice.':'You sensed something was missing. Here is what it was.';
 const ks=c.clash.filter(k=>c.evs[k.a]&&c.evs[k.b]);
 return `<div class="${a}"><div class="res">${img(o.img||c.img)}<div class="glass"><span class="tag ${o.q}">${I(o.q=='strong'?'check':'eye')}${OUT[o.q]}</span><h1 tabindex="-1">${E(o.then.split(/(?<=[.!?])\s+/)[0])}</h1><p>${E(o.then.split(/(?<=[.!?])\s+/).slice(1).join(' '))}</p><p>You chose: ${E(o.text)} <strong>${read}</strong></p>${o.q!='strong'&&best?`<p>The expert's choice: ${E(best.text)}</p>`:''}</div></div>
 <div class="band"><div class="g2"><div class="glass pad"><h2>How the expert saw it</h2><p>${E(c.why)}</p>${c.trap?`<p><strong>${E(c.trap)}</strong></p>`:''}</div>
 <div class="glass pad"><h2>Your reading</h2><div class="prog two">${[[s.g,s.k,'#FF4D8B','Key clues found'],[s.r,s.rt,'#76EEFF','Readings that match']].map(m=>`<div class="meter">${ring(m[0],m[1],m[2])}<strong>${m[3]}</strong></div>`).join('')}</div>${ks.length?`<h3>${s.m?'You found the clash':s.m===null?'The clash you could have connected':'The clash was here'}</h3>${ks.map(k=>`<div class="link"><b>${E(c.evs[k.a].title)}</b><i></i><b>${E(c.evs[k.b].title)}</b></div>`).join('')}`:''}</div></div></div>
 ${p.open.length&&(moves(c)||Object.keys(p.feel).length)?`<div class="band"><div class="glass pad" id="replay">${Lab.replayHtml(track(p),moves(c))}</div></div>`:'<div id="replay"></div>'}
 <div class="band"><h2>Compare each clue with the expert</h2><p class="lead">Tap a clue to see what the expert noticed, or follow their eyes across a photo.</p><ul class="cmp">${c.evs.map((e,i)=>{const op=p.open.includes(i),mk=p.marks[i],st=!op?'Not opened':!mk?'Not judged':mk==e.mean?'You agreed':'You differed';return `<li><button class="glass" id="r${i}" data-r="${i}">${img(e.img||c.img,0,e.pos)}<span><b>${E(e.title)}</b><small>${st}${e.key?', key clue':''}</small></span>${I(op&&mk==e.mean?'check':'next')}</button></li>`}).join('')}</ul></div>
 ${c.twist.text&&c.opts[c.twist.ans]?`<div class="band"><div class="glass pad"><h2>What if one thing changed?</h2><p class="lead">${E(c.twist.text)}</p>${p.tw==null?opts('tw','What would you do now?',c,p.twp)+pri('twist','Check my answer',p.twp==null):`<div class="in"><h3 id="twa" tabindex="-1">${p.tw==c.twist.ans?'Yes, the expert would do the same.':'The expert would choose: '+E(c.opts[c.twist.ans].text)}</h3><p>${E(c.twist.why)}</p></div>`}</div></div>`:''}
 <div class="band end"><div class="row">${pri('nextc','Next case')}<button id="again">Replay</button><button id="home">All cases</button></div></div></div>`}
function versus(i){const p=S.play,e=p.c.evs[i],mk=p.marks[i],t=tell(e),r=e.path.length;return `<button class="icon quiet x" data-x aria-label="Close">${I('x')}</button><div class="shot ${r?'full look route-on':''}" ${r?'id="pic"':''}>${img(e.img||p.c.img,1,e.pos)}${r?Lab.lensHtml():''}</div><div class="pad">${r?`<div class="keyl"><span><i style="background:#76EEFF"></i>${p.trail[i]?.length?'Where you looked':'You didn\'t explore this photo'}</span><span><i style="background:#FF4D8B"></i>Where the expert looked</span></div>`:''}<h2 id="mt" tabindex="-1">${E(e.title)}</h2>${r?`<ol class="route">${e.path.map(s=>`<li>${E(s.t)}</li>`).join('')}</ol><button id="rt">Play the route again</button>`:''}<div class="duo"><div><small>You</small><span class="tag ${mk||''}">${p.open.includes(i)?M[mk]||'Not judged':'Not opened'}</span></div><div><small>Expert</small><span class="tag ${e.mean}">${M[e.mean]}</span></div></div><p>${E(e.note)}</p>${t?`<p class="found">The telling detail: <strong>${E(t)}</strong></p>`:''}</div>`}

function draw(focus){
 const paint=()=>{anim=!!focus;const f=document.activeElement?.id,run=!!S.play?.live;$('top').hidden=run&&S.play.stage!='end';$('all').hidden=!run;
  document.body.dataset.scene=run?S.play.stage:'home';
  const od=$('dial')?.style.getPropertyValue('--v');run?caseView():dash();save();
  const d=$('dial');if(d&&od&&!calm()){const v=d.style.getPropertyValue('--v');if(v!=od){d.style.setProperty('--v',od);d.offsetWidth;d.style.setProperty('--v',v)}}
  if(focus){scrollTo(0,0);$('v-learn').querySelector('h1')?.focus({preventScroll:true})}else if(f)$(f)?.focus({preventScroll:true})};
 if(focus&&document.startViewTransition&&!calm()&&document.visibilityState=='visible'){const t=document.startViewTransition(paint);t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>{wires();document.querySelectorAll('.morph').forEach(x=>x.classList.remove('morph'))})}else paint()}
const go=s=>{const p=S.play;p.stage=s;p.live=true;draw(1)};
const openCase=(c,b)=>{b?.querySelector('img')?.classList.add('morph');const p=S.play;if(p&&p.c.id==c.id&&p.stage!='end')p.live=true;else S.play={...play0(c),live:true};draw(1)};
const fresh=c=>{S.play={...play0(c),live:true};draw(1)};

// Connection lines
const at=el=>{const b=$('board').getBoundingClientRect(),r=el.querySelector('em').getBoundingClientRect();return[r.left-b.left+r.width/2,r.top-b.top+r.height/2]};
const curve=(x1,y1,x2,y2)=>{const m=Math.min(70,Math.max(20,Math.hypot(x2-x1,y2-y1)*.16));return `M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2-m} ${x2} ${y2}`};
function wires(now){const b=$('board');if(!b)return;const pr=S.play.pair,s=b.querySelector('svg');if(pr.length<2)return s.innerHTML='';const[a,c]=pr.map(i=>at($('p'+i))),L=Math.hypot(c[0]-a[0],c[1]-a[1])||1,t=30/L,u=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],w=[c[0]-(c[0]-a[0])*t,c[1]-(c[1]-a[1])*t],d=curve(...u,...w);s.innerHTML=`<path class="glow" d="${d}"/><path class="${now?'new':''}" pathLength="1" d="${d}"/>`}
const joined=()=>{wires(true);const r=$('p'+S.play.pair[1])?.querySelector('em').getBoundingClientRect();if(r)setTimeout(()=>burst(r.left+r.width/2,r.top+r.height/2),calm()?0:380)};
addEventListener('resize',()=>wires());
let drag=null,skip=false;
$('v-learn').addEventListener('pointerdown',e=>{skip=false;const c=e.target.closest('.pin');if(!c||e.button||(e.pointerType!='mouse'&&!e.target.closest('em')))return;drag={i:+c.dataset.pin,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.on=true;const b=$('board');if(!b)return drag=null;const r=b.getBoundingClientRect(),[x,y]=at($('p'+drag.i)),d=curve(x,y,e.clientX-r.left,e.clientY-r.top);b.querySelector('svg').innerHTML=`<path class="glow" d="${d}"/><path d="${d}"/><circle cx="${e.clientX-r.left}" cy="${e.clientY-r.top}" r="9"/>`;const o=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pin');document.querySelectorAll('.pin').forEach(p=>p.classList.toggle('over',p==o||+p.dataset.pin==drag.i))});
const drop=e=>{if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;if(!d.on)return;skip=true;setTimeout(()=>skip=false,50);const o=e.type=='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.pin'),ok=o&&+o.dataset.pin!=d.i;if(ok)S.play.pair=[d.i,+o.dataset.pin];draw();if(ok)joined()};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
// Light follows the pointer across the background and the glass
let tick=0;addEventListener('pointermove',e=>{if(calm()||e.pointerType!='mouse'||tick)return;tick=requestAnimationFrame(()=>{tick=0;const h=document.documentElement.style;h.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));h.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3));const g=e.target.closest?.('button.glass');if(g){const r=g.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;g.style.setProperty('--gx',x*100+'%');g.style.setProperty('--gy',y*100+'%');g.style.setProperty('--rx',(.5-y)*7+'deg');g.style.setProperty('--ry',(x-.5)*9+'deg')}})});
document.addEventListener('pointerout',e=>{const g=e.target.closest?.('button.glass');if(g&&!g.contains(e.relatedTarget)){g.style.setProperty('--rx','0deg');g.style.setProperty('--ry','0deg')}});

// Case events
$('v-learn').addEventListener('change',e=>{const p=S.play,n=e.target.name;if(!n)return;const v=+e.target.value;p[n=='tw'?'twp':n]=v;if($('twist'))$('twist').disabled=false;if($('start'))$('start').disabled=p.first==null;if($('commit'))$('commit').disabled=p.fin==null||p.cc==null;save()});
$('v-learn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||skip)return;const p=S.play,d=b.dataset,id=b.id;
 if(d.case)return openCase(CASES.find(c=>c?.id==d.case),b);
 if(id=='hero')return p&&p.stage!='end'?openCase(p.c):openCase(CASES.find(c=>!S.log.some(l=>l.id==c.id))||CASES[0]);
 if(id=='exit'||id=='home'){p.live=false;return draw(1)}
 if(d.go)return d.go!=p.stage&&go(d.go);
 if(id=='start')return go('look');
 if(id=='toev')return go('look');
 if(id=='fwd')return go(d.to);
 if(d.e){cur=+d.e;const was=latest(p);if(!p.open.includes(cur)){p.open.push(cur);draw();const m=latest(p);if(m&&m!=was)$('talk').firstChild.classList.add('new')}pop(clue(cur),'e'+cur,wireClue);return $('mt').focus({preventScroll:true})}
 if(d.r){pop(versus(+d.r),'r'+d.r,()=>wireRoute(+d.r));return $('mt').focus({preventScroll:true})}
 if(d.pin){const i=+d.pin;p.pair=p.pair.includes(i)?p.pair.filter(x=>x!=i):p.pair.length==2?[i]:[...p.pair,i];draw();return p.pair.length==2?joined():wires()}
 if(id=='commit'){const s=stats(p),q=p.c.opts[p.fin].q;S.log=[...S.log,{id:p.c.id,t:p.c.title,q,c:p.cc,g:s.g,k:s.k,r:s.r,rt:s.rt}].slice(-20);go('end');if(q=='strong')setTimeout(()=>{if(S.play.stage=='end'){burst(innerWidth*.5,innerHeight*.35,46,Math.min(innerWidth,900)*.42)}},650);return}
 if(id=='twist'){p.tw=p.twp;draw();return $('twa')?.focus()}
 if(id=='again')return fresh(p.c);
 if(id=='nextc'){const a=CASES;return fresh(a[(a.findIndex(x=>x.id==p.c.id)+1)%a.length])}
});
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=S.play,d=b.dataset;
 const press=(k,v)=>dlg.querySelectorAll(`[data-${k}]`).forEach(x=>x.setAttribute('aria-pressed',x.dataset[k]==v));
 if(d.m){p.marks[cur]=d.m;press('m',d.m)}else if(d.f){p.feel[cur]=+d.f;press('f',d.f)}else return;
 // Close once both questions are answered. Changing an earlier answer closes it too.
 draw();const id=b.id,i=cur;$(id)?.focus({preventScroll:true});if(p.marks[i]&&p.feel[i]!=null)setTimeout(()=>{if(dlg.open&&cur==i&&$(id))shut()},calm()?0:480);else if(d.m)$('gq').scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})});

// Refraction inside backdrop-filter only works in Chromium; other browsers keep the frosted glass.
if(navigator.userAgentData)document.documentElement.classList.add('lq');

// Header link back to the case list, shown on the results screen
$('all').onclick=()=>{if(S.play)S.play.live=false;draw(1)};
document.fonts?.ready.then(()=>wires());
const start=d=>{if(d?.log)load(d);draw();scrollTo(0,0)};
try{load(JSON.parse(localStorage.getItem(KEY)))}catch{}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
