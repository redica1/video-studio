/* 플레이스 뉴스 쇼츠 썸네일 (1080×1920). 유튜브 목록은 위아래를 150px쯤 잘라 보여 줘서 글과 그림은 그 안쪽에만 놓아요.
   o = {name:브랜드, dt:날짜, lines:[문장 줄], hl:강조할 줄, st:틀, art:{k:그림 종류, ...}} */
(()=>{
const W=1080,H=1920,INK='#1F2A44',BLUE='#3A63E6',MUTE='#5B6475',FF="Pretendard,'Noto Sans KR',sans-serif";
/* 틀: 기본 · 흰 바탕 · 신문 · 초록파랑 · 꽉 찬 글자 · 말풍선 · 방송 자막 */
const STS=[['base','기본'],['white','흰 바탕'],['paper','신문'],['grad','초록파랑'],['full','꽉 찬 글자'],['bubble','말풍선'],['cast','방송 자막']];
const ARTS=['empty','grid','ask','list','change','chat','fill'];
function draw(cv,o){
  /* fmt: 없으면 9:16 · 'card' 4:5 카드(1080×1350) · 'reel' 인스타 칸에서 안 잘리게 조금 줄인 9:16 */
  cv.width=W;cv.height=o.fmt==='card'?1350:H;const c=cv.getContext('2d');
  if(o.fmt==='card'){c.scale(5/6,5/6);c.translate(108,-150)}else if(o.fmt==='reel'){c.translate(W/2,H/2);c.scale(.9,.9);c.translate(-W/2,-H/2)}
  const bgR=(y,h)=>{const a=y<=0?-200:y,b=y+h>=H?H+200:y+h;c.fillRect(-200,a,W+400,b-a)};
  const font=(s,w=900,ls=-.04)=>{c.font=`${w} ${s}px ${FF}`;c.letterSpacing=(s*ls).toFixed(2)+'px'};
  const fit=(t,s,max,w,ls)=>{font(s,w,ls);const m=c.measureText(t).width;if(m>max){s*=max/m;font(s,w,ls)}return s};
  const text=(t,x,y,s,col,o={})=>{const f=fit(t,s,o.max||952,o.w,o.ls);c.fillStyle=col;c.textAlign=o.al||'center';c.textBaseline='alphabetic';c.fillText(t,x,y+f*.355);return c.measureText(t).width};
  const box=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
  const dash=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x+4,y+4,w-8,h-8,r);c.strokeStyle=MUTE;c.lineWidth=8;c.setLineDash([22,14]);c.stroke();c.setLineDash([])};
  let CARD='#fff';const a=o.art||{},X=64,CW=952;
  function art(y){
  if(a.k==='grid'){box(X,y,CW,504,36,CARD);for(let i=0;i<6;i++){const w=(CW-104-56)/3,x=X+52+(i%3)*(w+28),yy=y+48+(i>2?218:0);box(x,yy,w,190,32,i===4?BLUE:'#D9DDE3');if(i===4)text('?',x+w/2,yy+95,140,'#fff')}}
  else if(a.k==='ask'){box(X,y,CW,460,36,CARD);text(a.t||'',W/2,y+98,84,INK,{max:848});text(a.v||'?',W/2,y+290,250,BLUE,{max:848,ls:0})}
  else if(a.k==='list'){box(X,y,CW,484,36,CARD);box(X+52,y+48,848,112,24,BLUE);text(a.t||'',X+88,y+104,60,'#fff',{al:'left',w:700,max:776});dash(X+52,y+186,848,112,24);dash(X+52,y+324,848,112,24)}
  else if(a.k==='change'){box(X,y,CW,440,36,CARD);const w=text(a.a||'',W/2,y+98,84,MUTE,{max:848});c.fillStyle=MUTE;c.fillRect((W-w)/2,y+94,w,8);
    c.strokeStyle=BLUE;c.lineWidth=11;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(W/2,y+176);c.lineTo(W/2,y+232);c.moveTo(W/2-26,y+206);c.lineTo(W/2,y+232);c.lineTo(W/2+26,y+206);c.stroke();c.lineCap='butt';text(a.b||'',W/2,y+330,104,INK,{max:848})}
  else if(a.k==='chat'){const q=a.q||'?',r=a.a||'…',f1=fit(q,100,760),w1=c.measureText(q).width+112;box(W-X-w1,y,w1,194,[48,48,8,48],CARD);text(q,W-X-w1/2,y+97,f1,INK);
    const f2=fit(r,100,760),w2=c.measureText(r).width+112;box(X,y+226,w2,194,[48,48,48,8],BLUE);text(r,X+w2/2,y+323,f2,'#fff')}
  else{box(X,y,CW,350,36,CARD);text(a.t||'우리 가게',X+52,y+102,92,INK,{al:'left',max:848});const it=a.k==='fill'?a.i||[]:[];
    if(it.length){const n=it.length,w=(CW-72-(n-1)*14)/n,f=Math.min(...it.map(t=>fit(t,72,w-36)));it.forEach((t,i)=>{const x=X+36+i*(w+14);box(x,y+184,w,126,60,grd(x,0,x+w,0));text(t,x+w/2,y+247,f,'#fff')})}
    else for(let i=0;i<3;i++)dash(X+52+i*290.6,y+190,266.6,112,52)}
  }
  const grd=(x0,y0,x1,y1,a='#0FA958',b='#3A63E6')=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const LN=(o.lines||[]).slice(0,3),HL=o.hl>=0&&o.hl<LN.length?o.hl:LN.length-1,size=(s,max)=>Math.min(s,...LN.map(t=>fit(t,s,max)));
  /* NEWS 배지와 날짜 한 줄. al: left·center */
  const badge=(y,ink,al='center',inv)=>{font(50,900,.02);const bw=c.measureText('NEWS').width+48;font(66);const dw=o.dt?c.measureText(o.dt).width+24:0,x=al==='left'?64:(W-bw-dw)/2;
    box(x,y,bw,84,18,inv?'#fff':grd(x,y,x+bw,y+84));text('NEWS',x+bw/2,y+42,50,inv?'#1C56C4':'#fff',{ls:.02});if(o.dt)text(o.dt,x+bw+24,y+42,66,ink,{al:'left',max:W-64-x-bw-24})};
  /* 그림을 줄여서 아래 자리에 */
  const small=(y,h,al='center')=>{const ah={grid:504,ask:460,list:484,change:440,chat:420}[(o.art||{}).k]||350,k=Math.min(1,h/ah),x=al==='left'?64*(1-k):W/2*(1-k);c.save();c.translate(x,y+(al==='left'?0:Math.max(0,(h-ah*k)/2)));c.scale(k,k);art(0);c.restore()};
  if(o.st==='white'){
    c.fillStyle='#fff';bgR(0,H);badge(185,INK,'left');text(o.name||'',64,335,84,INK,{al:'left'});c.fillStyle=grd(64,0,1016,0);c.fillRect(64,410,952,14);
    const f=size(196,952),h=f*1.2;let y=500;LN.forEach((t,i)=>{font(f);const w=c.measureText(t).width;text(t,64,y+h/2,f,i===HL?grd(64,0,64+w,0):'#15181F',{al:'left'});y+=h});
    CARD='#EDF1F7';small(y+60,Math.min(504,1720-y-60),'left');return}
  if(o.st==='paper'){
    c.fillStyle='#F4F0E6';bgR(0,H);const K='#1B1B1B';c.fillStyle=K;c.fillRect(64,170,952,12);text(o.name||'',W/2,252,104,K);c.fillRect(64,328,952,5);badge(352,K);c.fillRect(64,456,952,5);
    const f=size(180,940),h=f*1.2;let y=500;LN.forEach((t,i)=>{font(f);const w=c.measureText(t).width;if(i===HL){c.fillStyle='#8FE9BD';c.fillRect((W-w)/2-20,y+h*.5,w+40,h*.42)}text(t,W/2,y+h/2,f,K);y+=h});
    y+=36;c.fillStyle=K;c.fillRect(64,y,952,5);y+=40;const bh=Math.min(440,1740-y);CARD='#fff';c.save();c.translate(64,y);const k=.62,ah=(o.art||{}).k==='grid'?504:460;c.scale(k,k);c.translate(-64,Math.max(0,(bh/k-ah)/2));art(0);c.restore();
    c.fillStyle='#C9C3B4';for(let i=0;i*44<bh-20;i++)c.fillRect(694,y+8+i*44,i%5===4?190:322,16);return}
  if(o.st==='grad'){
    c.fillStyle=grd(0,0,W,H,'#0B9A55','#2B4FD8');bgR(0,H);badge(185,'#fff','center',true);text(o.name||'',W/2,335,92,'#fff');
    const f=size(180,880),h=f*1.32;let y=470;LN.forEach((t,i)=>{if(i===HL){font(f);const w=c.measureText(t).width+72;box((W-w)/2,y+4,w,h-8,30,'#fff')}text(t,W/2,y+h/2,f,i===HL?'#1C4FCB':'#fff');y+=h});
    small(y+60,Math.min(504,1720-y-60));return}
  if(o.st==='full'){
    c.fillStyle='#10131C';bgR(0,H);badge(185,'#fff');text(o.name||'',W/2,335,80,'#fff');
    const fs=LN.map(t=>Math.min(360,fit(t,360,952))),sum=fs.reduce((a,b)=>a+b*1.14,0),k=Math.min(1,1290/sum);let y=430+(1290-sum*k)/2;
    LN.forEach((t,i)=>{const f=fs[i]*k,h=f*1.14;font(f);const w=c.measureText(t).width;text(t,W/2,y+h/2,f,i===HL?grd((W-w)/2,0,(W+w)/2,0,'#3BE38B','#6F95FF'):'#fff');y+=h});return}
  if(o.st==='bubble'){
    c.fillStyle='#CFF5E1';bgR(0,H);badge(185,INK);text(o.name||'',W/2,335,88,INK);
    const f=size(170,836),h=f*1.24,bh=h*LN.length+110;box(64,440,952,bh,64,'#fff');c.beginPath();c.moveTo(430,440+bh-4);c.lineTo(540,440+bh+104);c.lineTo(600,440+bh-4);c.fillStyle='#fff';c.fill();
    let y=495;LN.forEach((t,i)=>{text(t,W/2,y+h/2,f,i===HL?'#0A8F4C':INK);y+=h});
    /* 앞치마를 두른 사장님 */
    const cy=440+bh+290;c.fillStyle=BLUE;c.beginPath();c.roundRect(W/2-300,cy+150,600,900,230);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(W/2-150,cy+300,300,800,40);c.fill();c.fillRect(W/2-120,cy+150,34,170);c.fillRect(W/2+86,cy+150,34,170);
    c.fillStyle='#F6C9A4';c.beginPath();c.arc(W/2,cy,150,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(W/2,cy-14,156,Math.PI*1.02,Math.PI*1.98);c.fill();
    c.beginPath();c.arc(W/2-52,cy+24,13,0,7);c.arc(W/2+52,cy+24,13,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=10;c.lineCap='round';c.beginPath();c.arc(W/2,cy+48,46,.25,Math.PI-.25);c.stroke();c.lineCap='butt';return}
  if(o.st==='cast'){
    c.fillStyle='#0E1B3D';bgR(0,H);c.strokeStyle='rgba(110,150,255,.16)';c.lineWidth=4;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(W/2,760,Math.abs(i)*190+1,620,0,0,7);c.stroke();c.beginPath();c.moveTo(0,760+i*170);c.lineTo(W,760+i*170);c.stroke()}
    badge(185,'#fff');text(o.name||'',W/2,335,88,'#fff');
    const f=size(164,860),h=f*1.3,g2=14,top=1730-(h+g2)*LN.length;small(420,top-470);
    LN.forEach((t,i)=>{const y=top+i*(h+g2);font(f);const w=c.measureText(t).width+110;box(-200,y,Math.min(W,w+36)+200,h,[0,14,14,0],i===HL?grd(0,0,w,0):'#fff');if(i!==HL){c.fillStyle=BLUE;c.fillRect(o.fmt==='card'?-108:o.fmt==='reel'?-60:0,y,24,h)}text(t,64,y+h/2,f,i===HL?'#fff':INK,{al:'left'})});return}
  c.fillStyle=INK;bgR(0,H);c.fillStyle='#E7FBF3';bgR(0,430);
  let g=c.createLinearGradient(0,0,W,0);['#CBFC7F','#77FBAF','#56E0FD','#4A76F1'].forEach((x,i)=>g.addColorStop(i/3,x));c.fillStyle=g;bgR(430,22);
  /* 배지 · 날짜 · 브랜드 */
  font(50,900,.02);const bw=c.measureText('NEWS').width+48;font(72);const dw=o.dt?c.measureText(o.dt).width+24:0,x0=(W-bw-dw)/2;
  g=c.createLinearGradient(x0,185,x0+bw,269);g.addColorStop(0,'#0FA958');g.addColorStop(1,'#4A76F1');box(x0,185,bw,84,18,g);
  text('NEWS',x0+bw/2,227,50,'#fff',{ls:.02});if(o.dt)text(o.dt,x0+bw+24,227,72,INK,{al:'left'});
  text(o.name||'',W/2,339,96,INK,{max:984});
  /* 문장 */
  const L=(o.lines||[]).slice(0,3),fs=Math.min(...L.map(t=>fit(t,156,892)),156),hl=o.hl>=0&&o.hl<L.length?o.hl:L.length-1;let y=548;
  L.forEach((t,i)=>{if(i===hl){font(fs);const w=c.measureText(t).width+60;box((W-w)/2,y,w,192,22,BLUE)}text(t,W/2,y+96,fs,'#fff');y+=192});
  art(y+96);
}
const ready=()=>Promise.all([document.fonts.load("900 100px Pretendard",'가A'),document.fonts.load("700 60px Pretendard",'가A')]).catch(()=>{});
const S=(x,n)=>String(x??'').replace(/[{}<>\n]/g,'').trim().slice(0,n);
/* 틀 고르기 줄: el 안에 틀마다 작은 그림을 넣어요 */
function styles(el,o,attr,off){const now=o.st||'base';if(el.childElementCount!==STS.length)el.innerHTML=STS.map(([k,n])=>`<button type="button" ${attr} data-st="${k}" aria-label="${n}" title="${n}"><canvas></canvas></button>`).join('');
  [...el.children].forEach((b,i)=>{b.disabled=!!off;b.setAttribute('aria-pressed',STS[i][0]===now);draw(b.firstChild,{...o,st:STS[i][0]})})}
window.THUMB={draw,ready,STS,styles,
  /* 후보마다 다른 틀로: 영상마다 시작하는 틀이 달라요 */
  vary(l,id){let n=0;for(const x of String(id||''))n=(n*31+x.charCodeAt(0))>>>0;l.forEach((t,i)=>{t.st=STS[(n+i*2)%STS.length][0]});return l},
  async jpg(o,fmt){await ready();const cv=document.createElement('canvas');draw(cv,{...o,fmt});return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no({message:'이미지를 만들지 못했어요'}),'image/jpeg',.93))},
  async blob(o){await ready();const cv=document.createElement('canvas');draw(cv,o);return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no({message:'썸네일 그림을 만들지 못했어요'}),'image/png'))},
  /* AI가 준 값을 그릴 수 있는 모양으로 정리해요 */
  safe(t){const lines=(Array.isArray(t&&t.lines)?t.lines:[]).map(x=>S(x,14)).filter(Boolean).slice(0,3);if(!lines.length)return null;const a=t.art||{},k=ARTS.includes(a.k)?a.k:'empty';
    return {lines,...(STS.some(x=>x[0]===t.st)?{st:t.st}:{}),hl:Number.isInteger(t.hl)&&t.hl>=0&&t.hl<lines.length?t.hl:lines.length-1,art:{k,t:S(a.t,12),v:S(a.v,8),a:S(a.a,14),b:S(a.b,14),q:S(a.q,12),...(k==='fill'?{i:(Array.isArray(a.i)?a.i:[]).map(x=>S(x,8)).filter(Boolean).slice(0,3)}:{})}}},
  /* 문장 칸에서 고친 글을 넣어요. 비었으면 그대로 두고 false */
  edit(t,v){const l=String(v).split('\n').map(x=>x.trim()).filter(Boolean).slice(0,3);if(!l.length)return false;const last=t.hl>=t.lines.length-1;t.lines=l;t.hl=last?l.length-1:Math.min(t.hl,l.length-1);return true},
  /* AI를 못 쓸 때: 제목을 세 줄로 나눠요 */
  title(s){const w=String(s||'').replace(/[{}]/g,'').trim().split(/\s+/),n=Math.min(3,w.length),L=[];let left=w.join(' ').length;
    for(let i=0;i<n;i++){let l=w.shift()||'';const goal=left/(n-i);while(w.length>n-i-1&&(i===n-1||(l+' '+w[0]).length<=goal+1))l+=' '+w.shift();L.push(l);left-=l.length+1}
    return {lines:L.filter(Boolean),hl:n-1,art:{k:'empty',t:'우리 가게'}}}};
})();
