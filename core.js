/* core.js - الجزء المشترك بين صفحات الراكب والسائق والمسؤول */
const APP=document.documentElement.dataset.app||'passenger';
const BRAND='يلا بينا - باص',SLOGAN='رحلتك جاهزة.. اضغط واحجز';
const ybRole=()=>{try{return localStorage.getItem('yb_role')||''}catch(e){return ''}};
const setYbRole=r=>{try{localStorage.setItem('yb_role',r)}catch(e){}};
/* شاشة الاختيار الأولى: راكب أو سائق + رابط خفيف للمسؤول (نفس التطبيق وخطواته المعتادة) */
const chooseRoleHtml=()=>`<div class="card welcome"><img src="logo.jpg" alt="${BRAND}" class="wlogo"><h1>${BRAND}</h1><p class="slogan">${SLOGAN}</p>
 <p class="mut">اختار طريقة استخدامك عشان نفتحلك الشاشة المناسبة:</p>
 <div class="rolegrid"><button class="rolebtn go" data-a="choosepass"><span class="ricon">🧍</span>راكب</button><button class="rolebtn" data-a="choosedriver"><span class="ricon">🚐</span>سائق</button></div>
 <a href="admin.html" class="adminlink">🛡️ دخول المسؤول</a></div>`;
if(typeof document.addEventListener==='function')document.addEventListener('submit',e=>{if(!e.target||e.target.id!=='dform')e.preventDefault()});
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sb=(typeof SUPABASE_URL!=='undefined'&&SUPABASE_URL)?supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let B=[],ST=[],CARS=[],GR=[],role=null,PW='',notes={},mine={},prev=null,filt='all',loaded=false,LAST=null,skew=0,CH=[],CHL=0,unreadN=0,PC=null,DEF=null,CHN=null,pushActive=false,VIS=[],PHB={},PHV={},LIVE=null,LIVEC={},AB=null,ABC={};
const tabNow=()=>{const r=R();return APP==='admin'?(r[0]==='car'?r[2]:null):r[2]};
try{mine=JSON.parse(localStorage.getItem('mine2')||'{}')}catch(e){}
const saveMine=()=>{try{localStorage.setItem('mine2',JSON.stringify(mine))}catch(e){}};
const dev=(()=>{try{let d=localStorage.getItem('dev1');if(!d){d=[...Array(24)].map(()=>Math.floor(Math.random()*16).toString(16)).join('');localStorage.setItem('dev1',d)}return d}catch(e){return ''}})();
const nk=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
const ss=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},ssSet=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},ssDel=k=>{try{sessionStorage.removeItem(k)}catch(e){}};
const P=c=>c?ST.filter(s=>s.car_id===c.id&&s.kind==='pickup').sort((a,b)=>a.ord-b.ord):[],D=c=>c?ST.filter(s=>s.car_id===c.id&&s.kind==='drop').sort((a,b)=>a.ord-b.ord):[],nm=id=>(ST.find(s=>s.id===id)||{}).name||'؟';
const carB=c=>c?B.filter(x=>x.car_id===c.id):[],grp=c=>c.group?{name:c.group}:GR.find(g=>g.id===c.group_id);
const R=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean),go=p=>{location.hash='#/'+p};
const curCar=()=>{const r=R();if(APP==='admin')return r[0]==='car'?CARS.find(c=>c.id===+r[1]):null;return CARS[0]};
const base=()=>location.href.split('#')[0].replace(/[^\/]*$/,'');
const pLink=t=>base()+'#/car/'+t,dLink=t=>base()+'driver.html#/car/'+t;
/* مشاركة رابط العربة على واتساب + كود QR واحد للرابط (للطباعة أو الإرسال).
   car_view ما بيرجعش token (السّر في الرابط)، فبناخده من الرابط الحالي أو من بيانات المسؤول */
const carToken=c=>{if(c&&c.token)return c.token;const r=R();if(r[0]==='car'&&r[1])return r[1];try{return APP==='driver'?(localStorage.getItem('lastDrv')||''):(localStorage.getItem('lastCar')||'')}catch(e){return ''}};
const carLink=c=>{const t=carToken(c);return t?pLink(t):''};
const waHref=(c,link)=>{const u=link||carLink(c);return 'https://wa.me/?text='+encodeURIComponent(`${BRAND}${c?' - '+c.name:''} · ${SLOGAN}${u?'\n'+u:''}`)};
const shareCard=c=>`<div class="card"><b>📤 مشاركة رابط العربة</b><p class="mut sm" style="margin:6px 0 0">ابعته للركاب على واتساب، أو حمّل كود QR للطباعة.</p><div class="qra"><a class="wa" href="${waHref(c)}" target="_blank" rel="noopener noreferrer" data-a="wa">💬 واتساب</a><button data-a="qr">📱 كود QR</button></div></div>`;
function showQr(c,link){const url=link||carLink(c);if(!url)return toast('رابط العربة غير متاح');let src;
 try{src=window.qrDataUrl(url,6,4)}catch(e){toast('الرابط طويل جدًا');return}
 let d=$('qrdlg');if(!d){d=document.createElement('dialog');d.id='qrdlg';document.body.appendChild(d)}
 d.innerHTML=`<div class="qrbox"><h3 style="margin:0">📱 كود رابط العربة</h3><p class="mut sm" style="margin:4px 0 0">${c?'🚐 '+esc(c.name):esc(BRAND)} · امسحه بالكاميرا أو حمّله للطباعة</p><img src="${src}" alt="كود QR لرابط العربة"><p class="mut sm" dir="ltr" style="word-break:break-all;margin:0">${esc(url)}</p><div class="qra"><a class="go" style="text-decoration:none;display:inline-block" href="${src}" download="yalla-bina-qr.png">⬇️ تحميل للطباعة</a><button data-a="qrcopy">نسخ الرابط</button><button value="cancel">إغلاق</button></div></div>`;
 d.onclick=e=>{if(e.target.dataset&&e.target.dataset.a==='qrcopy')copy(url,'تم نسخ الرابط');if(e.target.value==='cancel'||e.target===d)d.close()};
 d.showModal()}
const STL={open:'متاحة',closed:'مغلقة',going:'في رحلة',done:'منتهية'};
const capOf=c=>c.capacity==null?Infinity:c.capacity;
const nextStop=c=>{const conf=carB(c).slice(0,capOf(c));return P(c).find(s=>s.ord>c.cur&&conf.some(x=>x.stop_id===s.id))};
const opened=c=>!c.book_at||Date.now()+skew>=Date.parse(c.book_at);
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'تم النسخ')}catch(e){prompt('انسخ:',t)}}
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',4500)}
function setNav(items){const n=$('nav'),h=items?items.map(i=>`<a href="${i.h}" class="${i.on?'on':''}"><b>${i.i}${i.b?`<span class="bdg">${i.b}</span>`:''}</b>${i.l}</a>`).join(''):'';if(setNav.h===h)return;setNav.h=h;n.hidden=!items;n.innerHTML=h}

/* ---- وقت 12 ساعة (بتوقيت القاهرة) ---- */
const t12=s=>{if(!s)return'';let[h,m]=s.split(':').map(Number);const ap=h>=12?'م':'ص';h=h%12||12;return h+':'+String(m).padStart(2,'0')+' '+ap};
const HR=[...Array(12)].map((_,i)=>[i+1,String(i+1)]),MN=[...Array(60)].map((_,i)=>[i,String(i).padStart(2,'0')]);
const to24=(h,m,ap)=>ap?String((+h%12)+(ap==='م'?12:0)).padStart(2,'0')+':'+String(+m).padStart(2,'0'):'';
const from24=s=>{if(!s)return{h:7,m:0,ap:''};const[h,m]=s.split(':').map(Number);return{h:h%12||12,m:m,ap:h>=12?'م':'ص'}};
const bt=(iso,sec)=>{const d=new Date(iso),z='Africa/Cairo',day=x=>x.toLocaleDateString('en-CA',{timeZone:z});
 const o={timeZone:z,hour:'numeric',minute:'2-digit',hour12:true};if(sec)o.second='2-digit';if(sec==='ms')o.fractionalSecondDigits=3;
 const t=new Intl.DateTimeFormat('en-US',o).format(d).replace('AM','ص').replace('PM','م');
 const n=new Date(),y=new Date(n.getTime()-864e5),tm=new Date(n.getTime()+864e5),dd=day(d);
 const lb=dd===day(n)?'اليوم':dd===day(y)?'امبارح':dd===day(tm)?'بكرة':new Intl.DateTimeFormat('en-GB',{timeZone:z,day:'numeric',month:'numeric'}).format(d);
 return lb+' '+t};
const cz=iso=>Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(iso)).map(x=>[x.type,x.value]));
const cairoToIso=(d,t)=>{const g=new Date(d+'T'+t+':00Z'),p=cz(g);return new Date(g.getTime()-(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-g.getTime())).toISOString()};
const isoToCairo=iso=>{if(!iso)return{d:'',t:''};const p=cz(iso);return{d:p.year+'-'+p.month+'-'+p.day,t:p.hour+':'+p.minute}};

/* ---- الدخول والبيانات ---- */
async function auth(){await authCore();if(typeof afterAuth==='function')await afterAuth()}
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
async function authCore(){const r=R();role=null;PW='';
 if(APP==='driver'&&r[0]==='car'&&r[1]){const t=r[1];for(const pw of [lsGet('ses:'+t),ss('drv:'+t),lsGet('adm'),ss('adm')]){if(!pw)continue;const {data,error}=await sb.rpc('driver_login',{p_token:t,pw});if(!error&&data){role=data;PW=pw;return}}}
 else if(APP==='admin'){for(const pw of [lsGet('adm'),ss('adm')]){if(!pw)continue;const {data,error}=await sb.rpc('admin_login',{pw});if(!error&&data){role='admin';PW=pw;return}}}}
/* دخول بالباسورد مرة واحدة، وبعدها جلسة طويلة بتفضل محفوظة على الموبايل (60 يوم للسائق، 14 للمسؤول) */
async function loginDriver(t,pw){const {data,error}=await sb.rpc('driver_login',{p_token:t,pw});if(error){toast(error.message);return false}if(!data){toast('الباسورد غير صحيح');return false}
 const s=await sb.rpc('session_start',{p_token:t,pw});
 if(!s.error&&s.data){const i=s.data.indexOf(':');role=s.data.slice(0,i);PW=s.data.slice(i+1);lsSet(role==='admin'?'adm':'ses:'+t,PW)}
 else{role=data;PW=pw;ssSet(data==='admin'?'adm':'drv:'+t,pw)}
 await load();return true}
async function loginAdmin(pw){const {data,error}=await sb.rpc('admin_login',{pw});if(error){toast(error.message);return false}if(!data){toast('كلمة المرور غير صحيحة');return false}
 const s=await sb.rpc('admin_session_start',{pw});
 if(!s.error&&s.data){role='admin';PW=s.data;lsSet('adm',PW)}else{role='admin';PW=pw;ssSet('adm',pw)}
 await load();return true}
function logout(){const r=R();if(PW&&PW.length>=40)sb.rpc('session_end',{t:PW});lsDel('adm');ssDel('adm');if(r[1]){lsDel('ses:'+r[1]);ssDel('drv:'+r[1])}role=null;PW='';notes={};load()}
const isNet=e=>/fetch|network|failed|timeout|load failed/i.test((e&&e.message)||'');
async function rpc(fn,args,ok){let res;
 for(let k=0;k<3;k++){res=await sb.rpc(fn,args);if(!res.error||!isNet(res.error)||fn==='staff_move')break;toast('النت ضعيف، بحاول تاني…');await new Promise(z=>setTimeout(z,1200*(k+1)))}
 const {data,error}=res;
 if(error){toast(isNet(error)?'مفيش اتصال بالنت دلوقتي، جرّب تاني':error.message);if(error.message.includes('كلمة المرور غير صحيحة'))logout();return null}
 if(ok)toast(ok);await load();return {data}}
const confIds=()=>CARS.flatMap(c=>carB(c).slice(0,capOf(c)).map(x=>x.id));
async function load(){if(!sb)return;const r=R();
 if(APP==='admin'){if(role==='admin'){const {data,error}=await sb.rpc('admin_data',{pw:PW});if(error){logout();return}CARS=data.cars;GR=data.groups;B=data.bookings;ST=data.stops;skew=Date.parse(data.now)-Date.now()}else{CARS=[];B=[];GR=[];ST=[]}}
 else if(r[0]==='car'&&r[1]){const t0=Date.now(),{data,error}=await sb.rpc('car_view',{p_token:r[1]}),t1=Date.now();if(error){toast('تعذر الاتصال: '+error.message);return}
  CARS=data?[data.car]:[];B=data?data.bookings:[];ST=data?data.stops:[];GR=[];if(data)skew=Date.parse(data.now)-(t0+t1)/2}
 else{CARS=[];B=[];GR=[];ST=[]}
 const nc=role&&curCar();notes={};
 if(nc){const n=await sb.rpc('staff_notes',{pw:PW,p_car:nc.id});if(n.error){logout();return}n.data.forEach(x=>notes[x.booking_id]=x.note)}
 VIS=[];if(nc&&tabNow()==='riders'&&(role==='admin'||nc.drivers_see_names)){const v=await sb.rpc('staff_visitors',{pw:PW,p_car:nc.id});if(!v.error&&Array.isArray(v.data))VIS=v.data}
 LIVE=null;if(nc&&nc.status==='going'&&(tabNow()==='control'||tabNow()==='riders')){const k=LIVEC[nc.id];if(!(k&&k.off&&Date.now()-k.t<60000)){const l=await sb.rpc('staff_live',{pw:PW,p_car:nc.id});if(!l.error&&l.data){LIVE=l.data;LIVEC[nc.id]={off:!l.data.on,t:Date.now()}}}}   // التتبع المباشر (تجريبي): بيتسأل عنه بس لو العربة جارية، ولو مقفول عليها بيسأل كل دقيقة
 if(nc&&POS.on&&nc.status!=='going')posStop(true);else if(nc&&nc.status==='going'&&POS.wid==null){let f=null;try{f=localStorage.getItem('pos:'+nc.id)}catch(e){}if(f==='1')posStart(nc.id,true)}   // لو كان بيشارك وفتح التطبيق تاني بيكمل لوحده
 AB=null;if(nc&&tabNow()==='riders'){const k=ABC[nc.id];if(!(k&&k.no&&Date.now()-k.t<60000)){const x=await sb.rpc('staff_autobook_list',{pw:PW,p_car:nc.id});if(!x.error&&x.data){if(x.data.allowed)AB=x.data;ABC[nc.id]={no:!x.data.allowed,t:Date.now()}}}}   // الحجز التلقائي: للمسؤول، وللسائق لو اتفعّل له
 PHB={};PHV={};if(nc&&tabNow()==='riders'){const p=await sb.rpc('staff_phones',{pw:PW,p_car:nc.id});if(!p.error&&p.data){PHB=p.data.b||{};PHV=p.data.v||{}}}   // أرقام الركاب: للسائق والمسؤول بس
 const old=prev,conf=confIds();loaded=true;await loadChat();
 try{const pt=(APP!=='admin'&&r[0]==='car')?r[1]:null;if(pt&&CARS[0]&&subscribePush.k!==pt&&typeof Notification!=='undefined'&&Notification.permission==='granted'&&localStorage.getItem('notif')==='1'){subscribePush.k=pt;subscribePush()}}catch(e){}
 if(document.hidden)badge(unreadN);
 if(old){const was=new Set(old.all),oc=new Set(old.conf);const up=B.filter(x=>conf.includes(x.id)&&!oc.has(x.id)&&was.has(x.id));
  if(up.length){toast('اتأكد حجز '+up.map(x=>x.name).join(' و ')+' بدل المعتذر');if(up.some(x=>x.id in mine))notify('✅ اتأكد حجزك','اتأكد حجزك بدل معتذر','promo')}}
 carEvents();prev={all:B.map(x=>x.id),conf};render()}
function start(){if(!sb){render();return}
 window.onhashchange=async()=>{loaded=false;CARS=[];B=[];ST=[];prev=null;LAST=null;CH=[];CHL=0;unreadN=0;PC=null;loadChat.car=0;loadChat.me=0;CHN=null;updChat.done=false;updChat.n=undefined;render();await auth();await load()};
 (async()=>{await auth();await load();setInterval(()=>{if(!document.hidden)load()},5000)})()}

/* ---- مكونات العرض المشتركة ---- */
const banner=c=>{const dp=c.depart?' - موعد الانطلاق '+t12(c.depart):'',cs=P(c).find(s=>s.ord===c.cur);
 return c.status==='open'?(opened(c)?'الحجز مفتوح - الرحلة لم تبدأ بعد'+dp:'⏳ الحجز لسه مفتحش - هيفتح '+bt(c.book_at)+dp):c.status==='closed'?'الحجز مقفول'+dp:c.status==='going'?'السائق بدأ الرحلة - العربة دلوقتي عند: '+(cs?cs.name:'—')+(nextStop(c)?' - وداخلة على: '+nextStop(c).name:' - دي آخر محطة')+dp:'انتهت الرحلة'};
const alertBox=c=>c.alert_text&&(c.status==='open'||c.status==='closed')?`<div class="albox">📣 <b>تنبيه من السائق</b><div>${esc(c.alert_text)}</div></div>`:'';
const banHtml=c=>alertBox(c)+`<div class="ban${c.status==='going'?' g':''}" aria-live="polite">${esc(banner(c))}</div>`;
function metroHtml(c,conf){const going=c.status==='going'||c.status==='done',PS=c.status==='going'?P(c).filter(s=>s.ord===c.cur||conf.some(x=>x.stop_id===s.id)):P(c),al=alertBox(c);
 if(!PS.length)return al+ '<p class="mut">لسه مفيش محطات في خط السير.'+(role?' ضيفها من تبويب المحطات.':'')+'</p>';
 const o=conf.filter(x=>!x.stop_id).length;
 return al+'<ol class="m">'+PS.map((s,i)=>{const k=conf.filter(x=>x.stop_id===s.id).length,cl=c.status==='done'||(going&&c.cur>s.ord)?'p':(going&&c.cur===s.ord?'c':'');
  return `<li class="${cl}"><span class="dot">${i+1}</span><div class="nm"><span>${cl==='c'?'<b>'+esc(s.name)+'</b>':esc(s.name)}</span>${k?`<span class="chip">${k} صعود</span>`:''}</div></li>`}).join('')+'</ol>'+(o?`<p class="mut sm">+ ${o} راكب بأماكن ركوب مكتوبة بالوصف (شوف القايمة)</p>`:'')}
function cntHtml(c,conf,w){return c.capacity==null?`<div class="cnt"><div><b>${conf.length}</b>عدد الحاجزين (غير محدود)</div></div>`:`<div class="cnt"><div><b>${conf.length}</b>مؤكد من ${c.capacity}</div><div><b>${w}</b>احتياطي</div><div><b>${Math.max(0,c.capacity-conf.length)}</b>مقاعد فاضية</div></div>`}
const phTel=p=>String(p||'').replace(/[^\d+]/g,''),phWa=p=>{const d=phTel(p).replace(/\D/g,'');return /^01\d{9}$/.test(phTel(p))?'20'+d.slice(1):(phTel(p)[0]==='+'?d:'')};
const callHtml=p=>p?`<a class="call" href="tel:${esc(phTel(p))}" aria-label="اتصال">📞 اتصال</a>`+(phWa(p)?`<a class="call wa" href="https://wa.me/${esc(phWa(p))}" target="_blank" rel="noopener" aria-label="واتساب">واتساب</a>`:''):'';
const agoTxt=t=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(t))/60000));return m<1?'دلوقتي':'من '+m+' د'};
const locBtn=id=>{const l=LIVE&&LIVE.locs&&LIVE.locs[id];return l?`<a class="call wa" href="https://www.google.com/maps?q=${+l.lat},${+l.lng}" target="_blank" rel="noopener">📍 موقعه (${agoTxt(l.at)})</a>`:''};
const POS={on:false,car:null,wid:null,t:0,wl:null};
function posStop(quiet){if(POS.wid!=null){try{navigator.geolocation.clearWatch(POS.wid)}catch(e){}POS.wid=null}POS.on=false;try{localStorage.removeItem('pos:'+POS.car)}catch(e){}try{POS.wl&&POS.wl.release()}catch(e){}POS.wl=null;if(!quiet)toast('وقفت مشاركة موقعك')}
async function posSend(la,ln){const r=await sb.rpc('staff_set_pos',{pw:PW,p_car:POS.car,p_lat:la,p_lng:ln});if(r.error){posStop(true);toast(r.error.message)}}
function posWake(){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{POS.wl=w;w.addEventListener('release',()=>{POS.wl=null})}).catch(()=>{})}catch(e){}}
function posStart(car,quiet){if(POS.wid!=null)return;if(!navigator.geolocation){if(!quiet)toast('موبايلك مش بيدعم تحديد الموقع');return}
 POS.on=true;POS.car=car;POS.t=0;try{localStorage.setItem('pos:'+car,'1')}catch(e){}
 POS.wid=navigator.geolocation.watchPosition(p=>{const n=Date.now();if(n-POS.t<10000)return;POS.t=n;posSend(p.coords.latitude,p.coords.longitude)},e=>{if(e&&e.code===1){posStop(true);toast('لازم تسمح للتطبيق بالموقع من إعدادات المتصفح')}},{enableHighAccuracy:true,maximumAge:5000,timeout:30000});
 posWake();if(!quiet)toast('بدأت مشاركة موقعك مع الركاب الحاجزين')}
try{document.addEventListener('visibilitychange',()=>{if(!document.hidden&&POS.on&&POS.wl===null)posWake()})}catch(e){}
function liveCard(c){if(!LIVE||!LIVE.on||c.status!=='going')return '';const n=Object.keys(LIVE.locs||{}).length,sh=POS.on||LIVE.sharing;
 return `<div class="card"><b>📍 التتبع المباشر</b><p class="mut sm" style="margin:8px 0">${sh?'✅ موقعك بيتشارك مع الركاب الحاجزين دلوقتي. سيب التطبيق مفتوح (الشاشة مش هتطفي لوحدها).':'اضغط الزرار وموقعك هيتبعت للركاب الحاجزين لحد ما الرحلة تخلص. المتصفح بيفتكر إذن الموقع، فمش هتتسأل كل مرة.'}</p>${sh?'<button data-a="posstop" style="width:100%">⏹️ إيقاف مشاركة موقعي</button>':'<button class="go" data-a="posstart" style="width:100%">📍 ابدأ مشاركة موقعي</button>'}<p class="mut sm" style="margin:8px 0 0">📍 ركاب شاركوا موقعهم: <b>${n}</b>. بيظهر زرار "موقعه" جنب اسم كل واحد في تبويب الركاب.</p></div>`}
function abCard(c){if(!AB)return '';
 return `<div class="card"><b>⚡ حجز تلقائي عند فتح الحجز</b><p class="mut sm" style="margin:8px 0">الأسماء دي بتتحجز تلقائيًا في قائمة الحجز أول ما الحجز يفتح، بالمحطات المحفوظة عند الراكب (أو اللي تختارها)، وترتيبها بيكون ضمن أول 10. أضف اسم من "الأسماء المسجلة" بزرار ⚡ جنبه. بيتعاد كل ما العربة تتصفّر.</p>${AB.items.length?AB.items.map(i=>`<div class="row"><div class="t"><b>${esc(i.name||'؟')}</b><small>${esc(i.stop||'؟')} ← ${esc(i.drop||'؟')} - ${i.done?'✅ اتحجز':'⏳ مستني فتح الحجز'}</small></div><div class="a"><button data-a="abdel" data-i="${i.id}" aria-label="حذف">✕</button></div></div>`).join(''):'<p class="mut sm">مفيش أسماء لسه.</p>'}${role==='admin'?`<button data-a="abdrv" style="margin-top:8px;width:100%">${AB.drivers?'منع السائق من إدارة الحجز التلقائي':'السماح للسائق بإدارة الحجز التلقائي'}</button>`:''}</div>`}
function rowsHtml(c,bs,staff){const cap=capOf(c),open=(c.status==='open'||c.status==='going')&&!c.book_closed;
 const row=(x,i)=>{const m=x.id in mine;
  const nt=staff&&notes[x.id]?`<small>📝 ${esc(notes[x.id])}</small>`:(m&&mine[x.id].n?'<small>📝 ملاحظتك اتبعتت للسائق</small>':'');
  const act=(staff?`${callHtml(PHB[x.id])}<button data-a="edit" data-i="${x.id}">تعديل</button><button data-a="up" data-i="${x.id}" aria-label="أعلى">↑</button><button data-a="dn" data-i="${x.id}" aria-label="أسفل">↓</button><button data-a="del" data-i="${x.id}" aria-label="حذف">✕</button>`:'')
   +(m&&open&&!staff?`<button data-a="note" data-i="${x.id}" aria-label="ملاحظة">✏️</button><button data-a="cancel" data-i="${x.id}">إلغاء</button>`:'');
  const from=x.stop_id?esc(nm(x.stop_id)):'📍 '+esc(x.pickup_text||'—');
  return `<div class="row"><span class="no ${i<cap?'':'wt'}">${i+1}</span><div class="t">${esc(x.name)}${m?' (أنت)':''}<small>${i<cap?(cap===Infinity?'محجوز':'مؤكد'):'احتياطي رقم '+(i-cap+1)} - من ${from} إلى ${esc(x.drop_name||'—')}</small>${x.created_at?`<small>🕒 وقت الحجز: ${bt(x.created_at,'ms')}</small>`:''}${nt}</div><div class="a">${act}</div></div>`};
 if(!bs.length)return '<p class="mut">مفيش حجوزات لسه على العربة دي.</p>';
 const n=Math.min(bs.length,cap),all=bs.map(row);
 return (cap===Infinity?'':`<div class="sh">✅ المقاعد المؤكدة (${n} من ${cap}) - بالأسبق في الحجز (بالثانية)</div>`)+all.slice(0,n).join('')
  +(bs.length>n?`<div class="sh wt">⏳ قائمة الاحتياطي (${bs.length-n}) - بتتأكد تلقائي لو حد اعتذر</div>`+all.slice(n).join(''):'')}
function sumHtml(c,conf,staff){const going=c.status==='going',oth=conf.filter(x=>!x.stop_id);
 const act=x=>staff?`<span class="pa">${locBtn(x.id)}${callHtml(PHB[x.id])}<button data-a="edit" data-i="${x.id}">تعديل</button><button data-a="del" data-i="${x.id}" aria-label="حذف">✕</button></span>`:'';
 const row=x=>`<div class="pr"><b>${esc(x.name)}</b><span>← ${esc(x.drop_name||'—')}</span>${act(x)}${notes[x.id]?`<small>📝 ${esc(notes[x.id])}</small>`:''}</div>`;
 const stn=P(c).map((p,i)=>{const l=conf.filter(x=>x.stop_id===p.id),cur=going&&c.cur===p.ord,passed=(going||c.status==='done')&&c.cur>p.ord;
  if(going&&!l.length&&!cur)return '';
  return `<div class="stn${cur?' cur':''}${passed?' done':''}${l.length?'':' empty'}"><div class="sth"><span class="sno">${i+1}</span><span class="snm">${esc(p.name)}</span>${cur?'<span class="here">🚌 هنا</span>':''}<span class="scn">${l.length} راكب</span></div>${l.length?l.map(row).join(''):'<div class="pr mut">لا أحد</div>'}</div>`}).join('');
 const oh=oth.length?`<div class="stn"><div class="sth"><span class="sno">📍</span><span class="snm">أماكن أخرى (بالوصف)</span><span class="scn">${oth.length} راكب</span></div>${oth.map(x=>`<div class="pr"><b>${esc(x.name)}</b><span>${esc(x.pickup_text||'')} ← ${esc(x.drop_name||'—')}</span>${act(x)}${notes[x.id]?`<small>📝 ${esc(notes[x.id])}</small>`:''}</div>`).join('')}</div>`:'';
 return (stn+oh)||'<p class="mut">لسه مفيش محطات.</p>'}
function waitHtml(c,bs){const cap=capOf(c);if(bs.length<=cap)return '';
 return `<div class="card"><b>⏳ قائمة الاحتياطي (${bs.length-cap})</b>`+bs.slice(cap).map((x,j)=>`<div class="row"><span class="no wt">${cap+j+1}</span><div class="t">${esc(x.name)}<small>احتياطي رقم ${j+1} - من ${x.stop_id?esc(nm(x.stop_id)):'📍 '+esc(x.pickup_text||'—')} إلى ${esc(x.drop_name||'—')}</small>${notes[x.id]?`<small>📝 ${esc(notes[x.id])}</small>`:''}${PHB[x.id]?`<div class="cl">${callHtml(PHB[x.id])}</div>`:''}</div><div class="a"><button data-a="edit" data-i="${x.id}">تعديل</button><button data-a="up" data-i="${x.id}" aria-label="أعلى">↑</button><button data-a="dn" data-i="${x.id}" aria-label="أسفل">↓</button><button data-a="del" data-i="${x.id}" aria-label="حذف">✕</button></div></div>`).join('')+'</div>'}
const notFound=()=>`<div class="card" style="text-align:center;margin-top:40px"><h2>الرابط ده مش موجود</h2><p class="mut">الرابط غير صحيح أو اتحذف أو اتغيّر. اطلب رابط جديد من المسؤول.</p></div>`;


/* ---- الشات الجماعي ---- */
const chatToken=()=>APP==='admin'?(curCar()||{}).token:R()[1];
const onChat=()=>{const r=R();return APP==='admin'?(r[0]==='car'&&r[2]==='chat'):r[2]==='chat'};
const getSeen=c=>{try{return +localStorage.getItem('seen:'+c.id)||0}catch(e){return 0}},setSeen=c=>{try{localStorage.setItem('seen:'+c.id,CHL)}catch(e){}};
const ownMsg=m=>m.mine||(role&&m.role===role);
async function loadChat(){const t=chatToken(),c=curCar();if(!sb||!t||!c){CH=[];CHL=0;unreadN=0;return}
 if(loadChat.car!==c.id){loadChat.car=c.id;CH=[];CHL=0;loadChat.me=0;CHN=null}
 if(!role&&loadChat.me!==c.id){const m=await sb.rpc('chat_me',{p_token:t,p_dev:dev});if(!m.error){CHN=m.data||'';loadChat.me=c.id}}
 const {data,error}=await sb.rpc('chat_list',{p_token:t,p_after:CHL,p_dev:dev});
 if(!error&&data&&data.length){const fresh=CHL>0;CH=CH.concat(data).slice(-300);CHL=CH[CH.length-1].id;
  if(fresh){const o=data.filter(m=>!ownMsg(m));if(o.length&&(document.hidden||!onChat())){const m=o[o.length-1];notify('💬 '+m.name,m.body,'chat')}}}
 if(onChat()&&!document.hidden)setSeen(c);
 unreadN=CH.filter(m=>m.id>getSeen(c)&&!ownMsg(m)).length}
function chatSkeleton(){updChat.n=undefined;
 return `<div class="card"><div class="top"><b>💬 شات العربة</b><span class="mut sm">كل اللي في العربة دي بيشوفوا الرسايل</span></div><div id="cm" class="msgs"></div>
 <div class="cin"><div id="cname"></div><div class="crow"><input id="ci" maxlength="500" placeholder="اكتب رسالتك…" autocomplete="off"><button class="go" data-a="csend">إرسال</button></div></div></div>`}
function updChat(){const box=$('cm');if(!box)return;const c=curCar();
 const cn=$('cname');if(cn&&updChat.n!==(CHN||'')+(role?'#':'')){updChat.n=(CHN||'')+(role?'#':'');cn.innerHTML=role?'':(CHN?'':'<input id="cn" maxlength="30" placeholder="اسمك">')}
 const near=!box.scrollHeight||box.scrollHeight-box.scrollTop-box.clientHeight<90;
 box.innerHTML=CH.length?CH.map(m=>{const own=ownMsg(m);return `<div class="msg ${own?'me':''}"><div class="mb ${m.role!=='passenger'?'st':''}"><div class="mn">${m.role==='driver'?'🚐 ':m.role==='admin'?'🛡️ ':''}${esc(m.name)}</div><div class="mt">${esc(m.body)}</div><div class="md">${bt(m.created_at)}${role?` <button data-a="cdel" data-i="${m.id}" aria-label="حذف">✕</button>`:''}</div></div></div>`}).join(''):'<p class="mut" style="text-align:center;margin-top:30px">مفيش رسايل لسه. ابدأ المحادثة 👋</p>';
 if(near||!updChat.done){box.scrollTop=box.scrollHeight;updChat.done=true}
 if(c&&!document.hidden){setSeen(c);unreadN=0}}
async function csend(){const c=curCar(),inp=$('ci');if(!c||!inp)return;const body=inp.value.trim();if(!body)return;
 if(role){const {error}=await sb.rpc('chat_send_staff',{pw:PW,p_car:c.id,p_body:body});if(error){toast(error.message);if(error.message.includes('كلمة المرور غير صحيحة'))logout();return}}
 else{const nmEl=$('cn'),name=CHN||(typeof PN==='string'?PN:'')||(nmEl?nmEl.value:'').trim();if(name.length<2)return toast('اكتب اسمك الأول عشان يظهر في المحادثة');
  if(!CHN&&!confirm('اسمك في الشات هيبقى «'+name+'» وده مش هينفع تغيره بعد كده على الجهاز ده. تكمل؟'))return;
  const {data,error}=await sb.rpc('chat_send',{p_token:chatToken(),p_name:CHN?'':name,p_body:body,p_dev:dev});if(error)return toast(error.message);if(data&&data.name)CHN=data.name}
 inp.value='';await loadChat();updChat()}
if($('app').addEventListener)$('app').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ci'){e.preventDefault();csend()}});

/* ---- تنبيهات (بتشتغل والصفحة مفتوحة في الخلفية) + تثبيت التطبيق ---- */
function notify(title,body,tag,force){try{if(typeof Notification==='undefined'||Notification.permission!=='granted'||localStorage.getItem('notif')!=='1')return;if(!force&&(!document.hidden||pushActive))return;
 if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,tag,icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar'})).catch(()=>{try{new Notification(title,{body,tag})}catch(e){}});
 else new Notification(title,{body,tag})}catch(e){}}
function carEvents(){const c=APP==='passenger'?CARS[0]:null;if(!c){PC=null;return}
 const op=c.status==='open'&&opened(c);
 if(PC&&PC.id===c.id){
  if(c.status==='going'&&PC.status!=='going')notify('🚐 بدأت الرحلة',c.name,'st');
  else if(c.status==='going'&&c.cur!==PC.cur){const s=P(c).find(x=>x.ord===c.cur);{const nx=nextStop(c);notify('📍 العربة عند «'+(s?s.name:'؟')+'»',nx?'داخلة بعدها على «'+nx.name+'»':'دي آخر محطة','cur')}}
  if(op&&!PC.op)notify('✅ الحجز فتح!','احجز مقعدك دلوقتي - '+c.name,'open');
  if(c.alert_text&&c.alert_text!==PC.al)notify('📣 استعدوا - '+c.name,c.alert_text,'alert');
  if(c.status==='done'&&PC.status!=='done')notify('🏁 انتهت الرحلة',c.name,'end')}
 PC={id:c.id,status:c.status,cur:c.cur,op,al:c.alert_text}}
const standalone=()=>{try{return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone||(document.referrer||'').startsWith('android-app://')}catch(e){return false}};
const isAndroid=()=>/android/i.test((navigator.userAgent||''));
const isIOS=()=>/iphone|ipad|ipod/i.test((navigator.userAgent||''));
function hx(){const h=$('hx');if(!h)return;let s='';
 if(!standalone()&&(DEF||isIOS()||isAndroid()))s+='<button data-x="inst" style="padding:5px 10px;font-size:13px">📲 تثبيت</button>';
 if(typeof Notification!=='undefined'&&Notification.permission==='default')s+='<button data-x="ntf" style="padding:5px 10px;font-size:13px;margin-inline-start:6px">🔔 تنبيهات</button>';
 h.innerHTML=s}
async function doInstall(){
 if(DEF){try{DEF.prompt();const r=await DEF.userChoice;DEF=null;hx();if(r&&r.outcome==='accepted')toast('جارٍ تثبيت التطبيق…');if(typeof render==='function')render();return}catch(e){DEF=null}}
 if(isIOS())alert('على الآيفون: دوس زر المشاركة (⬆️) في سفاري، واختار "إضافة إلى الشاشة الرئيسية"، ثم "إضافة".');
 else if(isAndroid())alert('على الأندرويد: افتح قايمة المتصفح (⋮ أو ☰) من فوق، واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، ثم «تثبيت».\n\nلو مفيش الخيار ده: افتح الموقع من متصفح Chrome.');
 else alert('من المتصفح: دوس أيقونة التثبيت في شريط العنوان، أو من القايمة اختار «تثبيت التطبيق».')}
async function doNotif(){if(typeof Notification==='undefined')return toast('المتصفح ده مش بيدعم الإشعارات');
 const p=await Notification.requestPermission();
 if(p==='granted'){lsSet('notif','1');toast('تم تفعيل التنبيهات');const ok=await subscribePush();notify('🔔 التنبيهات شغالة',ok?'هتوصلك الإشعارات حتى والتطبيق مقفول':'هتوصلك التنبيهات لما الصفحة تفضل مفتوحة في الخلفية','t',true)}
 else toast('التنبيهات اتمنعت. فعّلها من إعدادات المتصفح للموقع.');hx();if(typeof render==='function')render()}
if($('hx'))$('hx').onclick=async e=>{const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='inst')await doInstall();else await doNotif()};
if(typeof window.addEventListener==='function'){window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEF=e;hx()});window.addEventListener('appinstalled',()=>{DEF=null;hx()});
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
hx();

/* ---- إشعارات حقيقية (Web Push) - بتشتغل لو VAPID_PUBLIC متحط في config.js ---- */
const pushOn=()=>typeof VAPID_PUBLIC!=='undefined'&&!!VAPID_PUBLIC;
const b64u=s=>{const r=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function subscribePush(){try{const r=R();if(APP==='admin'||r[0]!=='car'||!r[1]||!pushOn()||!('serviceWorker' in navigator)||!('PushManager' in window)||typeof Notification==='undefined'||Notification.permission!=='granted')return false;
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(sub){const cur=sub.options&&sub.options.applicationServerKey,want=b64u(VAPID_PUBLIC);if(cur){const x=new Uint8Array(cur);if(x.length!==want.length||x.some((v,i)=>v!==want[i])){await sub.unsubscribe();sub=null}}}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUBLIC)});
 const j=sub.toJSON(),{error}=await sb.rpc('push_save',{p_token:r[1],p_dev:dev,p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_role:APP==='driver'?'driver':'passenger'});
 if(error)return false;pushActive=true;return true}catch(e){return false}}
function badge(n){try{if(n>0&&navigator.setAppBadge)navigator.setAppBadge(n);else if(navigator.clearAppBadge)navigator.clearAppBadge()}catch(e){}}
if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(!document.hidden){badge(0);if(typeof load==='function'&&sb)load()}});
if(typeof window.addEventListener==='function'){window.addEventListener('online',()=>{if(sb)load()});try{if(APP!=='passenger'&&navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}

/* ---- شاشات التحكم المشتركة (سائق + مسؤول) ---- */
function carHead(c,extra){const g=grp(c);return `<div class="hd"><div class="top"><h1>${esc(c.name)} ${g?`<span class="tag">${esc(g.name)}</span>`:''}</h1><span class="stt ${c.status}">${STL[c.status]}</span></div>${c.details?`<p class="mut" style="margin:4px 0">${esc(c.details)}</p>`:''}<div class="mut sm">🚌 الرحلات السابقة: <b>${c.trips_done||0}</b>${c.visitors!=null?' - 👥 مسجلين: <b>'+c.visitors+'</b> (حجزوا '+c.visitors_booked+')':''}${c.capacity==null?' - غير محدودة العدد':' - '+c.capacity+' مقعد'}</div>${extra||''}</div>`}
function ctlHtml(c){const s=c.status,PS=P(c);
 return `<div class="ctl"><button class="go" data-a="start" ${s==='open'||s==='closed'?'':'disabled'}>بدء الرحلة</button><button data-a="next" ${s==='going'&&nextStop(c)?'':'disabled'}>وصلنا المحطة التالية</button><button class="red" data-a="end" ${s==='going'?'':'disabled'}>إنهاء الرحلة</button>
 ${s==='open'?(!opened(c)?'<button data-a="openb">فتح الحجز الآن</button>':'<button data-a="closeb">قفل الحجز</button>'):s==='going'?(c.book_closed?'<button data-a="openb">فتح الحجز</button>':'<button data-a="closeb">قفل الحجز</button>'):s==='closed'||(s==='done'&&APP==='admin')?'<button data-a="openb">فتح الحجز</button>':'<button disabled>الحجز مقفول</button>'}
 <button data-a="alert" ${s==='open'||s==='closed'?'':'disabled'}>📣 تنبيه الاستعداد للركاب</button>
 <button data-a="sched" ${s==='open'||s==='closed'?'':'disabled'}>⏳ تحديد موعد فتح الحجز</button></div>`}
function tabControl(c){const bs=carB(c),conf=bs.slice(0,capOf(c));
 return banHtml(c)+cntHtml(c,conf,bs.length-conf.length)+`<div class="card"><b>التحكم في الرحلة</b>${c.book_time?`<div class="mut sm">⏰ موعد فتح الحجز اليومي: ${t12(c.book_time)}</div>`:''}${ctlHtml(c)}</div>${liveCard(c)}<div class="card"><b>خط السير</b>${metroHtml(c,conf)}</div>`}
function visHtml(){const n=VIS.length,bk=VIS.filter(x=>x.booked).length;
 return `<div class="card"><b>🧾 الأسماء المسجلة بالرابط (${n})</b><div class="mut sm">كل اللي فتح رابط العربة دي وسجّل اسمه (الأسماء خاصة بالعربة دي بس). حجزوا: ${bk} - لسه ماحجزوش: ${n-bk}</div>${n-bk>0?'<button data-a="clrvis" style="margin:8px 0">🧹 مسح الأسماء اللي ماحجزتش</button>':''}`+(n?VIS.map(v=>`<div class="row"><div class="t">${esc(v.name)}<small>دخل: ${bt(v.first_seen)}${v.booked?' - ✅ حاجز':' - ما حجزش'}${v.msgs?' - 💬 '+v.msgs:''}${role==='admin'&&v.trips!=null?' - 🚌 رحلات سابقة: '+v.trips:''}</small>${PHV[v.id]?`<div class="cl">${callHtml(PHV[v.id])}</div>`:''}</div><div class="a">${role==='admin'?`<button data-a="rtrips" data-i="${v.id}" aria-label="رحلاته">📅</button>`:''}${AB?`<button data-a="abadd" data-i="${v.id}" aria-label="حجز تلقائي">⚡</button>`:''}<button data-a="delvis" data-i="${v.id}" aria-label="حذف">✕</button></div></div>`).join(''):'<p class="mut">لسه محدش سجّل اسمه.</p>')+'</div>'}
function tabRiders(c){const bs=carB(c),conf=bs.slice(0,capOf(c));
 return `<div style="margin-top:14px"><button class="go" data-a="addp" style="width:100%">+ إضافة راكب يدويًا</button></div>${cntHtml(c,conf,bs.length-conf.length)}<div class="card"><b>كشف الركاب بالمحطات</b>${sumHtml(c,conf,true)}</div>${waitHtml(c,bs)}${abCard(c)}`+(role==='admin'||c.drivers_see_names?visHtml():'')}

/* المحطات (لكل عربة محطاتها) - الفورم بتتبني مرة واحدة والقوايم بتتحدث */
const stopsSkeleton=()=>`<div id="sl"></div><div class="card"><b>إضافة محطة</b>
 <label>النوع<select id="ak"><option value="pickup">ركوب (في خط السير)</option><option value="drop">نزول</option></select></label>
 <label>الاسم<input id="an"></label><label>مكانها<select id="aa"></select></label>
 <button class="go" data-a="addstop" style="width:100%;margin-top:10px">إضافة المحطة</button></div>`;
function fillAfter(c){const a=$('aa');if(!a)return;const v=a.value,k=$('ak').value;a.innerHTML='<option value="0">في الآخر</option><option value="-1">في الأول</option>'+(k==='pickup'?P(c):D(c)).map(s=>`<option value="${s.id}">بعد: ${esc(s.name)}</option>`).join('');if(v)a.value=v}
function updStops(c){const li=l=>l.map(s=>`<div class="row"><div class="t">${esc(s.name)}</div><div class="a"><button data-a="rens" data-i="${s.id}">تعديل</button><button data-a="delstop" data-i="${s.id}">✕</button></div></div>`).join('')||'<p class="mut sm">لسه مفيش محطات.</p>';
 $('sl').innerHTML=`<div class="card"><b>محطات الركوب (خط السير) - بالترتيب</b>${li(P(c))}</div><div class="card"><b>محطات النزول</b>${li(D(c))}</div>`;
 const k=JSON.stringify(ST.filter(s=>s.car_id===c.id).map(s=>s.id));if(updStops.k!==k){updStops.k=k;fillAfter(c)}
 $('ak').onchange=()=>fillAfter(curCar())}

/* إعدادات الرحلة (فورم داخل الصفحة) */
function bookDefaults(c){const today=isoToCairo(new Date().toISOString()).d,ob=isoToCairo(c&&c.book_at),base=(c&&c.book_time)||ob.t||'',f=base?from24(base):{h:7,m:0,ap:'ص'};
 return{d:ob.d&&ob.d>=today?ob.d:(base?today:''),h:f.h,m:f.m,ap:f.ap||'ص'}}
function carFields(c,drv){const f=c&&c.depart?from24(c.depart):{h:7,m:0,ap:''},bdf=bookDefaults(c);
 return [
  {k:'n',l:'اسم العربة / الرحلة',v:c?c.name:''},
  ...(drv?[]:[{k:'g',l:'المجموعة (القسم)',t:'sel',o:[['','بدون مجموعة'],...GR.map(g=>[g.id,g.name]),['new','+ مجموعة جديدة']],v:c&&c.group_id||''},
  {k:'g2',l:'اسم المجموعة الجديدة (لو اخترت + مجموعة جديدة)',v:''}]),
  {k:'cm',l:'نوع العربة',t:'sel',o:[['l','محدودة العدد (مقاعد + احتياطي)'],['u','غير محدودة العدد (بدون احتياطي)']],v:c&&c.capacity==null?'u':'l'},
  {k:'c',l:'عدد المقاعد (للمحدودة فقط)',t:'number',v:c&&c.capacity?c.capacity:14},
  {k:'d',l:'التفاصيل (مثلًا: اسم المدرسة أو الكنيسة أو المكان)',t:'area',v:c&&c.details||''},
  {k:'h',l:'موعد انطلاق الرحلة - الساعة',t:'sel',o:HR,v:f.h},{k:'m',l:'الدقيقة',t:'sel',o:MN,v:f.m},
  {k:'a',l:'صباحًا / مساءً',t:'sel',o:[['','بدون موعد'],['ص','ص (صباحًا)'],['م','م (مساءً)']],v:f.ap},
  {k:'bd',l:'⏳ فتح الحجز تلقائيًا - التاريخ (الساعة بتتكرر كل يوم؛ اتركه فاضي = الحجز مفتوح فورًا)',t:'date',v:bdf.d},
  {k:'bh',l:'ساعة فتح الحجز',t:'sel',o:HR,v:bdf.h},{k:'bm',l:'الدقيقة',t:'sel',o:MN,v:bdf.m},
  {k:'ba',l:'صباحًا / مساءً',t:'sel',o:[['ص','ص (صباحًا)'],['م','م (مساءً)']],v:bdf.ap},
  {k:'w',l:c?'باسورد سائق جديد (اتركه فاضي للإبقاء على القديم)':'باسورد السائق (اتركه فاضي ويتولّد تلقائي)',t:'text',v:''}]}
async function saveCar(v,c,drv){let g=v.g;if(!drv&&g==='new'){if((v.g2||'').trim().length<2)return toast('اكتب اسم المجموعة الجديدة');const r=await rpc('staff_add_group',{pw:PW,p_name:v.g2});if(!r)return;g=r.data}
 if(!v.n.trim())return toast('اكتب اسم العربة');
 const a={p_name:v.n,p_cap:v.cm==='u'?null:(+v.c||14),p_details:v.d,p_depart:to24(v.h,v.m,v.a),p_dpw:v.w,p_bookat:v.bd?cairoToIso(v.bd,to24(v.bh,v.bm,v.ba)):null};
 if(c&&drv){await rpc('staff_edit_car_drv',{pw:PW,p_car:c.id,...a},'تم حفظ التعديلات')}
 else if(c){const r=await rpc('staff_edit_car',{pw:PW,p_id:c.id,p_group:g?+g:null,...a},'تم حفظ التعديلات');if(r&&v.w.trim())toast('تم حفظ التعديلات وتغيير باسورد السائق')}
 else{const r=await rpc('staff_add_car',{pw:PW,p_group:g?+g:null,...a});if(r&&r.data)showCreds(r.data.token,r.data.pw||v.w.trim())}}
const settingsSkeleton=c=>`<div class="card"><b>بيانات الرحلة</b><form id="sf">${fieldsHtml(carFields(c,APP==='driver'))}<button type="button" class="go" data-a="savecar" style="width:100%;margin-top:14px;padding:13px">حفظ التعديلات</button></form></div>
 ${shareCard(c)}
 <div class="card danger"><b>منطقة الخطر</b><p class="mut sm">تصفير الرحلة بيمسح كل الحجوزات والملاحظات ويبدأ رحلة جديدة من الأول.</p><button class="red" data-a="reset" style="width:100%">♻️ تصفير الرحلة (رحلة جديدة)</button></div>`;

/* ---- نوافذ الفورم ---- */
const fieldsHtml=fields=>fields.map(f=>`<label>${f.l}`+(f.t==='sel'?`<select name="${f.k}">${f.o.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(f.v)?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`:f.t==='area'?`<textarea name="${f.k}" rows="3">${esc(f.v)}</textarea>`:`<input name="${f.k}" type="${f.t||'text'}" value="${esc(f.v)}" ${f.dl?'list="dl"':''}>`)+'</label>').join('')+`<datalist id="dl">${D(curCar()).map(x=>`<option value="${esc(x.name)}">`).join('')}</datalist>`;
function form(title,fields,ok){$('dt').textContent=title;$('df').innerHTML=fieldsHtml(fields);
 $('dok').onclick=e=>{e.preventDefault();const v={};new FormData($('dform')).forEach((x,k)=>v[k]=x);$('dlg').close();ok(v)};$('dlg').showModal()}
const pk=()=>[...P(curCar()).map(s=>[s.id,s.name]),[0,'أخرى (اكتب الوصف تحت)']];
const showCreds=(token,pw)=>form(pw?'تم! احفظ البيانات دي':'الروابط الجديدة',[{k:'l',l:'رابط الركاب',v:pLink(token)},{k:'l2',l:'رابط السائق',v:dLink(token)},...(pw?[{k:'p',l:'باسورد السائق (بيظهر مرة واحدة)',v:pw}]:[])],()=>copy(pLink(token),'تم نسخ رابط الركاب'));
function passForm(x,cid){const c=curCar(),p0=P(c)[0];form(x?'تعديل بيانات الراكب':'إضافة راكب',[{k:'n',l:'الاسم',v:x?x.name:''},{k:'s',l:'محطة الركوب',t:'sel',o:pk(),v:x?(x.stop_id||0):(p0?p0.id:0)},{k:'t',l:'وصف المكان (لو اخترت أخرى)',v:x&&x.pickup_text||''},{k:'d',l:'محطة النزول (اختار أو اكتب)',v:x&&x.drop_name||'',dl:1}],
 v=>v.n.trim().length>1&&(x?rpc('staff_edit',{pw:PW,p_id:x.id,p_name:v.n,p_stop:+v.s,p_pick:v.t,p_drop:v.d},'تم التعديل'):rpc('staff_add',{pw:PW,p_car:cid,p_name:v.n,p_stop:+v.s,p_pick:v.t,p_drop:v.d},'تمت الإضافة')))}

/* ---- الأحداث المشتركة ---- */
async function onAct(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i||0,car=curCar(),cid=car?car.id:0,x=B.find(y=>y.id===i);
 const trip=act=>rpc('staff_trip',{pw:PW,p_car:cid,act,p_from:act==='next'&&car?car.cur:null});
 switch(a){
 case 'wa':break;
 case 'qr':if(car)showQr(car);break;
 case 'choosepass':setYbRole('passenger');render.k='';if(typeof afterAuth==='function')await afterAuth();render();if(typeof load==='function')await load();break;
 case 'choosedriver':setYbRole('driver');try{const h=location.hash.replace(/^#\/?/,'');location.href='driver.html#'+(h?'/'+h:'')}catch(e){}break;
 case 'go':go(b.dataset.p);break;
 case 'out':logout();break;
 case 'start':confirm('بدء رحلة '+car.name+' وقفل الحجز؟')&&trip('start');break;
 case 'next':trip('next');break;
 case 'end':confirm('إنهاء رحلة '+car.name+'؟')&&trip('end');break;
 case 'closeb':trip('close');break;
 case 'openb':trip('open');break;
 case 'reset':confirm('تصفير '+car.name+' وبدء رحلة جديدة؟ هيتمسح كل الحجوزات والملاحظات')&&confirm('متأكد؟ مفيش رجوع')&&trip('reset');break;
 case 'alert':form('📣 تنبيه الاستعداد للركاب',[{k:'t',l:'نص التنبيه (بيوصل لكل ركاب العربة ويظهر في إطار مميز)',t:'area',v:car.alert_text||'الرحلة هتبدأ قريبًا - استعدوا'},{k:'x',l:'الإجراء',t:'sel',o:[['s','إرسال التنبيه للركاب'],['c','إلغاء التنبيه الحالي']],v:'s'}],v=>rpc('staff_alert',{pw:PW,p_car:cid,p_text:v.x==='c'?'':v.t},v.x==='c'?'تم إلغاء التنبيه':'تم إرسال التنبيه للركاب'));break;
 case 'sched':{const bd=bookDefaults(car);form('تحديد موعد فتح الحجز - '+car.name,[
  {k:'bd',l:'التاريخ',t:'date',v:bd.d||isoToCairo(new Date().toISOString()).d},{k:'bh',l:'الساعة',t:'sel',o:HR,v:bd.h},{k:'bm',l:'الدقيقة',t:'sel',o:MN,v:bd.m},{k:'ba',l:'صباحًا / مساءً',t:'sel',o:[['ص','ص (صباحًا)'],['م','م (مساءً)']],v:bd.ap},
  {k:'x',l:'الإجراء',t:'sel',o:[['r','حفظ الموعد ويتكرر كل يوم في نفس الساعة'],['o','حفظ لليوم ده بس (من غير تغيير الموعد اليومي)'],['c','إلغاء الجدولة والتكرار']],v:'r'}],
  v=>{const off=v.x==='c'||!v.bd;rpc('staff_set_bookat',{pw:PW,p_car:cid,p_bookat:off?null:cairoToIso(v.bd,to24(v.bh,v.bm,v.ba)),p_repeat:v.x!=='o'},off?'تم إلغاء الجدولة والتكرار':v.x==='o'?'تم حفظ الموعد لليوم ده بس':'تم حفظ الموعد وهيتكرر كل يوم')});break}
 case 'csend':await csend();break;
 case 'cdel':if(confirm('حذف الرسالة؟')){const r=await sb.rpc('chat_delete',{pw:PW,p_id:i});if(r.error)toast(r.error.message);else{CH=CH.filter(m=>m.id!==i);updChat()}}break;
 case 'delvis':{const v=VIS.find(x=>x.id===i);if(!v)break;if(confirm('حذف الاسم «'+v.name+'» من العربة دي بس؟'+(v.booked?' وعنده حجز فيها، هيتحذف معاه.':'')+' مفيش أي عربة تانية هتتأثر.'))rpc('staff_remove_visitor',{pw:PW,p_car:cid,p_vid:i,p_with_booking:!!v.booked},'تم حذف الاسم من العربة دي');break}
 case 'posstart':posStart(cid,false);render();break;
 case 'posstop':posStop(false);render();break;
 case 'rtrips':{const r=await sb.rpc('staff_rider_trips',{pw:PW,p_car:cid,p_vid:i});if(r.error)return toast(r.error.message);const d=r.data,f=x=>new Date(x+'T12:00:00').toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});alert(d.name+' - رحلاته في العربة دي (آخر 30 يوم): '+d.days.length+'\n'+(d.days.length?d.days.map(f).join('\n'):'مفيش رحلات مسجلة لسه (السجل بيبدأ من أول رحلة تنتهي بعد التحديث)')+'\n\nإجمالي رحلاته في العربة دي: '+(d.total||0));break}
 case 'abadd':{const v=VIS.find(y=>y.id===i);if(!v)break;const c=curCar();form('حجز تلقائي: '+v.name,[{k:'s',l:'محطة الركوب (فاضي = المحفوظة عند الراكب)',t:'sel',v:'',o:[['','—']].concat(P(c).map(x=>[x.id,x.name]))},{k:'d',l:'محطة النزول (فاضي = المحفوظة عند الراكب)',t:'sel',v:'',o:[['','—']].concat(D(c).map(x=>[x.name,x.name]))}],f=>rpc('staff_autobook_add',{pw:PW,p_car:cid,p_vid:i,p_stop:f.s?+f.s:null,p_drop:f.d||''},'اتضاف للحجز التلقائي'));break}
 case 'abdel':{if(confirm('حذف الاسم من الحجز التلقائي؟ (لو اتحجز بالفعل، حجزه الحالي مش هيتمسح)'))rpc('staff_autobook_remove',{pw:PW,p_car:cid,p_id:i},'اتحذف من الحجز التلقائي');break}
 case 'abdrv':{rpc('staff_set_ab_drivers',{pw:PW,p_car:cid,p_on:!(AB&&AB.drivers)},AB&&AB.drivers?'اتمنع السائق من إدارة الحجز التلقائي':'السائق دلوقتي يقدر يدير الحجز التلقائي في العربة دي');break}
 case 'clrvis':{const k=VIS.filter(x=>!x.booked).length;if(k&&confirm('مسح '+k+' اسم ماحجزوش من العربة دي بس (وشات الأسماء دي في العربة دي كمان)؟ الحاجزين والعربات التانية مش هيتأثروا.'))rpc('staff_clear_visitors',{pw:PW,p_car:cid},'تم مسح الأسماء اللي ماحجزتش');break}
 case 'addp':passForm(null,cid);break;
 case 'edit':passForm(x,cid);break;
 case 'del':confirm('حذف '+x.name+'؟')&&rpc('staff_delete',{pw:PW,p_id:i},'تم الحذف');break;
 case 'up':rpc('staff_move',{pw:PW,p_id:i,p_dir:-1});break;
 case 'dn':rpc('staff_move',{pw:PW,p_id:i,p_dir:1});break;
 case 'addstop':{const n=$('an').value.trim();if(n.length<2)return toast('اكتب اسم المحطة');const r=await rpc('staff_add_stop',{pw:PW,p_car:cid,p_kind:$('ak').value,p_name:n,p_after:+$('aa').value},'تمت إضافة المحطة');if(r)$('an').value='';break}
 case 'rens':{const s=ST.find(y=>y.id===i),n=prompt('الاسم الجديد للمحطة',s.name);if(n&&n.trim().length>1)rpc('staff_rename_stop',{pw:PW,p_id:i,p_name:n},'تم التعديل');break}
 case 'delstop':{const s=ST.find(y=>y.id===i);confirm('حذف محطة '+s.name+'؟')&&rpc('staff_delete_stop',{pw:PW,p_id:i},'تم الحذف');break}
 case 'savecar':{const v={};new FormData($('sf')).forEach((y,k)=>v[k]=y);saveCar(v,car,APP==='driver');break}
 case 'note':form('ملاحظة للسائق',[{k:'n',l:'اكتب ملاحظتك (السائق والمسؤولين بس هيشوفوها)',t:'area',v:mine[i]?mine[i].n:''}],async v=>{const r=await rpc('set_note',{p_id:i,p_secret:mine[i].s,p_note:v.n},'تم حفظ الملاحظة');if(r){mine[i].n=v.n.trim();saveMine();render()}});break;
 case 'cancel':if(confirm('إلغاء حجزك؟'))rpc('cancel_mine',{p_id:i,p_secret:mine[i].s},'تم إلغاء حجزك').then(r=>{if(r){delete mine[i];saveMine()}});break;
 default:if(typeof pageAct==='function')await pageAct(a,b,i,car)}}
$('app').onclick=onAct;
