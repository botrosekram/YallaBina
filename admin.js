/* admin.js - لوحة المسؤول */
const ADM=[['home','🏠','الرئيسية','#/'],['groups','🗂️','المجموعات','#/groups'],['settings','⚙️','الإعدادات','#/settings']];
const CT=[['control','🎛️','تحكم'],['riders','👥','ركاب'],['stops','🚏','محطات'],['chat','💬','شات'],['settings','⚙️','إعدادات'],['link','🔗','الرابط']];
function dl(name,text){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return true}catch(e){toast('تعذّر تحميل الملف');return false}}
function pickFile(cb){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const x=f.files&&f.files[0];if(!x)return;const r=new FileReader();r.onload=()=>cb(String(r.result));r.readAsText(x)};f.click()}
const safeN=s=>String(s||'').replace(/[^\w\u0600-\u06FF-]+/g,'_').slice(0,30),fdt=x=>new Date(x).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'});
const KIND={booking:'حجز',name:'اسم',names:'أسماء',car:'عربة كاملة',snapshot:'نسخة تلقائية'};
async function updTrash(){const el=$('tl');if(!el)return;const {data,error}=await sb.rpc('admin_trash_list',{pw:PW});if(error){el.innerHTML='<p class="mut">'+esc(error.message)+'</p>';return}
 el.innerHTML=data.length?'<p class="mut sm">أي حاجة بتتحذف بتتحفظ هنا 30 يوم. اضغط "استرجاع" لو حذفت حاجة بالغلط.</p>'+data.map(t=>`<div class="card"><b>${KIND[t.kind]||esc(t.kind)}: ${esc(t.label||'')}</b><div class="mut sm">${t.car?'🚐 '+esc(t.car)+' - ':''}${esc(t.actor||'')} - ${fdt(t.at)}</div><button data-a="trr" data-i="${t.id}" style="margin-top:8px">↩️ استرجاع</button></div>`).join(''):'<p class="mut">السلة فاضية.</p>'}
async function updAudit(){const el=$('tl');if(!el)return;const {data,error}=await sb.rpc('admin_audit_list',{pw:PW});if(error){el.innerHTML='<p class="mut">'+esc(error.message)+'</p>';return}
 el.innerHTML=data.length?data.map(a=>`<div class="card" style="padding:10px 14px"><b>${esc(a.action)}</b><div class="mut sm">${esc(a.actor||'')}${a.car?' - 🚐 '+esc(a.car):''}${a.detail?' - '+esc(a.detail):''}</div><div class="mut sm">${fdt(a.at)}</div></div>`).join(''):'<p class="mut">مفيش عمليات متسجلة لسه.</p>'}
const bkBtns=sc=>`<button data-a="bk" data-s="${sc}" data-d="1" style="width:100%;margin-top:8px">⬇️ تحميل نسخة (إعدادات + حجوزات وأسماء)</button><button data-a="bk" data-s="${sc}" data-d="0" style="width:100%;margin-top:8px">⬇️ تحميل الإعدادات والمحطات فقط</button><button data-a="rst" style="width:100%;margin-top:8px">⬆️ استرجاع من ملف</button>`;
function carCard(c){const bs=carB(c),cp=capOf(c),conf=Math.min(bs.length,cp),w=Math.max(0,bs.length-cp),p=cp===Infinity?0:Math.round(conf/cp*100),g=grp(c),cs=P(c).find(s=>s.ord===c.cur),wait=c.status==='open'&&!opened(c);
 return `<article class="cc ${c.status}" data-a="opencar" data-i="${c.id}" tabindex="0" role="button"><div class="ct"><b>${esc(c.name)}</b>${g?`<span class="tag">${esc(g.name)}</span>`:''}</div>
 ${c.details?`<div class="mut sm">${esc(c.details)}</div>`:''}${cp===Infinity?'':`<div class="bar"><i style="width:${p}%"></i></div>`}
 <div class="sm">${cp===Infinity?bs.length+' حاجز (غير محدودة العدد)':conf+'/'+cp+' مقعد'+(w?' - احتياطي '+w:'')}</div>
 <div class="sm mut">${c.depart?'🕒 '+t12(c.depart):''}${wait?' - ⏳ الحجز يفتح '+bt(c.book_at):''}${c.status==='going'&&cs?' - عند: '+esc(cs.name):''} - رحلات سابقة: ${c.trips_done||0}</div>
 <div class="sm mut">👥 مسجلين بالرابط: ${c.visitors||0} (حجزوا ${c.visitors_booked||0})</div>
 <div class="cb"><button data-a="opencar" data-i="${c.id}">فتح والتحكم</button><button data-a="copyp" data-i="${c.id}">🔗 نسخ الرابط</button><a class="wa" href="${waHref(c)}" target="_blank" rel="noopener noreferrer" data-a="wa">💬 واتساب</a></div></article>`}
function updHome(){const cnf=c=>Math.min(carB(c).length,capOf(c)),wt=c=>Math.max(0,carB(c).length-capOf(c));
 const ac=CARS.filter(c=>filt==='all'||(filt==='none'?!grp(c):c.group_id===+filt));
 const secs=[['🟢 عربات متاحة للحجز',ac.filter(c=>c.status==='open')],['🔒 عربات مغلقة / منتهية',ac.filter(c=>c.status==='closed'||c.status==='done')],['🚌 رحلات جارية الآن',ac.filter(c=>c.status==='going')]];
 const nOpen=CARS.filter(c=>c.status==='open').length,nClosed=CARS.filter(c=>c.status==='closed'||c.status==='done').length,nGo=CARS.filter(c=>c.status==='going').length,nNone=CARS.filter(c=>!grp(c)).length;
 $('tab').innerHTML=(PW.length<8?'<div class="notice">⚠️ باسورد المسؤول ضعيف. غيّره دلوقتي (8 أحرف على الأقل) <button data-a="go" data-p="settings">تغيير الباسورد</button></div>':'')+`<div class="top"><div><h1>لوحة التحكم</h1><div class="mut sm">المسؤول</div></div><button class="go" data-a="addcar">+ إضافة عربة</button></div>
 <div class="kpis"><div class="kpi"><b>${nOpen}</b>عربات متاحة</div><div class="kpi x"><b>${nClosed}</b>عربات مغلقة</div><div class="kpi a"><b>${nGo}</b>رحلات جارية</div>
 <div class="kpi"><b>${CARS.reduce((a,c)=>a+cnf(c),0)}</b>ركاب مؤكدين</div><div class="kpi x"><b>${CARS.reduce((a,c)=>a+wt(c),0)}</b>احتياطي</div><div class="kpi"><b>${CARS.reduce((a,c)=>a+(c.visitors||0),0)}</b>أسماء مسجلة بالروابط</div></div>
 <div class="chips"><button class="${filt==='all'?'on':''}" data-a="filt" data-v="all">الكل (${CARS.length})</button>${GR.map(g=>`<button class="${filt==g.id?'on':''}" data-a="filt" data-v="${g.id}">${esc(g.name)} (${CARS.filter(c=>c.group_id===g.id).length})</button>`).join('')}${nNone?`<button class="${filt==='none'?'on':''}" data-a="filt" data-v="none">بدون مجموعة (${nNone})</button>`:''}</div>`
 +secs.map(s=>`<details class="sec" open><summary>${s[0]} <span class="tag">${s[1].length}</span></summary><div class="gr">${s[1].map(carCard).join('')||'<p class="mut">لا توجد عربات هنا.</p>'}</div></details>`).join('')}
function updGroups(){$('gl').innerHTML='<div class="card"><b>المجموعات (الأقسام)</b>'+(GR.map(g=>`<div class="row"><div class="t">${esc(g.name)}<small>${CARS.filter(c=>c.group_id===g.id).length} عربة</small></div><div class="a"><button data-a="gren" data-i="${g.id}">تعديل</button><button data-a="gdel" data-i="${g.id}">✕</button></div></div>`).join('')||'<p class="mut">لا توجد مجموعات</p>')+'</div>'}
function tabLink(c){return `<div class="card"><b>رابط الركاب</b><div class="lk"><input readonly value="${esc(pLink(c.token))}" aria-label="رابط الركاب"><button data-a="copyp" data-i="${c.id}">نسخ</button></div><div class="qra"><a class="wa" href="${waHref(c)}" target="_blank" rel="noopener noreferrer" data-a="wa">💬 إرسال على واتساب</a><button data-a="qr">📱 كود QR للطباعة</button></div><p class="mut sm" style="margin:8px 0 0">كود QR واحد للعربة دي بس، تقدر تطبعه وتحطه في المحطة أو على باب العربة.</p></div>
 <div class="card"><b>رابط السائق</b><div class="lk"><input readonly value="${esc(dLink(c.token))}" aria-label="رابط السائق"><button data-a="copyd" data-i="${c.id}">نسخ</button></div><p class="mut sm" style="margin-bottom:0">السائق بيفتح الرابط ده ويكتب باسورد العربة (بتحدده من تبويب إعدادات).</p></div>
 <div class="card"><b>🧾 الأسماء المسجلة بالرابط</b><p style="margin:8px 0">${c.drivers_see_names?'✅ السائق شايف القايمة وبيقدر يحذف منها.':'🔒 مخفية عن السائق. إنت بس اللي بتشوفها (في تبويب الركاب).'}</p><button data-a="vtoggle" data-i="${c.id}">${c.drivers_see_names?'إخفاءها عن السائق':'إظهارها للسائق'}</button></div>
 <div class="card"><b>📍 التتبع المباشر</b><p style="margin:8px 0">${c.live_share?'✅ مفعّل للعربة دي. السائق بيشارك موقعه وقت الرحلة، والخريطة بتتحرك للركاب جوه «خط السير»، وموقع الراكب بيظهر للسائق والمسؤول بس.':'⛔ مقفول. العربة شغّالة عادي من غير أي تغيير.'}</p><button data-a="livetog" class="${c.live_share?'':'go'}" style="width:100%">${c.live_share?'إيقاف التتبع المباشر':'تفعيل التتبع المباشر للعربة دي'}</button><p class="mut sm" style="margin:8px 0 0">بيشتغل وقت الرحلة بس، وكل البيانات بتتمسح لما الرحلة تنتهي.</p></div>
 <div class="card"><b>💾 نسخة احتياطية للعربة دي</b><p class="mut sm" style="margin:8px 0">ملف على موبايلك فيه إعدادات العربة ومحطاتها (وحجوزاتها وأسماءها لو اخترت). الاسترجاع بيأثر على العربة دي بس.</p>${bkBtns('car')}</div>\n <div class="card danger"><b>منطقة الخطر (للمسؤول فقط)</b><button data-a="regen" style="width:100%;margin-top:8px">🔄 تغيير الروابط (القديمة بتبطل)</button><button class="red" data-a="delcar" style="width:100%;margin-top:8px">حذف العربة نهائيًا</button></div>`}
function render(){const r=R(),a=$('app');a.className='w'+(role?' wide':'');
 if(!sb){a.innerHTML='<div class="card">الصفحة لسه مش متوصلة بقاعدة البيانات. عدّل ملف config.js.</div>';setNav(null);return}
 if(!role){if(render.k!=='login'){render.k='login';a.innerHTML='<div class="card" style="max-width:380px;margin:30px auto"><b>دخول المسؤول</b><label for="pw">كلمة المرور</label><input id="pw" type="password" autocomplete="off"><button class="go" data-a="alogin" style="width:100%;margin-top:12px">دخول</button></div>'}setNav(null);return}
 if(!loaded){if(render.k!=='ld'){render.k='ld';a.innerHTML='<p class="mut">جارٍ التحميل…</p>'}setNav(null);return}
 if(r[0]==='car'){const c=curCar();if(!c){render.k='nf';a.innerHTML=notFound()+'<div style="text-align:center"><button data-a="go" data-p="">← الرئيسية</button></div>';setNav(null);return}
  const tab=CT.some(t=>t[0]===r[2])?r[2]:'control',key='car/'+c.id+'/'+tab;
  if(render.k!==key){render.k=key;updStops.k='';a.innerHTML='<div id="hd"></div>'+(tab==='stops'?stopsSkeleton():tab==='chat'?chatSkeleton():tab==='settings'?settingsSkeleton(c):'<div id="tab"></div>');window.scrollTo(0,0)}
  $('hd').innerHTML=carHead(c,'<div style="margin-top:8px"><button data-a="go" data-p="">← لوحة التحكم</button></div>');
  if(tab==='control')$('tab').innerHTML=tabControl(c);else if(tab==='riders')$('tab').innerHTML=tabRiders(c);else if(tab==='link')$('tab').innerHTML=tabLink(c);else if(tab==='stops')updStops(c);else if(tab==='chat')updChat();
  setNav(CT.map(t=>({h:`#/car/${c.id}/${t[0]}`,i:t[1],l:t[2],b:t[0]==='chat'?unreadN:0,on:t[0]===tab})));return}
 const tab=r[0]==='groups'?'groups':r[0]==='settings'?'settings':r[0]==='trash'?'trash':r[0]==='audit'?'audit':'home';
 if(render.k!==tab){render.k=tab;window.scrollTo(0,0);
  a.innerHTML=tab==='home'?'<div id="tab"></div>':tab==='groups'?'<div class="hd"><h1>المجموعات</h1></div><div id="gl"></div><div class="card"><b>إضافة مجموعة</b><label>الاسم<input id="gn" placeholder="مثلًا: جامعات"></label><button class="go" data-a="gadd" style="width:100%;margin-top:10px">إضافة</button></div>'
   :tab==='trash'||tab==='audit'?'<div class="hd"><h1>'+(tab==='trash'?'🗑️ سلة المحذوفات':'📜 سجل العمليات')+'</h1></div><div id="tl"><p class="mut">جارٍ التحميل…</p></div><div style="text-align:center;margin-top:12px"><button data-a="go" data-p="settings">← رجوع للإعدادات</button></div>'
   :'<div class="hd"><h1>الإعدادات</h1></div><div class="card"><b>تغيير باسورد المسؤول</b><label>الباسورد الجديد (8 أحرف على الأقل، حروف وأرقام)<input id="np" type="password" autocomplete="off"></label><button class="go" data-a="pws" style="width:100%;margin-top:10px">تغيير الباسورد</button></div><div class="card"><b>🛡️ النسخ الاحتياطي والأمان (للمسؤول فقط)</b><p class="mut sm" style="margin:8px 0">النسخة للموقع كله. فيها بيانات حساسة (أرقام تليفونات وروابط العربات وباسوردات السائقين مشفّرة)، احتفظ بيها في مكان خاص. لنسخة عربة واحدة افتحها من تبويب 🔗 الرابط.</p>'+bkBtns('all')+'<button data-a="go" data-p="trash" style="width:100%;margin-top:8px">🗑️ سلة المحذوفات</button><button data-a="go" data-p="audit" style="width:100%;margin-top:8px">📜 سجل العمليات</button></div><div class="card"><button data-a="out" style="width:100%">تسجيل خروج</button></div>'}
 if(tab==='home')updHome();else if(tab==='groups')updGroups();else if(tab==='trash')updTrash();else if(tab==='audit')updAudit();
 setNav(ADM.map(t=>({h:t[3],i:t[1],l:t[2],on:t[0]===(tab==='trash'||tab==='audit'?'settings':tab)})))}
$('app').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='pw'){const b=$('app').querySelector('[data-a=alogin]');b&&b.click()}};
async function pageAct(a,b,i,car){
 switch(a){
 case 'alogin':{await loginAdmin($('pw').value);break}
 case 'vtoggle':{const c=CARS.find(y=>y.id===i);if(c)await rpc('staff_set_names_visible',{pw:PW,p_car:i,p_on:!c.drivers_see_names},c.drivers_see_names?'اتخفت عن السائق':'اتظهرت للسائق');break}
 case 'opencar':go('car/'+i+'/control');break;
 case 'livetog':{if(!car)break;rpc('staff_set_live',{pw:PW,p_car:car.id,p_on:!car.live_share},car.live_share?'اتقفل التتبع المباشر للعربة دي':'اتفعّل التتبع المباشر للعربة دي');break}
 case 'bk':{const sc=b.dataset.s,wd=b.dataset.d==='1',cid=sc==='car'&&car?car.id:null;const r=await sb.rpc('admin_export',{pw:PW,p_car:cid,p_data:wd});if(r.error)return toast(r.error.message);
  if(dl((cid?'hagz-'+safeN(car.name):'hagz-all')+'-'+(wd?'full':'config')+'-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(r.data)))toast('تم تحميل النسخة. احتفظ بيها في مكان آمن');break}
 case 'rst':{pickFile(async txt=>{let j;try{j=JSON.parse(txt)}catch(e){return toast('الملف مش سليم')}
  if(!j||j.app!=='hagz'||!Array.isArray(j.cars))return toast('الملف ده مش نسخة احتياطية للتطبيق');
  const nm=j.scope==='all'?'كل الموقع ('+j.cars.length+' عربة)':'عربة «'+((j.cars[0]&&j.cars[0].name)||'')+'»';
  if(!confirm('استرجاع '+nm+' من الملف (نسخة '+fdt(j.at)+')؟\n'+(j.with_data?'الحجوزات والأسماء الحالية للعربات اللي في الملف هتتبدل بالموجود في الملف.':'الإعدادات والمحطات بس. الحجوزات الحالية مش هتتأثر.')+'\nرابط العربة وباسورد السائق وحالة الرحلة بيفضلوا زي ما هم. هتتحفظ نسخة تلقائية من الحالة الحالية في سلة المحذوفات.'))return;
  const r=await rpc('admin_import',{pw:PW,p_data:j},'تم الاسترجاع من الملف');if(r)render()});break}
 case 'trr':{const r=await sb.rpc('admin_trash_restore',{pw:PW,p_id:i});if(r.error)return toast(r.error.message);toast(r.data||'تم الاسترجاع');await load();updTrash();break}
 case 'copyp':{const c=CARS.find(y=>y.id===i);if(c)copy(pLink(c.token),'تم نسخ رابط الركاب');break}
 case 'copyd':{const c=CARS.find(y=>y.id===i);if(c)copy(dLink(c.token),'تم نسخ رابط السائق');break}
 case 'filt':filt=b.dataset.v;render();break;
 case 'addcar':form('إضافة عربة جديدة',carFields(null,false),v=>saveCar(v,null,false));break;
 case 'regen':if(confirm('تغيير روابط '+car.name+'؟ الروابط القديمة هتبطل تفتح فورًا، وهتبعت الجديدة للركاب والسائق (التفاصيل والحجوزات بتفضل زي ما هي).')){const r=await rpc('staff_regen_token',{pw:PW,p_id:car.id});if(r)showCreds(r.data,null)}break;
 case 'delcar':if(confirm('حذف '+car.name+' نهائيًا مع كل حجوزاتها؟')&&confirm('متأكد؟ الروابط بتاعتها هتبطل تفتح ومفيش رجوع')){const r=await rpc('staff_delete_car',{pw:PW,p_id:car.id},'تم حذف العربة والروابط بتاعتها');if(r)go('')}break;
 case 'gadd':{const n=$('gn').value.trim();if(n.length<2)return toast('اكتب اسم المجموعة');const r=await rpc('staff_add_group',{pw:PW,p_name:n},'تمت الإضافة');if(r)$('gn').value='';break}
 case 'gren':{const g=GR.find(y=>y.id===i),n=prompt('الاسم الجديد',g.name);if(n&&n.trim().length>1)rpc('staff_rename_group',{pw:PW,p_id:i,p_name:n},'تم التعديل');break}
 case 'gdel':{const g=GR.find(y=>y.id===i);if(confirm('حذف مجموعة '+g.name+'؟ العربات اللي فيها هتفضل موجودة بدون مجموعة.'))rpc('staff_delete_group',{pw:PW,p_id:i},'تم الحذف');break}
 case 'pws':{const v=$('np').value;if(v.length<8)return toast('الباسورد لازم يكون 8 أحرف على الأقل');const r=await rpc('staff_set_pw',{pw:PW,newpw:v});if(r){toast('تم تغيير الباسورد. سجّل دخول بالباسورد الجديد');logout()}break}
 }}
start();
