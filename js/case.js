/* The playable case. State lives in S, is saved on every change, and each screen is one entry in V. */
{
const {$,$$}=FX,D=CASE,KEY='aj-case',stage=$('#stage'),next=$('#next'),prev=$('#prev'),why=$('#why');
const fresh=()=>({step:0,max:0,hunch:null,c0:null,buy:[],seen:[],lean:{},mark:null,links:{},checked:false,cf:12,cfLock:false,len:45,sup:600,rec:{what:'',who:'',how:'',when:''},ev:'',c1:null,sent:false,push:null});
let S=fresh();try{const o=JSON.parse(FX.store.get(KEY));if(o&&o.step>=0&&o.step<D.steps.length)S={...S,...o,rec:{...S.rec,...o.rec}}}catch(e){}
const save=()=>FX.store.set(KEY,JSON.stringify(S));
const pick=(l,k)=>(l.find(x=>String(x[0])===String(k))||[])[1]||'';
const spent=()=>S.buy.reduce((a,k)=>a+D.src[k].c,0),left=()=>D.days-spent();
const orbs=(n,of=n)=>Array.from({length:of},(_,i)=>`<i class="${i<n?'orb hot':'no'}"></i>`).join('');
const radios=(name,legend,opts,cur,off)=>`<fieldset class="opts" ${off?'disabled':''}><legend>${legend}</legend>${opts.map(o=>`<label class="opt"><input type="radio" name="${name}" value="${o[0]}"${o[0]===cur?' checked':''}><span>${o[1]}${o[2]?`<small>${o[2]}</small>`:''}</span></label>`).join('')}</fieldset>`;
const onpick=(name,fn)=>$$(`[name=${name}]`).forEach(i=>i.onchange=()=>{fn(i.value);save();gate()});
const mock=(before,err=true)=>`<div class="mock" id="mock"><b style="font-size:var(--f3)">Supplier site profile</b>${D.fields.map(f=>f[0]!=='q4'?`<div class="fl ${f[0]}"><b>${f[1]}</b><span class="in2">${f[2]}</span></div>`:before?`<div class="fl q4"><b>4. Site code (on your certificate)</b><span class="in2">HFD-2207</span></div>`:`<div class="fl q4"><b>4. Site reference</b><span class="in2 ${err?'bad':''}">ORCH-0042</span>${err?'<span class="er">Invalid entry</span>':''}</div>`).join('')}</div>`;
const final=()=>S.push==='give'?'course':S.push==='back'?'label':S.rec.what;
const hours=(m,n)=>Math.round(m*n/60);
const bars=(rows,max)=>`<div class="hb">${rows.map(r=>`<div><span>${r[0]}</span><s><i class="${r[2]||''}" style="width:${Math.max(r[1]/max*100,.6)}%"></i></s><b>${r[3]??r[1]}</b></div>`).join('')}</div>`;

/* ================= screens ================= */
const V=[
{h:'Would you build the course?',cta:'Lock in my hunch',
 html:()=>`<p class="flagline">Fictional company, people and data.</p><h1 tabindex="-1">Would you build the course?</h1>
 <p class="sub">You’re the learning designer at Fernhill, a platform where 600 suppliers fill in a site profile each year. This arrives on Monday morning.</p>
 <div class="two gap"><div class="msgs" style="view-transition-name:none"><div class="msg glass"><b><i class="orb" style="font-style:normal">H</i><span style="color:inherit;font-weight:650">Helen Marsh</span><span>Head of Operations</span></b><p>Tickets about the site profile have doubled across the whole form. Suppliers don’t know how to fill it in. The form itself hasn’t really changed, so it has to be training.</p><p>Can you build a 45-minute course for everyone by Friday?</p></div>
 <div class="msg glass float"><b><i class="orb hot" style="font-style:normal">3</i><span style="color:inherit;font-weight:650">Three directors replied</span></b><p>“Agree.” “Long overdue.” “I’ve told the board it’s coming.”</p></div></div>
 <div>${radios('hunch','Before you see any evidence, what’s your hunch?',D.hunches,S.hunch,S.max>0)}</div></div>
 <div class="gap" id="cbox"${S.hunch?'':' hidden'}><p class="lg">How sure are you?</p>${S.max>0?`<p>${pick(D.conf,S.c0)}. Your hunch is locked, so you can compare it later.</p>`:FX.seg('c0','How sure are you?',D.conf,S.c0,'fill')}</div>`,
 init(){onpick('hunch',v=>{S.hunch=v;$('#cbox').hidden=false});onpick('c0',v=>S.c0=+v)},
 ready:()=>!S.hunch?'Pick the hunch closest to yours.':!S.c0?'Say how sure you are.':''},

{h:'Spend five days wisely',cta:'Start investigating',
 html:()=>`<h1 tabindex="-1">Spend five days wisely</h1><p class="sub">Friday is five days away, and looking at everything would take nine. Choose at least three sources. Some won’t help.</p>
 <div class="purse gap" role="status"><div aria-hidden="true">${orbs(left(),D.days)}</div><b id="lft"></b></div>
 <div class="grid gs" id="shop"></div>`,
 init(){this.draw();$('#shop').onclick=e=>{const b=e.target.closest('.ev');if(!b)return;const k=b.dataset.k,s=D.src[k],was=[...S.buy];
   if(S.max>2)return FX.say('Your sources are locked now.');
   if(S.seen.includes(k))return FX.toast('You’ve already read that one, so the time is spent');
   if(was.includes(k))S.buy=was.filter(x=>x!==k);else if(s.c>left())return FX.toast(`That takes ${s.c} days and you have ${left()}`);else S.buy=[...was,k];
   const put=()=>{save();this.draw();gate()};put();
   FX.toast(`${s.t} ${S.buy.includes(k)?'added':'removed'}`,()=>{S.buy=was;if(S.step===1)put();else{save();show()}})}},
 draw(){const f=document.activeElement?.dataset?.k;$('.purse div').innerHTML=orbs(left(),D.days);$('#lft').textContent=`${left()} of ${D.days} days left`;
  $('#shop').innerHTML=Object.entries(D.src).map(([k,s])=>{const on=S.buy.includes(k),no=!on&&(s.c>left()||S.max>2);return `<button type="button" class="ev glass lit" data-k="${k}" aria-pressed="${on}" aria-disabled="${no}"><span><strong>${s.t}</strong><small>${s.d}</small></span><span class="ft"><span class="cost">${orbs(s.c)}${s.c} day${s.c>1?'s':''}</span><span>${on?'✓ Chosen':no?(S.max>2?'Not chosen':'Not enough days'):'Choose'}</span></span></button>`}).join('');
  if(f)$(`#shop [data-k=${f}]`)?.focus()},
 ready:()=>S.buy.length<3?`Choose ${3-S.buy.length} more source${S.buy.length===2?'':'s'}.`:''},

{h:'Read your evidence',cta:'Test the claims',
 html:()=>`<h1 tabindex="-1">Read your evidence</h1><p class="sub">Open each source you chose. After each one you’ll answer the same question: is this a training problem?</p><div class="grid gap" id="files"></div>`,
 init(){this.draw();$('#files').onclick=e=>{const b=e.target.closest('.ev');if(!b)return;if(b.getAttribute('aria-disabled')==='true')return FX.say('You didn’t choose this source.');openEv(b.dataset.k)}},
 draw(){$('#files').innerHTML=Object.entries(D.src).sort((a,b)=>S.buy.includes(b[0])-S.buy.includes(a[0])).map(([k,s])=>{const on=S.buy.includes(k),r=S.seen.includes(k);return `<button type="button" class="ev glass lit" data-k="${k}" aria-disabled="${!on}" ${on?'aria-haspopup="dialog"':''}><span><strong>${s.t}</strong><small>${s.d}</small></span><span class="ft"><span>${!on?'Locked. You didn’t choose this.':r?'✓ Read':'Open'}</span>${r?`<span class="soft">Training? ${pick(D.lean,S.lean[k])}</span>`:''}</span></button>`}).join('')},
 ready:()=>{const n=S.buy.length-S.seen.length;return n?`${n} source${n>1?'s':''} still to read.`:''}},

{h:'Test Helen’s claims',cta:'What if?',
 html:()=>`<h1 tabindex="-1">Test Helen’s claims</h1><p class="sub">Connect each piece of evidence to the claim it contradicts. Drag it across, or select the evidence and then the claim.</p>
 <div class="board gap" id="board"><svg aria-hidden="true"></svg><div class="colm l" role="group" aria-label="Your evidence">${S.buy.map(k=>`<button type="button" class="node glass" data-e="${k}" aria-pressed="false">${D.src[k].t}<small></small></button>`).join('')}</div>
 <div class="colm r" role="group" aria-label="Claims">${Object.entries(D.claims).map(([k,t])=>`<button type="button" class="node glass" data-c="${k}">${t}<small></small></button>`).join('')}</div></div>
 <div class="gap"><button class="btn" id="check" type="button">Check my connections</button><div id="fb" class="gs" aria-live="polite"></div></div>`,
 init(){board()},ready:()=>Object.keys(S.links).length<S.buy.length?'Connect every piece of evidence.':!S.checked?'Check your connections.':''},

{h:'What if the label had never changed?',cta:'Make a recommendation',
 html:()=>`<h1 tabindex="-1">What if nothing had changed in week 6?</h1><p class="sub">Before the week 6 update there were about 12 tickets a week. By week 10 there were 24. If that update had never gone out, how many would you expect in week 10?</p>
 <div class="glass pad gap"><div class="row"><label for="cf" style="font-weight:650">Your estimate</label><span class="big" id="cfv"></span></div><input type="range" id="cf" min="0" max="30" value="${S.cf}" ${S.cfLock?'disabled':''}><button class="btn" id="cfl" type="button"${S.cfLock?' hidden':''}>Lock in my estimate</button><div id="cfr" aria-live="polite"></div></div>
 <div class="glass pad gs" id="cost"${S.cfLock?'':' hidden'}><h2>Now cost the course</h2><p class="soft gs">Move the sliders. What does the request really ask of suppliers?</p>
 <div class="two gs"><div><label for="len">Course length: <b id="lenv"></b></label><input type="range" id="len" min="5" max="60" step="5" value="${S.len}"><label for="sup">Suppliers: <b id="supv"></b></label><input type="range" id="sup" min="50" max="600" step="50" value="${S.sup}"></div><div id="costr" aria-live="polite"></div></div></div>`,
 init(){const r=$('#cf'),f=()=>{S.cf=+r.value;$('#cfv').textContent=S.cf;save()};r.oninput=f;f();
  const rev=()=>{const d=Math.abs(S.cf-12);$('#cfr').innerHTML=`<div class="gs">${bars([['What happened',24,'o'],['Your estimate',S.cf,'b'],['Without the change',12]],30)}</div><p class="gs"><b>${d<=2?'That’s about right.':S.cf>12?'Lower than that.':'A little higher than that.'}</b> The other questions held at about ten a week all along, and question 4 used to bring about two. The rise belongs to one box.</p>`};
  if(S.cfLock)rev();$('#cfl').onclick=()=>{S.cfLock=true;r.disabled=true;$('#cfl').hidden=true;$('#cost').hidden=false;rev();c();save();gate();$('#len').focus({preventScroll:true})};
  const a=$('#len'),b=$('#sup'),c=()=>{S.len=+a.value;S.sup=+b.value;$('#lenv').textContent=S.len+' minutes';$('#supv').textContent=S.sup;$('#costr').innerHTML=`<p class="big">${hours(S.len,S.sup)}</p><p>hours of supplier time</p><p class="soft gs">Changing the label takes none. A three-minute guide for the 40 suppliers who joined this year takes two.</p>`;save()};a.oninput=b.oninput=c;c()},
 ready:()=>S.cfLock?'':'Lock in your estimate first.'},

{h:'Make your recommendation',
 get cta(){return S.sent?'See what happens':'Send to Helen'},
 html:()=>S.sent?pushView():`<h1 tabindex="-1">Make your recommendation</h1><p class="sub">Fill in the parts and the message writes itself.</p>
 <div class="glass pad gap"><p class="say" id="say" aria-live="polite"></p></div>
 <div class="two gs"><div class="glass pad" style="display:grid;gap:16px">${[['what','What will you do?',D.fix],['who','Who is it for?',D.who],['how','How will you know it worked?',D.how],['when','When will you look?',D.when]].map(f=>`<div class="fld"><label for="r-${f[0]}">${f[1]}</label><select id="r-${f[0]}" data-r="${f[0]}"><option value="">Choose</option>${f[2].map(o=>`<option value="${o[0]}"${S.rec[f[0]]===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></div>`).join('')}
 <div class="fld"><label for="r-ev">Your strongest evidence</label><select id="r-ev"><option value="">Choose</option>${S.buy.map(k=>`<option value="${k}"${S.ev===k?' selected':''}>${D.src[k].t}</option>`).join('')}</select></div></div>
 <div class="glass pad"><h2>Ready to send?</h2><ul class="chk gs" id="chk"></ul><p class="lg gap">How sure are you now?</p>${FX.seg('c1','How sure are you now?',D.conf,S.c1,'fill')}</div></div>`,
 init(){if(S.sent){onpick('push',v=>S.push=v);return}
  const f=()=>{const r=S.rec,s=(k,l,e)=>{const t=pick(l,r[k]);return t?`<span>${k==='what'?t[0].toLowerCase()+t.slice(1):t}</span>`:`<span class="e">${e}</span>`};
   $('#say').innerHTML=`Helen, my recommendation: ${s('what',D.fix,'what')}. It’s for ${s('who',D.who,'whom')}. We’ll check ${s('how',D.how,'which measure')} ${s('when',D.when,'when')}. ${S.ev?`My strongest evidence: <span>${D.src[S.ev].t.toLowerCase()}</span>.`:''}`;
   $('#chk').innerHTML=[[r.what&&r.who,'It names an action and an audience'],[r.how,'It says what success looks like'],[r.when,'It has a date to check'],[S.ev,'It points to evidence'],[S.c1,'You’ve rated your confidence']].map(c=>`<li class="${c[0]?'y':''}">${c[1]}<span class="vh">${c[0]?', done':', to do'}</span></li>`).join('')};
  $$('[data-r]').forEach(x=>x.onchange=()=>{S.rec[x.dataset.r]=x.value;save();f();gate()});$('#r-ev').onchange=e=>{S.ev=e.target.value;save();f();gate()};onpick('c1',v=>{S.c1=+v;f()});f()},
 ready:()=>{if(S.sent)return S.push?'':'Choose your reply.';const n=['what','who','how','when'].filter(k=>!S.rec[k]).length+!S.ev+!S.c1;return n?`${n} thing${n>1?'s':''} left on the checklist.`:''}},

{h:'Four weeks later',cta:'Debrief',
 html(){const k=final(),r=D.result[k],good=r[0]<=5;return `<h1 tabindex="-1">Four weeks later</h1><p class="sub">You ${S.push==='give'&&S.rec.what!=='course'?'gave way, and built the course':S.push==='back'?'paused, and changed the label first':'went ahead: '+pick(D.fix,k)[0].toLowerCase()+pick(D.fix,k).slice(1)}.</p>
 <div class="glass pad gap"><div class="row"><p><span class="big" id="big">24 → ${r[0]+r[1]}</span><br>tickets a week</p>${k==='course'?'':FX.seg('alt','Compare',[['you','Your decision'],['course','If you’d built the course']],'you')}</div><div class="gap" id="ob"></div><p class="gs" id="ot"></p></div>
 <div class="two gs"><div class="glass pad"><h2>Can you prove it?</h2><p class="gs">${this.proof(k)}</p></div><div class="glass pad"><h2>And Helen?</h2><p class="gs">${{hold:good?'Helen shows the four-week chart to the board instead of a course. You’re asked to look at the next request before it becomes one.':'Helen waited because you asked. The number has barely moved, and the next time you ask will be harder.',later:good?'Helen likes having a fallback. After four weeks nobody asks for it.':'The fallback course is now back on the agenda.',give:'Helen is pleased on Friday. In week four the same chart comes back with the same question, and now it’s addressed to you.',back:'It was an awkward reply to send. Four weeks on, Helen is glad you did.'}[S.push]}</p></div></div>`},
 proof(k){const h=S.rec.how,w=S.rec.when;if(h==='comp')return k==='course'?'96% completed it. That tells you people clicked to the end, and nothing about whether they still get stuck.':'You chose course completion, but the main change was a label. There is nothing to complete.';
  if(h==='sat')return 'Satisfaction moved from 4.2 to 4.3. It could be your change, the weather or chance.';
  return w==='4w'?'Yes. You chose the number that showed the problem, and a date close enough to act on. That’s the whole argument in one chart.':w==='12m'?'You chose the right number, but you won’t look for a year. Two more form updates will have muddied it by then.':'You chose the right number, but “at some point” means nobody has looked yet.'},
 init(){const d=k=>{const r=D.result[k];$('#big').textContent=`24 → ${r[0]+r[1]}`;$('#ob').innerHTML=bars([['Question 4, week 10',14,'o'],['Question 4, now',r[0],'o'],['Other questions, week 10',10,'b'],['Other questions, now',r[1],'b']],15);$('#ot').textContent=D.story[k].join(' ')};d(final());
  $$('[name=alt]').forEach(i=>i.onchange=()=>{const k=i.value==='you'?final():'course';d(k);FX.say(`24 tickets to ${D.result[k][0]+D.result[k][1]}`)});
  if(D.result[final()][0]<=5&&!this.fired){this.fired=1;setTimeout(()=>FX.burst($('#big')),600)}},ready:()=>''},

{h:'Debrief',
 html:()=>`<h1 tabindex="-1">Debrief</h1><p class="sub">The answer matters less than how you got there.</p><div class="gap">${FX.seg('tab','Debrief section',[['j','Your judgement'],['g','Where to look'],['r','Replay']],'j')}</div><div id="tab" class="gs"></div>
 <div class="glass pad gap row"><div style="flex:1 1 320px"><h2>This happens in real projects</h2><p class="gs">I once started from a helpdesk inbox like this one. The training I built from it cut queries on the topic by 40%.</p></div><div class="row"><a class="btn pri" href="index.html#helpdesk">Read that case study</a><a class="btn" href="index.html#contact">Get in touch</a></div></div>`,
 init(){const t=k=>{clearTimeout(gz);({j:judge,g:gaze,r:replay})[k]()};t('j');$$('[name=tab]').forEach(i=>i.onchange=()=>t(i.value))},ready:()=>''}];

const pushView=()=>{const c=S.rec.what==='course';return `<h1 tabindex="-1">Helen replies</h1><div class="msgs gap" style="max-width:720px"><div class="msg glass"><b><i class="orb" style="font-style:normal">H</i><span style="color:inherit;font-weight:650">Helen Marsh</span><span>2 minutes later</span></b><p>${c?'Perfect, thank you. That’s what I asked for. I’m about to confirm it with the board. You’re certain training is the cause?':'I hear you, but the board has been promised a course. I can’t go back with a change to one label. Can you just build it?'}</p></div><div class="msg glass float"><b><i class="orb hot" style="font-style:normal">3</i><span style="color:inherit;font-weight:650">The three directors are copied in</span></b><p>${c?'“Great news.” “Finally.”':'“With Helen on this.” “How hard can a course be?”'}</p></div></div><div class="gap" style="max-width:720px">${radios('push','How do you answer?',c?D.pushc:D.push,S.push,S.max>5)}</div>`};

/* ================= evidence pop-ups ================= */
const E={
tickets:{html:`<div class="row"><p>Each dot is one ticket. Move through the weeks, then split them by question.</p></div><div class="row gs">${FX.seg('tk','Show',[['all','All tickets'],['q','Split by question']],'all')}<div class="key" id="tkk"></div></div><div id="tkc" class="gs"></div><label for="wk"><b>Week <span id="wkn">3</span></b></label><input type="range" id="wk" min="1" max="10" value="3"><p class="read" id="tkr" aria-live="polite"></p><details class="alt"><summary>Show as a table</summary><div class="scroll"><table class="dt"><tr><th scope="col">Week</th><th scope="col">Question 4</th><th scope="col">All others</th><th scope="col">Total</th></tr>${D.weeks.map((w,i)=>`<tr><th scope="row">${i+1}${i===5?' (form updated)':''}</th><td>${w[0]}</td><td>${w[1]}</td><td>${w[0]+w[1]}</td></tr>`).join('')}</table></div></details>`,
 init(d){const r=$('#wk',d),c=$('#tkc',d);const f=()=>{const n=+r.value,q=$('[name=tk]:checked',d).value==='q',W=Math.max(280,c.clientWidth),H=316,cw=(W-20)/10,g=11;$('#wkn',d).textContent=n;
   const w=D.weeks[n-1];$('#tkk',d).innerHTML=q?'<span><i class="k4"></i>Question 4</span><span><i class="ko"></i>All other questions</span>':'<span><i class="ka"></i>All tickets</span>';
   c.innerHTML=`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dot plot of tickets per week, weeks 1 to ${n}. The table below has every number."><line x1="6" x2="${W-6}" y1="290" y2="290" stroke="var(--soft)"/>${n>5?`<line x1="${10+cw*5}" x2="${10+cw*5}" y1="8" y2="290" stroke="var(--ink)" stroke-dasharray="4 4"/><text x="${2+cw*5}" y="18" text-anchor="end">Form updated</text>`:''}${D.weeks.map((w,i)=>{const x=10+cw*i+cw/2,t=w[0]+w[1];return `<text x="${x}" y="310" text-anchor="middle">${i+1}</text>`+(i<n?Array.from({length:t},(_,j)=>{const y=283-j*g,k=j>=w[1];return q?(k?`<circle class="dot4" cx="${x}" cy="${y}" r="4.6"/>`:`<circle class="doto" cx="${x}" cy="${y}" r="3.4"/>`):`<circle class="dota" cx="${x}" cy="${y}" r="4.4"/>`}).join('')+(i===n-1?`<text class="val" x="${x}" y="${283-t*g+2}" text-anchor="middle">${t}</text>`:''):'')}).join('')}</svg>`;
   $('#tkr',d).textContent=q?`Week ${n}: ${w[0]} about question 4, ${w[1]} about everything else.`:`Week ${n}: ${w[0]+w[1]} tickets.`};
  r.addEventListener('input',f);$$('[name=tk]',d).forEach(i=>i.onchange=f);f()}},
form:{html:`<p>This is one supplier’s form. Look closely with the magnifier, then mark the place where you think people get stuck.</p><div class="row gs">${FX.seg('fm','Version',[['b','Last year'],['a','This year']],'a')}</div><div class="gs"><figure class="mag" id="fmag"></figure></div><p class="read gs" id="mkd" aria-live="polite">Nothing marked yet.</p><details class="alt"><summary>Choose from a list instead</summary><div class="pickl" role="radiogroup" aria-label="Where do people get stuck?">${D.fields.map(f=>`<label><input type="radio" name="mk" value="${f[0]}">${f[1]||'4. Site reference'}</label>`).join('')}</div></details>`,
 need:()=>S.mark?'':'Mark a place on this year’s form.',
 init(d){const g=$('#fmag',d);let v='a';const name=k=>k==='q4'?'question 4, Site reference':'question '+k[1]+', '+D.fields.find(f=>f[0]===k)[1].slice(3);
  const mk=k=>{const was=S.mark;S.mark=k;save();place();$('#mkd',d).textContent=`Marked: ${name(k)}.`;const r=$(`[name=mk][value=${k}]`,d);if(r)r.checked=true;d.dispatchEvent(new Event('need'));if(was&&was!==k)FX.toast('Mark moved',()=>mk(was))};
  let cur=g;const build=()=>{const n=cur.cloneNode(false);cur.replaceWith(n);cur=n;n.innerHTML=mock(v==='b');
   FX.magnify(n,{zoom:1.8,label:(v==='b'?'Last year’s':'This year’s')+' supplier form',onPick:v==='b'?null:(x,y)=>{const o=n.getBoundingClientRect(),py=o.top+y*o.height;const k=D.fields.map(f=>{const b=$('.mock .'+f[0],n).getBoundingClientRect();return[Math.abs((b.top+b.bottom)/2-py),f[0]]}).sort((a,b)=>a[0]-b[0])[0][1];mk(k)}});place()};
  const place=()=>{$('.mark',cur)?.remove();if(!S.mark||v==='b')return;const b=$('.mock .'+S.mark+' .in2',cur).getBoundingClientRect(),o=cur.getBoundingClientRect(),m=document.createElement('i');m.className='mark';m.style.left=(b.left-o.left+b.width*.12)/o.width*100+'%';m.style.top=(b.top-o.top+b.height/2)/o.height*100+'%';cur.append(m)};
  $$('[name=fm]',d).forEach(i=>i.onchange=()=>{v=i.value;build();FX.say(v==='b'?'Last year. Question 4 reads: Site code, on your certificate.':'This year. Question 4 reads: Site reference. The answer shows invalid entry.')});
  $$('[name=mk]',d).forEach(i=>i.onchange=()=>mk(i.value));build();if(S.mark)mk(S.mark)}},
voice:{html:`<div class="player"><button class="play orb hot" id="pl" type="button" aria-label="Play voicemail">▶</button><div class="wave">${D.voice.peaks.map(p=>`<i style="height:${Math.max(6,p*100)}%"></i>`).join('')}<input type="range" id="sk" min="0" max="${D.voice.dur}" step="0.5" value="0" aria-label="Position in voicemail, seconds"></div></div><p class="capt" id="cp">Press play to hear the message.</p><p class="sm soft">AI-generated voice, ${Math.round(D.voice.dur)} seconds.</p><details class="alt"><summary>Read the transcript</summary><p>${D.voice.cues.map(c=>c[2]).join(' ')}</p></details>`,
 init(d){const a=new Audio('audio/voicemail.mp3'),b=$('#pl',d),bars=$$('.wave i',d),s=$('#sk',d);a.preload='auto';d._a=a;let raf;
  const paint=()=>{const p=a.currentTime/D.voice.dur;bars.forEach((x,i)=>x.classList.toggle('p',i/bars.length<p));s.value=a.currentTime;const c=D.voice.cues.filter(c=>c[0]<=a.currentTime+.05).pop();const t=c?c[2]:'';if(t&&$('#cp',d).textContent!==t)$('#cp',d).textContent=t};
  const loop=()=>{paint();if(!a.paused)raf=requestAnimationFrame(loop)};
  const lab=()=>{b.textContent=a.paused?'▶':'❚❚';b.setAttribute('aria-label',(a.paused?'Play':'Pause')+' voicemail')};
  b.onclick=()=>a.paused?a.play().catch(()=>$('#cp',d).textContent='The audio couldn’t play here. The transcript has every word.'):a.pause();
  a.onplay=()=>{lab();loop()};a.onpause=lab;a.onended=()=>{lab();paint()};s.oninput=()=>{a.currentTime=+s.value;paint()};}},
talk:{html:`<div class="quotes">${D.calls.map(c=>`<figure><blockquote style="margin:0">“${c[1]}”</blockquote><figcaption>${c[0]}</figcaption></figure>`).join('')}</div>`},
done:{html:`<div class="rings"><div><span class="ring" style="--v:94">94%</span>of suppliers finished last year’s course</div><div><span class="ring" style="--v:88">88%</span>average score on its quiz</div></div><p class="read gap">The course has a section on question 4. It calls it “Site code (on your certificate)”.</p>`},
sat:{html:`<p class="big">4.2 / 5</p><p class="gs">Average supplier satisfaction with the platform, from the survey sent out last January. The year before it was 4.1.</p>`},
bench:{html:bars([['Platform A',35,'','35 min'],['Platform B',50,'','50 min'],['Platform C',60,'','60 min']],60)+'<p class="gs">Length of the supplier course at three similar platforms.</p>'}};

const openEv=k=>{const s=D.src[k],e=E[k];let v=S.lean[k]||null;
 const close=FX.openPop('evp',s.t,e.html+`<div class="task"><p class="lg">Is this a training problem?</p>${FX.seg('ln','Is this a training problem?',D.lean,v,'fill')}<div class="row gs"><p class="soft" id="ln2" aria-live="polite"></p><button class="btn pri" id="lns" type="button">Save and close</button></div></div>`,
  ()=>$(`#files [data-k=${k}]`),d=>{const g=()=>{const m=e.need?.()||(v?'':'Answer to continue.');$('#ln2',d).textContent=m;$('#lns',d).setAttribute('aria-disabled',!!m);return m};d.addEventListener('need',g);
   $$('[name=ln]',d).forEach(i=>i.onchange=()=>{v=+i.value;g()});
   $('#lns',d).onclick=()=>{const m=g();if(m)return FX.say(m);S.lean[k]=v;if(!S.seen.includes(k))S.seen.push(k);save();close()};
   e.init?.(d);g()},()=>{const d=$('#evp');d._a?.pause();d._a=null;V[2].draw();gate()})};

/* ================= claims board ================= */
const board=()=>{const b=$('#board'),svg=$('svg',b);let sel=null;
 const pt=(n,side)=>{const r=n.getBoundingClientRect(),o=b.getBoundingClientRect();return[(side==='l'?r.right:r.left)-o.left,r.top+r.height/2-o.top]};
 const curve=(p,q)=>{const m=Math.max(30,(q[0]-p[0])/2);return `M${p}C${p[0]+m},${p[1]} ${q[0]-m},${q[1]} ${q}`};
 const draw=tmp=>{svg.innerHTML=Object.entries(S.links).map(([e,c])=>{const a=$(`[data-e=${e}]`,b),z=$(`[data-c=${c}]`,b);return a&&z?`<path class="${S.checked?(D.src[e].claim===c?'ok':'no'):''}" d="${curve(pt(a,'l'),pt(z,'r'))}"/>`:''}).join('')+(tmp?`<path class="tmp" d="${curve(...tmp)}"/>`:'');
  $$('[data-e]',b).forEach(n=>{const c=S.links[n.dataset.e];n.setAttribute('aria-pressed',sel===n.dataset.e);$('small',n).innerHTML=c?`Connected<span class="vh"> to ${D.claims[c]}</span>`:'Not connected'});
  $$('[data-c]',b).forEach(n=>{const k=S.buy.filter(e=>S.links[e]===n.dataset.c);$('small',n).textContent=k.map(e=>D.src[e].t).join(', ')})};
 const link=(e,c)=>{const was={...S.links},wc=S.checked;S.links={...was,[e]:c};S.checked=false;sel=null;save();draw();fb();gate();
  FX.toast(`${D.src[e].t} connected`,()=>{S.links=was;S.checked=wc;save();if(S.step===3){draw();fb();gate()}})};
 const fb=()=>{const f=$('#fb');if(!S.checked){f.innerHTML='';return}const all=S.buy.every(e=>S.links[e]===D.src[e].claim);
  f.innerHTML=`<div class="glass pad"><p><b>${all?'Every connection holds.':'Some of these don’t hold. Move them if you like.'}</b></p><ul class="fb gs">${S.buy.map(e=>{const ok=S.links[e]===D.src[e].claim;return `<li class="${ok?'':'no'}"><b aria-hidden="true">${ok?'✓':'✕'}</b><span><b>${D.src[e].t}:</b> ${D.src[e].claim==='none'?(ok?'right, it tests none of them.':'it tests none of the claims.'):ok?'yes.':`it tests ${D.claims[D.src[e].claim]}`} ${D.src[e].why}</span></li>`}).join('')}${['whole','skill','same'].filter(c=>!S.buy.some(e=>D.src[e].claim===c)).map(c=>`<li class="no"><b aria-hidden="true">?</b><span><b>Untested:</b> ${D.claims[c]} Nothing you chose checks this, so you’re taking Helen’s word for it.</span></li>`).join('')}</ul></div>`};
 let drag=null;
 b.onpointerdown=e=>{const n=e.target.closest('[data-e]');if(n&&e.button===0)drag={n,x:e.clientX,y:e.clientY,on:false}};
 const over=e=>document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.matches?.('[data-c]'));
 b.onpointermove=e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.on=true;drag.n.setPointerCapture(e.pointerId)}
  if(drag.on){const o=b.getBoundingClientRect(),t=over(e);$$('[data-c]',b).forEach(n=>n.classList.toggle('over',n===t));draw([pt(drag.n,'l'),[e.clientX-o.left,e.clientY-o.top]])}};
 let skip=false;
 b.onpointerup=e=>{if(!drag)return;const g=drag;drag=null;if(!g.on)return;skip=true;setTimeout(()=>skip=false);const t=over(e);$$('.over',b).forEach(n=>n.classList.remove('over'));t?link(g.n.dataset.e,t.dataset.c):draw()};
 b.onpointercancel=()=>{drag=null;draw()};
 b.onclick=e=>{if(skip)return;const n=e.target.closest('.node');if(!n)return;if(n.dataset.e){sel=sel===n.dataset.e?null:n.dataset.e;draw();FX.say(sel?`${D.src[sel].t} selected. Now choose a claim.`:'Selection cleared')}else if(sel)link(sel,n.dataset.c);else FX.say('Select a piece of evidence first.')};
 $('#check').onclick=()=>{const m=S.buy.length-Object.keys(S.links).length;if(m)return FX.toast(`${m} still to connect`);S.checked=true;save();draw();fb();gate()};
 new ResizeObserver(()=>b.isConnected&&draw()).observe(b);draw();fb()};

/* ================= debrief ================= */
let gz=0;const tab=()=>$('#tab');
const judge=()=>{let m=3;const rows=S.seen.map(k=>{m=Math.max(m,D.src[k].lean||m);return[D.src[k].t,S.lean[k],m]}),W=Math.max(300,Math.min(940,tab().clientWidth-56)),H=270,x=i=>rows.length<2?W/2:90+i*(W-130)/(rows.length-1),y=v=>18+(v-1)*50;
 const hit=S.hunch==='form',good=['label','both'].includes(final());
 tab().innerHTML=`<div class="two"><div class="glass pad"><h2>Before the evidence</h2><p class="gs">“${pick(D.hunches,S.hunch)}”. ${pick(D.conf,S.c0)}.</p><p class="gs">${hit?(S.c0>3?'You were right, and sure of it. Nothing had shown you that yet, though. The same confidence on another day would have been a guess.':'You were right, and careful about how much you knew.'):(S.c0>3?'It didn’t hold up, and you were sure. That’s the gap a day of evidence is for.':'It didn’t hold up, but you knew it might not. That’s a good place to start from.')}</p></div>
 <div class="glass pad"><h2>After the evidence</h2><p class="gs">“${pick(D.fix,final())}”. ${pick(D.conf,S.c1)}.</p><p class="gs">${S.push==='back'?'You recommended the course, then stopped when Helen asked if you were certain. That pause was the best decision you made here.':S.push==='give'&&good===false&&S.rec.what!=='course'?'Then you gave way. The evidence hadn’t changed, only the number of people disagreeing with it.':good?(S.c1>3?'Right, and this time your confidence had something under it.':'Right, but you undersold it. Your evidence was stronger than you gave it credit for.'):(S.c1>3?'You were sure of a fix the evidence didn’t support. Check which source you leaned on.':'You had doubts. They were pointing at something.')}</p></div></div>
 <div class="glass pad gs"><h2>Is this a training problem?</h2><div class="row gs"><p class="soft">Your answer after each source, next to a designer’s.</p><div class="key"><span><i class="k4"></i>You</span><span><i class="ko" style="border-radius:2px"></i>A designer</span></div></div>
 <svg class="ch gs" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your answers and a designer’s after each source. The table below has every value."><g>${D.lean.map(l=>`<line x1="80" x2="${W}" y1="${y(l[0])}" y2="${y(l[0])}" stroke="var(--line)"/><text x="0" y="${y(l[0])+4}">${l[0]===2?'Probably':l[0]===4?'Prob. not':l[1]}</text>`).join('')}</g>
 <polyline fill="none" stroke="var(--d2)" stroke-width="2" stroke-dasharray="6 5" points="${rows.map((r,i)=>[x(i),y(r[2])]).join(' ')}"/><polyline fill="none" stroke="var(--d1)" stroke-width="2" points="${rows.map((r,i)=>[x(i),y(r[1])]).join(' ')}"/>
 ${rows.map((r,i)=>`<rect x="${x(i)-8}" y="${y(r[2])-8}" width="16" height="16" rx="2" fill="var(--panel)" stroke="var(--d2)" stroke-width="3"/><circle cx="${x(i)}" cy="${y(r[1])}" r="5" fill="var(--d1)"/><text x="${x(i)}" y="${H-14}" text-anchor="middle">${W<560?i+1:r[0].replace('A supplier v','V').replace('Last year’s c','C').replace('Platform s','S').replace('What other platforms do','Other platforms').replace(' scores','').replace(' results','')}</text>`).join('')}</svg>
 <details class="alt"${W<560?' open':''}><summary>Show as a table</summary><div class="scroll"><table class="dt"><tr><th scope="col">Source</th><th scope="col">You</th><th scope="col">A designer</th></tr>${rows.map((r,i)=>`<tr><th scope="row">${i+1}. ${r[0]}</th><td>${pick(D.lean,r[1])}</td><td>${pick(D.lean,r[2])}</td></tr>`).join('')}</table></div></details></div>`};

const gaze=()=>{tab().innerHTML=`<div class="glass pad"><h2>Five places to look, in order</h2><p class="soft gs">A worked example of how to read this screen, written for this case. It isn’t eye-tracking data.${S.mark?` You marked question ${S.mark[1]}.`:' You didn’t choose the form as evidence, so this is your first look at it.'}</p><div class="gz gs" id="gz">${mock()}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline/></svg><div class="shade"></div></div><p class="read gs" id="gc" aria-live="polite" style="min-height:76px"></p><div class="row gs" style="justify-content:start"><button class="btn pri" id="gp" type="button">Play the path</button><button class="btn" id="gb" type="button">Previous</button><button class="btn" id="gn" type="button">Next</button></div></div>`;
 const g=$('#gz'),o=g.getBoundingClientRect(),P=D.gaze.map((p,i)=>{const b=$(p[2],g).getBoundingClientRect();return[(b.left-o.left+[112,150,188,b.width*.9,190][i])/o.width*100,((i===3?b.top+10:b.top+b.height/2)-o.top)/o.height*100,(b.left-o.left+(i===3?b.width*.75:62))/o.width*100]});
 P.forEach((p,i)=>g.insertAdjacentHTML('beforeend',`<span class="pt orb hot fut" style="left:${p[0]}%;top:${p[1]}%">${i+1}</span>`));let at=0;
 const go=i=>{at=i;$$('.pt',g).forEach((n,j)=>n.classList.toggle('fut',j>i));$('polyline',g).setAttribute('points',P.slice(0,i+1).map(p=>p[0]+','+p[1]).join(' '));const s=$('.shade',g);s.style.setProperty('--gx',P[i][2]+'%');s.style.setProperty('--gy',P[i][1]+'%');$('#gc').innerHTML=`<b>${i+1}. ${D.gaze[i][0]}.</b> ${D.gaze[i][1]}`;$('#gb').setAttribute('aria-disabled',i===0);$('#gn').setAttribute('aria-disabled',i===4)};
 const stop=()=>{clearTimeout(gz);gz=0;$('#gp')&&($('#gp').textContent='Play the path')};
 const run=i=>{go(i);gz=i<4?setTimeout(()=>$('#gz')&&run(i+1),4600):(stop(),0)};
 $('#gp').onclick=()=>{if(gz)return stop();$('#gp').textContent='Pause';run(at===4?0:at)};$('#gn').onclick=()=>{stop();if(at<4)go(at+1)};$('#gb').onclick=()=>{stop();if(at>0)go(at-1)};go(0)};

const replay=()=>{const best=S.buy.filter(k=>D.src[k].claim!=='none').length,ok=S.buy.filter(k=>S.links[k]===D.src[k].claim).length;
 tab().innerHTML=`<div class="glass pad"><h2>Your decisions</h2><p class="soft gs">Go back to any of them and choose differently. Everything after that point is cleared.</p><ul class="rp gs">${[[0,'Hunch',`“${pick(D.hunches,S.hunch)}”, ${pick(D.conf,S.c0).toLowerCase()}`],[1,'Budget',`${S.buy.map(k=>D.src[k].t).join(', ')}. ${best} of ${S.buy.length} tested a claim.`],[3,'Claims',`${ok} of ${S.buy.length} connections held.`],[5,'Recommendation',`${pick(D.fix,S.rec.what)}, for ${pick(D.who,S.rec.who)}. Checking ${pick(D.how,S.rec.how)} ${pick(D.when,S.rec.when)}.`],[5.5,'Pressure',pick([...D.push,...D.pushc],S.push)]].map(r=>`<li><span><b>${r[1]}</b><small>${r[2]}</small></span><button class="btn" type="button" data-w="${r[0]}">Go back<span class="vh"> to ${r[1].toLowerCase()}</span></button></li>`).join('')}</ul></div>`;
 tab().onclick=e=>{const b=e.target.closest('[data-w]');if(b)rewind(+b.dataset.w)}};
const rewind=w=>{const was=JSON.stringify(S),f=fresh(),keep=w===0?[]:w===1?['hunch','c0']:w===3?['hunch','c0','buy','seen','lean','mark']:['hunch','c0','buy','seen','lean','mark','links','checked','cf','cfLock','len','sup',...(w===5.5?['rec','ev','c1','sent']:[])];
 const n=f;keep.forEach(k=>n[k]=S[k]);n.step=n.max=Math.floor(w);S=n;V[6].fired=0;save();show(true);FX.toast(w?'Went back':'Started again',()=>{S=JSON.parse(was);save();show(true)})};

/* ================= frame ================= */
const gate=()=>{const m=V[S.step].ready();why.textContent=m;next.setAttribute('aria-disabled',!!m);next.textContent=V[S.step].cta||'';next.hidden=S.step===7;prev.hidden=S.step===0;return m};
const steps=()=>{$('#steps').innerHTML=D.steps.map((s,i)=>`<li class="${i===S.step?'now':i>S.max?'todo':''}"><button type="button" data-s="${i}" ${i>S.max?'disabled':''} ${i===S.step?'aria-current="step"':''}><span class="orb ${i<=S.step?'hot':''}" aria-hidden="true">${i<S.max&&i!==S.step?'✓':i+1}</span><b>${s}<span class="of">, ${i+1} of ${D.steps.length}</span></b></button></li>`).join('')};
const show=focus=>{clearTimeout(gz);FX.hush();const v=V[S.step];(focus?FX.morph:f=>f())(()=>{steps();stage.innerHTML=v.html()+(S.step||S.max?`<p class="gap"><button class="btn" id="again" type="button">Start again</button></p>`:'');FX.segInit(stage);FX.ranges(stage);v.init?.();gate();$('#again')&&($('#again').onclick=()=>rewind(0));if(focus){scrollTo(0,0);$('h1',stage).focus({preventScroll:true})}});document.title=`${v.h} | Aagam Jain`;if(focus)FX.say(`Step ${S.step+1} of ${D.steps.length}: ${D.steps[S.step]}`)};
next.onclick=()=>{const m=gate();if(m){FX.say(m);why.animate?.([{translate:'0'},{translate:'6px'},{translate:'-6px'},{translate:'0'}],FX.still()?0:220);return}
 if(S.step===5&&!S.sent){S.sent=true;save();return show(true)}
 S.step++;S.max=Math.max(S.max,S.step);save();show(true)};
prev.onclick=()=>{if(S.step===5&&S.sent&&S.max<6){S.sent=false;S.push=null}else S.step--;save();show(true)};
$('#steps').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&+b.dataset.s!==S.step){S.step=+b.dataset.s;save();show(true)}};
FX.menu($('#disp'),['rm','rt']);FX.refract($('#pill'),{bezel:22,scale:-40,blur:9});
const resumed=S.step>0;show(false);if(resumed)FX.toast('Picked up where you left off');
}
