/* Shared behaviour: display settings, light and tilt, refraction, segmented controls, magnifier, toasts, transitions. */
const FX=(()=>{
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const still=()=>root.classList.contains('rm');

/* ---- live region ---- */
const live=document.createElement('div');live.className='vh';live.setAttribute('aria-live','polite');document.body.append(live);
/* Inside an open modal the rest of the page is inert, so the region moves into the dialog */
const top=()=>$$('dialog[open]').pop()||document.body;
const say=t=>{top().append(live);live.textContent='';setTimeout(()=>live.textContent=t,60)};

/* ---- toasts ---- */
const tray=document.createElement('div');tray.className='toasts';tray.setAttribute('role','region');tray.setAttribute('aria-label','Notifications');document.body.append(tray);
const toast=(msg,undo)=>{top().append(tray);
 const t=document.createElement('div');t.className='toast';const s=document.createElement('span');s.textContent=msg;t.append(s);
 let id;const off=()=>{clearTimeout(id);t.remove()},arm=()=>{clearTimeout(id);id=setTimeout(off,undo?9000:4000)};
 if(undo){const b=document.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>{off();undo();say('Undone')};t.append(b)}else s.style.paddingRight='12px';
 t.onpointerenter=()=>clearTimeout(id);t.onfocus=()=>clearTimeout(id);t.addEventListener('focusin',()=>clearTimeout(id));t.addEventListener('focusout',arm);t.onpointerleave=arm;
 tray.replaceChildren(t);arm();say(msg+(undo?'. Undo is available.':''))};

/* ---- sliding thumbs ---- */
const slide=(box,el)=>{const t=$('.thumb',box);if(!t)return;t.style.opacity=el?1:0;if(el){t.style.width=el.offsetWidth+'px';t.style.transform=`translateX(${el.offsetLeft}px)`}};
const segs=new ResizeObserver(es=>es.forEach(e=>slide(e.target,$('label:has(:checked)',e.target))));
/* seg('name','Legend',[[value,label],...],current) returns markup; call segInit on its container afterwards */
const seg=(name,legend,opts,cur,cls='')=>`<fieldset class="seg ${cls}"><legend class="vh">${legend}</legend>${opts.map(o=>`<label><input type="radio" name="${name}" value="${o[0]}"${String(o[0])===String(cur)?' checked':''}>${o[1]}</label>`).join('')}<span class="thumb"></span></fieldset>`;
const segInit=(r=document)=>$$('.seg',r).forEach(s=>{if(s.dataset.on)return;s.dataset.on=1;segs.observe(s);s.addEventListener('change',()=>slide(s,$('label:has(:checked)',s)))});
const ranges=(r=document)=>$$('input[type=range]',r).forEach(i=>{const f=()=>i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%');f();i.addEventListener('input',f)});

/* ---- pointer light, tilt and parallax ---- */
let px=0,py=0,raf=0,last=null;
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;const t=e.target.closest?.('.lit');
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;
  if(last&&last!==t){last.classList.remove('on');last.style.setProperty('--rx','0deg');last.style.setProperty('--ry','0deg')}last=t;
  if(t){const b=t.getBoundingClientRect(),x=(px-b.left)/b.width,y=(py-b.top)/b.height;t.style.setProperty('--mx',x*100+'%');t.style.setProperty('--my',y*100+'%');
   if(t.matches('.tilt')&&!still()){t.classList.add('on');t.style.setProperty('--ry',(x-.5)*7+'deg');t.style.setProperty('--rx',(.5-y)*7+'deg')}}
  if(!still())$$('[data-px]').forEach(p=>{const k=+p.dataset.px;p.style.translate=`${(px/innerWidth-.5)*k}px ${(py/innerHeight-.5)*k}px`})})},{passive:true});

/* ---- entrance ---- */
const io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.style.setProperty('--dl',Math.min(n++,6)*70+'ms');t.classList.add('in');io.unobserve(t);
 setTimeout(()=>t.classList.remove('rv','in'),1500)})},{rootMargin:'0px 0px -6% 0px'});
const reveal=(r=document)=>$$('.rv',r).forEach(e=>io.observe(e));

/* ---- SVG displacement refraction. Only Chromium can use an SVG filter as a backdrop; others keep the blur ---- */
const canRefract=!!window.chrome&&CSS.supports('backdrop-filter','url(#a)');
let fid=0;
const refract=(el,{bezel=18,scale=46,blur=1.5}={})=>{if(!canRefract||!el)return;let id='',W=0,H=0;
 const draw=()=>{const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(!w||!h||(w===W&&h===H))return;W=w;H=h;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),r=Math.min(w,h,2*(parseFloat(getComputedStyle(el).borderTopLeftRadius)||0))/2,bz=Math.min(bezel,Math.min(w,h)/2);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ /* distance to the rounded edge, and the direction away from it */
   const cx=Math.min(Math.max(i,r),w-r),cy=Math.min(Math.max(j,r),h-r),dx=i-cx,dy=j-cy,l=Math.hypot(dx,dy);let d,nx,ny;
   if(l>0){d=r-l;nx=dx/l;ny=dy/l}else{const e=[i,w-i,j,h-j],m=Math.min(...e),k=e.indexOf(m);d=m;nx=[-1,1,0,0][k];ny=[0,0,-1,1][k]}
   const t=Math.max(0,Math.min(1,1-d/bz)),m=t*t,o=(j*w+i)*4;im.data[o]=128-nx*m*127;im.data[o+1]=128-ny*m*127;im.data[o+2]=128;im.data[o+3]=255}
  x.putImageData(im,0,0);document.getElementById(id+'s')?.remove();id='rf'+(++fid); /* new id each time, or the backdrop keeps the stale filter */
  document.body.insertAdjacentHTML('beforeend',`<svg id="${id}s" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  apply()};
 const apply=()=>{if(id)el.style.backdropFilter=root.classList.contains('rt')?'none':`blur(${blur}px) url(#${id}) saturate(1.35)`};
 new ResizeObserver(draw).observe(el);document.addEventListener('fx:display',apply)};

/* ---- magnifier. Works on any element; sits above the finger on touch; arrow keys move it ----
   opts: zoom, label, onPick(x,y) with x,y as fractions of the figure */
const magnify=(fig,{zoom=2.2,label='Magnifier',onPick}={})=>{
 const src=fig.firstElementChild,lens=document.createElement('div'),inn=document.createElement('div');lens.className='lens';lens.setAttribute('aria-hidden','true');lens.setAttribute('inert','');inn.className='in';lens.append(inn);fig.append(lens);
 const fill=()=>{const c=src.cloneNode(true);c.removeAttribute('id');$$('[id]',c).forEach(n=>n.removeAttribute('id'));$$('[name]',c).forEach(n=>n.removeAttribute('name'));if(c.tagName==='IMG')c.loading='eager';inn.replaceChildren(c)};fill();
 fig.tabIndex=0;fig.setAttribute('role',onPick?'application':'group');fig.setAttribute('aria-label',label+'. Arrow keys move the magnifier'+(onPick?', Enter places your mark.':', Escape hides it.'));
 let x=.5,y=.5;
 const put=(cx,cy,touch)=>{const w=fig.clientWidth,h=fig.clientHeight,d=Math.min(170,w*.42);lens.style.setProperty('--d',d+'px');x=Math.max(0,Math.min(1,cx/w));y=Math.max(0,Math.min(1,cy/h));
  inn.style.width=src.offsetWidth+'px';inn.style.transform=`translate(${d/2-x*w*zoom}px,${d/2-y*h*zoom}px) scale(${zoom})`;
  lens.style.transform=`translate(${x*w-d/2}px,${y*h-d/2-(touch?d*.72:0)}px)`;lens.classList.add('on')};
 const ev=e=>{const b=fig.getBoundingClientRect();put(e.clientX-b.left-fig.clientLeft,e.clientY-b.top-fig.clientTop,e.pointerType==='touch')};
 fig.addEventListener('pointermove',ev);fig.addEventListener('pointerdown',ev);
 fig.addEventListener('pointerleave',()=>lens.classList.remove('on'));fig.addEventListener('blur',()=>lens.classList.remove('on'));
 fig.addEventListener('focus',()=>{if(fig.matches(':focus-visible'))put(x*fig.clientWidth,y*fig.clientHeight)});
 fig.addEventListener('click',e=>{if(onPick&&e.detail){ev(e);onPick(x,y)}});
 fig.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],s=e.shiftKey?60:18;
  if(k){e.preventDefault();put(x*fig.clientWidth+k[0]*s,y*fig.clientHeight+k[1]*s)}
  else if(onPick&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onPick(x,y)}
  else if(e.key==='Escape'&&lens.classList.contains('on')){e.preventDefault();e.stopPropagation();lens.classList.remove('on')}});
 return{fill}};

/* ---- transitions ---- */
const morph=(fn,from,to,name='shared')=>{ /* from: element now, to: function returning the element afterwards */
 if(!document.startViewTransition||still()){fn();return Promise.resolve()}
 if(from)from.style.viewTransitionName=name;
 const t=document.startViewTransition(()=>{if(from)from.style.viewTransitionName='';fn();const b=to&&to();if(b)b.style.viewTransitionName=name});
 return t.finished.catch(()=>{}).then(()=>{const b=to&&to();if(b)b.style.viewTransitionName=''})};

const pop=id=>{document.getElementById(id)?.remove();const d=document.createElement('dialog');d.id=id;d.className='pop';d.setAttribute('aria-labelledby',id+'h');document.body.append(d);return d};
/* Opens a pop-up that grows out of a card and shrinks back into it. onClose runs as it closes */
const openPop=(id,title,html,card,setup,onClose)=>{const d=pop(id);d.innerHTML=`<div class="hd"><h2 id="${id}h" tabindex="-1">${title}</h2><button class="x" type="button" aria-label="Close">✕</button></div><div class="bd">${html}</div>`;
 const back=()=>typeof card==='function'?card():card;let shut=false;
 const close=()=>{if(shut)return;shut=true;morph(()=>{document.body.append(live,tray);d.close();onClose?.()},d,back,'pop').then(()=>{const c=back();c?.matches('button,a')?c.focus():c?.querySelector('button,a')?.focus()})};
 $('.x',d).onclick=close;d.oncancel=e=>{e.preventDefault();close()};d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}};
 morph(()=>{d.showModal();d.scrollTop=0;segInit(d);ranges(d);setup?.(d,close);$('#'+id+'h',d).focus()},back(),()=>d,'pop');return close};

const burst=el=>{if(still()||!el)return;const b=el.getBoundingClientRect();for(let i=0;i<26;i++){const s=document.createElement('i');s.className='spark orb'+(i%2?' hot':'');s.style.left=b.left+b.width/2+'px';s.style.top=b.top+b.height/2+'px';document.body.append(s);
 const a=Math.random()*6.28,r=70+Math.random()*150;s.animate([{transform:'scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+60}px) scale(.2)`,opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.1,.7,.3,1)'}).finished.then(()=>s.remove(),()=>s.remove())}};

/* ---- display menu ---- */
const SET=[['rm','Reduce motion','Stops drifting, tilting and transitions'],['rt','Reduce transparency','Solid panels instead of glass'],['notes','Design notes','Shows the reasoning behind each section']];
const setD=(k,on,save)=>{(k==='notes'?document.body:root).classList.toggle(k,on);if(save)store.set('aj-'+k,on?'1':'0');$(`.sw[data-k=${k}]`)?.setAttribute('aria-checked',on);document.dispatchEvent(new Event('fx:display'))};
const menu=(btn,keys)=>{const m=document.createElement('div');m.className='menu glass float';m.id='display';m.hidden=true;m.setAttribute('role','group');m.setAttribute('aria-label','Display settings');
 m.innerHTML=SET.filter(s=>keys.includes(s[0])).map(s=>`<button class="sw" type="button" role="switch" data-k="${s[0]}" aria-checked="${(s[0]==='notes'?document.body:root).classList.contains(s[0])}"><b>${s[1]}</b><small>${s[2]}</small><i></i></button>`).join('');
 (btn.closest('header')||btn).after(m);const show=on=>{m.hidden=!on;btn.setAttribute('aria-expanded',on)};show(false);
 btn.onclick=()=>show(m.hidden);m.onclick=e=>{const s=e.target.closest('.sw');if(s)setD(s.dataset.k,s.getAttribute('aria-checked')!=='true',true)};
 document.addEventListener('pointerdown',e=>{if(!m.hidden&&!m.contains(e.target)&&!btn.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){show(false);btn.focus()}});
 m.addEventListener('focusout',e=>{if(e.relatedTarget&&!m.contains(e.relatedTarget)&&e.relatedTarget!==btn)show(false)})};
if(store.get('aj-notes')==='1')document.body.classList.add('notes');
[['rm','(prefers-reduced-motion:reduce)'],['rt','(prefers-reduced-transparency:reduce)']].forEach(([k,q])=>matchMedia(q).addEventListener('change',e=>{if(store.get('aj-'+k)===null)setD(k,e.matches)}));

const hush=()=>tray.replaceChildren();
return{hush,$,$$,store,still,say,toast,slide,seg,segInit,ranges,reveal,refract,magnify,morph,openPop,burst,menu}})();
