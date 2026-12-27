/* 플레이스 뉴스 쇼츠 썸네일 (1080×1920). 유튜브 목록은 위아래를 150px쯤 잘라 보여 줘서 글과 그림은 그 안쪽에만 놓아요.
   o = {name:브랜드, dt:날짜, lines:[문장 줄], hl:강조할 줄, art:{k:그림 종류, ...}} */
(()=>{
const W=1080,H=1920,INK='#1F2A44',BLUE='#3A63E6',MUTE='#5B6475',FF="Pretendard,'Noto Sans KR',sans-serif";
const ARTS=['empty','grid','ask','list','change','chat'];
function draw(cv,o){
  cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const font=(s,w=900,ls=-.04)=>{c.font=`${w} ${s}px ${FF}`;c.letterSpacing=(s*ls).toFixed(2)+'px'};
  const fit=(t,s,max,w,ls)=>{font(s,w,ls);const m=c.measureText(t).width;if(m>max){s*=max/m;font(s,w,ls)}return s};
  const text=(t,x,y,s,col,o={})=>{const f=fit(t,s,o.max||952,o.w,o.ls);c.fillStyle=col;c.textAlign=o.al||'center';c.textBaseline='alphabetic';c.fillText(t,x,y+f*.355);return c.measureText(t).width};
  const box=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
  const dash=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x+4,y+4,w-8,h-8,r);c.strokeStyle=MUTE;c.lineWidth=8;c.setLineDash([22,14]);c.stroke();c.setLineDash([])};
  c.fillStyle=INK;c.fillRect(0,0,W,H);c.fillStyle='#E7FBF3';c.fillRect(0,0,W,430);
  let g=c.createLinearGradient(0,0,W,0);['#CBFC7F','#77FBAF','#56E0FD','#4A76F1'].forEach((x,i)=>g.addColorStop(i/3,x));c.fillStyle=g;c.fillRect(0,430,W,22);
  /* 배지 · 날짜 · 브랜드 */
  font(50,900,.02);const bw=c.measureText('NEWS').width+48;font(72);const dw=o.dt?c.measureText(o.dt).width+24:0,x0=(W-bw-dw)/2;
  g=c.createLinearGradient(x0,185,x0+bw,269);g.addColorStop(0,'#0FA958');g.addColorStop(1,'#4A76F1');box(x0,185,bw,84,18,g);
  text('NEWS',x0+bw/2,227,50,'#fff',{ls:.02});if(o.dt)text(o.dt,x0+bw+24,227,72,INK,{al:'left'});
  text(o.name||'',W/2,339,96,INK,{max:984});
  /* 문장 */
  const L=(o.lines||[]).slice(0,3),fs=Math.min(...L.map(t=>fit(t,156,892)),156),hl=o.hl>=0&&o.hl<L.length?o.hl:L.length-1;let y=548;
  L.forEach((t,i)=>{if(i===hl){font(fs);const w=c.measureText(t).width+60;box((W-w)/2,y,w,192,22,BLUE)}text(t,W/2,y+96,fs,'#fff');y+=192});
  y+=96;const a=o.art||{},X=64,CW=952;
  if(a.k==='grid'){box(X,y,CW,504,36,'#fff');for(let i=0;i<6;i++){const w=(CW-104-56)/3,x=X+52+(i%3)*(w+28),yy=y+48+(i>2?218:0);box(x,yy,w,190,32,i===4?BLUE:'#D9DDE3');if(i===4)text('?',x+w/2,yy+95,140,'#fff')}}
  else if(a.k==='ask'){box(X,y,CW,460,36,'#fff');text(a.t||'',W/2,y+98,84,INK,{max:848});text(a.v||'?',W/2,y+290,250,BLUE,{max:848,ls:0})}
  else if(a.k==='list'){box(X,y,CW,484,36,'#fff');box(X+52,y+48,848,112,24,BLUE);text(a.t||'',X+88,y+104,60,'#fff',{al:'left',w:700,max:776});dash(X+52,y+186,848,112,24);dash(X+52,y+324,848,112,24)}
  else if(a.k==='change'){box(X,y,CW,440,36,'#fff');const w=text(a.a||'',W/2,y+98,84,MUTE,{max:848});c.fillStyle=MUTE;c.fillRect((W-w)/2,y+94,w,8);
    c.strokeStyle=BLUE;c.lineWidth=11;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(W/2,y+176);c.lineTo(W/2,y+232);c.moveTo(W/2-26,y+206);c.lineTo(W/2,y+232);c.lineTo(W/2+26,y+206);c.stroke();c.lineCap='butt';text(a.b||'',W/2,y+330,104,INK,{max:848})}
  else if(a.k==='chat'){const q=a.q||'?',r=a.a||'…',f1=fit(q,100,760),w1=c.measureText(q).width+112;box(W-X-w1,y,w1,194,[48,48,8,48],'#fff');text(q,W-X-w1/2,y+97,f1,INK);
    const f2=fit(r,100,760),w2=c.measureText(r).width+112;box(X,y+226,w2,194,[48,48,48,8],BLUE);text(r,X+w2/2,y+323,f2,'#fff')}
  else{box(X,y,CW,350,36,'#fff');text(a.t||'우리 가게',X+52,y+102,92,INK,{al:'left',max:848});for(let i=0;i<3;i++)dash(X+52+i*290.6,y+190,266.6,112,52)}
}
const ready=()=>Promise.all([document.fonts.load("900 100px Pretendard",'가A'),document.fonts.load("700 60px Pretendard",'가A')]).catch(()=>{});
const S=(x,n)=>String(x??'').replace(/[{}<>\n]/g,'').trim().slice(0,n);
window.THUMB={draw,ready,
  async blob(o){await ready();const cv=document.createElement('canvas');draw(cv,o);return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no({message:'썸네일 그림을 만들지 못했어요'}),'image/png'))},
  /* AI가 준 값을 그릴 수 있는 모양으로 정리해요 */
  safe(t){const lines=(Array.isArray(t&&t.lines)?t.lines:[]).map(x=>S(x,14)).filter(Boolean).slice(0,3);if(!lines.length)return null;const a=t.art||{},k=ARTS.includes(a.k)?a.k:'empty';
    return {lines,hl:Number.isInteger(t.hl)&&t.hl>=0&&t.hl<lines.length?t.hl:lines.length-1,art:{k,t:S(a.t,12),v:S(a.v,8),a:S(a.a,14),b:S(a.b,14),q:S(a.q,12)}}},
  /* 문장 칸에서 고친 글을 넣어요. 비었으면 그대로 두고 false */
  edit(t,v){const l=String(v).split('\n').map(x=>x.trim()).filter(Boolean).slice(0,3);if(!l.length)return false;const last=t.hl>=t.lines.length-1;t.lines=l;t.hl=last?l.length-1:Math.min(t.hl,l.length-1);return true},
  /* AI를 못 쓸 때: 제목을 세 줄로 나눠요 */
  title(s){const w=String(s||'').replace(/[{}]/g,'').trim().split(/\s+/),n=Math.min(3,w.length),L=[];let left=w.join(' ').length;
    for(let i=0;i<n;i++){let l=w.shift()||'';const goal=left/(n-i);while(w.length>n-i-1&&(i===n-1||(l+' '+w[0]).length<=goal+1))l+=' '+w.shift();L.push(l);left-=l.length+1}
    return {lines:L.filter(Boolean),hl:n-1,art:{k:'empty',t:'우리 가게'}}}};
})();
