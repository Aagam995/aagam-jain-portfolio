// Interactive evidence: magnifier, expert's route, timesheet, output sum, voice clue and judgement replay.
// app.js puts html() in the page, then calls wire(). Nothing here changes the learner's saved case directly.
const Lab=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=(v,lo,hi,d)=>Math.min(hi,Math.max(lo,Number.isFinite(+v)?+v:d)),txt=(v,n=60)=>typeof v=='string'?v.slice(0,n):'';
const fmt=n=>n.toLocaleString('en-GB'),list=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
const mins=t=>{const m=/^(\d\d?):(\d\d)$/.exec(t);return m?+m[1]*60+ +m[2]:480},clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.round(m)%60).padStart(2,'0');

// Checks on anything loaded from storage or the shared library
const normTool=t=>t?.k=='output'?{k:'output',people:num(t.people,1,1e5,100),days:num(t.days,1,31,26),claim:num(t.claim,1,1e8,1000),min:num(t.min,1,600,45),item:txt(t.item,30)||'items'}:t?.k=='sheet'?{k:'sheet',people:num(t.people,1,150,100),days:num(t.days,1,31,26),in:clock(mins(txt(t.in))),out:clock(mins(txt(t.out)||'17:00'))}:null;
const normAudio=a=>/^audio\/[\w-]+\.mp3$/.test(a?.src)?{src:a.src,len:num(a.len,.1,600,1),peaks:list(a.peaks,80).map(p=>num(p,0,100,0)),cues:list(a.cues,40).map(c=>[num(c?.[0],0,600,0),num(c?.[1],0,600,0),txt(c?.[2],300)])}:null;
const normPath=p=>list(p,8).map(s=>({x:num(s?.x,0,100,50),y:num(s?.y,0,100,50),t:txt(s?.t,300)}));

// Magnifier. The picture dims and a round glass shows it enlarged.
const Z=2.1,lensHtml=()=>'<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="mine"/><polyline class="theirs"/></svg><span class="lensg" aria-hidden="true"></span><span class="dots" aria-hidden="true"></span>';
const place=(box,x,y,glide)=>{const g=box.querySelector('.lensg'),W=box.clientWidth,H=box.clientHeight,r=g.offsetWidth/2;g.classList.toggle('glide',!!glide&&!still());g.style.transform=`translate(${x/100*W-r}px,${y/100*H-r}px)`;g.style.backgroundImage=`url("${box.querySelector('img').getAttribute('src')}")`;g.style.backgroundSize=`${W*Z}px ${H*Z}px`;g.style.backgroundPosition=`${r-x/100*W*Z}px ${r-y/100*H*Z}px`};
const points=a=>a.map(p=>p.map(n=>+n.toFixed(1)).join(',')).join(' ');
const wireLens=(box,trail,mark)=>{let x=50,y=55,kind='mouse';const clamp=n=>Math.max(0,Math.min(100,n));
 const move=(a,b)=>{x=clamp(a);y=clamp(b);place(box,x,y);const l=trail.at(-1);if((!l||Math.hypot(l[0]-x,l[1]-y)>4)&&trail.length<150)trail.push([x,y])};
 // A finger would hide the glass, so on touch it floats above the fingertip.
 const at=e=>{const b=box.getBoundingClientRect(),up=e.pointerType=='mouse'?0:56;move((e.clientX-b.left)/b.width*100,(e.clientY-up-b.top)/b.height*100)};
 box.onpointermove=at;box.onpointerdown=e=>{kind=e.pointerType;at(e)};box.onclick=e=>{if(kind=='mouse'&&!e.target.closest('button'))mark(x,y)};
 box.onkeydown=e=>{const d={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(d){e.preventDefault();move(x+d[0],y+d[1])}else if((e.key=='Enter'||e.key==' ')&&e.target==box){e.preventDefault();mark(x,y)}};
 place(box,x,y);watch(box,()=>place(box,x,y));return()=>mark(x,y)};
let seen=null;const watch=(el,fn)=>{seen?.disconnect();seen=new ResizeObserver(fn);seen.observe(el)};

// Expert's route, drawn beside the learner's own
let turn=0;
const playRoute=async(box,steps,trail,items)=>{const me=++turn,dots=box.querySelector('.dots'),theirs=box.querySelector('.theirs');box.querySelector('.mine').setAttribute('points',points(trail||[]));theirs.setAttribute('points','');dots.innerHTML='';items.forEach(i=>i.classList.remove('on'));let cur=steps[0];place(box,cur.x,cur.y);watch(box,()=>place(box,cur.x,cur.y));
 for(let i=0;i<steps.length;i++){cur=steps[i];place(box,cur.x,cur.y,true);if(!still())await new Promise(r=>setTimeout(r,i?850:350));if(me!=turn||!box.isConnected)return;theirs.setAttribute('points',points(steps.slice(0,i+1).map(s=>[s.x,s.y])));dots.insertAdjacentHTML('beforeend',`<b style="left:${cur.x}%;top:${cur.y}%">${i+1}</b>`);items.forEach((n,j)=>n.classList.toggle('on',j==i));if(!still())await new Promise(r=>setTimeout(r,1500));if(me!=turn||!box.isConnected)return}
 items.forEach(n=>n.classList.remove('on'))};

// Timesheet: one dot per person. Step through the days and watch whether anything moves.
const rnd=(i,d,s)=>{const v=Math.sin(i*127.1+d*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const other=(i,d,s)=>Math.round((rnd(i,d,s)+rnd(i,d,s+1)+rnd(i,d,s+2)-1.5)*(s?52:30)+(s?14:-2));
const RANGE=70,panel=(id,t)=>`<figure><figcaption>${t}</figcaption><svg id="${id}" class="strip" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"></svg><div class="ticks"><span></span><span></span><span></span></div></figure>`;
const toolHtml=t=>!t?'':t.k=='sheet'?`<div class="tool"><div class="strips">${panel('sin','Clocking in')}${panel('sout','Clocking out')}</div><p class="s">Each dot is one of ${t.people} people.</p><label class="rng" for="tday">Working day <output id="tdo"></output></label><input type="range" id="tday" min="1" max="${t.days}" value="1"><button id="tcmp" aria-pressed="false">Compare with another site</button><p class="read" id="tsay" role="status"></p></div>`
 :`<div class="tool"><div class="sumtop"><strong id="tmade"></strong><span>possible, against ${fmt(t.claim)} in the log</span></div><div class="pile" id="pile" aria-hidden="true"><i></i></div><label class="rng" for="thrs">Hours worked per person per day <output id="tho"></output></label><input type="range" id="thrs" min="6" max="16" step=".5" value="6"><label class="rng" for="tmin">Minutes of work per item <output id="tmo"></output></label><input type="range" id="tmin" min="${Math.max(1,Math.round(t.min*.5))}" max="${Math.round(t.min*1.4)}" value="${t.min}"><p class="read" id="tsay" role="status"></p><p class="s">Based on ${t.people} people and ${t.days} working days. The factory's standard is ${t.min} minutes.</p></div>`;
const wireTool=(root,t)=>{if(!t)return;const q=i=>root.querySelector('#'+i);
 if(t.k=='sheet'){const a=mins(t.in),z=mins(t.out);let cmp=false;const dots=(id,mid)=>{q(id).innerHTML=Array.from({length:t.people},(_,i)=>`<line x1="50" x2="50" y1="${(i+.5)/t.people*100}" y2="${(i+.5)/t.people*100}"/>`).join('');[...q(id).parentNode.querySelectorAll('.ticks span')].forEach((s,i)=>s.textContent=clock(mid-RANGE+i*RANGE))};dots('sin',a);dots('sout',z);
  const show=()=>{const d=+q('tday').value,ins=[],outs=[];for(let i=0;i<t.people;i++){const u=cmp?other(i,d,0):0,v=cmp?other(i,d,9):0;ins.push(a+u);outs.push(z+v);[['sin',u],['sout',v]].forEach(([id,m])=>q(id).children[i].style.transform=`translateX(${m/RANGE*50}px)`)}
   root.querySelector('.strips').classList.toggle('cmp',cmp);const f=l=>{const lo=Math.min(...l),hi=Math.max(...l);return lo==hi?`at ${clock(lo)}`:`from ${clock(lo)} to ${clock(hi)}`};q('tdo').textContent=`${d} of ${t.days}`;q('tsay').textContent=`${cmp?'Another site (sample data)':'This factory'}, day ${d}: in ${f(ins)}, out ${f(outs)}.`};
  q('tday').oninput=show;q('tcmp').onclick=()=>{cmp=!cmp;q('tcmp').setAttribute('aria-pressed',cmp);q('tcmp').textContent=cmp?'Back to this factory':'Compare with another site';show()};show()}
 else{const show=()=>{const h=+q('thrs').value,m=+q('tmin').value,n=Math.round(t.people*t.days*h*60/m);q('tho').textContent=h+(h==1?' hour':' hours');q('tmo').textContent=m+' minutes';q('tmade').textContent=`${fmt(n)} ${t.item}`;q('pile').firstChild.style.width=Math.min(100,n/t.claim*100)+'%';q('tsay').textContent=n>=t.claim?`This would be enough to make the ${fmt(t.claim)} in the log.`:`${fmt(t.claim-n)} short of the log.`};q('thrs').oninput=q('tmin').oninput=show;show()}};

// Voice clue: waveform, captions that follow the speech, and the full transcript
let sound=null;const hush=()=>{sound?.pause();sound=null};
const audioHtml=a=>`<div class="voice"><button id="vplay" class="icon" aria-label="Play the message"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button><div class="wave" aria-hidden="true">${a.peaks.map(p=>`<i style="height:${Math.max(6,p)}%"></i>`).join('')}</div></div><p class="body cues">“${a.cues.map(c=>`<span>${esc(c[2])}</span>`).join(' ')}”</p><p class="s" id="vsay" role="status">Press play and listen for the pauses. The words are above if you prefer to read.</p>`;
const wireAudio=(root,a)=>{if(!a)return;const b=root.querySelector('#vplay'),bars=[...root.querySelectorAll('.wave i')],cues=[...root.querySelectorAll('.cues span')];let raf=0;
 const face=on=>{b.setAttribute('aria-label',on?'Pause the message':'Play the message');b.querySelector('path').setAttribute('d',on?'M8 5v14M16 5v14':'M8 5l11 7-11 7z')};
 const paint=()=>{const t=sound?.currentTime||0;bars.forEach((x,i)=>x.classList.toggle('on',i/bars.length<t/a.len));cues.forEach((c,i)=>c.classList.toggle('on',!!sound&&t>=a.cues[i][0]-.1&&t<=a.cues[i][1]+.25));if(sound&&!sound.paused&&b.isConnected)raf=requestAnimationFrame(paint)};
 b.onclick=async()=>{if(sound&&!sound.paused){sound.pause();face(false);return}
  try{if(!sound){sound=new Audio(a.src);const mine=sound;mine.onended=()=>{if(sound!=mine)return;sound=null;cancelAnimationFrame(raf);face(false);paint()}}await sound.play();face(true);cancelAnimationFrame(raf);paint()}catch(e){if(e.name=='AbortError')return;sound=null;face(false);root.querySelector('#vsay').textContent='The recording can\'t play here. Read the words above instead.'}}};

// Judgement replay. rows: [{title, you: 0-100 or null, ex: 0-100, note}]
const YOU='#24A9C4',EX='#F0407F';
const replayHtml=(rows,sayEx)=>{const mine=rows.filter(r=>r.you!=null).length;
 let gap=null;rows.forEach((r,i)=>{if(sayEx&&r.you!=null){const g=Math.abs(r.you-r.ex);if(!gap||g>gap.g)gap={g,i}}});const start=gap?gap.i:rows.length-1;
 const head=!mine?'How the expert\'s view moved':gap&&gap.g>=20?`You were furthest from the expert at “${esc(rows[gap.i].title)}”`:gap?'You and the expert moved together':'How your view moved';
 return `<h2>${head}</h2><p class="s">0 means not safe at all, 100 means safe. Clues are in the order you opened them.${mine?'':' Next time, rate each clue to see your own line here.'}</p><svg id="plot" role="img" aria-label="Line chart of how safe the choice felt after each clue. The numbers are in the table below."></svg>${rows.length>1?`<label class="rng" for="rstep">After clue <output id="rso"></output></label><input type="range" id="rstep" min="0" max="${rows.length-1}" value="${start}">`:''}<p class="read" id="rsay" role="status"></p><details class="nums"><summary>Show the numbers</summary><table><thead><tr><th>Clue</th><th>You</th>${sayEx?'<th>Expert</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.title)}</td><td>${r.you??'Not rated'}</td>${sayEx?`<td>${r.ex}</td>`:''}</tr>`).join('')}</tbody></table></details>`};
let ro=null;
const wireReplay=(root,rows,sayEx)=>{const s=root.querySelector('#plot'),st=root.querySelector('#rstep');if(!s)return;const H=270,L=34,R=78,T=16,B=32,n=rows.length,last=Math.max(1,n-1);
 const draw=()=>{const W=s.clientWidth;if(!W)return;const i=st?+st.value:0,x=k=>n>1?L+14+(W-L-R-14)*k/last:(L+W-R)/2,y=v=>T+(H-T-B)*(1-v/100);const line=(key,c)=>{const p=rows.map((r,k)=>[k,r[key]]).filter(a=>a[1]!=null);return `<path d="${p.map((a,j)=>(j?'L':'M')+x(a[0])+' '+y(a[1])).join('')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>${p.map(a=>`<circle cx="${x(a[0])}" cy="${y(a[1])}" r="${a[0]==i?7:4.5}" fill="${c}" stroke="#33124A" stroke-width="2"/>`).join('')}`};
  const lm=rows.findLast(r=>r.you!=null),li=rows.lastIndexOf(lm),le=rows[n-1].ex;let ya=lm?y(lm.you):null,yb=y(le);if(sayEx&&lm&&li==n-1&&Math.abs(ya-yb)<18){const m=(ya+yb)/2,up=ya<=yb?-1:1;ya=m+up*9;yb=m-up*9}
  s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.innerHTML=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#fff" stroke-opacity=".16"/><text class="ax" x="${L-8}" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')+`<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H-B}" stroke="#fff" stroke-opacity=".55"/>`+(sayEx?line('ex',EX):'')+line('you',YOU)+(lm?`<text x="${x(li)+12}" y="${ya+5}">You</text>`:'')+(sayEx?`<text x="${x(n-1)+12}" y="${yb+5}">Expert</text>`:'')+rows.map((r,k)=>`<text class="ax" x="${x(k)}" y="${H-6}" text-anchor="middle">${k+1}</text>`).join('');
  const r=rows[i];if(st)root.querySelector('#rso').textContent=`${i+1}: ${r.title}`;root.querySelector('#rsay').textContent=`${r.you==null?'You didn\'t rate this one':'You: '+r.you}${sayEx?`. Expert: ${r.ex}`:''}. ${r.note}`};
 if(st)st.oninput=draw;s.onpointermove=e=>{if(!st||e.pointerType!='mouse')return;const b=s.getBoundingClientRect(),v=Math.max(0,Math.min(n-1,Math.round((e.clientX-b.left-L-14)/(b.width-L-R-14)*last)));if(v!=st.value){st.value=v;draw()}};ro?.disconnect();ro=new ResizeObserver(draw);ro.observe(s)};
const stop=()=>{hush();turn++;seen?.disconnect()};
return{normTool,normAudio,normPath,lensHtml,wireLens,playRoute,toolHtml,wireTool,audioHtml,wireAudio,replayHtml,wireReplay,stop};
})();
