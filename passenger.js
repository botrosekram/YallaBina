/* passenger.js - صفحة الراكب */
const TABS=[['book','✍️','احجز'],['list','👥','القايمة'],['route','🛣️','خط السير'],['chat','💬','الشات'],['settings','⚙️','الإعدادات']];
let PN=null,PH=null,visitK=null,visitT=0,PREF=null,prefK=null,LIVEP=null,liveT=0,LOCON=false,mbT=0,mbK='',TRIPS=null,tripsT=0,MAP=null,MAPK=null,MARK=null,MAPAT=null;try{document.addEventListener('visibilitychange',()=>{if(!document.hidden)visitT=0})}catch(e){}   // اسم الراكب المسجّل على جهازه (من السيرفر): null=بيتحمّل، ''=لسه مسجّلش
async function afterAuth(){if(!ybRole())return;try{const {data,error}=await sb.rpc('dev_name',{p_dev:dev});PN=error?'':(data||'')}catch(e){PN=''}
 PH=null;if(PN){try{const {data,error}=await sb.rpc('dev_phone',{p_dev:dev});PH=error?'':(data||'')}catch(e){PH=''}}}
const PHMSG='الرقم لازم يكون من 10 لـ 15 رقم (مثلًا 01012345678 أو +201012345678)';
function phClean(t){let s=String(t||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\s\u200e\u200f\u202a-\u202e\u00a0\-().]/g,'');if(!s)return '';if(s.slice(0,2)==='00')s='+'+s.slice(2);return /^\+?\d{10,15}$/.test(s)?s:false}   // false = رقم غلط، '' = فاضي
async function savePhone(t){if(!String(t||'').trim())return toast('رقم الهاتف مطلوب');const p=phClean(t);if(!p)return toast(PHMSG);const {data,error}=await sb.rpc('dev_set_phone',{p_dev:dev,p_phone:p});if(error)return toast(error.message);PH=data||PH;render();toast('تم حفظ الرقم')}

/* الخريطة جوه التطبيق في تبويب «خط السير» تحت المحطات (Leaflet + OpenStreetMap) */
const mapHtml=()=>`<div id="mapwrap" hidden><div class="maphead"><b>🗺️ موقع العربة على الخريطة</b><span id="mapstat" class="mut sm"></span><button data-a="mapcenter" style="padding:4px 10px;font-size:13px">🎯 توسيط</button></div><div id="map"></div><p class="mapnote">الخريطة بتتحرك مع العربة تلقائيًا وقت الرحلة، وتقدر تكبّر أو تحرّكها بإيدك.</p></div>`;
function mapCenter(){if(!MAP||!MARK||!MARK.getLatLng)return;MAP.panTo(MARK.getLatLng(),{animate:true,duration:0.6});MAP.setZoom(14)}
function syncMap(c){
 const wrap=$('mapwrap');if(!wrap)return;
 const pp=LIVEP&&LIVEP.pos,show=!!(c.status==='going'&&LIVEP&&LIVEP.enabled&&LIVEP.confirmed);
 wrap.hidden=!show;
 const st=$('mapstat');if(st)st.textContent=pp?'🚌 آخر تحديث: '+agoTxt(pp.at):'السائق لسه ما شاركش موقعه';
 if(!show)return;
 if(typeof L==='undefined'||!L||!$('map'))return;   // لو Leaflet مش محمّل (نت ضعيف) سيب الخريطة فاضية بدل ما يعلّق التطبيق
 const key=R()[1]||'';
 if(!MAP||MAPK!==key){
  if(MAP){try{MAP.remove()}catch(e){}}
  MAPK=key;MARK=null;MAPAT=null;
  MAP=L.map('map',{zoomControl:true}).setView([30.0444,31.2357],11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(MAP);
  const ico=L.divIcon({className:'',html:'<div class="yb-icon">🚌</div>',iconSize:[30,30],iconAnchor:[15,15]});
  if(pp)MARK=L.marker([+pp.lat,+pp.lng],{icon:ico}).addTo(MAP);
 }
 if(pp){const la=+pp.lat,ln=+pp.lng;if(isFinite(la)&&isFinite(ln)){
  if(!MARK){const ico=L.divIcon({className:'',html:'<div class="yb-icon">🚌</div>',iconSize:[30,30],iconAnchor:[15,15]});MARK=L.marker([la,ln],{icon:ico}).addTo(MAP);MAP.setView([la,ln],14)}
  else{MARK.setLatLng([la,ln]);if(MAPAT!==pp.at)MAP.panTo([la,ln],{animate:true,duration:0.6})}
  MAPAT=pp.at;
 }}
}
function liveHtml(){if(!LIVEP||!LIVEP.enabled||!LIVEP.going||!LIVEP.confirmed)return '';const sh=LOCON||!!LIVEP.mine_at;
  return `<div class="card" style="margin-top:10px"><b>📍 التتبع المباشر</b>${(()=>{const pp=LIVEP.pos;return pp?`<a class="call" style="display:block;text-align:center;padding:10px;margin:8px 0" href="#/car/${encodeURIComponent(R()[1]||'')}/route">🗺️ فين العربة دلوقتي؟ (${agoTxt(pp.at)}) - افتحها في «خط السير»</a>`:'<p class="mut sm" style="margin:8px 0">السائق لسه ما شاركش موقعه.</p>'})()}<button data-a="shareloc" style="width:100%">${sh?'🔄 تحديث موقعي':'📍 شارك موقعي مع السائق'}</button>${sh?'<button data-a="stoploc" style="width:100%;margin-top:6px">إيقاف مشاركة موقعي</button>':''}<p class="mut sm" style="margin:8px 0 0">موقعك بيظهر للسائق والمسؤول بس، وبيتمسح لما الرحلة تخلص.</p></div>`}
const myBk=()=>CARS[0]?carB(CARS[0]).find(x=>x.id in mine):null;
function locPush(quiet){const mb=myBk();if(!mb)return;if(!navigator.geolocation){if(!quiet)toast('موبايلك مش بيدعم تحديد الموقع');return}
 navigator.geolocation.getCurrentPosition(async p=>{const r=await sb.rpc('book_loc_set',{p_id:mb.id,p_secret:mine[mb.id].s,p_lat:p.coords.latitude,p_lng:p.coords.longitude});if(r.error){if(!quiet)toast(r.error.message);else LOCON=false;return}
  const first=!LOCON;LOCON=true;if(LIVEP)LIVEP.mine_at=new Date().toISOString();clearInterval(locPush.h);locPush.h=setInterval(()=>{if(LOCON&&!document.hidden&&CARS[0]&&CARS[0].status==='going')locPush(true)},45000);if(!quiet||first)toast('موقعك بيتشارك مع السائق');render()},
  e=>{if(!quiet)toast(e&&e.code===1?'لازم تسمح للتطبيق بالموقع من إعدادات المتصفح':'مقدرناش نحدد موقعك. جرّب تاني')},{enableHighAccuracy:true,timeout:15000,maximumAge:10000})}
async function stopLoc(){const mb=myBk();LOCON=false;clearInterval(locPush.h);if(LIVEP)LIVEP.mine_at=null;if(mb)await sb.rpc('book_loc_clear',{p_id:mb.id,p_secret:mine[mb.id].s});toast('اتوقفت مشاركة موقعك');render()}
function bkLabel(){const c=CARS[0],st=$('st'),dr=$('dr'),b=$('bk');if(!c||!st||!dr||!b)return;const sn=(P(c).find(x=>String(x.id)===st.value)||{}).name,dn=dr.value==='other'?(($('dro')||{}).value||'').trim():dr.value;b.textContent=sn&&dn?'احجز: '+sn+' ← '+dn:'احجز'}
function fillSel(c){const k=JSON.stringify(ST.filter(s=>s.car_id===c.id));if(fillSel.k===k||!$('st'))return;fillSel.k=k;const s=$('st').value,d=$('dr').value;
 $('st').innerHTML='<option value="">اختر محطة الركوب</option>'+P(c).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')+'<option value="other">أخرى (اكتب وصف مكانك)</option>';
 $('dr').innerHTML='<option value="">اختر محطة النزول</option>'+D(c).map(x=>`<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('')+'<option value="other">أخرى (اكتب اسم المحطة)</option>';
 if(s)$('st').value=s;if(d)$('dr').value=d;
 let pa=false;if(!s&&PREF&&PREF.s&&P(c).some(x=>x.id==PREF.s)){$('st').value=String(PREF.s);pa=true}
 if(!d&&PREF&&PREF.d){if(D(c).some(x=>x.name===PREF.d))$('dr').value=PREF.d;else{$('dr').value='other';$('dro').hidden=false;$('dro').value=PREF.d}pa=true}
 if($('prefnote'))$('prefnote').hidden=!pa;bkLabel()
 if(!P(c).length)$('st').value='other';if(!D(c).length)$('dr').value='other';
 $('pko').hidden=$('st').value!=='other';$('dro').hidden=$('dr').value!=='other'}
function render(){const r=R(),a=$('app');
 if(!ybRole()){if(render.k!=='welcome'){render.k='welcome';a.innerHTML=chooseRoleHtml();setNav(null);window.scrollTo(0,0)}return}
 if(!sb){a.innerHTML='<div class="card">الصفحة لسه مش متوصلة بقاعدة البيانات. عدّل ملف config.js.</div>';setNav(null);return}
 if(PN===null){if(render.k!=='ld0'){render.k='ld0';a.innerHTML='<p class="mut">جارٍ التحميل…</p>'}setNav(null);return}
 if(!PN||!PH){if(render.k!=='gate'){render.k='gate';a.innerHTML='<div class="card" style="max-width:420px;margin:30px auto;text-align:center"><img src="logo.jpg" alt="" class="wlogo" style="display:block;margin:0 auto 8px"><h1>👋 أهلًا بيك في ${BRAND}</h1><input id="gn" maxlength="30" placeholder="اكتب اسمك" autocomplete="off" aria-label="اسمك"><input id="gp" type="tel" inputmode="tel" dir="ltr" maxlength="20" placeholder="رقم موبايلك" autocomplete="tel" aria-label="رقم موبايلك" style="margin-top:8px"><button class="go" data-a="regname" style="width:100%;margin-top:12px;padding:13px">متابعة</button></div>';if(PN&&$('gn'))$('gn').value=PN}setNav(null);return}
 if(r[0]!=='car'||!r[1]){let lc=null;try{lc=localStorage.getItem('lastCar')}catch(e){}if(lc&&!r.length){go('car/'+lc);return}
  if(render.k!=='home'){render.k='home';a.innerHTML='<div class="card" style="text-align:center;margin-top:40px"><img src="logo.jpg" alt="${BRAND}" class="wlogo" style="display:block;margin:0 auto 8px"><h1>${BRAND}</h1><p class="slogan">${SLOGAN}</p><p class="mut">للحجز، ادخل من الرابط اللي بعتهولك السائق أو المسؤول، أو الصق الرابط (أو الكود) هنا:</p><input id="lk" placeholder="الصق رابط العربة هنا" style="direction:ltr" autocomplete="off"><button class="go" data-a="openlink" style="width:100%;margin-top:10px">فتح العربة</button><p class="switchrole">سائق؟ <a href="driver.html">صفحة السائق</a> · <a href="admin.html">المسؤول</a> · <button data-a="switchrole" style="padding:2px 8px;font-size:12px">إعادة اختيار الدور</button></p></div>'}setNav(null);return}
 if(!loaded){if(render.k!=='ld'){render.k='ld';a.innerHTML='<p class="mut">جارٍ التحميل…</p>'}setNav(null);return}
 const c=CARS[0];if(!c){render.k='nf';try{localStorage.removeItem('lastCar')}catch(e){}a.innerHTML=notFound();setNav(null);return}
 try{localStorage.setItem('lastCar',r[1])}catch(e){}
 if(PN&&prefK!==r[1]){prefK=r[1];Promise.resolve(sb.rpc('my_pref',{p_token:r[1],p_dev:dev})).then(x=>{if(x&&!x.error&&x.data){PREF=x.data;fillSel.k='';if(CARS[0]&&(R()[2]||'book')==='book')fillSel(CARS[0])}},()=>{})}
 if(PN&&(TABS.some(t=>t[0]===r[2])?r[2]:'book')==='settings'&&Date.now()-tripsT>120000){tripsT=Date.now();Promise.resolve(sb.rpc('my_trips',{p_dev:dev})).then(x=>{if(x&&!x.error&&x.data){TRIPS=x.data;render()}},()=>{})}   // سجل رحلات الراكب
 if(PN&&(mbT===0||mbK!==r[1]||Date.now()-mbT>10000)&&carB(c).some(x=>x.name===PN&&!(x.id in mine))){mbT=Date.now();mbK=r[1];Promise.resolve(sb.rpc('my_booking',{p_token:r[1],p_dev:dev})).then(x=>{const d=x&&!x.error&&x.data;if(d&&d.id&&!(d.id in mine)){mine[d.id]={s:d.secret,n:''};saveMine();loadChat.me=0;render()}},()=>{})}   // لو اتحجزتله تلقائي، الحجز يظهر عنده ويقدر يلغيه
 if(PN&&c.status==='going'){const mb=carB(c).find(x=>x.id in mine);if(mb&&Date.now()-liveT>(LIVEP&&LIVEP.enabled===false?60000:8000)){liveT=Date.now();Promise.resolve(sb.rpc('live_info',{p_id:mb.id,p_secret:mine[mb.id].s})).then(x=>{if(x&&!x.error){const j=JSON.stringify(x.data||null);if(j!==JSON.stringify(LIVEP)){LIVEP=x.data||null;render()}}},()=>{})}}else if(c.status!=='going'&&(LIVEP||LOCON)){LIVEP=null;LOCON=false;clearInterval(locPush.h);if(MAP){try{MAP.remove()}catch(e){}MAP=null;MARK=null}}   // التتبع المباشر (تجريبي): للحاجزين وقت الرحلة بس
 if(PN&&(visitK!==r[1]||Date.now()-visitT>60000)){visitK=r[1];visitT=Date.now();Promise.resolve(sb.rpc('visit',{p_token:r[1],p_dev:dev})).then(x=>{if(x&&x.error)console.warn('visit',x.error.message)},()=>{})}   // بيتكرر كل دقيقة وعند الرجوع للتطبيق، عشان الاسم يفضل ظاهر عند المسؤول
 const tab=TABS.some(t=>t[0]===r[2])?r[2]:'book',key=r[1]+'|'+tab;
 if(render.k!==key){render.k=key;mount(tab);window.scrollTo(0,0)}
 upd(tab,c);setNav(TABS.map(t=>({h:`#/car/${r[1]}/${t[0]}`,i:t[1],l:t[2],b:t[0]==='chat'?unreadN:0,on:t[0]===tab})))}
function mount(tab){const a=$('app'),hd='<div id="hd"></div>';
 if(tab!=='route'&&MAP){try{MAP.remove()}catch(e){}MAP=null;MARK=null;MAPK=null}
 if(tab==='book'){fillSel.k='';a.innerHTML=hd+`<div id="bres"></div><div id="nt"></div>
 <div class="card" id="fm"><b>احجز مقعدك</b>
 <label for="st">هتركب منين؟</label><select id="st"></select>
 <input id="pko" placeholder="اكتب وصف مكانك (الشارع - العمارة - علامة مميزة)" hidden style="margin-top:8px">
 <label for="dr">هتنزل فين؟</label><select id="dr"></select>
 <input id="dro" placeholder="اكتب اسم محطة النزول" hidden style="margin-top:8px">
 <p class="mut sm" id="prefnote" hidden style="margin:10px 0 0">✅ محطاتك المحفوظة اتحطت تلقائي، وتقدر تغيّرها في أي وقت.</p>
  <button class="go" data-a="book" id="bk" style="width:100%;margin-top:14px;padding:13px">احجز</button></div>`;
  $('st').onchange=()=>{$('pko').hidden=$('st').value!=='other';bkLabel()};$('dr').onchange=()=>{$('dro').hidden=$('dr').value!=='other';bkLabel()};$('dro').oninput=bkLabel}
 else if(tab==='list')a.innerHTML=hd+'<div class="card"><b>قائمة الحجز</b><div id="list"></div></div>';
 else if(tab==='chat')a.innerHTML=hd+chatSkeleton();
 else if(tab==='settings')a.innerHTML=hd+'<div id="stt"></div>';
 else a.innerHTML=hd+'<div class="card"><b>خط السير</b><div id="mt"></div>'+mapHtml()+'</div>'}
/* زرار الحجز: متعطّل قبل الميعاد ويتفعّل في الثانية بالظبط (بتوقيت السيرفر) */
/* عدّاد الزرار: أيام ← ساعات (أكتر من ساعة) ← دقايق وثواني في آخر ساعة بس */
const arU=(n,one,two,few,many)=>n===1?one:n===2?two:(n>=3&&n<=10)?n+' '+few:n+' '+many;
function cdText(rem){const s=Math.ceil(rem/1000);
 if(s>=172800)return 'يفتح بعد '+Math.floor(s/86400)+' يوم';
 if(s>=3600)return 'يفتح بعد '+arU(Math.floor(s/3600),'ساعة','ساعتين','ساعات','ساعة');
 if(s>=60)return 'يفتح بعد '+Math.floor(s/60)+' دقيقة و '+(s%60)+' ثانية';
 return 'يفتح بعد '+s+' ثانية'}
function settingsHtml(){const has=typeof Notification!=='undefined',on=has&&Notification.permission==='granted'&&lsGet('notif')==='1',den=has&&Notification.permission==='denied',inst=standalone();
 return `<div class="card"><b>📅 رحلاتي (آخر 30 يوم)</b>${TRIPS===null?'<p class="mut sm" style="margin:8px 0">…</p>':TRIPS.length?`<p style="margin:8px 0">عدد الرحلات: <b>${TRIPS.length}</b></p>`+TRIPS.map(t=>`<div class="row"><div class="t"><b>${new Date(t.d+'T12:00:00').toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}</b><small>${esc(t.car)}</small></div></div>`).join(''):'<p class="mut sm" style="margin:8px 0">مفيش رحلات مسجلة لسه. بتتسجل أول ما الرحلة بتنتهي.</p>'}</div>
 <div class="card"><b>📞 رقم موبايلك</b><p style="margin:8px 0">${PH===null?'…':`<span dir="ltr">${esc(PH)}</span>`}</p><button data-a="setph">تعديل الرقم</button><p class="mut sm" style="margin-bottom:0">الرقم بيظهر للسائق والمسؤول بس، ومش بيظهر لباقي الركاب.</p></div>
 <div class="card"><b>👤 اسمك</b><p style="margin:8px 0">${esc(PN)}</p><button data-a="rename">تغيير الاسم</button><p class="mut sm" style="margin-bottom:0">بيتثبت بعد أول حجز أو رسالة.</p></div>
 <div class="card"><b>🔔 الإشعارات</b><p style="margin:8px 0">${!has?'المتصفح ده مش بيدعم الإشعارات.':on?'✅ شغّالة. هتوصلك إشعارات الرحلة والشات.':den?'⛔ ممنوعة. فعّلها من إعدادات المتصفح أو الموبايل للموقع.':'مش مفعّلة.'}</p>${has&&!on&&!den?'<button class="go" data-a="ntf">تفعيل الإشعارات</button>':''}</div>
 <div class="card"><b>📲 تثبيت التطبيق</b><p style="margin:8px 0">${inst?'✅ التطبيق مثبّت على موبايلك.':'ثبّت التطبيق عشان يفتح مباشرة من الشاشة الرئيسية.'}</p>${inst?'':'<button class="go" data-a="inst">تثبيت التطبيق</button>'}</div>
 <div class="card"><b>🔄 اختيار الدور</b><p class="mut sm">لو فتحت التطبيق بصفة غلط، ترجع لشاشة اختيار راكب / سائق.</p><button data-a="switchrole" style="width:100%">تغيير الدور</button></div>`}
function tickBtn(){const c=CARS[0],b=$('bk');if(!c||!b||(R()[2]||'book')!=='book'||(c.status!=='open'&&c.status!=='going')||c.book_closed)return;
 const rem=c.book_at?Date.parse(c.book_at)-(Date.now()+skew):0;
 if(rem>0){const t='⏳ '+cdText(rem);if(b.textContent!==t)b.textContent=t;b.disabled=true}
 else{if(b.disabled||!/^احجز/.test(b.textContent)){b.disabled=false;bkLabel()}}}
function upd(tab,c){const bs=carB(c),conf=bs.slice(0,capOf(c)),g=grp(c);
 $('hd').innerHTML=`<div class="hello">أهلًا يا <b>${esc(PN)}</b> 👋</div><div class="hd"><div class="top"><h1>${esc(c.name)} ${g?`<span class="tag">${esc(g.name)}</span>`:''}</h1></div>${c.details?`<p class="mut" style="margin:4px 0">${esc(c.details)}</p>`:''}</div>${(tab==='book'||tab==='list')?banHtml(c)+`<div class="mini">${cntHtml(c,conf,bs.length-conf.length)}</div>`:''}${liveHtml()}`;
 if(tab==='book'){fillSel(c);const open=(c.status==='open'||c.status==='going')&&!c.book_closed;$('fm').hidden=!open;
  $('nt').innerHTML=open?(opened(c)?'':'<div class="notice">⏳ الحجز لسه مفتحش، هيفتح '+bt(c.book_at)+'. جهّز محطتك دلوقتي، وزرار «احجز» هيتفعّل لوحده في الميعاد بالظبط. الأولوية لأسرع حجز.</div>'):'<div class="notice">الحجز مقفول لهذه العربة.</div>';
  $('bres').innerHTML=LAST&&LAST.car===c.id?`<div class="card" style="border:2px solid var(--go)"><div class="top"><b>✅ تم تسجيل حجزك</b><button data-a="bresx" aria-label="إغلاق">✕</button></div><p style="margin:6px 0 0">${esc(LAST.name)} - ${esc(LAST.pos)}</p><p style="margin:4px 0 0">🕒 وقت حجزك بالظبط: <b dir="ltr">${esc(LAST.time)}</b></p></div>`:'';
  tickBtn()}
 else if(tab==='list')$('list').innerHTML=rowsHtml(c,bs,false);
 else if(tab==='chat')updChat();
 else if(tab==='settings')$('stt').innerHTML=settingsHtml();
 else{$('mt').innerHTML=metroHtml(c,conf);syncMap(c)}}
async function doBook(){const c=CARS[0];if(!c||!PN)return;if((c.status!=='open'&&c.status!=='going')||c.book_closed)return toast('الحجز مقفول');
 if(!opened(c))return toast('الحجز لسه مفتحش');
 const sv=$('st').value,pt=$('pko').value.trim(),dv=$('dr').value,drop=dv==='other'?$('dro').value.trim():dv;
 if(carB(c).some(x=>nk(x.name)===nk(PN)))return toast('الاسم ده محجوز بالفعل في العربة دي');
 if(c.capacity!=null&&carB(c).some(x=>x.id in mine))return toast('انت حاجز قبل كده في العربة دي من الجهاز ده');
 if(!sv)return toast('اختار محطة الركوب');
 if(sv==='other'&&pt.length<3)return toast('اكتب وصف مكانك (الشارع / العمارة)');if(drop.length<2)return toast('اختار محطة النزول أو اكتبها');
 const args={p_token:R()[1],p_name:PN,p_stop:sv==='other'?0:+sv,p_pick:sv==='other'?pt:'',p_drop:drop,p_dev:dev};
 let res=null,err=null;
 for(let k=0;k<8;k++){const x=await sb.rpc('book',args);if(!x.error){res=x;break}err=x.error;if(/لسه مفتحش/.test(err.message))await new Promise(z=>setTimeout(z,250));else break}   // لو وصلت قبل السيرفر بأجزاء من الثانية: يعيد المحاولة
 if(!res){toast(err.message);return}
 mine[res.data.id]={s:res.data.secret,n:''};saveMine();loadChat.me=0;PREF={s:sv==='other'?(PREF&&PREF.s):+sv,d:drop};$('pko').value='';
 await load();
 const cc=CARS[0]||c,pos=carB(cc).findIndex(x=>x.id===res.data.id)+1,cp=capOf(cc);
 LAST={car:cc.id,name:PN,pos:pos<=cp?'رقمك '+pos+' (مؤكد)':'احتياطي رقم '+(pos-cp),time:bt(res.data.created_at,'ms')};render();toast(pos<=cp?`تم حجزك، رقمك ${pos}`:`العربة مكتملة، انت احتياطي رقم ${pos-cp}`)}
async function pageAct(a){
 if(a==='mapcenter'){mapCenter();return}
  if(a==='switchrole'){setYbRole('');render.k='';render();return}
  if(a==='inst'){await doInstall();render();return}
 if(a==='ntf'){await doNotif();return}
 if(a==='regname'){const n=(($('gn')||{}).value||'').trim();if(n.length<2)return toast('اكتب اسمك (حرفين على الأقل)');const raw=(($('gp')||{}).value||'').trim();if(!raw)return toast('رقم الهاتف مطلوب');const ph=phClean(raw);if(!ph)return toast(PHMSG);const {data,error}=await sb.rpc('dev_signup',{p_dev:dev,p_name:n,p_phone:ph,p_token:(R()[0]==='car'?R()[1]:null)});if(error)return toast(error.message);PN=data||n;PH=ph;loadChat.me=0;render();return}
 if(a==='shareloc'){locPush(false);return}
 if(a==='stoploc'){stopLoc();return}
 if(a==='setph'){form('رقم التليفون',[{k:'p',l:'رقم موبايلك (بيظهر للسائق والمسؤول بس)',t:'tel',v:PH||''}],v=>savePhone(v.p));return}
 if(a==='rename'){form('تغيير الاسم',[{k:'n',l:'اسمك الجديد (بيتثبت بعد أول حجز أو رسالة)',v:PN}],async v=>{const {data,error}=await sb.rpc('dev_rename',{p_dev:dev,p_name:v.n});if(error){const m=error.message||'';return /اتثبت/.test(m)?alert(m+'\n\nلو عايز تغيّر اسمك: اطلب من المسؤول يحذف اسمك من العربة، وبعدها سجّل اسمك الجديد.'):toast(m)}PN=data;loadChat.me=0;render();toast('تم تغيير الاسم')});return}
 if(a==='openlink'){const m=(($('lk')||{}).value||'').match(/[0-9a-f]{24}/i);if(!m)return toast('الرابط أو الكود غير صحيح');return go('car/'+m[0].toLowerCase())}
 if(a==='book')return doBook();if(a==='bresx'){LAST=null;render()}}
$('app').addEventListener&&$('app').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='gn'||e.target.id==='gp')){e.preventDefault();pageAct('regname')}});
setInterval(tickBtn,250);
start();
