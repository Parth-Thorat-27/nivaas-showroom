/* Nivaas Smart Home: UI, device state, scenes, shop, cart and scroll tracking.
   Shares state with js/scene.js through window.NV */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ROOMS=['Outside','Front door','Entrance','Living room','Bedroom','Washroom','Whole home'];
// id: [label, product, room, hotspot xyz]
const DV={facade:['Facade lights','facade',0,[2,1.1,6.6]],ocam:['Outdoor camera','cam',0,[9.8,2.9,6.6]],
 lock:['Smart lock','lock',1,[-3.75,1.25,6.25]],porch:['Porch COB','cob',1,[-4.3,3.0,7.1]],
 welcome:['Welcome panel','switch',2,[-.9,1.3,1.2]],fcob:['Entrance spots','cob',2,[-2,3.05,3.5]],
 lcur:['Curtains','curtain',3,[-6,2.3,-5.6]],lpanel:['Panel light','panel',3,[-5.2,3.05,-2.5]],lcob:['COB spots','cob',3,[-9.2,3.05,-1.2]],lstrip:['TV strip','strip',3,[-9.7,2.45,-1.25]],
 bcur:['Curtains','curtain',4,[9.6,2.3,-2.7]],bpanel:['Panel light','panel',4,[5,3.05,-2]],bstrip:['Under-bed strip','strip',4,[6.2,.12,-3.3]],bdim:['Pendant dimmer','dimmer',4,[6.6,1.3,-5.3]],
 wmirror:['Mirror light','panel',5,[2.2,2.4,3.6]],wcob:['Shower spots','cob',5,[8.7,3.05,2.2]],wgeyser:['Geyser switch','switch',5,[6.4,2.65,1.45]]};
const st={facade:1,ocam:1,lock:1,porch:1,welcome:1,fcob:1,lcur:1,lpanel:1,lcob:1,lstrip:1,bcur:1,bpanel:0,bstrip:1,bdim:1,bdimv:60,wmirror:1,wcob:0,wgeyser:0,day:0};
const word=id=>id==='lock'?(st.lock?'Locked':'Unlocked'):/cur$/.test(id)?(st[id]?'Open':'Closed'):id==='ocam'?(st.ocam?'Recording':'Off'):id==='bdim'?(st.bdim?st.bdimv+'%':'Off'):(st[id]?'On':'Off');
function toggle(id){st[id]=st[id]?0:1;if(id==='welcome'){st.fcob=st.lpanel=st.lcob=st.welcome}else if(['fcob','lpanel','lcob'].includes(id))st.welcome=(st.fcob||st.lpanel||st.lcob)?1:0;refresh()}
function chip(id){return `<button class="chip" data-dev="${id}"><i></i><span>${DV[id][0]}<small></small></span></button>`}
$$('.chips').forEach(c=>c.innerHTML=Object.keys(DV).filter(k=>DV[k][2]==+c.dataset.room).map(chip).join(''));
$$('[data-prods]').forEach(c=>c.innerHTML=c.dataset.prods.split(',').map(id=>{const p=products.find(x=>x.id===id);return `<div><b>${p.name}</b><span>${formatPrice(p.price)}</span><button class="add" data-add="${id}" aria-label="Shortlist ${p.name}">Shortlist</button></div>`}).join(''));
const hsWrap=$('#hs');hsWrap.innerHTML=Object.keys(DV).map(id=>`<button hidden class="hot" data-dev="${id}" aria-label="${DV[id][0]}"><i></i><span>${DV[id][0]}</span></button>`).join('');
const hots=$$('.hot');
function refresh(){
  $$('.chip').forEach(c=>{const id=c.dataset.dev;c.classList.toggle('on',!!st[id]);c.setAttribute('aria-pressed',!!st[id]);c.querySelector('small').textContent=word(id)});
  hots.forEach(h=>{h.classList.toggle('on',!!st[h.dataset.dev]);h.setAttribute('aria-pressed',!!st[h.dataset.dev])});
  const ids=Object.keys(DV);$('#cnt').textContent=ids.filter(k=>st[k]&&k!=='lock').length+' of '+ids.length+' devices are on right now, and the front door is '+(st.lock?'locked':'unlocked')+'. Pick a scene to set the whole house at once.';
  $('#day').setAttribute('aria-pressed',st.day?'true':'false');
}
document.addEventListener('click',e=>{const d=e.target.closest('[data-dev]');if(d)toggle(d.dataset.dev)});
const bd=$('#bdimv');bd.addEventListener('input',()=>{st.bdimv=+bd.value;st.bdim=1;$('#bdo').textContent=st.bdimv+'%';refresh()});
$('#day').addEventListener('click',()=>{st.day=st.day?0:1;refresh()});
const OFF={facade:0,porch:0,welcome:0,fcob:0,lpanel:0,lcob:0,lstrip:0,bpanel:0,bstrip:0,bdim:0,wmirror:0,wcob:0};
const SC={morning:['Good morning',{...OFF,lcur:1,bcur:1,wgeyser:1,wmirror:1,ocam:1,lock:1,day:1}],
 movie:['Movie night',{...OFF,lcur:0,lcob:1,lstrip:1,porch:1,facade:1,ocam:1,lock:1,day:0}],
 away:['Away',{...OFF,lcur:0,bcur:0,facade:1,porch:1,ocam:1,lock:1,wgeyser:0,day:0}],
 night:['Good night',{...OFF,lcur:0,bcur:0,bdim:1,bdimv:20,bstrip:1,facade:1,ocam:1,lock:1,wgeyser:0,day:0}]};
$('#scenes').innerHTML=Object.entries(SC).map(([k,v])=>`<button class="pill" data-sc="${k}">${v[0]}</button>`).join('');
$('#scenes').addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(!b)return;Object.assign(st,SC[b.dataset.sc][1]);bd.value=st.bdimv;$('#bdo').textContent=st.bdimv+'%';$$('[data-sc]').forEach(x=>x.setAttribute('aria-pressed',x===b));refresh()});
const secs=$$('.sec');
$('#rail').innerHTML=ROOMS.map((r,i)=>`<button data-go="${i}" aria-label="${r}"><span>${r}</span><i></i></button>`).join('');
$('#rail').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});
function go(i){const s=secs[i];scrollTo({top:s.getBoundingClientRect().top+scrollY+s.offsetHeight/2-innerHeight/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
const device = new URLSearchParams(location.search).get('device');
const requested = Object.keys(DV).find(id => DV[id][1] === device);
if (requested && requested !== 'lock' && !st[requested]) toggle(requested);
refresh();

/* scroll progress */
let cs=[];const measure=()=>{cs=secs.map(s=>s.getBoundingClientRect().top+scrollY+s.offsetHeight/2)};
const ro0=new ResizeObserver(measure);ro0.observe(document.body);measure();
function getF(){const y=scrollY+innerHeight/2;if(y<=cs[0])return 0;for(let i=0;i<cs.length-1;i++)if(y<cs[i+1])return i+(y-cs[i])/(cs[i+1]-cs[i]);return cs.length-1}

function showRoomPhotos() {
  if (document.body.classList.contains('room-photos')) return;
  const initialRoom = /^#s([0-6])$/.exec(location.hash);
  const current = !window.NV.ready && initialRoom && scrollY === 0 ? Number(initialRoom[1]) : Math.round(getF());
  window.NV.failed = true;
  document.body.classList.add('room-photos');
  $('#load')?.remove();
  $('#graphics-note').hidden = false;
  function updateReturn() { $('#film-return').href = 'tour.html#s' + Math.round(getF()); }
  measure();
  if (current > 0) secs[current].scrollIntoView();
  updateReturn();
  window.addEventListener('scroll', updateReturn, {passive:true});
}
window.NV={st,DV,toggle,refresh,getF,secs,hots,ready:false,showRoomPhotos};
$('#gl').addEventListener('webglcontextlost', showRoomPhotos);
setTimeout(()=>{if(!window.NV.ready) showRoomPhotos()},20000);
}

/* fade-in story panels */
{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.15});document.querySelectorAll('.panel').forEach(p=>io.observe(p))}
