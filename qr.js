/* qr.js — توليد كود QR لرابط العربة محليًا من غير أي خدمة خارجية (QR Model 2، Byte mode، تصحيح M) */
(function(){
 const RS=[[1,26,16],[1,44,28],[1,70,44],[2,50,32],[2,67,43],[4,43,27],[4,49,31],[2,60,38,2,61,39],
  [3,58,36,2,59,37],[4,69,43,1,70,44],[1,80,50,4,81,51],[6,58,36,2,59,37],[8,59,37,1,60,38],
  [4,64,40,5,65,41],[5,65,41,5,66,42],[7,73,45,3,74,46],[10,74,46,1,75,47],[9,69,43,4,70,44],
  [3,70,44,11,71,45],[3,67,41,13,68,42]];
 const AL=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],
  [6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],
  [6,30,56,82],[6,30,58,86],[6,34,62,90]];
 const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
 for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}
 for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
 const gf=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
 function rsGen(n){let g=[1];for(let i=0;i<n;i++){const h=new Array(g.length+1).fill(0);
  for(let j=0;j<g.length;j++){h[j]^=g[j];h[j+1]^=gf(g[j],EXP[i])}g=h}return g}
 function rsEnc(data,n){const g=rsGen(n),out=new Uint8Array(n);
  for(const b of data){const f=b^out[0];out.copyWithin(0,1);out[n-1]=0;
   for(let i=0;i<n;i++)out[i]^=gf(g[i+1],f)}return out}
 const utf8=s=>Array.from(new TextEncoder().encode(s));
 const fmt=m=>{const d=m<<10;let rem=d;for(let i=14;i>=10;i--)if(rem&(1<<i))rem^=0x537<<(i-10);return (d|rem)^0x5412};
 const ver=v=>{const d=v<<12;let rem=d;for(let i=17;i>=12;i--)if(rem&(1<<i))rem^=0x1f25<<(i-12);return d|rem};
 function maskFn(m,x,y){switch(m){case 0:return(x+y)%2===0;case 1:return y%2===0;case 2:return x%3===0;
  case 3:return(x+y)%3===0;case 4:return(Math.floor(y/2)+Math.floor(x/3))%2===0;
  case 5:return(x*y)%2+(x*y)%3===0;case 6:return((x*y)%2+(x*y)%3)%2===0;
  default:return((x+y)%2+(x*y)%3)%2===0}}
 function penalty(a,n){let p=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=a[y*n+x];let r=1,d=1;
   while(x+r<n&&a[y*n+x+r]===v)r++;while(y+d<n&&a[(y+d)*n+x]===v)d++;
   if(r>=5)p+=3+r-5;if(d>=5)p+=3+d-5;
   if(x+4<n&&y+4<n){const q=a[y*n+x];if(q===a[y*n+x+4]&&q===a[(y+4)*n+x]&&q===a[(y+4)*n+x+4]
     &&q===a[y*n+x+1]&&q===a[y*n+x+2]&&q===a[y*n+x+3]&&q===a[(y+1)*n+x]&&q===a[(y+2)*n+x]
     &&q===a[(y+3)*n+x]&&q===a[(y+1)*n+x+4]&&q===a[(y+2)*n+x+4]&&q===a[(y+3)*n+x+4]
     &&q===a[(y+4)*n+x+1]&&q===a[(y+4)*n+x+2]&&q===a[(y+4)*n+x+3])p+=50}}
  for(let y=0;y<n;y++){let run=0,last=-1;for(let x=0;x<n;x++){const v=a[y*n+x];
   if(v===last)run++;else{run=1;last=v}if(run===5){const l=x>=5&&a[y*n+x-5]===v,r=x+5<n&&a[y*n+x+5]===v;
    p+=l&&r?40:10}}}
  for(let x=0;x<n;x++){let run=0,last=-1;for(let y=0;y<n;y++){const v=a[y*n+x];
   if(v===last)run++;else{run=1;last=v}if(run===5){const u=y>=5&&a[(y-5)*n+x]===v,d=y+5<n&&a[(y+5)*n+x]===v;
    p+=u&&d?40:10}}}
  let dark=0;for(const v of a)if(v)dark++;p+=Math.floor(Math.abs(dark*100/(n*n)-50)/5)*10;return p}
 function build(text,forceMask){
  const bytes=utf8(text);let v=0;
  for(let i=0;i<20;i++){const r=RS[i],cap=r[2]*r[0]+(r.length>3?r[5]*r[3]:0);
   if(bytes.length+2<=cap){v=i+1;break}}
  if(!v)throw new Error('الرابط طويل جدًا لكود QR');
  const r=RS[v-1],n=v*4+17,al=AL[v-1],a=new Uint8Array(n*n),fn=new Uint8Array(n*n);
  const set=(x,y,val,f)=>{if(x<0||y<0||x>=n||y>=n)return;a[y*n+x]=val?1:0;fn[y*n+x]=f?1:0};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)set(x,y,false,false);
  const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4,true)}};
  finder(3,3);finder(n-4,3);finder(3,n-4);
  for(let i=8;i<n-8;i++){set(i,6,i%2===0,true);set(6,i,i%2===0,true)}
  for(const cy of al)for(const cx of al){if((cx===6&&cy===6)||(cx===6&&cy===n-7)||(cx===n-7&&cy===6))continue;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1,true)}
  set(n-8,8,true,true);
  for(let i=0;i<6;i++){set(8,i,false,true);set(i,8,false,true)}
  set(8,7,false,true);set(7,8,false,true);set(8,8,false,true);
  for(let i=0;i<8;i++){set(8,n-1-i,false,true);set(n-1-i,8,false,true)}
  if(v>=7){const bits=ver(v);for(let i=0;i<18;i++){const b=(bits>>i)&1,x=Math.floor(i/3),y=n-11+i%3;
   set(x,y,b,true);set(y,x,b,true)}}
  const bits=[];const put=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1)};
  put(4,4);put(bytes.length,v<10?8:16);for(const b of bytes)put(b,8);
  const r0=RS[v-1],dataCap=r0[2]*r0[0]+(r0.length>3?r0[5]*r0[3]:0);
  for(let i=0;i<4&&bits.length<dataCap*8;i++)bits.push(0);
  while(bits.length%8)bits.push(0);
  let pad=0;
  while(bits.length<dataCap*8){const b=pad++%2?0x11:0xec;for(let j=7;j>=0;j--)bits.push((b>>j)&1)}
  const data=[];for(let i=0;i<dataCap;i++){let b=0;for(let j=0;j<8;j++)b=(b<<1)|(bits[i*8+j]||0);data.push(b)}
  const blocks=[],ecLen=[],part=(cnt,total,dc)=>{for(let i=0;i<cnt;i++){blocks.push(data.slice(0,dc));data.splice(0,dc);ecLen.push(total-dc)}};
  part(r0[0],r0[1],r0[2]);if(r0.length>3)part(r0[3],r0[4],r0[5]);
  const ecs=blocks.map((b,i)=>rsEnc(b,ecLen[i]));
  const code=[],maxD=Math.max(...blocks.map(b=>b.length)),maxE=Math.max(...ecs.map(e=>e.length));
  for(let i=0;i<maxD;i++)blocks.forEach(b=>{if(i<b.length)code.push(b[i])});
  for(let i=0;i<maxE;i++)ecs.forEach(e=>{if(i<e.length)code.push(e[i])});
  const cb=[];for(const b of code)for(let i=7;i>=0;i--)cb.push((b>>i)&1);
  let best=null,bestP=Infinity;
  for(let m=0;m<8;m++){
   if(forceMask!=null&&m!==forceMask)continue;
   const g=new Uint8Array(a),f=fmt(m);
   for(let i=0;i<15;i++){const b=(f>>i)&1;
    if(i<6)g[i*n+8]=b;else if(i<8)g[(i+1)*n+8]=b;else g[(n-15+i)*n+8]=b;
    if(i<8)g[8*n+(n-1-i)]=b;else if(i<9)g[8*n+(15-i)]=b;else g[8*n+(14-i)]=b}
   g[(n-8)*n+8]=1;
   let k=0,inc=-1,y=n-1;
   for(let col=n-1;col>=1;col-=2){if(col<=6)col--;
    while(true){for(let j=0;j<2;j++){const x=col-j;
      if(!fn[y*n+x])g[y*n+x]=k<cb.length?(cb[k++]^maskFn(m,x,y)):0}
     y+=inc;if(y<0||y>=n){y-=inc;inc=-inc;break}}}
   const p=penalty(g,n);if(p<bestP){bestP=p;best=g}}
  return {size:n,modules:best};
 }
 window.qrMatrix=build;
 window.qrDataUrl=(text,scale,quiet)=>{const q=build(text),s=scale||5,m=quiet==null?4:quiet,N=q.size+2*m;
  const c=document.createElement('canvas');c.width=c.height=N*s;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
  for(let y=0;y<q.size;y++)for(let i=0;i<q.size;i++)if(q.modules[y*q.size+i])x.fillRect((i+m)*s,(y+m)*s,s,s);
  return c.toDataURL('image/png')};
})();
