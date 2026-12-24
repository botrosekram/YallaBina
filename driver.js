/* driver.js - صفحة السائق (لعربته بس) */
const TABS=[['control','🎛️','التحكم'],['riders','👥','الركاب'],['stops','🚏','المحطات'],['chat','💬','الشات'],['settings','⚙️','الإعدادات']];
function render(){const r=R(),a=$('app');setYbRole('driver');
 if(!sb){a.innerHTML='<div class="card">الصفحة لسه مش متوصلة بقاعدة البيانات. عدّل ملف config.js.</div>';setNav(null);return}
 if(r[0]!=='car'||!r[1]){let ld=null;try{ld=localStorage.getItem('lastDrv')}catch(e){}if(ld&&!r.length){go('car/'+ld);return}render.k='home';a.innerHTML='<div class="card" style="text-align:center;margin-top:40px"><img src="logo.jpg" alt="${BRAND}" class="wlogo" style="display:block;margin:0 auto 8px"><h1>${BRAND} - السائق</h1><p class="slogan">${SLOGAN}</p><p class="mut">ادخل من رابط السائق اللي بعتهولك المسؤول، أو الصق الرابط هنا:</p><input id="lk" placeholder="الصق رابط السائق هنا" style="direction:ltr" autocomplete="off"><button class="go" data-a="openlink" style="width:100%;margin-top:10px">فتح</button><p class="switchrole">راكب؟ <a href="./">صفحة الراكب</a> · <a href="admin.html">المسؤول</a></p></div>';setNav(null);return}
 if(!loaded){if(render.k!=='ld'){render.k='ld';a.innerHTML='<p class="mut">جارٍ التحميل…</p>'}setNav(null);return}
 const c=CARS[0];if(!c){render.k='nf';try{localStorage.removeItem('lastDrv')}catch(e){}a.innerHTML=notFound();setNav(null);return}
 try{localStorage.setItem('lastDrv',r[1])}catch(e){}
 if(!role){if(render.k!==r[1]+'|login'){render.k=r[1]+'|login';a.innerHTML=`<div class="card" style="max-width:380px;margin:30px auto"><b>دخول السائق</b><div class="mut sm">${esc(c.name)}</div><label for="pw">باسورد السائق</label><input id="pw" type="password" autocomplete="off"><button class="go" data-a="dlogin" style="width:100%;margin-top:12px">دخول</button></div>`}setNav(null);return}
 const tab=TABS.some(t=>t[0]===r[2])?r[2]:'control',key=r[1]+'|'+tab+'|'+role;
 if(render.k!==key){render.k=key;updStops.k='';a.innerHTML='<div id="hd"></div>'+(tab==='stops'?stopsSkeleton():tab==='chat'?chatSkeleton():tab==='settings'?settingsSkeleton(c):'<div id="tab"></div>');window.scrollTo(0,0)}
 $('hd').innerHTML=carHead(c,`<div style="margin-top:8px"><button data-a="out">خروج (${role==='admin'?'مسؤول':'سائق'})</button></div>`);
 if(tab==='control')$('tab').innerHTML=tabControl(c);else if(tab==='riders')$('tab').innerHTML=tabRiders(c);else if(tab==='stops')updStops(c);else if(tab==='chat')updChat();
 setNav(TABS.map(t=>({h:`#/car/${r[1]}/${t[0]}`,i:t[1],l:t[2],b:t[0]==='chat'?unreadN:0,on:t[0]===tab})))}
$('app').onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='pw'){const b=$('app').querySelector('[data-a=dlogin]');b&&b.click()}};
async function pageAct(a){if(a==='openlink'){const m=(($('lk')||{}).value||'').match(/[0-9a-f]{24}/i);if(!m)return toast('الرابط غير صحيح');return go('car/'+m[0].toLowerCase())}if(a==='dlogin'){await loginDriver(R()[1],$('pw').value)}}
start();
