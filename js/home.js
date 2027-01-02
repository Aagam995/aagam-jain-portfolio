/* Draws the portfolio from js/content.js and runs its interactions. */
{
const {$,$$}=FX,go=t=>`<span class="more">${t} <i aria-hidden="true">→</i></span>`;

/* ---- proof ---- */
$('#proof').innerHTML=proof.map(p=>`<a class="pf glass lit tilt rv" href="#${p.h}"><span class="n">${p.n}</span><span class="pb" aria-hidden="true"><i style="width:${p.b[0]}%"></i><i class="o" style="width:${p.b[1]}%"></i></span><span class="l">${p.l}</span></a>`).join('');

/* ---- pipeline: lane filter, station select, guided walk ---- */
const track=$('#track'),cap=$('#pcap'),walk=$('#walk');
$('#lanes').innerHTML=FX.seg('lane','Show',[['all','Both'],['me','What I own'],['ai','What I’ve automated']],'all');
const hue=['#ff6f95','#e07ad0','#b487f5','#8794ff','#5aa9ff','#45b8ff'];
track.innerHTML=stations.map((s,i)=>`<div class="stn" style="--h:${hue[i]}"><button type="button" data-i="${i}" aria-pressed="false"><svg viewBox="0 0 200 100" aria-hidden="true"><defs><linearGradient id="lg${i}" gradientUnits="userSpaceOnUse" x1="0" x2="200" y1="0" y2="0"><stop stop-color="${hue[i]}"/><stop offset="1" stop-color="${hue[i+1]}"/></linearGradient></defs><path class="ln" pathLength="1" stroke="url(#lg${i})" d="${scenes[i][0]}"/><g class="ac">${scenes[i][1]}</g></svg><h3>${s.n}</h3></button><p class="lane me"><small>I own</small>${s.me}</p><p class="lane ai"><small>Automated</small>${s.ai}</p></div>`).join('');
$('#lanes').addEventListener('change',e=>track.dataset.lane=e.target.value);
const stns=$$('.stn',track);let at=-1,timer=0;
const LOOP='<b>Then round again.</b> What I measure at the end picks the next gap to find.';
const stand=(i,spot)=>{at=i;stns.forEach((s,j)=>{s.classList.toggle('on',i===j);$('button',s).setAttribute('aria-pressed',i===j)});track.classList.toggle('spot',!!spot&&i>=0);
 const s=stations[i];cap.innerHTML=s?`<b>${s.n}.</b> See it in a real project: <a href="#${s.k}">${C[s.k].title}</a>`:LOOP};
const halt=(clear)=>{clearTimeout(timer);timer=0;walk.textContent='Walk me through it';track.classList.remove('spot');if(clear)stand(-1)};
const step=i=>{if(i>=stns.length){halt(true);return}
 stand(i,true);if(innerWidth<860)stns[i].scrollIntoView({block:'center',behavior:FX.still()?'auto':'smooth'});timer=setTimeout(step,4200,i+1)};
walk.onclick=()=>{if(timer)return halt();walk.textContent='Stop the walk';step(0)};
track.onclick=e=>{const b=e.target.closest('button');if(b){halt();stand(+b.dataset.i===at?-1:+b.dataset.i)}};

/* ---- cards ---- */
$('#flag').innerHTML=order.filter(k=>C[k].flag).map(k=>{const c=C[k];return `<a class="fc glass lit rv" data-k="${k}" href="#${k}"><div class="tags">${c.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div><h3>${c.title}</h3><p class="o">${c.out}</p>${c.mini}<p class="c">${c.miniCap}</p>${go('Read the case study')}</a>`}).join('');
$('#lv').innerHTML=order.filter(k=>C[k].live).map(k=>{const c=C[k];return `<article class="lc${c.wide?' wide':''} glass lit rv" data-k="${k}"><img src="img/${c.cover||c.img[0]}.webp" alt="" loading="lazy" width="1280" height="720"><div class="t"><h3><a href="#${k}">${c.title}</a></h3><p>${c.out}</p></div><div class="act"><button class="btn" type="button" data-q="${k}" aria-haspopup="dialog">Quick look<span class="vh"> at ${c.title}</span></button><a class="btn" href="${c.live}" target="_blank" rel="noopener">Open live ↗<span class="vh"> ${c.title}, new tab</span></a></div></article>`}).join('');
$('#more2').innerHTML='<h3>Also delivered</h3>'+[['pathway','55<small>countries</small>','Audit readiness pathway','~1,200 learners in auditor training, rated 4.8 / 5'],['localisation','3<small>languages</small>','Courses in three languages','Spanish, Chinese and Japanese, on a small budget'],['onboarding','10<small>slides</small>','Supplier questionnaire onboarding','A new questionnaire, explained through the one learners know']].map(r=>`<a class="mi" href="#${r[0]}"><span class="k">${r[1]}</span><b>${r[2]} →</b><span>${r[3]}</span></a>`).join('');

/* quick look: card grows into a pop-up with a magnifier */
$('#lv').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const k=b.dataset.q,c=C[k];
 const short=['Screen one','Screen two','Screen three'].slice(0,c.img.length);
 const close=FX.openPop('quick',c.title,`<div class="quick"><figure class="mag"><img src="img/${c.img[0]}.webp" alt="${c.caps[0]}" width="1280" height="720"></figure><div class="row"><p class="cap">${c.caps[0]}</p>${FX.seg('qs','Screenshot',short.map((s,i)=>[i,s]),0)}</div><p>${c.sum}</p><div class="row" style="justify-content:start"><a class="btn pri" href="${c.live}" target="_blank" rel="noopener">Open the live build ↗</a><a class="btn" data-full href="#${k}">Read the write-up</a></div></div>`,()=>$(`.lc[data-k="${k}"]`),d=>{
  const im=$('.mag img',d),m=FX.magnify($('.mag',d),{label:'Screenshot of '+c.title});
  $('.seg',d).addEventListener('change',e=>{const i=+e.target.value;im.src=`img/${c.img[i]}.webp`;im.alt=c.caps[i];$('.cap',d).textContent=c.caps[i];m.fill();FX.say(c.caps[i])});
  $('[data-full]',d).onclick=()=>d.close()});});

/* teaser art */
$('#wv').innerHTML=[4,9,6,8,5,7,3,8,10,6,7,4,9,7,5,8,4,6].map((h,i)=>`<i style="height:${h*10}%;animation-delay:-${i*.17}s"></i>`).join('');
$('#dp').innerHTML=[[1,4],[0,4],[1,3],[1,4],[0,4],[3,3],[5,4],[4,3],[5,3],[5,3]].map(w=>`<span>${'<i></i>'.repeat(w[0])}${'<i class="r"></i>'.repeat(w[1])}</span>`).join('');

/* ---- case study extras ---- */
const table=(h,rows)=>`<details class="alt"><summary>Show as a table</summary><div class="scroll"><table class="dt"><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td>${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</table></div></details>`;
const extra={
 helpdesk:{after:()=>table(['Quarter','Queries, indexed'],[['Before launch','100'],['After launch','60']])},
 explainer:{after:()=>table(['Version','Production days','Status'],[['By hand, Vyond','11 to 13','Estimate'],['New workflow, first video','6','Actual'],['New workflow, next video','About 4','Projected']]),
  fig:`<div class="fig2 glass"><h2>What would that save in a year?</h2><p class="cap">A projection you can change. It uses the figures above: 11 to 13 days by hand, 6 for the first video, then about 4 for each one after.</p><div class="wi"><div><label for="vids">Explainers a year: <span id="vn"></span></label><input type="range" id="vids" min="1" max="20" value="6"></div><div aria-live="polite"><output id="vd" for="vids"></output><p id="vt"></p></div></div></div>`,
  run(){const r=$('#vids'),f=()=>{const n=+r.value,w=6+4*(n-1);$('#vn').textContent=n;$('#vd').textContent=`${11*n-w} to ${13*n-w} days`;$('#vt').textContent=`given back: ${11*n} to ${13*n} days by hand, against about ${w} with the new workflow.`};r.addEventListener('input',f);f()}},
 'lx-review':{figh:()=>`<div style="margin-bottom:16px">${FX.seg('ba','Compare rounds',[['0','First review'],['1','After two days of fixes']],'0')}</div>`+bars([['Learner score',62.5,'62.5'],['Access. checks',25,'25%']]),
  after:()=>table(['Measure','First review','After fixes'],[['Learner experience score, out of 100','62.5 (D)','90 (A)'],['Accessibility checks passed','25%','67%']]),
  run(){const v=[[[62.5,'62.5'],[25,'25%']],[[90,'90'],[67,'67%']]];$('[name=ba]').closest('fieldset').addEventListener('change',e=>{const on=+e.target.value;$$('.fig2 .br',cw).forEach((b,i)=>{const x=v[on][i];$('i',b).style.width=x[0]+'%';$('i',b).classList.toggle('o',!!on);$('.v',b).textContent=x[1]});FX.say(`Learner score ${v[on][0][1]}, accessibility checks ${v[on][1][1]}`)})}}};

const cw=$('#cw'),home=$('#home'),art=$('#case');
const render=k=>{const c=C[k],x=extra[k]||{},nk=order[(order.indexOf(k)+1)%order.length];
 const list=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 cw.innerHTML=`<a class="back" href="#work">← All work</a>
 <div class="ch glass"><div><div class="tags">${c.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div><h1 tabindex="-1">${c.title}</h1><p class="o">${c.out}</p><p class="s">${c.sum}</p>${c.live?`<div class="ctas"><a class="btn pri" href="${c.live}" target="_blank" rel="noopener">Open the live build ↗</a></div>`:''}</div>
 <div class="facts">${c.facts.map(f=>`<div><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}</div></div>
 ${c.metrics?`<div class="ms">${c.metrics.map(m=>`<div class="m glass"><span class="n${m[0].length>10?' sm':''}">${m[0]}</span><span class="l">${m[1]}</span>${['u','pr','p','v'].includes(m[2])?`<span>${badge(m[2])}</span>`:''}</div>`).join('')}</div>`:''}
 ${c.fig?`<div class="fig2 glass"><h2>${c.fig.t}</h2><p class="cap">${c.fig.c}</p>${(x.figh||c.fig.h)()}${x.after?x.after():''}</div>`:''}${x.fig||''}
 ${c.flow?`<div class="fig2 glass"><h2>How it runs</h2><p class="cap">Highlighted steps are sped up with AI; every step ends with my decision or an expert's sign-off.</p><div class="flow" style="--c:${c.flow.length}">${c.flow.map(f=>`<div class="${f[2]?'a':''}"><b>${f[0]}</b>${f[1]}</div>`).join('')}</div></div>`:''}
 <div class="cols">${c.cols.map(b=>`<div class="blk"><h2>${b[0]}</h2>${b[1].length>1?list(b[1]):`<p>${b[1][0]}</p>`}</div>`).join('')}</div>
 ${c.dec?`<div class="dec">${c.dec.map(d=>`<div><b>${d[0]}</b><p>${d[1]}</p></div>`).join('')}</div>`:''}
 ${c.img?`<div class="shots">${c.img.map((im,j)=>`<figure class="sf"><div class="mag"><img src="img/${im}.webp" alt="${c.caps[j]}" loading="lazy" width="1280" height="720"></div><figcaption>${c.caps[j]}</figcaption></figure>`).join('')}</div><p class="fine">${c.fict}${c.own?'':' Content adapted for this portfolio.'}</p>`:''}
 ${!c.img&&!c.live?`<p class="fine">In-house work for a global membership organisation. Names and people are anonymised.</p>`:''}
 <div class="nx"><a class="btn" href="#work">← All work</a><a class="btn" href="#${nk}">Next: ${C[nk].title} →</a></div>`;
 FX.segInit(cw);FX.ranges(cw);x.run?.();$$('.mag',cw).forEach((m,i)=>FX.magnify(m,{label:'Screenshot: '+c.caps[i]}))};

/* ---- routing, with the card growing into its case study and back ---- */
const focusTo=el=>{if(!el)return;if(!el.matches('a,button'))el.tabIndex=-1;el.focus({preventScroll:true})};
let open=null;
const jump=(el,o)=>{const h=document.documentElement;h.style.scrollBehavior='auto';el.scrollIntoView(o);h.style.scrollBehavior=''};
const card=k=>$(`#flag [data-k="${k}"],#lv [data-k="${k}"]`);
const route=e=>{const h=decodeURIComponent(location.hash.slice(1));
 if(C[h]){const from=!open&&e?card(h):null;halt(true);
  const swap=()=>{render(h);home.hidden=true;art.hidden=false;window.scrollTo(0,0);open=h;document.title=C[h].title+' · Aagam Jain';if(e)focusTo($('h1',cw))};
  e?FX.morph(swap,from,()=>$('.ch',cw),'case'):swap();mark(null)}
 else{const was=open,el=h&&document.getElementById(h);
  if(was){const c=h==='work'?card(was):null;
   FX.morph(()=>{home.hidden=false;art.hidden=true;open=null;$$('.rv',home).forEach(r=>r.classList.remove('rv'));document.title='Aagam Jain | AI learning experience designer';
    if(c){jump(c,{block:'center'});focusTo(c.matches('a')?c:$('h3 a',c))}else if(el){jump(el);focusTo(el)}else window.scrollTo(0,0)},$('.ch',cw),()=>c,'case')}
  else if(el)el.scrollIntoView({behavior:e&&!FX.still()?'smooth':'auto'})}};

/* ---- navigation thumb follows the section in view ---- */
const nav=$('#nav'),links=$$('a',nav);let cur=null;
const mark=a=>{cur=a;links.forEach(l=>l===a?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));FX.slide(nav,a);
 if(a&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:a.offsetLeft-40,behavior:FX.still()?'auto':'smooth'})};
const secs=links.map(l=>$(l.getAttribute('href')));
const spy=()=>{if(open)return;const y=innerHeight*.42;let a=null;secs.map((s,i)=>[s.getBoundingClientRect().top,links[i]]).sort((p,q)=>p[0]-q[0]).forEach(p=>{if(p[0]<y)a=p[1]});if(a!==cur)mark(a)};
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;spy()})},{passive:true});
document.fonts?.ready.then(()=>FX.slide(nav,cur));addEventListener('resize',()=>FX.slide(nav,cur));

FX.menu($('#disp'),['rm','rt','notes']);FX.segInit();FX.reveal();
FX.refract($('#pill'),{bezel:22,scale:-40,blur:9});FX.refract($('#drop'),{bezel:34,scale:-70,blur:0});
addEventListener('hashchange',route);route();spy();
$('#skip').onclick=e=>{e.preventDefault();const m=$('#main');m.focus({preventScroll:true});jump(m)};
}
