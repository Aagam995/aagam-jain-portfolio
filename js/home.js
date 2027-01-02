/* Draws the portfolio from js/content.js and runs its interactions. */
{
const {$,$$}=FX;

/* ---- live builds: one button each. The playable case sits here as an ordinary card ---- */
const builds=order.filter(k=>C[k].live),game={title:'Would you build the course?',out:'A director wants one by Friday. Investigate first.'};
const lc=(t,p,im,href,go,wide,own)=>`<article class="lc${wide?' wide':''} glass"><img src="img/${im}.webp" alt="" width="1280" height="720"${wide?'':' loading="lazy"'}><div class="t"><h3>${t}</h3><p>${p}</p></div><a class="btn${wide?' pri':''}" href="${href}"${own?'':' target="_blank" rel="noopener"'}>${go}<span class="vh">: ${t}${own?'':', new tab'}</span></a></article>`;
$('#lv').innerHTML=builds.map(k=>{const c=C[k];return lc(c.title,c.line||c.out,c.cover||c.img[0],c.live,c.wide?'Play Second Look':'Open live',c.wide)}).join('')+lc(game.title,game.out,'game','case.html','Play the case',0,1);
const row=(t,ks)=>`<span>${t}</span>${ks.map(k=>`<a data-k="${k}" href="#${k}">${C[k].title}</a>`).join('')}`;
$('#made').innerHTML=row('How I made them',builds);

/* ---- case studies: one image, one number, a title and a line ---- */
$('#flag').innerHTML=order.filter(k=>C[k].flag).map(k=>{const c=C[k];return `<a class="fc glass" data-k="${k}" href="#${k}"><img src="img/${c.pic[0]}.webp" alt="" loading="lazy" width="1280" height="720"><div class="t"><span class="n">${c.card[0]}</span><p>${c.card[1]}</p><h3>${c.title}</h3></div></a>`}).join('');
$('#more2').innerHTML=row('More projects',order.filter(k=>!C[k].flag&&!C[k].live));

/* ---- how I run a project: the page's one animated moment, a line that draws itself once ---- */
const hue=['#ff6f95','#e07ad0','#b487f5','#8794ff','#5aa9ff','#45b8ff'],track=$('#track');
track.innerHTML=stations.map((s,i)=>`<li style="--h:${hue[i]};--i:${i}"><svg viewBox="0 0 200 100" aria-hidden="true"><defs><linearGradient id="lg${i}" gradientUnits="userSpaceOnUse" x1="0" x2="200" y1="0" y2="0"><stop stop-color="${hue[i]}"/><stop offset="1" stop-color="${hue[i+1]}"/></linearGradient></defs><path class="ln" pathLength="1" stroke="url(#lg${i})" d="${scenes[i][0]}"/><g class="ac">${scenes[i][1]}</g></svg><div><b>${s[0]}</b>${s[1]}</div></li>`).join('');
if(!FX.still()){track.classList.add('wait');new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){track.classList.replace('wait','draw');o.disconnect()}}),{threshold:.35}).observe(track)}

/* ---- case study extras ---- */
const table=(h,rows)=>`<details class="alt"><summary>Show as a table</summary><div class="scroll"><table class="dt"><tr>${h.map(x=>`<th scope="col">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((x,i)=>i?`<td>${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</table></div></details>`;
const extra={
 helpdesk:{after:()=>table(['Quarter','Queries, indexed'],[['Before launch','100'],['After launch','60']])},
 explainer:{after:()=>table(['Version','Production days','Status'],[['By hand, Vyond','11 to 13','Estimate'],['New workflow, first video','6','Actual'],['New workflow, next video','About 4','Projected']]),
  fig:`<div class="fig2 glass"><h2>What would that save in a year?</h2><p class="cap">A projection you can change. It uses the figures above: 11 to 13 days by hand, 6 for the first video, then about 4 for each one after.</p><div class="wi"><div><label for="vids">Explainers a year: <span id="vn"></span></label><input type="range" id="vids" min="1" max="20" value="6"></div><div aria-live="polite"><output id="vd" for="vids"></output><p id="vt"></p></div></div></div>`,
  run(){const r=$('#vids'),f=()=>{const n=+r.value,w=6+4*(n-1);$('#vn').textContent=n;$('#vd').textContent=`${11*n-w} to ${13*n-w} days`;$('#vt').textContent=`given back: ${11*n} to ${13*n} days by hand, against about ${w} with the new workflow.`};r.addEventListener('input',f);f()}},
 'lx-review':{figh:()=>`<div style="margin-bottom:16px">${FX.seg('ba','Compare rounds',[['0','First review'],['1','After two days of fixes']],'1')}</div>`+bars([['Learner score',90,'90','o'],['Access. checks',67,'67%','o']]),
  after:()=>table(['Measure','First review','After fixes'],[['Learner experience score, out of 100','62.5','90'],['Accessibility checks passed','25%','67%']]),
  run(){const v=[[[62.5,'62.5'],[25,'25%']],[[90,'90'],[67,'67%']]];$('[name=ba]').closest('fieldset').addEventListener('change',e=>{const on=+e.target.value;$$('.fig2 .br',cw).forEach((b,i)=>{const x=v[on][i];$('i',b).style.width=x[0]+'%';$('i',b).classList.toggle('o',!!on);$('.v',b).textContent=x[1]});FX.say(`Learner score ${v[on][0][1]}, accessibility checks ${v[on][1][1]}`)})}}};

const cw=$('#cw'),home=$('#home'),art=$('#case');
const render=k=>{const c=C[k],x=extra[k]||{},nk=order[(order.indexOf(k)+1)%order.length];
 const up=c.live?'#live':'#work',upt=c.live?'Live builds':'Case studies',list=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 cw.innerHTML=`<a class="back" href="${up}">← ${upt}</a>
 <div class="ch glass"><div><div class="tags">${c.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div><h1 tabindex="-1">${c.title}</h1><p class="o">${c.out}</p><p class="s">${c.sum}</p>${c.live?`<div class="ctas"><a class="btn pri" href="${c.live}" target="_blank" rel="noopener">Open the live build ↗</a></div>`:''}</div>
 <div class="facts">${c.facts.map(f=>`<div><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}</div></div>
 ${c.pic?`<figure class="pic"><img src="img/${c.pic[0]}.webp" alt="${c.pic[1]}" width="1280" height="720"><figcaption>${c.pic[1]} Illustration with sample content, made for this portfolio.</figcaption></figure>`:''}
 ${c.metrics?`<div class="ms">${c.metrics.map(m=>`<div class="m glass"><span class="n${m[0].length>10?' sm':''}">${m[0]}</span><span class="l">${m[1]}</span>${['u','pr','p','v'].includes(m[2])?`<span>${badge(m[2])}</span>`:''}</div>`).join('')}</div>`:''}
 ${c.fig?`<div class="fig2 glass"><h2>${c.fig.t}</h2><p class="cap">${c.fig.c}</p>${(x.figh||c.fig.h)()}${x.after?x.after():''}</div>`:''}${x.fig||''}
 ${c.flow?`<div class="fig2 glass"><h2>How it runs</h2><p class="cap">Highlighted steps are sped up with AI; every step ends with my decision or an expert's sign-off.</p><div class="flow" style="--c:${c.flow.length}">${c.flow.map(f=>`<div class="${f[2]?'a':''}"><b>${f[0]}</b>${f[1]}</div>`).join('')}</div></div>`:''}
 <div class="cols">${c.cols.map(b=>`<div class="blk"><h2>${b[0]}</h2>${b[1].length>1?list(b[1]):`<p>${b[1][0]}</p>`}</div>`).join('')}</div>
 ${c.dec?`<div class="dec">${c.dec.map(d=>`<div><b>${d[0]}</b><p>${d[1]}</p></div>`).join('')}</div>`:''}
 ${c.img?`<div class="shots">${c.img.map((im,j)=>`<figure class="sf"><a href="img/${im}.webp" target="_blank" rel="noopener"><img src="img/${im}.webp" alt="${c.caps[j]}. Opens full size." loading="lazy" width="1280" height="720"></a><figcaption>${c.caps[j]}</figcaption></figure>`).join('')}</div><p class="fine">${c.fict}${c.own?'':' Content adapted for this portfolio.'}</p>`:''}
 ${!c.img&&!c.live?`<p class="fine">Details are generalised, and no live data or internal screens are shown.</p>`:''}
 <div class="nx"><a class="btn" href="${up}">← ${upt}</a><a class="btn" href="#${nk}">Next: ${C[nk].title} →</a></div>`;
 FX.segInit(cw);FX.ranges(cw);x.run?.()};

/* ---- routing, with the card growing into its case study and back ---- */
const focusTo=el=>{if(!el)return;if(!el.matches('a,button'))el.tabIndex=-1;el.focus({preventScroll:true})};
let open=null;
const jump=(el,o)=>{const h=document.documentElement;h.style.scrollBehavior='auto';el.scrollIntoView(o);h.style.scrollBehavior=''};
const card=k=>$(`#home [data-k="${k}"]`);
const route=e=>{const h=decodeURIComponent(location.hash.slice(1));
 if(C[h]){render(h);home.hidden=true;art.hidden=false;window.scrollTo(0,0);open=h;document.title=C[h].title+' · Aagam Jain';if(e)focusTo($('h1',cw));mark(null)}
 else{const was=open,el=h&&document.getElementById(h);
  if(was){const c=h==='work'||h==='live'?card(was):null;
   home.hidden=false;art.hidden=true;open=null;document.title='Aagam Jain | AI learning experience designer';
    if(c){jump(c,{block:'center'});focusTo(c)}else if(el){jump(el);focusTo(el)}else window.scrollTo(0,0);spy()}
  else if(el)el.scrollIntoView({behavior:e&&!FX.still()?'smooth':'auto'})}};

/* ---- navigation thumb follows the section in view ---- */
const nav=$('#nav'),links=$$('a',nav);let cur=null;
const mark=a=>{cur=a;links.forEach(l=>l===a?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));FX.slide(nav,a);
 if(a&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:a.offsetLeft-40,behavior:FX.still()?'auto':'smooth'})};
const secs=links.map(l=>$(l.getAttribute('href')));
const spy=()=>{if(open)return;const y=innerHeight*.42;let a=null;secs.map((s,i)=>[s.getBoundingClientRect().top,links[i]]).sort((p,q)=>p[0]-q[0]).forEach(p=>{if(p[0]<y)a=p[1]});if(a!==cur)mark(a)};
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;spy()})},{passive:true});
document.fonts?.ready.then(()=>FX.slide(nav,cur));addEventListener('resize',()=>FX.slide(nav,cur));

FX.menu($('#disp'),['rm','rt','notes']);
/* phones: the links sit behind one Menu button, so none of them is cut off */
const top=$('.top'),mb=$('#mb'),fold=on=>{top.classList.toggle('open',on);mb.setAttribute('aria-expanded',on)};
mb.onclick=()=>fold(!top.classList.contains('open'));nav.addEventListener('click',e=>{if(e.target.closest('a'))fold(false)});
document.addEventListener('pointerdown',e=>{if(!top.contains(e.target))fold(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){fold(false);mb.focus()}});
top.addEventListener('focusout',e=>{if(e.relatedTarget&&!top.contains(e.relatedTarget))fold(false)});
$('#yr').textContent=new Date().getFullYear();
addEventListener('hashchange',route);route();spy();
$('#skip').onclick=e=>{e.preventDefault();const m=$('#main');m.focus({preventScroll:true});jump(m)};
}
