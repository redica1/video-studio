/* 카드뉴스 편집기: 영상 장면으로 카드 초안을 만들고 디자인 → 그림·문구 → 캡션 → 해시태그를 다듬어 인스타에 올려요.
   그림이 주인공: 위 2/3는 그림(사진 · AI 그림 · 아이콘 · 날짜 · 검색 화면), 아래에 제목 한두 줄. 자세한 말은 캡션에.
   카드는 P.card 에 저장돼요 (드라이브에 같이). 올리기만 지오래빗 서버를 거쳐요 (YTUP.sendCards).
   P.card = {v:2, look, acc, ill:그림체('u:아이디'는 학습한 것),sty:{id,pal,deco}, l:[{id,k:'cover'|'body'|'end',lay,chip,d,q,t,it,x,icw:이모지,say:장면 나레이션(AI 그림 참고),img:{k,ai},fit}], cap, tags} · 강조는 {중괄호} */
(()=>{
const W=1080,H=1350,M=84,FF="Pretendard,'Noto Sans KR',sans-serif",MAX=10;
const LOOKS=[['mint','알록달록'],['block','초록'],['cream','미색'],['dark','다크'],['pop','팝 · 그린맨'],['neon','네온'],['line','라인'],['aur','오로라'],['sun','노을'],['sea','바다'],['ber','베리']];
const LAYS=[['text','그림'],['list','목록'],['day','날짜'],['search','검색 화면'],['ui','화면 따라 하기']];
const ILL=[['soft3d','귀여운 3D'],['water','수채화'],['flat','플랫'],['photo','사진처럼']],WON=100;
/* 그림 그리는 AI. 챗GPT는 자리만 있어요: index.html CARD.init 의 paint.gpt 에 (지시문,{ar,parts})=>Blob 함수를 넣으면 버튼이 켜져요 */
const AIS=[['gemini','제미나이'],['gpt','챗GPT']],aiOf=c=>X.paint[c.ai]?c.ai:'gemini';
/* 카드마다 쓰는 칸 */
const FIELDS={text:['t','x'],day:['d','t','x'],list:['t','it','x'],search:['q','t','x'],ui:['t','q','it','x']};
const UIL={q:'화면 제목',it:'화면 내용 (한 줄에 하나 · 짚을 곳은 {중괄호} · [버튼] · - 글)'},deepLook=c=>c.look==='dark'||!!GR[c.look];
const LAB={chip:'작은 머리말',d:'날짜',q:'검색어',t:'제목',it:'목록 (한 줄에 하나, 6개까지)',x:'덧붙이는 한 줄',cta:'댓글 안내',cta2:'댓글 안내 아래 글'};
const HEX=/^#[0-9a-f]{6}$/i;
/* 카드마다 바탕색이 바뀌어요: [바탕, 글자, 강조, 동그라미] */
const SETS={mint:[['#FFE27A','#1B2A1F','#00803A','#FFF0B3'],['#0B4A2A','#FFFFFF','#7DF5AE','#14663C'],['#BDE7FF','#12283A','#0A66C2','#DDF3FF'],['#FFD0BD','#33190F','#C43D12','#FFE5DA'],['#C9F5D9','#10301D','#00803A','#E6FCEE'],['#D9CCFF','#231640','#5B34C9','#EDE6FF']],
 block:[['#E4F8EC','#10301D','#00803A','#FFFFFF'],['#0B4A2A','#FFFFFF','#7DF5AE','#14663C'],['#8BE8B2','#0B2E1A','#FFFFFF','#B4F2CE']],
 cream:[['#FAF3E3','#1F2A22','#02853F','#F0E4C6'],['#F3E9D2','#1F2A22','#02853F','#FFFBF0']],dark:[['#11161D','#FFFFFF','#5BE89A','#1F2833'],['#18222C','#FFFFFF','#5BE89A','#263542']]};
function pal(c,i,n){
  const A=HEX.test(c.acc||'')?c.acc:'',g=A||'#03C75A',S=SETS[c.look]||SETS.mint,q=(i===0||i===n-1)&&(c.look==='mint'||c.look==='block')?[g,'#FFFFFF','#FFF27A',mix(g,'#FFFFFF',.2)]:S[(i-1+S.length)%S.length];
  return {bg:q[0],ink:q[1],sub:q[1],acc:A&&c.look!=='mint'&&q[0]!==g?A:q[2],blob:q[3],fill:g}}
/* ---------- 입체 그림: Microsoft Fluent Emoji (MIT) ---------- */
const EMU=c=>`https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/${c}.webp`,cp=e=>[...e].map(x=>x.codePointAt(0).toString(16)).join('-');
const EMS=[[/캠핑/,'⛺'],[/게스트하우스|호텔|모텔/,'🏨'],[/펜션|전통|한옥|민박/,'🏡'],[/숙소|숙박|객실|투숙|침대/,'🛏️'],[/리뷰|후기|댓글|답글|문의|톡/,'💬'],[/별점|평점|추천|인기/,'⭐'],[/사진|촬영/,'📷'],[/이미지|그림/,'🖼️'],[/영상|동영상|쇼츠|릴스/,'🎬'],[/가격|요금|할인가|금액/,'🏷️'],[/쿠폰|혜택|할인/,'🎟️'],[/서비스|안내|직원/,'🛎️'],[/주의|불가|안 ?돼|수정|삭제|제한|금지/,'⚠️'],[/지도|길찾기|위치/,'🗺️'],[/플레이스|장소|매장/,'📍'],[/예약|일정|날짜|기간/,'🕒'],[/인원|손님|고객|단골|사람/,'👥'],[/검색|찾기|키워드|목록/,'🔍'],[/휴대폰|화면|앱|모바일/,'📱'],[/알림|공지|소식|뉴스/,'📣'],[/메뉴|음식|식당|맛집/,'🍽️'],[/커피|카페/,'☕'],[/고기|삼겹/,'🍖'],[/결제|카드|페이/,'💳'],[/돈|매출|비용|정산/,'💰'],[/영수증/,'🧾'],[/늘|증가|상승|효과|성장/,'📈'],[/통계|분석|조회/,'📊'],[/시간|영업|대기/,'🕒'],[/선물|이벤트|증정/,'🎁'],[/확인|체크|살펴|점검|완료/,'✅'],[/왜|무엇|뭐|\?/,'❓'],[/방법|팁|비결/,'💡'],[/설정|관리/,'⚙️'],[/글|작성|소개|등록/,'📝'],[/주문|배달|포장/,'🛒'],[/가게|사장/,'🏪'],[/바뀌|변경|개편|새/,'✨'],[/그대로|유지/,'👌']];
/* 글에 나온 순서대로 어울리는 그림. 모자라면 반짝이 */
const emo=(t,n=1)=>{const h=[];for(const [x,e] of EMS){const m=x.exec(t);if(m&&!h.some(y=>y[1]===e))h.push([m.index,e])}h.sort((a,b)=>a[0]-b[0]);const o=h.map(x=>x[1]);for(const e of ['✨','💡','📣'])if(o.length<n&&!o.includes(e))o.push(e);return o.slice(0,n)};
/* 목록에서 같은 그림이 되풀이되지 않게 */
const ALT={'🏡':['🏘️','🏠','🛖'],'🔍':['📱','📋'],'📷':['🖼️'],'💬':['⭐','📝'],'🏷️':['💰'],'✨':['⭐','💡','✅']};
const each=L=>{const u=new Set();return L.map(x=>{let e=typed(x)[0];if(!e){const c=emo(x,1);e=[c[0],...(ALT[c[0]]||[]),...ALT['✨']].find(y=>!u.has(y))||c[0]}u.add(e);return e})};
const typed=t=>String(t||'').match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu)||[];
/* ---------- 그리기 ---------- */
/* 세로로 긴 사진(휴대폰 화면): 통째로 넣으면 작아서, 고른 부분만 크게 잘라 보여요. pz 크기(%) · py 위아래(%) · fit 'all' 이면 전체 */
const tall=(d,m)=>!!(m&&d.img&&!d.img.cut&&!d.img.ai&&!d.img.ui&&m.height>m.width*1.35),zoomed=(d,m)=>tall(d,m)&&d.fit!=='all';
function cropIm(d,m){const w=m.width/Math.max(1,(d.pz||100)/100),h=Math.min(m.height,w*.655),x=(m.width-w)/2,y=(m.height-h)*Math.max(0,Math.min(100,d.py||0))/100,v=document.createElement('canvas'),k=Math.max(1,1100/w);v.width=Math.round(w*k);v.height=Math.round(h*k);const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m,x,y,w,h,0,0,v.width,v.height);return v}
function draw(cv,c,i,o){
  {const d=c.l[i],m=d.img&&o.img&&o.img(d);if(zoomed(d,m)){const f=o.img,v=cropIm(d,m);o={...o,img:x=>x.id===d.id&&x.img?v:f(x)}}}
  if(c.l[i].lay==='ui'&&c.l[i].k==='body'){const P=screen(c.l[i]),f=o.img;c={...c,l:c.l.map((d,k)=>k===i?{...d,lay:'text',it:'',q:'',img:{k:'ui',ui:1}}:d)};o={...o,img:d=>d.img&&d.img.ui?P:f&&f(d)}}
  if(c.look==='pop'||c.look==='neon')return pop(cv,c,i,o);if(c.look==='line')return liner(cv,c,i,o);
  if(i===0&&!c.nologo&&o.lib&&(c.look==='dark'||GR[c.look]))return front(cv,c,o);
  if(c.look==='dark'||GR[c.look])return night(cv,c,i,o);
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),n=c.l.length,d=c.l[i],p=pal(c,i,n),cw=W-M*2;
  g.fillStyle=p.bg;g.fillRect(0,0,W,H);g.textBaseline='alphabetic';g.textAlign='left';
  const font=(s,w)=>{g.font=`${w} ${s}px ${FF}`;g.letterSpacing=(s*-.035).toFixed(2)+'px'};
  /* {강조}를 나눠 줄로. 낱말 가운데는 끊지 않되, 한 줄보다 긴 낱말만 잘라요 */
  const lines=(t,s,w,max)=>{font(s,w);const out=[];let em=false;
    for(const row of String(t||'').split('\n')){let ln=[],x=0;const words=[];let cur=[];
      for(const ch of row){if(ch==='{'){em=true;continue}if(ch==='}'){em=false;continue}if(ch===' '){words.push(cur);cur=[];continue}const l=cur[cur.length-1];if(l&&l.em===em)l.s+=ch;else cur.push({s:ch,em})}
      words.push(cur);const sp=g.measureText(' ').width,wd=q=>q.reduce((a,r)=>a+g.measureText(r.s).width,0);
      for(let q of words){if(!q.length)continue;let m=wd(q);if(ln.length&&x+sp+m>max){out.push(ln);ln=[];x=0}
        while(m>max){const r=q[0];let k=r.s.length;while(k>1&&g.measureText(r.s.slice(0,k)).width>max)k--;out.push([{s:r.s.slice(0,k),em:r.em,x:0}]);r.s=r.s.slice(k);if(!r.s)q=q.slice(1);if(!q.length)break;m=wd(q)}
        if(!q.length)continue;if(ln.length)x+=sp;for(const r of q){ln.push({...r,x});x+=g.measureText(r.s).width}}
      out.push(ln)}
    while(out.length&&!out[out.length-1].length)out.pop();return out};
  const put=(L,x,y,s,w,lh,col,acc,al)=>{font(s,w);L.forEach((ln,k)=>{const l=ln[ln.length-1],wd=l?l.x+g.measureText(l.s).width:0,x0=al==='c'?x-wd/2:x;for(const r of ln){g.fillStyle=r.em?acc:col;g.fillText(r.s,x0+r.x,y+k*s*lh+s*lh/2+s*.355)}})};
  const box=(x,y,w,h,r,col)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()};
  const cover=d.k==='cover',end=d.k==='end',lay=end?'text':d.lay||'text',im=(styled(c)||!end&&lay==='text')&&o.img&&o.img(d);
  const head=(c1,sh)=>{font(36,700);g.save();if(sh){g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=14}g.fillStyle=c1;if(o.name)g.fillText(o.name,M,104);if(o.dt){g.textAlign='right';g.fillText(o.dt,W-M,104)}g.restore();g.textAlign='left'};
  const fillPic=(x,y,w,h)=>{const k=Math.max(w/im.width,h/im.height),iw=im.width*k,ih=im.height*k;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);g.restore()};
  const words=(s1,s2,max,col,acc,al)=>{let T,X,f=1;for(;f>=.5;f-=.04){T=lines(d.t,s1*f,900,cw);X=lines(d.x,s2*f,650,cw);if(T.length*s1*f*1.16+(X.length?s2*f*(.6+X.length*1.4):0)<=max&&T.length<=(f>.7?3:5))break}
    const h1=T.length*s1*f*1.16,h=h1+(X.length?s2*f*(.6+X.length*1.4):0);return {h,at:y=>{const x0=al==='c'?W/2:M;put(T,x0,y,s1*f,900,1.16,col,acc,al);g.globalAlpha=.86;put(X,x0,y+h1+s2*f*.6,s2*f,650,1.4,col,acc,al);g.globalAlpha=1}}};
  const chip=(y,bg,ink)=>{if(!d.chip)return 0;font(36,800);const w=g.measureText(d.chip).width+56;box(M,y,w,68,34,bg);g.fillStyle=ink;font(36,800);g.fillText(d.chip,M+28,y+34+36*.355);return 96};
  const turn=(x,y,a,fn)=>{g.save();g.translate(x,y);g.rotate(a*Math.PI/180);fn();g.restore()};
  const em=(e,x,y,z,a=0)=>{const m=e&&o.em&&o.em(e);if(!m)return;turn(x,y,a,()=>{g.shadowColor='rgba(0,0,0,.24)';g.shadowBlur=z*.11;g.shadowOffsetY=z*.07;g.imageSmoothingQuality='high';g.drawImage(m,-z/2,-z/2,z,z)})};
  const white=(x,y,w,h,z)=>{g.save();g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=40;g.shadowOffsetY=18;box(x,y,w,h,z,'#fff');g.restore()},K='#16211A';
  const say=bare([d.t,d.x,d.say].filter(Boolean).join(' ')),own=typed(d.icw),E=[...own,...emo(say,5).filter(e=>!own.includes(e))];
  if(styled(c)){const Z=c.sty.pal,B=Z.bg,L=lum(B)>.5;g.fillStyle=B;g.fillRect(0,0,W,H);
    const onM=lum(Z.main)>.6?Z.ink:'#FFFFFF',onP=lum(Z.point)>.45?(lum(Z.ink)<.45?Z.ink:'#14181F'):'#FFFFFF',band=c.sty.deco==='band',talk=c.sty.deco==='talk',SK=.24;
    const pin=(x,y,q,col)=>{g.beginPath();g.arc(x,y,q,Math.PI*.82,Math.PI*.18);g.quadraticCurveTo(x+q*.5,y+q*1.05,x,y+q*1.62);g.quadraticCurveTo(x-q*.5,y+q*1.05,x-q*Math.cos(Math.PI*.18),y+q*Math.sin(Math.PI*.18));g.closePath();g.fillStyle=col;g.fill()};
    if(talk){g.save();g.strokeStyle=rgba(Z.main,.1);g.lineCap='round';for(const [w,a] of [[46,[-40,620,420,470,W+40,560]],[46,[760,-40,690,520,900,H+40]],[22,[-40,250,500,330,W+40,120]],[22,[250,-40,330,600,120,H+40]]]){g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5]);g.stroke()}g.restore()}
    const slant=(x,y,w,h,col)=>{const k=h*SK;g.beginPath();g.moveTo(x+k,y);g.lineTo(x+w+k,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fillStyle=col;g.fill()};
    if(band){g.strokeStyle=Z.main;g.globalAlpha=.35;g.lineWidth=3;g.beginPath();g.arc(W+40,-30,330,0,7);g.stroke();g.globalAlpha=.3;g.fillStyle=Z.main;for(let a=0;a<5;a++)for(let b=0;b<4;b++){g.beginPath();g.arc(W-170+a*26,190+b*26,3.4,0,7);g.fill()}g.globalAlpha=1}
    /* 제목: 강조한 줄에 띠 · 밑줄 · 형광펜. 강조가 없으면 띠는 마지막 줄에 */
    /* 말풍선 제목: 표지와 마지막 장은 중심색, 나머지는 흰색 */
    const say=(txt,s0,y,mx)=>{let s=s0,T=[];for(;s>46;s-=4){T=lines(txt,s,900,cw-70);if(T.length*s*1.24<=mx&&T.length<=(s>70?3:5))break}T=T.filter(l=>l.length);if(!T.length)return y;font(s,900);
      const on=cover||end,w=Math.min(cw+44,Math.max(...T.map(l=>{const e=l[l.length-1];return e.x+g.measureText(e.s).width}))+112),h=T.length*s*1.24+72,x=M-22,tx=x+Math.min(w-120,w*.68),col=on?Z.main:'#FFFFFF';
      g.save();g.shadowColor=rgba(Z.ink,.16);g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,Math.min(64,h/2));g.moveTo(tx,y+h-4);g.quadraticCurveTo(tx+26,y+h+34,tx+74,y+h+50);g.quadraticCurveTo(tx+64,y+h+20,tx+70,y+h-4);g.closePath();g.fill();g.restore();
      put(T,x+56,y+36+s*.12,s,900,1.24,on?onM:'#14251B',on?Z.point:Z.main);return y+h+56};
    const title=(txt,s0,y,mx,day)=>{if(talk&&day!==false)return say(txt,s0,y,mx);let s=s0,T=[];for(;s>46;s-=4){T=lines(txt,s,900,cw-(band?50:0));if(T.length*s*1.34<=mx&&T.length<=(s>70?3:5))break}const has=T.some(l=>l.some(q=>q.em)),lh=band?1.42:1.22;
      T.forEach((l,k)=>{if(!l.length)return;font(s,900);const e=l[l.length-1],w=e.x+g.measureText(e.s).width,yy=y+k*s*lh,em=l.filter(q=>q.em),on=band&&(day||(has?em.length:k===T.length-1&&!!T.length));
        if(on){const h=s*1.32;slant(M-46,yy,w+78,h,Z.main);slant(M-46+w+78+h*.06,yy,s*.16,h,Z.point);put([l],M+6,yy+h/2-s*.5,s,900,1,onM,l.every(q=>q.em)?onM:Z.point);return}
        for(const q of em){const qw=g.measureText(q.s).width,x=M+q.x,yb=yy+s*lh/2+s*.43;if(c.sty.deco==='mark')slant(x-10,yy+s*.62,qw+14,s*.46,Z.point);else if(!band){g.strokeStyle=Z.point;g.lineWidth=s*.13;g.lineCap='round';g.beginPath();g.moveTo(x-4,yb+6);g.quadraticCurveTo(x+qw*.5,yb-s*.07,x+qw+6,yb);g.stroke()}}
        put([l],M,yy+s*(lh-1)/2,s,900,1,Z.ink,Z.ink)});return y+T.length*s*lh};
    let y=168;if(d.chip){font(36,800);const w=g.measureText(d.chip).width+56;box(M,y,w,66,33,Z.point);g.fillStyle=onP;font(36,800);g.fillText(d.chip,M+28,y+33+36*.355);y+=92}
    if(lay==='day'){y=title(String(d.d||''),230,y,330,true)+34;y=title(d.t,84,y,240,talk?false:undefined)}
    else y=title(d.t,cover?138:end?132:104,y,cover?560:400);
    if(d.x&&!end){const q=lines(d.x,46,650,cw);put(q,M,y+22,46,650,1.42,Z.ink,Z.ink);y+=22+q.length*46*1.42}
    if(lay==='search'){const h=124;y+=36;box(M,y,cw,h,62,'#fff');g.lineWidth=8;g.strokeStyle=Z.main;g.stroke();let z=54;font(z,800);const q=String(d.q||'');while(z>32&&g.measureText(q).width>cw-210){z-=2;font(z,800)}g.fillStyle='#14181F';g.fillText(q,M+52,y+h/2+z*.355);const cx2=W-M-78,cy2=y+h/2-5;g.strokeStyle=Z.main;g.lineWidth=10;g.lineCap='round';g.beginPath();g.arc(cx2,cy2,21,0,7);g.moveTo(cx2+15,cy2+15);g.lineTo(cx2+33,cy2+33);g.stroke();y+=h}
    /* 아래 항목 줄 · 마지막 장 버튼 */
    const it=lay==='list'?String(d.it||'').split('\n').map(x=>x.replace(/[{}]/g,'').trim()).filter(Boolean).slice(0,6):[],rh=it.length>4?96:it.length>3?112:128,foot=end&&d.x?176:it.length?it.length*rh+54:0,y1=H-foot;
    const ph=Math.max(120,y1-y-16),pt=y1-ph;
    if(talk&&!im&&ph>260){const q=Math.min(250,(ph-40)/2.75),cy=pt+(ph-q*2.66)/2+q,z=q*1.25;g.fillStyle=rgba(Z.ink,.14);g.beginPath();g.ellipse(W/2,cy+q*1.63,q*.52,q*.1,0,0,7);g.fill();pin(W/2,cy,q,Z.main);g.fillStyle='#fff';g.beginPath();g.arc(W/2,cy,q*.8,0,7);g.fill();em(E[0],W/2,cy,z*.92,-4);em(E[1]||'✨',W/2-q*1.5,cy+q*.55,q*.72,-10);em(E[2]||'💡',W/2+q*1.5,cy-q*.1,q*.72,10)}
    else if(im&&!d.img.ai){const z=Math.min((cw+20)/im.width,(ph-70)/im.height),iw=im.width*z,ih=im.height*z;turn(W/2,pt+ph/2,-2,()=>{white(-iw/2-14,-ih/2-14,iw+28,ih+28,34);g.beginPath();g.roundRect(-iw/2,-ih/2,iw,ih,22);g.clip();g.drawImage(im,-iw/2,-ih/2,iw,ih)})}
    else if(im){const k=Math.max(W/im.width,ph/im.height),iw=im.width*k,ih=im.height*k;const o2=document.createElement('canvas');o2.width=W;o2.height=Math.ceil(ph);const x2=o2.getContext('2d');x2.drawImage(im,(W-iw)/2,Math.min(0,ph-ih)*.22,iw,ih);const q=x2.createLinearGradient(0,0,0,90);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');x2.globalCompositeOperation='destination-out';x2.fillStyle=q;x2.fillRect(0,0,W,91);g.drawImage(o2,0,pt)}
    else if(ph>260){const z=Math.min(470,ph*.8),cy=pt+ph/2;g.globalAlpha=.16;g.fillStyle=Z.main;g.beginPath();g.arc(W/2,cy,z*.64,0,7);g.fill();g.globalAlpha=1;em(E[0],W/2,cy,z,-5);em(E[1]||'✨',W/2-z*.8,cy+z*.24,z*.4,-10);em(E[2]||'💡',W/2+z*.8,cy-z*.24,z*.4,10)}
    if(it.length&&talk){box(M-34,y1+4,cw+68,foot-32,44,'#FFFFFF');const r2=(foot-52)/it.length;it.forEach((x,k)=>{const yy=y1+14+k*r2+r2/2,q=Math.min(30,r2*.3),b=x.replace(/\s*[|]\s*/,'  ');pin(M+26,yy-q*.3,q,Z.main);font(q*1.15,900);g.fillStyle=onM;g.textAlign='center';g.fillText(String(k+1),M+26,yy-q*.3+q*.41);g.textAlign='left';let z=50;font(z,800);while(z>30&&g.measureText(b).width>cw-110){z-=2;font(z,800)}g.fillStyle='#14251B';g.fillText(b,M+84,yy+z*.355)})}
    else if(it.length){g.fillStyle=B;g.fillRect(0,y1,W,foot);const S2=it.map(x=>x.split(/\s*[|:]\s*/)),two=S2.every(x=>x.length>1);S2.forEach((x,k)=>{const yy=y1+14+k*rh,h=rh*.6,a=two?x[0]:String(k+1),b=two?x.slice(1).join(' '):x.join(' ');let z=46;font(z,900);const tw=two?Math.min(300,Math.max(...S2.map(q=>g.measureText(q[0]).width))+64):92;while(z>28&&g.measureText(a).width>tw-40){z-=2;font(z,900)}slant(M-20,yy+(rh-h)/2,tw,h,Z.main);g.fillStyle=Z.point;if(lum(Z.main)>.6)g.fillStyle=Z.ink;g.textAlign='center';g.fillText(a,M-20+tw/2+h*SK/2,yy+rh/2+z*.355);g.textAlign='left';
        z=50;font(z,750);const mx=cw-tw-24;while(z>30&&g.measureText(b).width>mx){z-=2;font(z,750)}g.fillStyle=Z.ink;g.fillText(b,M+tw+22,yy+rh/2+z*.355);if(k){g.globalAlpha=.35;g.fillStyle=Z.main;g.fillRect(M-20,yy,cw+40,2.5);g.globalAlpha=1}})}
    if(end&&d.x){if(!talk){g.fillStyle=B;g.fillRect(0,y1,W,foot)}box(M-34,y1+18,cw+68,122,talk?61:34,Z.point);let z=52;font(z,850);const q=bare(d.x);while(z>32&&g.measureText(q).width>cw-20){z-=2;font(z,850)}g.fillStyle=onP;g.textAlign='center';g.fillText(q,W/2,y1+79+z*.355);g.textAlign='left'}
    font(34,750);g.fillStyle=Z.ink;if(o.name)g.fillText(o.name,M,104);if(o.dt){g.textAlign='right';g.fillText(o.dt,W-M,104);g.textAlign='left'}
    return}
  g.fillStyle=p.bg;g.fillRect(0,0,W,H);
  if(end){g.fillStyle=p.blob;g.beginPath();g.arc(W/2,H*.4,330,0,7);g.fill();em(own[0]||'👍',W/2,H*.39,470,-6);em('✨',W*.2,H*.24,170,-12);em('🎉',W*.82,H*.55,190,10);const t=words(136,50,420,p.ink,p.acc,'c');t.at(H*.66);head(p.ink);return}
  /* AI 그림·꽉 채운 사진: 표지는 한 장 가득, 본문은 위쪽 가득 */
  const full=im&&(d.img.ai||d.fit==='cover');
  const shade=()=>{const q=g.createLinearGradient(0,0,0,220);q.addColorStop(0,'rgba(6,18,11,.5)');q.addColorStop(1,'rgba(6,18,11,0)');g.fillStyle=q;g.fillRect(0,0,W,220)};
  if(full&&cover){fillPic(0,0,W,H);const q=g.createLinearGradient(0,H*.42,0,H);q.addColorStop(0,'rgba(6,18,11,0)');q.addColorStop(.55,'rgba(6,18,11,.72)');q.addColorStop(1,'rgba(6,18,11,.9)');g.fillStyle=q;g.fillRect(0,0,W,H);shade();
    const t=words(140,48,560,'#fff','#FFF27A'),y=H-90-t.h;t.at(y);if(d.chip)chip(y-92,p.fill,'#fff');head('#fff',true);return}
  const t=words(cover?158:lay==='day'?84:108,48,cover?560:360,p.ink,p.acc),up=cover||lay==='search'||i%2===1;
  if(full){const vh=H-t.h-150;fillPic(0,0,W,vh);shade();t.at(vh+62);head('#fff',true)}
  else{
    /* 홀수 카드는 제목이 위, 짝수 카드는 제목이 아래 */
    let y0,y1,at;if(up){let y=170;y+=chip(y,p.ink==='#FFFFFF'?'#fff':p.ink,p.ink==='#FFFFFF'?p.fill:'#fff');at=y;y0=y+t.h+20;y1=H-30}else{y0=130;y1=H-110-t.h;at=y1+20}
    const cx=W/2,cy=(y0+y1)/2,h=y1-y0;
    g.fillStyle=p.blob;
    if(lay==='day'){const L=String(d.d||'').trim().split(/\s+/),z=Math.min(360,h*.94/L.length/1.02,...L.map(x=>{font(360,900);return 360*(W-150)/g.measureText(x).width}));g.beginPath();g.arc(W*.74,cy,Math.min(400,h*.5),0,7);g.fill();font(z,900);g.fillStyle=p.acc;L.forEach((x,k)=>g.fillText(x,M-8,cy+(k-(L.length-1)/2)*z*1.02+z*.355));em(own[0]||'📣',W*.82,cy-h*.26,270,12);em(own[1]||'🎉',W*.84,cy+h*.27,220,-8)}
    else if(lay==='list'){const it=String(d.it||'').split('\n').map(x=>x.replace(/[{}]/g,'').trim()).filter(Boolean).slice(0,6),m=it.length||1,ES=each(it),cl=m<2?1:m===2||m===4?2:3,rw=Math.ceil(m/cl),gp=30,tw=Math.min(430,(W-120-gp*(cl-1))/cl),th=Math.min(tw*1.12,(h-60-gp*(rw-1))/rw),ty=cy-(th*rw+gp*(rw-1))/2;
      if(m<4){const rh=Math.min(236,(h-50-30*(m-1))/m),rw2=W-M*2,y2=cy-(rh*m+30*(m-1))/2;it.forEach((x,k)=>{const lb=x.replace(typed(x)[0]||'\0','').trim(),yy=y2+k*(rh+30)+rh/2,dx=m<2?0:(k%2?22:-22);turn(cx+dx,yy,[-1.6,1.4,-1.2][k],()=>{white(-rw2/2,-rh/2,rw2,rh,52);let z=66;font(z,850);const w=g.measureText(lb).width,mx=rw2-rh-90;if(w>mx)z*=mx/w;font(z,850);g.fillStyle=K;g.fillText(lb,-rw2/2+rh+34,z*.355)});em(ES[k],cx+dx-rw2/2+rh/2+24,yy,rh*.82,[-6,6,-5][k])})}
      else it.forEach((x,k)=>{const q=k/cl|0,inR=Math.min(cl,m-q*cl),tx=(W-(inR*tw+(inR-1)*gp))/2+(k%cl)*(tw+gp)+tw/2,yy=ty+q*(th+gp)+th/2,e=ES[k],lb=x.replace(typed(x)[0]||'\0','').trim();
        turn(tx,yy,[-2.5,1.5,-1,2,-1.5,2.5][k],()=>white(-tw/2,-th/2,tw,th,44));em(e,tx,yy-th*.13,Math.min(tw*.66,th*.6),[-5,4,-3,5,-4,3][k]);let z=50;font(z,850);const w=g.measureText(lb).width;if(w>tw-40)z*=(tw-40)/w;font(z,850);g.fillStyle=K;g.textAlign='center';g.fillText(lb,tx,yy+th*.34+z*.3);g.textAlign='left'})}
    else if(lay==='search'){const pw=600,ph=Math.max(h+160,760);g.beginPath();g.arc(cx,cy+20,Math.min(470,h*.62),0,7);g.fill();g.save();g.beginPath();g.rect(0,up?y0-30:0,W,up?H:y1);g.clip();turn(cx-30,up?y0+30+ph/2:y1-ph/2+130,-5,()=>{g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=60;g.shadowOffsetY=26;box(-pw/2-16,-ph/2-16,pw+32,ph+32,86,'#15191F');g.restore();box(-pw/2,-ph/2,pw,ph,70,'#fff');
        box(-pw/2+34,-ph/2+56,pw-68,112,56,'#fff');g.lineWidth=8;g.strokeStyle='#03C75A';g.stroke();let q=String(d.q||''),z=48;font(z,800);while(z>30&&g.measureText(q).width>pw-170){z-=2;font(z,800)}g.fillStyle=K;g.fillText(q,-pw/2+74,-ph/2+112+z*.355);
        for(let k=0;k<5;k++){const yy=-ph/2+206+k*168;box(-pw/2+34,yy,142,142,28,['#FFE9A8','#CDEBFF','#D5F6E1','#FFDACB','#E5DCFF'][k]);em(E[k%Math.max(1,E.length)],-pw/2+105,yy+71,104);box(-pw/2+204,yy+28,k%2?260:310,30,15,'#DDE4E0');box(-pw/2+204,yy+82,k%2?190:150,24,12,'#EBEFED')}});g.restore();em('🔍',W*.83,up?y1-190:y0+190,300,8)}
    else if(im){const z=Math.min((W-150)/im.width,(h-70)/im.height),iw=im.width*z,ih=im.height*z;g.beginPath();g.arc(cx,cy,Math.min(480,h*.6),0,7);g.fill();turn(cx,cy,up?-2.5:2.5,()=>{white(-iw/2-16,-ih/2-16,iw+32,ih+32,40);g.beginPath();g.roundRect(-iw/2,-ih/2,iw,ih,26);g.clip();g.drawImage(im,-iw/2,-ih/2,iw,ih)});em(E[0],cx+iw/2-20,cy+ih/2-30,200,8)}
    else{const z=Math.min(cover?520:500,h*.84);g.beginPath();g.arc(cx,cy,Math.min(z*.68,h*.52),0,7);g.fill();em(E[0],cx,cy,z,up?-6:6);em(E[1]||'✨',cx-z*.74,cy+(up?-.3:.27)*z,z*.42,-12);em(E[2]||'✨',cx+z*.74,cy+(up?.28:-.28)*z,z*.42,12)}
    t.at(at);head(p.ink)}
  if(!cover){font(30,700);g.globalAlpha=.55;g.fillStyle=p.ink;g.textAlign='right';g.fillText(`${i+1} / ${n}`,W-M,H-38);g.textAlign='left';g.globalAlpha=1}
}
const lum=c=>{const v=hx(c).map(x=>x/255);return .2126*v[0]+.7152*v[1]+.0722*v[2]},rgba=(c,a)=>`rgba(${hx(c).join()},${a})`,learned=c=>!!(c.sty&&c.ill==='u:'+c.sty.id),styled=c=>learned(c)&&c.look==='sty';
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const x=hx(a),y=hx(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const fonts=()=>Promise.all([550,700,750,800,900].map(w=>document.fonts.load(`${w} 60px Pretendard`,'가A1'))).catch(()=>{});
/* ---------- 장면 → 카드 초안 ---------- */
const flat=t=>String(t||'').replace(/\*\*/g,'').trim(),bare=t=>flat(t).replace(/[{}]/g,'');
/* 「다크」: 처음 판의 디자인을 그대로 지켜요 (체크 목록 + 아래 설명 글). 설명은 d.n, 안 고쳤으면 장면 나레이션 */
const words=(c,d)=>c.look==='dark'&&d.k==='body'?d.n??(d.x||brief1(d.say)):d.x||'';
/* 요약하기 전에는 나레이션에서 짧은 한 문장만 */
const brief1=t=>{const l=String(t||'').split(/(?<=[.?!])\s+/).filter(Boolean);return l.find(x=>x.length<=36)||l[0]||''};
/* 강조색이 파랑 · 남색 · 보라 쪽이면 바탕도 짙은 남색으로 */
const NAVY='#00F0FF',INDI='#4A35FF';
const nightPal=c=>{const A=HEX.test(c.acc||'')?c.acc:NAVY,nv=!!c.nv||!HEX.test(c.acc||''),F=nv?INDI:A,hl=c.hl&&nv;return {bg:nv?'#07081F':'#11151C',ink:'#FFFFFF',sub:nv?'#D3D8FF':'#C6CDD8',acc:A,fill:F,hl,box:nv?'#161A52':'#222936',line:'#323B4B',onbox:'#FFFFFF',chk:lum(F)>.57?'#0B0F22':'#FFFFFF',glow:F,nv}};
/* 그라데이션 테마: 색 흐름의 방향과 구간이 카드마다 달라지고, 뒤의 무늬도 바뀌어요 */
const GR={aur:['#8A2BE2','#3F74D0','#00A0AE','#00A646'],sun:['#5B2BD9','#C2338F','#EE5A4F','#F08A24'],sea:['#101B5C','#1F4FD0','#0B8FD0','#12B0A0'],ber:['#1B1464','#6A2BD9','#B437C9','#F0508C']};
const gradPal=c=>{const A=HEX.test(c.acc||'')?c.acc:'';return {gr:GR[c.look],bg:'#14181F',ink:'#FFFFFF',sub:'#FFFFFF',acc:A||'#FFF27A',fill:'#FFFFFF',chk:mix(GR[c.look][1],'#101B3A',.25),box:'rgba(255,255,255,.17)',onbox:'#FFFFFF'}};
function gradBg(g,G,i,n){
  const V=i===0||i===n-1?0:1+(i-1)%5,[x0,y0,x1,y1,S]=[[0,0,W,H,[0,1,2,3]],[W,0,0,H,[0,1,2]],[0,H,W,0,[1,2,3]],[0,0,W*.3,H,[3,2,1]],[W,H,0,0,[0,1,1,2]],[W*.2,0,W*.8,H,[2,1,0]]][V];
  const q=g.createLinearGradient(x0,y0,x1,y1);S.forEach((k,j)=>q.addColorStop(j/(S.length-1),G[k]));g.fillStyle=q;g.fillRect(0,0,W,H);
  const orb=(x,y,r,a)=>{const o=g.createRadialGradient(x,y,0,x,y,r);o.addColorStop(0,`rgba(255,255,255,${a})`);o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,W,H)};
  g.save();
  if(V===1){g.lineWidth=3;for(let k=0;k<5;k++){g.strokeStyle=`rgba(255,255,255,${.2-k*.03})`;g.beginPath();g.arc(W,H,260+k*130,0,7);g.stroke()}}
  else if(V===2){g.fillStyle='rgba(255,255,255,.07)';for(const x of [620,860]){g.beginPath();g.moveTo(x,0);g.lineTo(x+150,0);g.lineTo(x-350,H);g.lineTo(x-500,H);g.closePath();g.fill()}}
  else if(V===3){g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.arc(W-40,210,280,0,7);g.fill();g.beginPath();g.arc(40,H-60,210,0,7);g.fill()}
  else if(V===4){g.fillStyle='rgba(255,255,255,.22)';for(let a=0;a<9;a++)for(let b=0;b<9;b++){g.beginPath();g.arc(W-330+a*38,H-400+b*38,1+a*.45,0,7);g.fill()}}
  else if(V===5){g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,H-330+k*110);g.bezierCurveTo(W*.35,H-520+k*110,W*.6,H-130+k*110,W,H-380+k*110);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill()}}
  orb(W*.15,H*.1,620,.13);g.restore()}
/* 숏츠의 NEWS 네모칸과 같은 모양 */
function newsBox(g,x,y,h,s){g.save();g.font=`900 ${s}px ${FF}`;g.letterSpacing=(s*.04).toFixed(2)+'px';const w=g.measureText('NEWS').width+h*.68,q=g.createLinearGradient(x,y,x+w,y+h*.3);q.addColorStop(0,'#03A74C');q.addColorStop(1,'#5B7CFF');g.beginPath();g.roundRect(x,y,w,h,h*.21);g.fillStyle=q;g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText('NEWS',x+w/2+s*.02,y+h/2+s*.355);g.restore();return w}
/* 네온 선 아이콘 (Lucide, ISC). 여기 없으면 허브의 낱말 아이콘에서 찾아요 */
const LI=[[/캠핑/,'<circle cx="4" cy="4" r="2" /><path d="m14 5 3-3 3 3" /><path d="m14 10 3-3 3 3" /><path d="M17 14V2" /><path d="M17 14H7l-5 8h20Z" /><path d="M8 14v8" /><path d="m9 14 5 8" />'],[/게스트하우스|호텔|모텔/,'<path d="M10 22v-6.57" /><path d="M12 11h.01" /><path d="M12 7h.01" /><path d="M14 15.43V22" /><path d="M15 16a5 5 0 0 0-6 0" /><path d="M16 11h.01" /><path d="M16 7h.01" /><path d="M8 11h.01" /><path d="M8 7h.01" /><rect x="4" y="2" width="16" height="20" rx="2" />'],[/목록/,'<path d="M3 5h.01" /><path d="M3 12h.01" /><path d="M3 19h.01" /><path d="M8 5h13" /><path d="M8 12h13" /><path d="M8 19h13" />'],[/전통|한옥|고택/,'<path d="M2 9.5c3.4-.2 7.2-1.6 10-5.5 2.8 3.9 6.6 5.3 10 5.5"/><path d="M4.5 9.6V19M19.5 9.6V19M9 10.5V19M15 10.5V19M5 10.5h14M2.5 19h19"/>'],[/민박/,'<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0" /><path d="M7 16v6" /><path d="M13 19v3" /><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />'],[/펜션/,'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />'],[/객실|숙소|숙박|침대/,'<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" /><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" /><path d="M12 4v6" /><path d="M2 18h20" />'],[/쿠폰|혜택|할인/,'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><path d="M13 5v2" /><path d="M13 17v2" /><path d="M13 11v2" />'],[/서비스|직원|안내/,'<path d="M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z" /><path d="M20 16a8 8 0 1 0-16 0" /><path d="M12 4v4" /><path d="M10 4h4" />'],[/사진|촬영/,'<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /><circle cx="12" cy="13" r="3" />'],[/이미지|그림/,'<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />'],[/리뷰|후기|댓글|답글|문의|톡/,'<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />'],[/별점|평점|추천/,'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />'],[/가격|요금|금액/,'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" />'],[/일정|날짜|예약|기간/,'<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M8 13h.01" /><path d="M12 13h.01" /><path d="M16 13h.01" /><path d="M8 17h.01" /><path d="M12 17h.01" /><path d="M16 17h.01" />'],[/인원|손님|고객|단골/,'<path d="M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1" /><path d="M22 16v-1a3 3 0 0 0-3-3h-4" /><circle cx="16" cy="5" r="3" /><circle cx="8" cy="11" r="3" />'],[/지도|위치|플레이스|매장/,'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />'],[/검색|키워드|찾기/,'<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />'],[/휴대폰|화면|앱/,'<rect x="6" y="2" width="12" height="20" rx="2" ry="2" /><path d="M12 18h.01" />'],[/알림|공지|소식|뉴스/,'<path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />'],[/시간|시작/,'<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />'],[/가게|사장님/,'<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" /><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" /><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" />']],LOK='<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />';
const lis=(labels)=>{const u=new Set();return labels.map(t=>{const h=LI.filter(x=>x[0].test(t)).map(x=>x[1]);const e=X&&X.ic&&X.ic(t);if(e)h.push(e);const q=h.find(x=>!u.has(x))||h[0]||LOK;u.add(q);return q})};
const LIP={};
function lineIc(g,src,x,y,z,col,lw=1.9){const a=LIP[src]||(LIP[src]=[...new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${src}</svg>`,'image/svg+xml').documentElement.children].map(e=>{const n=k=>+e.getAttribute(k)||0,t=e.tagName,p=new Path2D();
    if(t==='path')return [new Path2D(e.getAttribute('d')),e.getAttribute('fill')==='currentColor'];if(t==='circle')p.arc(n('cx'),n('cy'),n('r'),0,7);else if(t==='ellipse')p.ellipse(n('cx'),n('cy'),n('rx'),n('ry'),0,0,7);else if(t==='rect')p.roundRect(n('x'),n('y'),n('width'),n('height'),n('rx'));else if(t==='line'){p.moveTo(n('x1'),n('y1'));p.lineTo(n('x2'),n('y2'))}else{const q=(e.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number);for(let i=0;i+1<q.length;i+=2)p[i?'lineTo':'moveTo'](q[i],q[i+1]);if(t==='polygon')p.closePath()}return [p,e.getAttribute('fill')==='currentColor']}));
  g.save();g.translate(x-z/2,y-z/2);g.scale(z/24,z/24);g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=col;for(const [p,f] of a){if(f)g.fill(p);g.stroke(p)}g.restore()}
/* 목록 모양: 앞에 나온 목록 수에 따라 번갈아 · d.ls 로 직접 고를 수 있어요 */
const LS=[['tile','타일'],['circle','동그라미'],['zig','지그재그'],['check','체크']];
/* 다크 강조색 고르기: [이름, 색, 남색 바탕] */
const DKA=[['네온 남색','#00F0FF',1],['네온 라임','#CCFF00',1],['네온 핑크','#FF4FD8',1],['네온 블록','#FFFFFF',1,1],['노랑','#FFC800'],['초록','#03C75A']];
const lsOf=(c,i,it)=>{const d=c.l[i];if(LS.some(x=>x[0]===d.ls))return d.ls;const k=c.l.slice(0,i).filter(x=>x.lay==='list').length,long=it.some(t=>bare(t).length>8),O=it.length<5?['zig','tile','circle']:['circle','tile'];const q=O[k%O.length];return q==='circle'&&long?'tile':q};
function night(cv,c0,i,o){
  const c={...c0,l:c0.l.map(d=>({...d,lay:(d.lay||'text')==='text'&&d.img?'photo':d.lay,x:words(c0,d)}))};
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),n=c.l.length,d=c.l[i],p=GR[c.look]?gradPal(c):nightPal(c),cw=W-M*2,on=p.onbox||p.ink;
  if(p.gr)gradBg(g,p.gr,i,n);else{g.fillStyle=p.bg;g.fillRect(0,0,W,H)}g.textBaseline='alphabetic';g.textAlign='left';
  const font=(s,w)=>{g.font=`${w} ${s}px ${FF}`;g.letterSpacing=(s*-.035).toFixed(2)+'px'};
  /* {강조}를 나눠 줄로. 낱말 가운데는 끊지 않되, 한 줄보다 긴 낱말만 잘라요 */
  const lines=(t,s,w,max)=>{font(s,w);const out=[];let em=false;
    for(const row of String(t||'').split('\n')){let ln=[],x=0;const words=[];let cur=[];
      for(const ch of row){if(ch==='{'){em=true;continue}if(ch==='}'){em=false;continue}if(ch===' '){words.push(cur);cur=[];continue}const l=cur[cur.length-1];if(l&&l.em===em)l.s+=ch;else cur.push({s:ch,em})}
      words.push(cur);const sp=g.measureText(' ').width,wd=q=>q.reduce((a,r)=>a+g.measureText(r.s).width,0);
      for(let q of words){if(!q.length)continue;let m=wd(q);if(ln.length&&x+sp+m>max){out.push(ln);ln=[];x=0}
        while(m>max){const r=q[0];let k=r.s.length;while(k>1&&g.measureText(r.s.slice(0,k)).width>max)k--;out.push([{s:r.s.slice(0,k),em:r.em,x:0}]);r.s=r.s.slice(k);if(!r.s)q=q.slice(1);if(!q.length)break;m=wd(q)}
        if(!q.length)continue;if(ln.length)x+=sp;for(const r of q){ln.push({...r,x});x+=g.measureText(r.s).width}}
      out.push(ln)}
    while(out.length&&!out[out.length-1].length)out.pop();return out};
  const put=(L,x,y,s,w,lh,col,acc,al)=>{font(s,w);if(p.gr){g.shadowColor='rgba(8,20,50,.28)';g.shadowBlur=s*.12;g.shadowOffsetY=s*.045}L.forEach((ln,k)=>{const l=ln[ln.length-1],wd=l?l.x+g.measureText(l.s).width:0,x0=al==='c'?x-wd/2:x;for(const r of ln){if(r.em&&p.hl){const nx=ln[ln.indexOf(r)+1],rw=nx&&nx.em?nx.x-r.x:g.measureText(r.s).width;g.fillStyle=p.fill;g.fillRect(x0+r.x-s*.07,y+k*s*lh+s*lh/2-s*.56,rw+s*.12,s*1.12)}g.fillStyle=r.em?acc:col;g.fillText(r.s,x0+r.x,y+k*s*lh+s*lh/2+s*.355)}});g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0};
  const box=(x,y,w,h,r,col)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()};
  const cover=d.k==='cover',end=d.k==='end',lay=end?'text':d.lay||'text',mid=end||!!p.gr&&(cover||lay==='day'||lay==='text'&&i%2===0),al=mid?'c':'',X0=mid?W/2:M,im=lay==='photo'&&o.img&&o.img(d);
  /* 머리줄 */
  const nb=o.dt?newsBox(g,M,70,76,43)+20:0;font(42,750);g.fillStyle=p.ink;if(o.name)g.fillText(o.name,M+nb,123);if(o.dt){font(48,850);g.textAlign='right';g.fillStyle=p.acc;g.fillText(o.dt,W-M,125);g.textAlign='left';g.fillRect(M,172,cw,5)}
  const top=o.dt?206:170,bot=H-120,room=bot-top;
  /* 위에서 아래로 쌓을 덩어리. f: 넘칠 때 줄이는 비율 */
  const stack=f=>{const B=[],add=(h,fn,gap=0)=>{if(B.length)B.push({h:gap*f});B.push({h,fn})};
    const txt=(t,s,w,lh,col,gap,max=cw)=>{s*=f;const L=lines(t,s,w,max);if(L.length)add(L.length*s*lh,y=>put(L,X0,y,s,w,lh,col,p.acc,al),gap)};
    if(cover&&d.chip){font(36*f,800);const w=g.measureText(d.chip).width+56*f,h=68*f;add(h,y=>{box(mid?(W-w)/2:M,y,w,h,h/2,p.fill);font(36*f,800);g.fillStyle=p.chk||'#fff';g.fillText(d.chip,(mid?(W-w)/2:M)+28*f,y+h/2+36*f*.355)})}
    const body0=d.k==='body';
    const gmE=end&&!c.nologo&&o.gm&&o.gm('cheer');if(gmE){const h=520*f,w=gmE.width*h/gmE.height;add(h,y=>g.drawImage(gmE,W/2-w/2,y,w,h))}
    const E=!gmE&&o.em&&(p.gr||body0&&lay==='text')?[...typed(d.icw),...emo([d.t,d.q,d.say].map(bare).join(' '),3)].filter((e,k,a)=>a.indexOf(e)===k):[];
    if(!typed(d.icw).length&&E.length&&!im&&!end&&(cover||lay==='text')){const z=(cover?380:330)*f,li=lis([bare(d.t)+' '+(d.say||'')])[0];add(z,y=>{const cx=mid?W/2:M+z/2;g.fillStyle=p.gr?'rgba(255,255,255,.16)':p.fill;g.beginPath();g.arc(cx,y+z/2,z/2,0,7);g.fill();lineIc(g,li,cx,y+z/2,z*.56,p.gr?'#FFFFFF':p.chk||'#FFFFFF')},34)}
    else if(E.length&&!im&&(cover||end||lay==='text')){const z=(cover?400:360)*f;add(z,y=>{const cx=mid?W/2:M+z/2,m=o.em(E[0]);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(cx,y+z/2,z/2,0,7);g.fill();if(m){const q=z*.72;g.drawImage(m,cx-q/2,y+z/2-q/2,q,q)}[[E[1],mid?-.68:.66,.2],[E[2],.68,-.22]].slice(0,mid?2:1).forEach(([e,x,v])=>{const m2=e&&o.em(e),q=z*.3;if(m2)g.drawImage(m2,cx+z*x-q/2,y+z/2+z*v-q/2,q,q)})},30)}
    if(lay==='day'){const s0=210*f;font(s0,900);const t=String(d.d||''),s=Math.min(s0,s0*(cw-96)/Math.max(1,g.measureText(t).width)),sub=lines(d.t,76*f,800,cw-96),h=56*f+s*1.12+(sub.length?24*f+sub.length*76*f*1.35:0)+60*f;
      add(h,y=>{box(M,y,cw,h,44,p.nv?p.fill:p.box);font(s,900);g.fillStyle=c.look==='block'&&cover?p.bg:p.acc;g.textAlign='center';g.fillText(t,W/2,y+56*f+s*.56+s*.355);g.textAlign='left';put(sub,W/2,y+56*f+s*1.12+24*f,76*f,800,1.35,on,c.look==='block'&&cover?p.bg:p.acc,'c')},30)}
    else{if(lay==='search'){const s=56*f,h=132*f;font(s,700);let q=String(d.q||'');while(q.length>1&&g.measureText(q).width>cw-190*f)q=q.slice(0,-1);
        add(h,y=>{box(M,y,cw,h,34*f,p.box);g.lineWidth=7*f;g.strokeStyle=p.fill;g.stroke();font(s,700);g.fillStyle=on;g.fillText(q,M+44*f,y+h/2+s*.355);
          const cx=W-M-78*f,cy=y+h/2-5*f,r=21*f;g.lineWidth=8*f;g.lineCap='round';g.beginPath();g.arc(cx,cy,r,0,7);g.moveTo(cx+r*.72,cy+r*.72);g.lineTo(cx+r*1.6,cy+r*1.6);g.stroke()},30)}
      if(!cover&&!end&&d.chip&&lay!=='search')txt(`{${bare(d.chip)}}`,60,850,1.3,p.ink,0);
      txt(d.t,end?124:cover?(im||lay==='search'?112:140):lay==='list'?118:im?112:132,900,1.2,p.ink,cover?48:lay==='search'?56:d.chip&&!end?8:0)}
    if(lay==='list'){const it=String(d.it||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,7);
      if(it.length&&it.every(x=>x.includes('|')))it.forEach((t,k)=>{const h=(it.length>5?116:134)*f,[a,b]=bare(t).split(/\s*[|]\s*/),on=/\{/.test(t);add(h,y=>{const z=46*f,m=y+h/2,x=M+4;g.beginPath();g.roundRect(x,m-z/2,z,z,10*f);g.lineWidth=5*f;g.strokeStyle=p.acc;g.stroke();g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x+z*.25,m+z*.02);g.lineTo(x+z*.43,m+z*.2);g.lineTo(x+z*.76,m-z*.2);g.stroke();
          const fitT=(t,x,s,w,col,mx)=>{font(s,w);while(s>24&&g.measureText(t).width>mx){s-=2;font(s,w)}g.fillStyle=col;g.fillText(t,x,m+s*.355)};g.globalAlpha=.75;fitT(a,M+80*f,50*f,650,p.sub,250*f);g.globalAlpha=1;fitT(b||'',M+350*f,62*f,850,on?p.acc:p.ink,cw-350*f);if(k<it.length-1){g.globalAlpha=.2;g.fillStyle=p.ink;g.fillRect(M,y+h-1,cw,2);g.globalAlpha=1}},k?0:36)});
      else if(it.length>1&&it.length<7&&lsOf(c,i,it)!=='check'){const kd=lsOf(c,i,it),ic=it.some(t=>typed(t).length)?each(it.map(bare)):lis(it.map(bare)),nn=it.length,hot=t=>/\{/.test(t),pic=(e,x,y,z,a=0,h1)=>{if(e[0]==='<'){lineIc(g,e,x,y,z*.86,h1?(p.chk||'#FFFFFF'):p.acc);return}const m=o.em&&o.em(e);if(!m)return;g.save();g.translate(x,y);g.rotate(a*Math.PI/180);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=z*.1;g.shadowOffsetY=z*.06;g.imageSmoothingQuality='high';g.drawImage(m,-z/2,-z/2,z,z);g.restore()},lab=(t,x,y,s,mx,col,al)=>{font(s,850);t=bare(t);while(s>28&&g.measureText(t).width>mx){s-=2;font(s,850)}g.fillStyle=col;g.textAlign=al||'center';g.fillText(t,x,y+s*.355);g.textAlign='left'};
        if(kd==='tile'){const R=Math.ceil(nn/2),gp=24*f,tw=(cw-gp)/2,th=(nn>4?268:nn>2?330:420)*f;
          add(R*th+(R-1)*gp,y=>it.forEach((t,k)=>{const last=nn%2&&k===nn-1,x=M+(last?0:k%2*(tw+gp)),yy=y+(k>>1)*(th+gp),w=last?cw:tw,h1=hot(t);box(x,yy,w,th,44*f,h1?p.fill:p.box);const tc=h1?(p.chk||'#08170F'):on;if(last){pic(ic[k],x+w*.27,yy+th/2,th*.74,-6,h1);lab(t,x+w*.46,yy+th/2,72*f,w*.5,tc,'left')}else{pic(ic[k],x+w/2,yy+th*.4,th*.6,k%2?6:-6,h1);lab(t,x+w/2,yy+th*.84,58*f,w-40*f,tc)}}),44)}
        else if(kd==='circle'){const per=nn<4?nn:nn===4?2:3,R=Math.ceil(nn/per),D=(per===2?300:per===3?262:330)*f,rh=D+96*f,gp=26*f;
          add(R*rh+(R-1)*gp,y=>it.forEach((t,k)=>{const row=Math.floor(k/per),m=Math.min(per,nn-row*per),st=Math.min(cw/m,cw/per*1.16),cx=W/2+(k%per-(m-1)/2)*st,cy=y+row*(rh+gp)+D/2,h1=hot(t);g.beginPath();g.arc(cx,cy,D/2,0,7);g.fillStyle=h1?p.fill:p.box;g.fill();if(!h1){g.lineWidth=6*f;g.strokeStyle=p.gr?'rgba(255,255,255,.35)':p.nv?p.fill:rgba(p.acc,.35);g.stroke()}pic(ic[k],cx,cy,D*.64,k%2?6:-6,h1);lab(t,cx,cy+D/2+52*f,56*f,st-16,h1?p.acc:p.ink)}),50)}
        else{const rh=(nn>4?166:nn>3?204:252)*f,z=rh*.98;
          add(nn*rh,y=>{const P=k=>[k%2?W-M-z*.55:M+z*.55,y+k*rh+rh/2];g.save();g.setLineDash([2,26*f]);g.lineCap='round';g.lineWidth=10*f;g.strokeStyle=p.gr?'rgba(255,255,255,.55)':rgba(p.acc,.6);g.beginPath();for(let k=0;k<nn;k++){const [x,v]=P(k);if(!k)g.moveTo(x,v);else{const [x0,v0]=P(k-1);g.bezierCurveTo(x0,v0+rh*.75,x,v-rh*.75,x,v)}}g.stroke();g.restore();
            it.forEach((t,k)=>{const [x,v]=P(k),h1=hot(t),q=z*.46;g.beginPath();g.arc(x,v,q,0,7);g.fillStyle=h1?p.fill:p.gr?mix(p.gr[1],'#FFFFFF',.18):p.box;g.fill();pic(ic[k],x,v,z*.66,k%2?6:-6,h1);const mx=cw-z*1.35;lab(t,k%2?x-q-34*f:x+q+34*f,v,(nn>4?64:74)*f,mx,h1?p.acc:p.ink,k%2?'right':'left')})},46)}}
      else it.forEach((t,k)=>{const s=66*f,L=lines(t,s,800,cw-176*f),h=Math.max(134*f,L.length*s*1.32+52*f);
        add(h,y=>{box(M,y,cw,h,30*f,p.box);const r=27*f,cx=M+62*f,cy=y+h/2;g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=p.fill;g.fill();g.lineWidth=6.5*f;g.lineCap=g.lineJoin='round';g.strokeStyle=p.chk||'#fff';g.beginPath();g.moveTo(cx-r*.42,cy+r*.03);g.lineTo(cx-r*.1,cy+r*.35);g.lineTo(cx+r*.45,cy-r*.3);g.stroke();
          put(L,M+116*f,y+(h-L.length*s*1.32)/2,s,800,1.32,on,cover&&c.look==='block'?p.bg:p.acc)},k?20:44)})}
    const xs=d.x&&(cover?54:62);if(xs&&lay!=='photo')txt(d.x,xs,650,1.4,p.sub,end?36:44);
    if(end&&d.cta){const h=(d.cta2?190:140)*f;add(h,y=>{g.beginPath();g.roundRect(M,y,cw,h,28*f);g.fillStyle=p.box;g.fill();g.lineWidth=4;g.strokeStyle=p.acc;g.stroke();const x=M+52*f,bh=84*f,bw=58*f,t=y+(h-bh)/2;g.fillStyle=p.acc;g.beginPath();g.moveTo(x,t);g.lineTo(x+bw,t);g.lineTo(x+bw,t+bh);g.lineTo(x+bw/2,t+bh*.74);g.lineTo(x,t+bh);g.closePath();g.fill();
        const tx=x+bw+44*f,mw=cw-(tx-M)-40*f;let s=54*f,L=lines(d.cta,s,850,9999);while(s>28&&L[0]&&L[0].length&&(font(s,850),L[0][L[0].length-1].x+g.measureText(L[0][L[0].length-1].s).width)>mw){s-=2;L=lines(d.cta,s,850,9999)}put(L.slice(0,1),tx,y+(d.cta2?44*f:(h-s*1.2)/2),s,850,1.2,on,p.acc);if(d.cta2){let q=38*f;font(q,550);while(q>24&&g.measureText(bare(d.cta2)).width>mw){q-=2;font(q,550)}g.fillStyle=p.sub;g.fillText(bare(d.cta2),tx,y+146*f)}},64)}
    if(lay==='photo'){if(d.x)txt(d.x,58,650,1.4,p.sub,30);
      const used=B.reduce((a,b)=>a+b.h,0),left=room-used-44*f;
      if(left<330)return null;
      if(im){const k=Math.min(cw/im.width,left/im.height),w=im.width*k,h=im.height*k;add(h,y=>{g.save();g.beginPath();g.roundRect((W-w)/2,y,w,h,28);g.clip();g.drawImage(im,(W-w)/2,y,w,h);g.restore()},44)}
      else add(Math.min(left,560),y=>{const h=Math.min(left,560);box(M,y,cw,h,28,p.box);font(44,700);g.fillStyle=p.sub;g.textAlign='center';g.fillText('사진',W/2,y+h/2+16);g.textAlign='left'},44)}
    return B};
  let B=null;for(let f=1;f>=.45;f-=.05){const b=stack(f);if(b){B=b;if(b.reduce((a,x)=>a+x.h,0)<=room)break}}
  if(B){const h=B.reduce((a,x)=>a+x.h,0);let y=top+Math.max(0,(room-h)*(end?.46:cover?.42:.36));for(const b of B){if(b.fn)b.fn(y);y+=b.h}}
  if(!cover&&!end){font(40,750);g.globalAlpha=.6;g.fillStyle=p.ink;g.textAlign='right';g.fillText(`${i+1} / ${n}`,W-M,H-62);g.textAlign='left';g.globalAlpha=1}
}
/* 다크 · 그라데이션 1면: 스마트플레이스 로고 + 제목 + 그린맨과 로고 판 + 지오래빗 브랜드 줄 */
function front(cv,c,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),{font,box,fit,put,one}=kit(g),d=c.l[0],cw=W-M*2,G=GR[c.look],p=G?gradPal(c):nightPal(c),A=o.lib('smartplace-admin'),L=o.lib('smartplace'),im=o.img&&o.img(d);if(p.hl)g.hl=p.fill;
  g.textBaseline='alphabetic';if(G)gradBg(g,G,0,c.l.length);else{g.fillStyle=p.bg;g.fillRect(0,0,W,H)}
  /* 뒤쪽 지도 길과 빛 */
  const q=g.createRadialGradient(780,960,0,780,960,720);q.addColorStop(0,G?'rgba(255,255,255,.2)':rgba(p.glow||p.fill,p.nv?.6:.42));q.addColorStop(1,G?'rgba(255,255,255,0)':rgba(p.glow||p.fill,0));g.fillStyle=q;g.fillRect(0,0,W,H);
  g.save();g.strokeStyle=G?'rgba(255,255,255,.1)':rgba(p.glow||p.acc,p.nv?.3:.14);g.lineCap='round';for(const [w,a] of [[40,[-40,1010,480,900,W+40,1030]],[40,[640,1400,600,980,900,660]],[18,[-40,1180,420,1090,W+40,1190]],[18,[250,1400,330,1060,180,820]]]){g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[2],a[3],a[4],a[5]);g.stroke()}g.restore();
  /* 뉴스 제호와 날짜 */
  {let x=M-8;
    const n=String(o.name||'').trim(),k=n.indexOf(' '),a=k>0?n.slice(0,k):'',b=k>0?n.slice(k+1):n,dw=o.dt?(font(52,900),g.measureText(o.dt).width+56):0,mx=W-M+8-dw-28-x;
    if(a){const q=o.dt?newsBox(g,x+4,50,62,37)+18:0;one(a,x+4+q,82,50,800,p.acc,mx-q);one(b,x,160,88,900,p.ink,mx)}else one(b,x,128,76,900,p.ink,mx);
    if(o.dt){const dx=W-M+8-dw;box(dx,84,dw,88,24,c.look==='dark'&&p.chk?p.fill:p.acc);one(o.dt,dx+28,128,52,900,c.look==='dark'&&p.chk||'#0B1A14',dw)}
    g.fillStyle=p.acc;g.fillRect(M-8,222,cw+16,6)}
  let y=268;
  if(d.chip){put([[{s:bare(d.chip),x:0}]],M,y,46,850,1.3,p.acc,p.acc);y+=64}
  const f=fit(d.t,140,900,cw,d.x?400:505,1.19,4);put(f.T,M,y,f.s,900,1.19,p.ink,p.acc);y+=f.h;
  if(d.x){const e=fit(d.x,44,600,cw,130,1.4,2);put(e.T,M,y+16,e.s,600,1.4,p.sub,p.acc);y+=16+e.h}
  const FY=H-150,rm=FY-y-24;
  const tile=(x,yy,z,a)=>{if(!A)return;const w=z,h=z*.96;g.save();g.translate(x,yy);g.rotate(a*Math.PI/180);g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=44;g.shadowOffsetY=20;box(-w/2,-h/2,w,h,z*.18,'#fff');g.shadowColor='transparent';g.imageSmoothingQuality='high';const k=z*.58/Math.max(A.width,A.height);g.drawImage(A,-A.width*k/2,-h/2+h*.08,A.width*k,A.height*k);if(L){const q=Math.min(1.05,z*.74/L.width);g.drawImage(L,-L.width*q/2,h/2-h*.13-L.height*q/2-6,L.width*q,L.height*q)}g.restore()};
  if(im&&!d.img.cut){const k=Math.min(cw/im.width,rm/im.height),w=im.width*k,h=im.height*k;g.save();g.beginPath();g.roundRect((W-w)/2,FY-h,w,h,28);g.clip();g.drawImage(im,(W-w)/2,FY-h,w,h);g.restore()}
  else{const gm=im||o.gm&&o.gm('phone'),z=Math.min(380,rm*.9);tile(W-M-z*.54,FY-z*.58,z,6);if(gm){const h=Math.min(520,rm),k=Math.min(h/gm.height,480/gm.width),w=gm.width*k,hh=gm.height*k;g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.shadowOffsetY=10;g.drawImage(gm,M+70,FY+12-hh,w,hh);g.restore()}}
  /* 브랜드 줄 */
  const by=H-136;box(M-30,by,cw+60,90,32,G?'rgba(10,20,50,.42)':p.box);const nw=one('지오래빗',M+4,by+46,42,900,'#FFFFFF',300);one('플레이스 마케팅',M+4+nw+16,by+46,34,650,p.sub,320);one('zeorabbit.com',W-M-4,by+46,32,650,p.acc,300,'right')}
/* 화면 따라 하기: 흰 화면 그림. {중괄호} 줄은 고른 상태로 빨간 네모, [버튼], 「- 」로 시작하면 그냥 글, 나머지는 선택 항목(이름 | 설명) */
function screen(d){
  const Z=2,w=912,v=document.createElement('canvas'),g=v.getContext('2d'),{font,lines,one}=kit(g),RED='#F0433A',ink='#1B2026',P=46;
  const R=String(d.it||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8).map(x=>{const on=/\{/.test(x),t=x.replace(/[{}]/g,'').trim(),b=t.match(/^\[(.+)\]$/);return b?{k:'b',t:b[1],on,h:116}:/^-\s/.test(t)?{k:'t',t:t.slice(2),on,h:0}:{k:'o',t,on,h:88}});
  for(const q of R)if(q.k==='t'){q.L=lines(q.t,40,600,w-P*2);q.h=q.L.length*58+18}
  const top=d.q?118:30,h=Math.max(260,top+R.reduce((a,q)=>a+q.h,0)+34);v.width=w*Z;v.height=h*Z;g.scale(Z,Z);g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillRect(0,0,w,h);
  if(d.q){one(bare(d.q),P,62,46,850,ink,w-P*2);g.fillStyle=ink;g.fillRect(P,100,w-P*2,3.5)}
  let y=top;for(const q of R){const m=y+q.h/2,red=(x,yy,ww,hh)=>{g.beginPath();g.roundRect(x,yy,ww,hh,16);g.lineWidth=6;g.strokeStyle=RED;g.stroke()};
    if(q.k==='b'){g.beginPath();g.roundRect(P,y+14,w-P*2,q.h-28,16);g.lineWidth=2.5;g.strokeStyle='#CBD2D9';g.stroke();one(q.t,w/2,m,40,750,ink,w-P*2-60,'center');if(q.on)red(P-10,y+4,w-P*2+20,q.h-8)}
    else if(q.k==='t'){font(40,600);g.fillStyle=ink;q.L.forEach((l,k)=>{for(const e of l)g.fillText(e.s,P+e.x,y+9+k*58+29+14)});if(q.on)red(P-18,y,w-P*2+36,q.h)}
    else{const cx=P+22;g.beginPath();g.arc(cx,m,20,0,7);g.lineWidth=3.5;g.strokeStyle=q.on?'#03C75A':'#B6BEC6';g.stroke();if(q.on){g.beginPath();g.arc(cx,m,11,0,7);g.fillStyle='#03C75A';g.fill()}
      const [a,b]=q.t.split(/\s*[|]\s*/),x=P+62,aw=one(a,x,m,42,q.on?850:750,ink,b?440:w-x-P),bw=b?one(b,x+aw+20,m,32,500,'#7A838C',w-x-aw-20-P):0;if(q.on)red(P-16,m-38,x+aw+(b?20+bw:0)-P+44,76)}
    y+=q.h}
  return v}
/* ---------- 팝(입체 인물) · 라인(번호 타임라인) 테마 ---------- */
function kit(g){
  const font=(s,w)=>{g.font=`${w} ${s}px ${FF}`;g.letterSpacing=(s*-.035).toFixed(2)+'px'};
  const lines=(t,s,w,max)=>{font(s,w);const out=[];let em=false;
    for(const row of String(t||'').split('\n')){let ln=[],x=0;const words=[];let cur=[];
      for(const ch of row){if(ch==='{'){em=true;continue}if(ch==='}'){em=false;continue}if(ch===' '){words.push(cur);cur=[];continue}const l=cur[cur.length-1];if(l&&l.em===em)l.s+=ch;else cur.push({s:ch,em})}
      words.push(cur);const sp=g.measureText(' ').width,wd=q=>q.reduce((a,r)=>a+g.measureText(r.s).width,0);
      for(let q of words){if(!q.length)continue;let m=wd(q);if(ln.length&&x+sp+m>max){out.push(ln);ln=[];x=0}
        while(m>max){const r=q[0];let k=r.s.length;while(k>1&&g.measureText(r.s.slice(0,k)).width>max)k--;out.push([{s:r.s.slice(0,k),em:r.em,x:0}]);r.s=r.s.slice(k);if(!r.s)q=q.slice(1);if(!q.length)break;m=wd(q)}
        if(!q.length)continue;if(ln.length)x+=sp;for(const r of q){ln.push({...r,x});x+=g.measureText(r.s).width}}
      out.push(ln)}
    while(out.length&&!out[out.length-1].length)out.pop();return out};
  const box=(x,y,w,h,r,col)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()},wid=l=>{const e=l[l.length-1];return e?e.x+g.measureText(e.s).width:0};
  const fit=(t,s,w,max,mh,lh,n=9)=>{let T;for(;;s-=4){T=lines(t,s,w,max);if(s<=40||T.length*s*lh<=mh&&T.length<=n)break}return {T,s,h:T.length*s*lh}};
  const put=(T,x,y,s,w,lh,col,acc,al)=>{font(s,w);T.forEach((l,k)=>{const x0=al==='c'?x-wid(l)/2:x;for(const q of l){if(q.em&&g.hl){g.fillStyle=g.hl;g.fillRect(x0+q.x-s*.07,y+k*s*lh+s*lh/2-s*.56,((l[l.indexOf(q)+1]||{}).em?l[l.indexOf(q)+1].x-q.x:g.measureText(q.s).width)+s*.12,s*1.12)}g.fillStyle=q.em?acc:col;g.fillText(q.s,x0+q.x,y+k*s*lh+s*lh/2+s*.355)}})};
  const one=(t,x,y,s,w,col,max,al)=>{font(s,w);while(s>24&&g.measureText(t).width>max){s-=2;font(s,w)}g.fillStyle=col;g.textAlign=al||'left';g.fillText(t,x,y+s*.355);g.textAlign='left';return g.measureText(t).width};
  const pic=(m,x,y,z,a=0)=>{if(!m)return;g.save();g.translate(x,y);g.rotate(a*Math.PI/180);g.shadowColor='rgba(10,40,30,.25)';g.shadowBlur=z*.09;g.shadowOffsetY=z*.05;g.imageSmoothingQuality='high';g.drawImage(m,-z/2,-z/2,z,z);g.restore()};
  return {font,lines,box,fit,put,one,pic,wid}}
/* 그린맨: 카드 내용에 맞는 자세 */
const gmOf=(t,i)=>/최고|축하|혜택|성공|좋아/.test(t)?'cheer':/예약|문의|전화|휴대폰|검색|화면|리뷰|톡/.test(t)?'phone':/방법|정리|팁|요약|왜|어떨까|\?|미리|확인/.test(t)?'idea':['stand','idea','phone','cheer'][i%4];
const SUB=d=>String(d.x||'').trim();
/* 팝: 연한 바탕 그라데이션 + 라임 알약 + 큰 입체 인물 + 아래 정보 줄 */
function pop(cv,c,i,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),{font,box,fit,put,one,pic,wid}=kit(g),n=c.l.length,d=c.l[i],cw=W-M*2,A=HEX.test(c.acc||'')?c.acc:'',V=i%3;
  const N=c.look==='neon',neon=A||'#3DF07A',navy='#0A2340',ink=N?navy:'#0E2A1E',deep=N?navy:A||'#00693A',lime=N?neon:'#C9F23C',BGS=[['#FFFFFF','#CFF3DC','#7FDCA6'],['#FFFFFF','#E3F6FF','#A5DDF5'],['#FFFFFF','#FFF6D6','#FFDF8A']],cover=d.k==='cover',end=d.k==='end',S=BGS[cover||end?0:V],lay=end?'text':d.lay||'text',im=o.img&&o.img(d),cut=im&&d.img.cut,ph=im&&!cut;
  g.textBaseline='alphabetic';const q=g.createLinearGradient(0,0,0,H);S.forEach((k,j)=>q.addColorStop(j/2,k));g.fillStyle=q;g.fillRect(0,0,W,H);
  /* 네온: 제목 아래에서 남색과 형광색을 사선으로 나눠요. 방향은 카드마다 번갈아 */
  let ys=0;if(N){const mid=cover||end,f=fit(d.t,lay==='day'?108:lay==='list'?116:cover?144:end?150:128,900,cw,lay==='day'?250:lay==='list'?270:cover?510:390,1.2);ys=(mid?190:178)+f.h+(lay==='day'?170:lay==='search'?178:0)+(SUB(d)&&!end&&lay!=='list'&&lay!=='day'?130:0)+(lay==='list'?70:110);const t=lay==='list'?50:120,s=i%2?1:-1;g.fillStyle=neon;g.fillRect(0,0,W,H);g.fillStyle=navy;g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,ys+s*t/2);g.lineTo(0,ys-s*t/2);g.closePath();g.fill();}
  const hi=N?'#FFFFFF':ink,he=N?neon:deep;
  g.strokeStyle=N?'rgba(10,35,64,.12)':'rgba(255,255,255,.75)';g.lineWidth=4;for(const z of [360,520]){g.beginPath();g.arc(W*(V===1?.25:.72),H*.68,z,0,7);g.stroke()}
  const say=[d.t,d.q,d.it,d.say].map(bare).join(' '),E=[...new Set([...typed(d.icw),...emo(say,4)])],P=typed(d.icw).length?o.em&&o.em(E[0]):null,GMN=!P&&o.gm&&o.gm(lay==='list'?['stand','cheer','idea'][i%3]:gmOf(bare(d.t)+(d.say||''),i));
  /* 머리줄 */
  const nm=d.chip||o.name||'';const hs=cover?50:34;if(nm){font(hs,850);const w=Math.min(580,g.measureText(nm).width+(cover?64:52)),h=cover?96:66;box(cover?M-20:M,99-h/2,w,h,h/2,lime);one(nm,cover?M+12:M+26,99,hs,cover?850:800,ink,w-50)}
  if(o.dt)one(o.dt,cover?W-M+20:W-M,99,cover?56:34,cover?900:800,cover?he:hi,330,'right');
  const FY=H-132,mid=cover||end;let y=mid?190:178;
  const ttl=(t,s,mh,al)=>{const f=fit(t,s,900,cw,mh,1.2);if(N&&lay==='text'){g.save();g.translate(W/2,y+f.h/2);g.rotate((i%2?3:-3)*Math.PI/180);g.translate(-W/2,-y-f.h/2)}put(f.T,al==='c'?W/2:M,y,f.s,900,1.2,hi,he,al);if(N&&lay==='text')g.restore();y+=f.h};
  const man=(x,z,circle)=>{/* 발이나 허리가 아래 정보 줄 뒤에 서요 */if(circle){g.beginPath();g.arc(x,FY-z*.42,z*.52,0,7);g.fillStyle=circle;g.fill()}
    const im2=cut?im:GMN;if(im2){const k=Math.min(z*1.02/im2.height,z*1.1/im2.width),w=im2.width*k,h=im2.height*k;g.save();g.shadowColor='rgba(10,40,30,.22)';g.shadowBlur=26;g.shadowOffsetY=12;g.drawImage(im2,x-w/2,FY+34-h,w,h);g.restore()}else if(P)pic(P,x,FY-z*.46,z)};
  const frame=(y0,y1)=>{const k=Math.min(cw/im.width,(y1-y0)/im.height),w=im.width*k,h=im.height*k,x=(W-w)/2,yy=y0+(y1-y0-h)/2;g.save();g.shadowColor='rgba(10,40,30,.2)';g.shadowBlur=36;g.shadowOffsetY=14;box(x-14,yy-14,w+28,h+28,44,'#fff');g.restore();g.save();g.beginPath();g.roundRect(x,yy,w,h,32);g.clip();g.drawImage(im,x,yy,w,h);g.restore()};
  const C3=N?['#FFFFFF','#FFFFFF','#FFFFFF','#FFFFFF','#FFFFFF','#FFFFFF']:[lime,'#FFD35C','#FF9C8A','#8FD3FF','#CDB8FF','#9BE7B4'];
  if(lay==='day'){ttl(d.t,108,250);y+=40;const t=bare(d.d);g.save();g.translate(W/2,y+120);g.rotate(-3*Math.PI/180);font(190,900);let s=190;while(s>80&&g.measureText(t).width>cw-110){s-=4;font(s,900)}box(-cw/2,-120,cw,240,70,N?'#FFFFFF':deep);g.fillStyle=N?navy:'#fff';g.textAlign='center';g.fillText(t,0,s*.355);g.textAlign='left';g.restore();y+=270;if(ph)frame(y+20,FY-30);else man(W*.5,Math.min(620,(FY-y)*1.02),C3[1])}
  else if(lay==='list'){ttl(d.t,116,270);y+=N?110:36;const it=String(d.it||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6),ic=each(it.map(bare)),two=it.length<5,rh=Math.min(150,(FY-y-(d.x?110:40))/Math.max(1,it.length)),rw=two?cw*.72:cw*.66;
      man(W-250,it.length>3?560:600,N?'rgba(255,255,255,.55)':'rgba(255,255,255,.6)');
      it.forEach((t,k)=>{const yy=y+k*rh,h=rh-12,dx=k%2*26,sub=bare(t).split(/\s*[|]\s*/);g.save();g.shadowColor='rgba(10,40,30,.14)';g.shadowBlur=18;g.shadowOffsetY=8;box(M-20+dx,yy,rw,h,h/2,C3[k%6]);g.restore();const z=h*.72;g.beginPath();g.arc(M-20+dx+h/2,yy+h/2,z/2,0,7);g.fillStyle=N?mix(neon,'#FFFFFF',.35):'#fff';g.fill();pic(o.em&&o.em(ic[k]),M-20+dx+h/2,yy+h/2,z*.68);const tx=M-20+dx+h+14,mw=rw-h-50;if(sub[1]){one(sub[0],tx,yy+h*.33,44,900,ink,mw);one(sub[1],tx,yy+h*.7,32,650,ink,mw)}else one(sub[0],tx,yy+h/2,60,850,ink,mw)});
      y+=it.length*rh+18;if(SUB(d)){const f=fit(d.x,50,750,cw*.62,FY-y-20,1.35);put(f.T,M,y,f.s,700,1.4,ink,deep)}}
  else{
    if(lay==='search'){g.save();g.shadowColor='rgba(10,40,30,.18)';g.shadowBlur=26;g.shadowOffsetY=10;box(M,y+6,cw,128,64,'#fff');g.restore();one(bare(d.q),M+52,y+70,54,800,ink,cw-200);box(W-M-118,y+16,108,108,54,deep);g.strokeStyle='#fff';g.lineWidth=10;g.lineCap='round';g.beginPath();g.arc(W-M-69,y+65,20,0,7);g.moveTo(W-M-54,y+80);g.lineTo(W-M-38,y+96);g.stroke();y+=178}
    ttl(d.t,cover?144:end?150:128,cover?510:390,mid?'c':'');
    if(SUB(d)&&!end){const f=fit(d.x,54,750,cw,150,1.3);put(f.T,mid?W/2:M,y+14+(N?16:0),f.s,700,1.35,hi,he,mid?'c':'');y+=14+f.h}
    const foot=end&&SUB(d)?150:0,rm=FY-y-foot;
    if(ph)frame(y+40,FY-foot-36);
    else{const z=Math.min(mid?700:680,rm*1.02),x=mid?W*.5:V===1?W*.36:W*.64,e=mid?[[-.66,.62,.3,-10],[.68,.8,.28,12],[.6,.3,.2,8]]:V===1?[[.78,.66,.34,10],[1,.28,.24,-8]]:[[-.8,.66,.34,-10],[-.98,.26,.22,8]];
      if(foot){g.save();g.translate(0,-foot);man(x,z,C3[1]);g.restore()}else man(x,z,mid&&!N?lime:C3[(i+1)%6]);
      const lg=cover&&!c.nologo&&o.lib&&o.lib('smartplace-admin');
      e.forEach(([ex,ey,k,a],j)=>{if(j===0&&lg){const q=z*.36,cx=Math.max(q/2+30,x+z*ex),cy=FY-foot-z*ey;g.save();g.translate(cx,cy);g.rotate(a*Math.PI/180);g.shadowColor='rgba(10,40,30,.28)';g.shadowBlur=30;g.shadowOffsetY=12;box(-q/2,-q/2,q,q,q*.24,'#fff');g.shadowColor='transparent';const m=q*.7/Math.max(lg.width,lg.height);g.drawImage(lg,-lg.width*m/2,-lg.height*m/2,lg.width*m,lg.height*m);g.restore();return}pic(o.em&&o.em(E[j]),Math.max(z*k/2+24,Math.min(W-24-z*k/2,x+z*ex)),FY-foot-z*ey,z*k,a)})}
    if(foot){box(M,FY-130,cw,112,56,N?'#fff':lime);one(bare(d.x),W/2,FY-74,50,900,ink,cw-90,'center')}}
  /* 아래 정보 줄 */
  box(M-30,FY+28,cw+60,74,37,deep);const zb=o.lib&&o.lib('zeorabbit'),zx=zb?46:0;if(zb){g.beginPath();g.arc(M+14,FY+65,28,0,7);g.fillStyle='#fff';g.fill();g.drawImage(zb,M-7,FY+44,42,42)}one('지오래빗',M+8+zx,FY+65,32,850,'#fff',300);one('zeorabbit.com',M+176+zx,FY+65,30,600,'rgba(255,255,255,.85)',400);one(`${String(i+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`,W-M-8,FY+65,32,800,'#fff',300,'right')}
/* 라인: 종이색 바탕에 번지는 색 + 가는 선 · 번호 타임라인 */
function liner(cv,c,i,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),{font,lines,box,fit,one,pic,wid}=kit(g),n=c.l.length,d=c.l[i],cw=W-M*2,ink='#15181C',A=HEX.test(c.acc||'')?c.acc:'#02A350',cover=d.k==='cover',end=d.k==='end',mid=cover||end,lay=end?'text':d.lay||'text',im=o.img&&o.img(d);
  const B=[['#B9F2CF','#FFE3A8'],['#FFC6D9','#CFE4FF'],['#C9D8FF','#C6F5DE'],['#FFD9B0','#FFC9DC'],['#DCCBFF','#BDF0E4']][mid?0:i%5],at=[[.85,.18],[.15,.3],[.8,.75],[.2,.85],[.5,.1]][i%5];
  g.textBaseline='alphabetic';g.fillStyle='#F8F4EA';g.fillRect(0,0,W,H);const blob=(x,y,z,k)=>{const q=g.createRadialGradient(x,y,0,x,y,z);q.addColorStop(0,k);q.addColorStop(.35,rgba(k,.75));q.addColorStop(1,rgba(k,0));g.fillStyle=q;g.fillRect(0,0,W,H)};blob(W*at[0],H*at[1],820,B[0]);blob(W*(1-at[0]),H*(1-at[1]),640,rgba6(B[1]));
  const ol=(x,y,w,h,z,lw=4)=>{g.beginPath();g.roundRect(x,y,w,h,z);g.lineWidth=lw;g.strokeStyle=ink;g.stroke()},star=(x,y,z,k=A)=>{g.fillStyle=k;g.beginPath();for(let a=0;a<4;a++){const t=a*Math.PI/2;g[a?'lineTo':'moveTo'](x+Math.cos(t)*z,y+Math.sin(t)*z);g.quadraticCurveTo(x,y,x+Math.cos(t+Math.PI/2)*z,y+Math.sin(t+Math.PI/2)*z)}g.fill()},rays=(x,y,z)=>{g.strokeStyle=A;g.lineWidth=z*.24;g.lineCap='round';for(let a=0;a<5;a++){const t=Math.PI+a*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(t)*z*.4,y+Math.sin(t)*z*.4);g.lineTo(x+Math.cos(t)*z,y+Math.sin(t)*z);g.stroke()}};
  const arrow=(x,y)=>{ol(x,y,200,64,32);g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x+46,y+32);g.lineTo(x+154,y+32);g.moveTo(x+134,y+18);g.lineTo(x+154,y+32);g.lineTo(x+134,y+46);g.stroke()};
  if(cover){one(o.name||'',M-14,104,52,850,ink,560);if(o.dt){font(50,850);const w=g.measureText(o.dt).width+56;box(W-M+14-w,60,w,88,44,ink);one(o.dt,W-M+14-w+28,104,50,850,'#fff',w)}}else{one(o.name||'',M,104,34,650,ink,560);one(o.dt||'',W-M,104,34,650,ink,300,'right')}
  /* 강조한 말은 가는 글씨로 동그란 테두리 안에 */
  const ttl=(t,s,mh,y,al)=>{const f=fit(t,s,850,cw-70,mh,1.36);font(f.s,850);f.T.forEach((l,k)=>{const x0=al?W/2-wid(l)/2:M,yy=y+k*f.s*1.36;let sh=0;l.forEach((q,j)=>{if(j&&!!q.em!==!!l[j-1].em)sh+=f.s*.16;const wq=g.measureText(q.s).width,x=x0+q.x+sh;if(q.em&&!(j&&l[j-1].em)){let e=j;while(l[e+1]&&l[e+1].em)e++;const w=l[e].x+g.measureText(l[e].s).width-q.x;ol(x-f.s*.16,yy+f.s*.1,w+f.s*.32,f.s*1.16,f.s*.58)}g.fillStyle=ink;if(q.em)font(f.s,500);g.fillText(q.s,x+(q.em?(wq-g.measureText(q.s).width)/2:0),yy+f.s*.68+f.s*.355);if(q.em)font(f.s,850)})});return y+f.h};
  const para=(t,y,s,al,mh)=>{const f=fit(t,s,550,cw,mh,1.5);font(f.s,550);f.T.forEach((l,k)=>{const x0=al?W/2-wid(l)/2:M;g.fillStyle=ink;for(const q of l)g.fillText(q.s,x0+q.x,y+k*f.s*1.5+f.s*.75+f.s*.355)});return y+f.h};
  const E=[...new Set([...typed(d.icw),...emo([d.t,d.q,d.say].map(bare).join(' '),3)])],FY=H-150;
  const art=(y0,y1)=>{const h=y1-y0;if(h<150)return;if(im){const k=d.img.ai&&!d.img.cut?Math.max(cw/im.width,h/im.height):Math.min(cw/im.width,h/im.height),w=Math.min(cw,im.width*k),hh=Math.min(h,im.height*k),x=(W-w)/2,y=y0+(h-hh)/2;g.save();g.beginPath();g.roundRect(x,y,w,hh,56);g.clip();g.drawImage(im,x+(w-im.width*k)/2,y+(hh-im.height*k)/2,im.width*k,im.height*k);g.restore();if(!d.img.cut)ol(x,y,w,hh,56)}
    else{const z=Math.min(400,h*.82),y=y0+h/2;ol(W/2-z*.78,y-z*.55,z*1.56,z*1.1,z*.55);const lg=cover&&!c.nologo&&o.lib&&o.lib('smartplace-admin');if(lg){const k=z*.8/Math.max(lg.width,lg.height);g.drawImage(lg,W/2-lg.width*k/2,y-lg.height*k/2,lg.width*k,lg.height*k)}else pic(o.em&&o.em(E[0]),W/2,y,z*.84,-5);pic(o.em&&o.em(E[1]),W/2-z*.84,y+z*.36,z*.34,-10);rays(W/2+z*.5,y-z*.56,z*.14);star(W/2+z*.86,y+z*.44,z*.12)}};
  let y=mid?210:190;
  if(lay==='list'){y=ttl(d.t,114,300,y)+24;arrow(M,y);y+=104;const it=String(d.it||'').split('\n').map(x=>bare(x)).filter(Boolean).slice(0,6),sx=SUB(d)?120:0,rh=Math.min(200,(FY-sx-y)/Math.max(1,it.length)),h=rh-30,x=M+90,w=cw-90;
    g.lineWidth=4;g.strokeStyle=ink;g.beginPath();g.moveTo(M+18,y+h/2);g.lineTo(M+18,y+(it.length-1)*rh+h/2);g.stroke();
    it.forEach((t,k)=>{const yy=y+k*rh,[a,b]=t.split(/\s*[|]\s*/);g.beginPath();g.arc(M+18,yy+h/2,15,0,7);g.fillStyle=ink;g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.roundRect(x,yy,w,h,Math.min(60,h/2));g.fill();ol(x,yy,w,h,Math.min(60,h/2));one(String(k+1).padStart(2,'0'),x+50,yy+h/2,Math.min(76,h*.6),350,ink,150);g.beginPath();g.moveTo(x+190,yy+h*.24);g.lineTo(x+190,yy+h*.76);g.lineWidth=3;g.stroke();if(b){one(a,x+226,yy+h*.33,46,800,ink,w-270);one(b,x+226,yy+h*.7,34,550,ink,w-270)}else one(a,x+226,yy+h/2,64,800,ink,w-270)});
    rays(W-M-90,y-4,44);star(x+30,y+(it.length-1)*rh+h,26);y+=it.length*rh;if(sx)para(d.x,y+4,50,'',110)}
  else if(lay==='day'){y=ttl(d.t,108,290,y)+30;arrow(M,y);y+=110;const h=300;ol(M,y,cw,h,150,5);one(bare(d.d),W/2,y+h/2,200,850,ink,cw-150,'center');rays(W-M-150,y-6,54);star(M+70,y+h,34);y+=h+20;if(SUB(d))y=para(d.x,y,52,'c',150);art(y+20,FY)}
  else{if(lay==='search'){ol(M,y,cw,124,62,5);one(bare(d.q),M+50,y+62,54,650,ink,cw-210);g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(W-M-78,y+56,21,0,7);g.moveTo(W-M-62,y+72);g.lineTo(W-M-46,y+88);g.stroke();y+=160}
    y=ttl(d.t,cover?140:end?150:124,cover?590:390,y,mid)+(mid?26:20);
    if(SUB(d)&&!end)y=para(d.x,y,52,mid,160)+16;
    if(end&&SUB(d)){const h=116;art(y,FY-h-40);ol(M,FY-h,cw,h,58,5);one(bare(d.x),W/2,FY-h/2,50,750,ink,cw-90,'center')}else{arrow(mid?W/2-100:M,y);art(y+96,FY)}}
  one('지오래빗 플레이스 마케팅',M,H-84,34,650,ink,600);one(`${i+1} / ${n}`,W-M,H-84,34,650,ink,300,'right')}
const rgba6=c=>c;
/* 인물만 오려 내기: 자홍색 바탕에 그리게 한 뒤 바탕을 투명하게 */
async function cutout(b){
  const m=await createImageBitmap(b),v=document.createElement('canvas'),w=v.width=m.width,h=v.height=m.height,g=v.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);const I=g.getImageData(0,0,w,h),p=I.data;
  const K=[0,0,0];let c=0;for(let x=0;x<w;x+=4)for(const y of [2,5]){const o=(y*w+x)*4;K[0]+=p[o];K[1]+=p[o+1];K[2]+=p[o+2];c++}for(let j=0;j<3;j++)K[j]/=c;
  if(Math.min(K[0],K[2])-K[1]<70)return null;
  let x0=w,x1=0,y0=h,y1=0,on=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,t=Math.hypot(p[o]-K[0],p[o+1]-K[1],p[o+2]-K[2]),a=Math.max(0,Math.min(1,(t-60)/90));if(a<1){if(a>0)for(let j=0;j<3;j++)p[o+j]=Math.max(0,Math.min(255,(p[o+j]-(1-a)*K[j])/a));p[o+3]=a*255}if(a>.5){on++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(on<w*h*.04||on>w*h*.92)return null;g.putImageData(I,0,0);const q=document.createElement('canvas');q.width=x1-x0+1;q.height=y1-y0+1;q.getContext('2d').drawImage(v,-x0,-y0);return new Promise(ok=>q.toBlob(ok,'image/webp',.92))}
function fromScene(s){
  const f=s.f||{},say=String(s.narration||'').replace(/\s+/g,' ').trim(),c={id:X.uid(),k:'body',lay:'text',t:'',x:'',say},tp=s.tpl;
  const it=String(f.items||'').split('\n').map(x=>flat(x)).filter(Boolean);
  c.t=flat(tp==='warn'?f.text:tp==='strike'?f.after:f.headline||f.title||f.q||f.text||f.label||f.name||'')||say.split(/(?<=[.?!])\s/)[0].slice(0,40);
  if(tp==='cal'){const [d,...w]=bare(it[0]).split('|').map(x=>x.trim()),m=bare(f.month);if(m&&/^\d+$/.test(d))Object.assign(c,{lay:'day',d:`${m} ${d}일`,t:w[0]||c.t})}
  else if(tp==='search'&&f.query)Object.assign(c,{lay:'search',q:bare(f.query),t:f.title?c.t:bare(it[0])||c.t});
  else if(['check','iconrow','flow','steps','words','blocks','rank','memo','funnel'].includes(tp)&&it.length>1&&it.length<7)Object.assign(c,{lay:'list',it:it.map(x=>x.split('|').map(y=>y.trim()).filter(Boolean).slice(tp==='iconrow'||tp==='flow'?-1:0).join(' · ')).join('\n')});
  if(s.img&&s.img.k&&(c.lay==='text'||c.lay==='search')){c.lay='text';c.img={k:s.img.k}}
  return c}
function splitCap(t){const tags=[],cap=String(t||'').replace(/\r/g,'').split('\n').filter(l=>{if(!/^\s*(#[^\s#]+\s*)+$/.test(l))return true;tags.push(...l.match(/#[^\s#]+/g));return false}).join('\n').replace(/\n{3,}/g,'\n\n').trim();return {cap,tags:[...new Set(tags)].slice(0,5).join(' ')}}
/* 카드 수 줄이기: 이웃 카드끼리 합쳐요 */
const SHOW=8;
function squash(l,n){
  while(l.length>n){let m=0,best=1e9;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],z=String(a.say||'').length+String(b.say||'').length+[a,b].reduce((q,c)=>q+({day:1e5,list:1e3,search:1e3}[c.lay]||0)+(c.img||c.lay==='ui'?1e4:0)+(c.x?500:0),0);if(z<best){best=z;m=i}}
    const a=l[m],b=l[m+1],k=a.lay==='text'&&!a.img&&(b.lay!=='text'||b.img)?b:a,o=k===a?b:a;const two=a.lay==='list'&&b.lay==='list'?[...new Set((a.it+'\n'+b.it).split('\n').map(x=>x.trim()).filter(Boolean))]:0;l.splice(m,2,{...k,...(two&&two.length<7?{it:two.join('\n')}:{}),say:[a.say||a.x,b.say||b.x].filter(Boolean).join(' '),x:[k.x,bare(o.t).replace(/\n/g,' '),o.x].filter(Boolean).join(' · ')})}
  return l}
function make(){
  const P=X.P(),S=P.scenes.filter(s=>String(s.narration||'').trim()),h=P.ytTh&&(P.ytTh.list||[])[P.ytTh.sel];
  let l=S.slice(/뉴스/.test((S[0]||{}).narration||'')?1:0,S.length>2?-1:undefined).map(fromScene);
  /* 10장까지: 넘치면 빼지 않고 짧은 이웃 카드끼리 합쳐요(뒤 제목은 덧붙이는 한 줄로). 날짜·목록·사진은 되도록 따로 둬요 */
  l=squash(l,SHOW-2);
  return {v:2,look:'dark',acc:'',ill:'soft3d',l:[{id:X.uid(),k:'cover',lay:'text',chip:'',t:h?h.lines.map((t,i)=>i===h.hl?`{${t}}`:t).join('\n'):P.title||'',x:'',say:P.title||''},...l,{id:X.uid(),k:'end',lay:'text',t:'사장님 최고!',x:'지오래빗 플레이스 마케팅'}],...splitCap(P.igCap||P.ytCap)}}
/* 글이 많던 처음 판(v 없음)으로 만든 카드: 나레이션을 그대로 옮긴 글만 걷어 내요. 직접 고친 글은 그대로 */
function lighten(c){
  if(c.v===2)return false;const say=X.P().scenes.map(s=>String(s.narration||'').replace(/\s+/g,' ').trim());
  for(const d of c.l){if(d.lay==='photo')d.lay='text';if(d.k!=='body')continue;const L=String(d.x||'').split('\n');d.say=d.x;if(L.every(t=>!t||say.includes(t)))d.x=''}
  c.v=2;c.ill=c.ill||'soft3d';return true}
/* ---------- 화면 ---------- */
let X=null,el=null,sel=0,busy='',P0=null,IMG={},ICO={},say='',bad=false,tm=0,halt=false,prog='';
const $=q=>el.querySelector(q),C=()=>P0.card,esc=t=>X.esc(String(t??''));
const GMI={},opt=()=>({...X.news(),lib:k=>{const u='lib/'+k;if(GMI[u]===undefined){GMI[u]=null;IW.push(fetch(u+'.png').then(r=>r.blob()).then(createImageBitmap).then(m=>{GMI[u]=m;if(el&&!el.hidden)pics()}).catch(()=>{}))}return GMI[u]},gm:k=>{if(GMI[k]===undefined){GMI[k]=null;IW.push(fetch(`gm/${k}.png`).then(r=>r.blob()).then(IMGLIB.crop).then(m=>{GMI[k]=m;if(el&&!el.hidden)pics()}).catch(()=>{}))}return GMI[k]},img:c=>c.img&&IMG[c.img.k],em:e=>{const k=cp(e);if(ICO[k]===undefined){ICO[k]=null;const get=u=>new Promise((ok,no)=>{const m=new Image();m.crossOrigin='anonymous';m.onload=()=>ok(m);m.onerror=no;m.src=EMU(u)});
  /* 파일 이름에 fe0f 가 있는 것과 없는 것이 섞여 있어요 */
  IW.push(get(k).catch(()=>get(k.endsWith('-fe0f')?k.slice(0,-5):k+'-fe0f')).then(m=>{ICO[k]=m;if(el&&!el.hidden)pics()}).catch(()=>{}))}return ICO[k]}});
const IW=[];
async function imgs(){for(const c of C().l){const k=c.img&&c.img.k;if(k&&!IMG[k]){const b=await X.blob(k);if(b)try{IMG[k]=await createImageBitmap(b)}catch{}}}
  /* 쓰는 아이콘도 미리 받아요 */
  const v=document.createElement('canvas');C().l.forEach((c,i)=>draw(v,C(),i,opt()));await Promise.all(IW);await new Promise(r=>setTimeout(r));}
function big(){draw($('#cdBig'),C(),sel,opt())}
function thumb(i){const v=$(`[data-cd="${i}"] canvas`);if(!v)return;const t=document.createElement('canvas');draw(t,C(),i,opt());v.width=270;v.height=338;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(t,0,0,270,338)}
/* 카드 전체 요약: 표지는 「주제 / 무엇을 / 요약 정리」, 나머지는 헤드라인 + 한 줄. 넘기면서 헤드라인만 봐도 알 수 있게 */
async function summary(p){const was0=JSON.stringify(p.card.l);if(p.card.l.length>SHOW)p.card.l=[p.card.l[0],...squash(p.card.l.slice(1,-1),SHOW-2),p.card.l[p.card.l.length-1]];
  try{await summary1(p,was0)}catch(e){p.card.l=JSON.parse(was0);throw e}}
async function summary1(p,was0){const L=p.card.l,was=JSON.stringify(L),o=await X.ask(`${X.rule()}\n\n인스타그램 카드뉴스 글을 줄여 줘. 사람들은 빠르게 넘기면서 헤드라인만 봐. 헤드라인만 이어 읽어도 내용을 알 수 있어야 해.\n\n[영상 제목]\n${p.title}\n\n[카드]\n${L.slice(1,-1).map((d,i)=>`${i+2}. 제목: ${String(d.t||'').replace(/\n/g,' ')}${d.d?' / 날짜: '+d.d:''}${d.q?' / 검색어: '+d.q:''}${d.it?' / 목록: '+d.it.replace(/\n/g,', '):''} / 내용: ${d.say||words(p.card,d)}`).join('\n')}\n\n- cover: 표지 두 줄. 1줄은 주제 이름(11자 이내), 2줄은 무엇을 알려 주는지(8자 이내, 예: 변경 방법, 바뀐 점). 본보기: 전통숙소 검색결과 / 변경 방법\n- t: 헤드라인. 두 줄까지, 한 줄 8자 안팎. 줄은 \\n으로 나누고 핵심어 하나만 {중괄호}. 질문보다 결론을 써.\n- x: 헤드라인에 없는 꼭 필요한 사실만 한 줄, 22자 이내. 없으면 "".\n- 「사장님 최고」는 마지막 장에 따로 있으니 쓰지 마.\n- 날짜와 목록은 카드에 따로 크게 나오니 t와 x에 되풀이하지 마.\n- 조건(대상, 예외, 시작 날짜)이 바뀌거나 빠져서 뜻이 달라지면 안 돼. 내용에 없는 사실은 쓰지 마.\nJSON 하나만 출력: {"cover":["",""],"cards":[{"no":2,"t":"","x":""}]}`);
  if(JSON.stringify(L)!==was)throw {message:'요약하는 동안 카드가 바뀌어서 그대로 뒀어요. 다시 눌러 주세요'};
  const c=(Array.isArray(o.cover)?o.cover:[]).map(t=>bare(t).replace(/\n/g,' ').trim()).filter(Boolean);let n=0;if(c.length>1&&!/요약 정리/.test(L[0].t||'')){L[0].t=`${c[0]}\n${c[1]}\n{요약 정리}`;n++}
  for(const a of Array.isArray(o.cards)?o.cards:[]){const d=L[+a.no-1];if(!d||d.k!=='body'||typeof a.t!=='string'||!a.t.trim())continue;d.t=flat(a.t);d.x=typeof a.x==='string'?flat(a.x).replace(/[,·.\s]*사장님 최고!?\s*$/,''):'';if(d.x)delete d.n;else d.n='';n++}
  if(!n)throw {message:'요약하지 못했어요. 다시 눌러 주세요'};X.touch();
  X.toast('카드를 짧게 요약했어요','되돌리기',()=>{p.card.l=JSON.parse(was0);X.touch();if(P0===p&&!el.hidden){strip();pick(sel)}})}
function strip(){$('#cdL').innerHTML=C().l.map((c,i)=>`<button type="button" data-cd="${i}" aria-label="${i+1}번 카드" aria-pressed="${i===sel}"><canvas width="270" height="338"></canvas></button>`).join('');C().l.forEach((c,i)=>thumb(i))}
function pics(){big();clearTimeout(tm);tm=setTimeout(()=>{if(!el.hidden)C().l.forEach((c,i)=>thumb(i))},150)}
const nTag=()=>(C().tags.match(/#[^\s#]+/g)||[]).length;
function side(){
  const c=C(),d=c.l[sel],n=c.l.length,body=d.k==='body',lay=d.k==='end'?'text':d.lay,ins=X.insta(),dis=busy?' disabled':'',link=(P0.ig||{}).carousel;
  const fl=[...(d.k==='cover'||body&&deepLook(c)&&lay!=='search'&&lay!=='day'?['chip']:[]),...FIELDS[lay],...(d.k==='end'&&deepLook(c)?['cta','cta2']:[])];
  {const b=$('header [data-do=top]');b.hidden=!ins;b.disabled=!!busy}
  $('#cdS').innerHTML=`<section><h2>디자인</h2><div class="cdch" role="group" aria-label="모양">${[...LOOKS,...(learned(c)?[['sty','그림체 디자인']]:[])].map(([k,t])=>`<button type="button" class="btn sm" data-look="${k}" aria-pressed="${c.look===k}">${t}</button>`).join('')}</div>
   ${styled(c)?'':`<div class="cdch">${c.look==='dark'?DKA.map(([n,a,v,h])=>`<button type="button" class="cdsw" data-ac="${a}" data-nv="${v||''}" data-hl="${h||''}" aria-label="${n}" title="${n}" aria-pressed="${(c.acc||NAVY).toLowerCase()===a.toLowerCase()}" style="background:${v?`linear-gradient(135deg,${INDI} 50%,${a} 50%)`:a}"></button>`).join(''):''}<label class="btn sm cdcol">강조색 <input type="color" data-acc value="${HEX.test(c.acc||'')?c.acc:c.look==='dark'?NAVY:'#03c75a'}"></label>${c.acc?'<button type="button" class="btn sm" data-do="acc0">기본색</button>':''}</div>`}
   <label class="f">그림 AI</label><div class="cdch" role="group" aria-label="그림 AI">${AIS.map(([k,t])=>`<button type="button" class="btn sm" data-ai="${k}" aria-pressed="${aiOf(c)===k}"${X.paint[k]?'':' disabled'}>${t}${X.paint[k]?'':' · 준비 중'}</button>`).join('')}</div>
   <label class="f">그림체</label><div class="cdch" role="group" aria-label="그림체">${[...CSTYLE.all().map(x=>['u:'+x.id,x.name]),...ILL].map(([k,t])=>`<button type="button" class="btn sm" data-ill="${k}" aria-pressed="${c.ill===k}">${esc(t)}</button>`).join('')}<button type="button" class="btn sm" data-do="study"${dis}>그림체 학습</button></div>
   ${busy==='pics'?`<button type="button" class="btn" data-do="halt">${halt?'지금 것까지만 그려요…':`그리는 중… ${prog} · 멈추기`}</button>`:left().length?`<button type="button" class="btn" data-do="pics"${dis}>남은 카드 ${left().length}장 그림 만들기 · 약 ${(left().length*WON).toLocaleString()}원</button>`:''}</section>
  ${d.k==='end'&&!styled(c)&&!['pop','neon','line'].includes(c.look)?'':`<section><h2>그림 · ${sel+1}번 카드</h2>${d.k==='end'?'':`<div class="cdch" role="group" aria-label="카드 종류">${LAYS.map(([k,t])=>`<button type="button" class="btn sm" data-lay="${k}" aria-pressed="${lay===k}">${t}</button>`).join('')}</div>`}${lay==='list'&&deepLook(c)&&d.k==='body'?`<label class="f">목록 모양</label><div class="cdch" role="group" aria-label="목록 모양">${LS.map(([k,t])=>`<button type="button" class="btn sm" data-ls="${k}" aria-pressed="${lsOf(c,sel,String(d.it||'').split('\n').filter(x=>x.trim()))===k}">${t}</button>`).join('')}</div>`:''}${lay==='text'||styled(c)&&lay!=='ui'||['pop','neon','line'].includes(c.look)&&lay!=='ui'?`<div class="cdch"><button type="button" class="btn sm" data-do="pic1"${dis}>${busy==='pic1'?'그리는 중…':`${d.img&&d.img.ai?'AI로 다시 그리기':'AI로 그리기'} · 약 ${WON}원`}</button><label class="btn sm cdcol">사진 올리기<input type="file" accept="image/*" data-pic hidden></label><button type="button" class="btn sm" data-do="lib"${dis}>라이브러리</button>${d.img?`${d.img.ai&&learned(c)?`<button type="button" class="btn sm" data-do="teach"${dis}>학습에 추가</button>`:''}${tall(d,IMG[d.img.k])?`<button type="button" class="btn sm" data-do="pall">${d.fit==='all'?'사진 확대하기':'사진 전체 보이기'}</button>`:''}${tall(d,IMG[d.img.k])||d.img.ai||styled(c)||['dark','pop','neon','line'].includes(c.look)||GR[c.look]?'':`<button type="button" class="btn sm" data-do="fit">${d.fit==='cover'?'사진 전체 보이기':'사진 꽉 채우기'}</button>`}<button type="button" class="btn sm danger" data-do="nopic">그림 빼기</button>`:''}</div>${d.img&&zoomed(d,IMG[d.img.k])?`<label class="f" for="cdPy">사진 위아래</label><input type="range" id="cdPy" min="0" max="100" step="1" value="${d.py||0}"><label class="f" for="cdPz">사진 크기</label><input type="range" id="cdPz" min="100" max="250" step="5" value="${d.pz||100}">`:''}<label class="f" for="cdPr">그릴 모습</label><textarea id="cdPr" rows="2" placeholder="비워 두면 AI가 정해요">${esc(d.pr)}</textarea>${d.img||c.look==='dark'?'':`<label class="f" for="cdIc">입체 그림 · 이모지</label><input type="text" id="cdIc" placeholder="예: 🏡 🔍 📱" value="${esc(d.icw)}">`}`:''}</section>`}
  <section><h2>문구 · ${sel+1}번 카드</h2>
   <button type="button" class="btn sm" data-do="sum"${dis}>${busy==='sum'?'요약하는 중…':'8장으로 짧게 요약'}</button>
   ${fl.map(k=>`<label class="f" for="cdf-${k}">${k==='x'&&c.look==='dark'&&body?'설명 글':lay==='ui'&&UIL[k]||LAB[k]}${k==='t'||k==='cta'?' · 강조는 {중괄호}':''}</label>${['t','x','it'].includes(k)?`<textarea id="cdf-${k}" data-cf="${k}" rows="${k==='it'?5:k==='x'&&c.look==='dark'?3:2}">${esc(k==='x'?words(c,d):d[k])}</textarea>`:`<input type="text" id="cdf-${k}" data-cf="${k}" value="${esc(d[k])}">`}`).join('')}
   ${d.k==='cover'?`<button type="button" class="btn sm" data-do="logo" aria-pressed="${!c.nologo}" style="margin-top:8px">로고</button>`:''}<div class="cdch" style="margin-top:10px"><button type="button" class="btn sm" data-do="up"${body&&sel>1?'':' disabled'}>← 앞으로</button><button type="button" class="btn sm" data-do="down"${body&&sel<n-2?'':' disabled'}>뒤로 →</button><button type="button" class="btn sm" data-do="add"${n<MAX?'':' disabled'}>카드 추가</button><button type="button" class="btn sm danger" data-do="del"${body&&n>3?'':' disabled'}>삭제</button></div>
   <label class="f" for="cdAsk">AI로 문구 고치기</label><div class="row"><input type="text" id="cdAsk" class="grow" placeholder="예: 전체를 더 짧게"><button type="button" class="btn" data-do="ai"${dis}>${busy==='ai'?'고치는 중…':'고치기'}</button></div></section>
  <section><h2>캡션</h2><textarea id="cdCap" rows="9" maxlength="2000" aria-label="캡션">${esc(c.cap)}</textarea><button type="button" class="btn sm" data-do="cap"${dis}>${busy==='cap'?'쓰는 중…':c.cap?'캡션 다시 만들기':'캡션 만들기'}</button></section>
  <section><h2>해시태그 <span id="cdN">${nTag()}/5</span></h2><textarea id="cdTag" rows="2" aria-label="해시태그">${esc(c.tags)}</textarea><button type="button" class="btn sm" data-do="tag"${dis}>${busy==='tag'?'고르는 중…':c.tags?'해시태그 다시 만들기':'해시태그 만들기'}</button></section>
  <section><h2>올리기</h2><div class="cdch"><button type="button" class="btn" data-do="zip"${dis}>이미지 받기</button>${ins?`<button type="button" class="btn pri" data-do="go"${dis}>${busy==='go'?'올리는 중…':'인스타에 올리기'}</button>`:''}</div>
   ${ins?`<div class="row" style="margin-top:8px"><input type="datetime-local" id="cdAt" step="600" aria-label="예약 시각" class="grow"><button type="button" class="btn" data-do="at"${dis}>예약하기</button></div>`:''}
   <p id="cdMsg" role="status"${bad?' class="bad"':''}>${esc(say)}</p>${link&&/^https:\/\/www\.instagram\.com\//.test(link.link||'')?`<a href="${esc(link.link)}" target="_blank" rel="noopener">올린 카드뉴스 보기</a>`:''}</section>`}
function msg(t,b){say=t||'';bad=!!b;const m=$('#cdMsg');if(m){m.textContent=say;m.className=b?'bad':''}}
/* 고르고 나서도 쓰던 칸과 스크롤을 지켜요 */
function redo(){const s=$('#cdS'),y=s.scrollTop,at=$('#cdAt')&&$('#cdAt').value,a=document.activeElement,f=a&&a.id&&s.contains(a)?a.id:'';side();s.scrollTop=y;if(at&&$('#cdAt'))$('#cdAt').value=at;if(f){const e=document.getElementById(f);if(e)e.focus({preventScroll:true})}}
function pick(i){sel=Math.max(0,Math.min(C().l.length-1,i));el.querySelectorAll('[data-cd]').forEach((b,k)=>b.setAttribute('aria-pressed',k===sel));side();$('#cdS').scrollTop=0;big();const b=$(`[data-cd="${sel}"]`);if(b)b.scrollIntoView({block:'nearest',inline:'nearest'})}
const text=()=>C().l.map((c,i)=>`${i+1}. ${[c.chip,c.d,c.q&&'검색어: '+c.q,c.t,c.it,words(C(),c)].filter(Boolean).map(bare).join(' / ')}${c.say?` (${c.say})`:''}`).join('\n');
async function work(k,fn){if(busy)return;const p=P0;busy=k;msg('');redo();try{await fn(p)}catch(e){if(P0===p)msg(e&&e.message||'다시 눌러 주세요',true);else X.toast(e&&e.message||'카드뉴스를 마치지 못했어요')}finally{busy='';if(!el.hidden){await imgs();strip();redo();big()}}}
const jpgs=async p=>{await fonts();await imgs();const out=[],n=p.card.l.length,c=JSON.parse(JSON.stringify(p.card)),o=opt();for(let i=0;i<n;i++){const v=document.createElement('canvas');draw(v,c,i,o);out.push({blob:await new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no({message:'이미지를 만들지 못했어요'}),'image/jpeg',.94)),title:bare([c.l[i].d,c.l[i].t].filter(Boolean).join(' ')).replace(/\s+/g,' ').slice(0,80),text:bare(words(c,c.l[i])||c.l[i].it||'').slice(0,220)})}return out};
/* ---------- AI 그림 ---------- */
const left=()=>C().l.filter(d=>d.lay!=='ui'&&(styled(C())||['pop','neon','line'].includes(C().look)||d.k!=='end'&&(d.lay||'text')==='text')&&(!d.img||d.img.ai&&d.img.ill!==C().ill));
async function plan(p,l){const q=l.filter(d=>!(d.pr||'').trim());if(!q.length)return;
  const o=await X.ask(`인스타그램 카드뉴스에 넣을 그림을 장면마다 하나씩 정해 줘. 그림만 봐도 무슨 이야기인지 알 수 있어야 해.\n\n[카드뉴스 제목]\n${p.title}\n\n[카드]\n${q.map(d=>`${p.card.l.indexOf(d)+1}. ${bare(d.t).replace(/\n/g,' ')} / ${d.say||d.x||''}`).join('\n')}\n\n- 카드마다 눈에 보이는 장면 하나를 한국어 한 문장(50자 안팎)으로. 누가 어디서 무엇을 하는지, 주인공이 되는 물건이나 장소를 또렷하게.\n- 카드끼리 장면과 구도가 겹치지 않게. 표지는 가장 눈길을 끄는 장면으로.\n- 글자·숫자·로고·실제 앱 화면은 그리지 않아. 휴대폰 화면은 그림과 색 덩어리로만.\n- 카드에 없는 사실(할인, 금액, 순위)을 그림으로 지어내지 마.\nJSON 하나만 출력: {"pics":[{"no":1,"pic":""}]}`);
  for(const a of Array.isArray(o.pics)?o.pics:[]){const d=p.card.l[+a.no-1];if(d&&q.includes(d)&&typeof a.pic==='string')d.pr=a.pic.trim()}}
async function paint(p,d){
  if(['pop','neon'].includes(p.card.look)&&!learned(p.card)){const m=await IMGLIB.crop(await (await fetch('gm/stand.png')).blob()),c=document.createElement('canvas');c.width=640;c.height=800;const g=c.getContext('2d');g.fillStyle='#FF00FF';g.fillRect(0,0,640,800);const z=Math.min(560/m.width,720/m.height);g.drawImage(m,320-m.width*z/2,760-m.height*z,m.width*z,m.height*z);
    const parts=[{inlineData:await X.b64(await new Promise(r=>c.toBlob(r,'image/png')))}];
    const b=await X.paint[aiOf(p.card)](`The attached image shows our own mascot, Green Man. Draw the SAME character in a new pose: perfectly round green head, two small black oval eyes, simple smile, white sparkles on the face, plain green body with no clothes details, thin limbs, bold clean black outline, soft cel shading, same proportions and same green. Pose and action: ${(d.pr||'').trim()||bare(d.t)+'. '+(d.say||'')}. Show the action with the body and at most two simple handheld props drawn in the same outlined style. Only this one character (if the scene mentions other people, leave them out), full body from head to feet, fully inside the frame with a small margin. The background is one perfectly flat pure magenta color #FF00FF with no floor, no shadow, no gradient and no scenery; no magenta or pink on the character or props. Absolutely no text, letters, numbers or logos.`,{ar:'4:5',parts});
    const cu=await cutout(b),k=await X.put(cu||b);if(p.card.l.includes(d))d.img={k,ai:1,ill:p.card.ill,...(cu?{cut:1}:{})};return}
  if(learned(p.card)){const s=CSTYLE.get(p.card.sty.id);if(!s)throw {message:'이 그림체를 찾지 못했어요. 그림체를 다시 골라 주세요'};const n=d.lay==='list'?String(d.it||'').split('\n').filter(x=>x.trim()).length:0,wide=n>2||d.lay==='search';
    const k=await X.put(await X.paint[aiOf(p.card)](CSTYLE.prompt(s,(d.pr||'').trim()||bare(d.t)+'. '+(d.say||''),{wide}),{ar:d.k==='cover'?'1:1':wide?'16:9':'5:4',parts:CSTYLE.parts(s)}));if(p.card.l.includes(d))d.img={k,ai:1,ill:p.card.ill};return}
  const ref=p.card.l.find(x=>x!==d&&x.img&&x.img.ai&&x.img.ill===p.card.ill),parts=[];if(ref){const b=await X.blob(ref.img.k);if(b)parts.push({inlineData:await X.b64(b)})}
  const cover=d.k==='cover',b=await X.paint[aiOf(p.card)](`${ref?'The attached image is a style reference only: use the same rendering style, lighting and color mood, but draw a completely new scene and do not copy its people or objects. ':''}${X.style(p.card.ill,p.card.acc||'#03C75A')}. Scene: ${(d.pr||'').trim()||bare(d.t)+'. '+(d.say||'')}. One clear main subject, large in the frame, simple uncluttered background that fills the whole picture edge to edge${cover?', main subject in the upper half, calm darker area in the lower third':''}. Absolutely no text, letters, numbers, logos, watermarks or user-interface words anywhere.`,{ar:cover?'4:5':'5:4',parts});
  const k=await X.put(b);if(!p.card.l.includes(d))return;d.img={k,ai:1,ill:p.card.ill}}
const wear=s=>{const c=C();c.ill='u:'+s.id;c.sty={id:s.id,pal:{...s.pal},deco:s.deco};if(c.look!=='dark')c.look='sty';X.touch();if(!el.hidden){redo();pics()}};
const AIF=(c,d)=>[...(d.k==='cover'||d.k==='body'&&deepLook(c)?['chip']:[]),...FIELDS[d.k==='end'?'text':d.lay],...(d.k==='end'&&deepLook(c)?['cta','cta2']:[])];
const DO={
 top(){const b=$('#cdS [data-do=go]');if(b)b.click()},
 logo(){const c=C();if(c.nologo)delete c.nologo;else c.nologo=1;X.touch();redo();pics()},
 lib(){const p=P0,d=C().l[sel];IMGLIB.open(async(b,x)=>{try{const q=x.ch?await new Promise(async r=>(await IMGLIB.crop(b)).toBlob(r,'image/png')):await IMGLIB.plate(b),k=await X.put(q);if(!p.card.l.includes(d))return;d.img={k,...(x.ch?{cut:1}:{})};X.touch();if(P0===p&&!el.hidden){await imgs();side();pics()}}catch(e){X.toast('이미지를 넣지 못했어요')}})},
 sum(){work('sum',summary)},
 study(){const c=C();CSTYLE.open(learned(c)&&CSTYLE.get(c.sty.id)?c.sty.id:'',s=>wear(s))},
 async teach(){const d=C().l[sel];try{await CSTYLE.add(C().sty.id,await X.blob(d.img.k));X.toast('학습에 추가했어요')}catch(e){X.toast(e&&e.message||'추가하지 못했어요')}},
 pic1(){const d=C().l[sel];work('pic1',async p=>{await plan(p,[d]);await paint(p,d);X.touch()})},
 pics(){halt=false;prog='';work('pics',async p=>{const l=left();let n=0;try{await plan(p,l);X.touch();for(const d of l){if(halt||P0!==p)break;prog=`${n+1}/${l.length}`;redo();if(!left().includes(d))continue;await paint(p,d);n++;if(X.P()===p)X.touch();if(P0===p&&!el.hidden){await imgs();pics()}}}catch(e){throw {message:(e&&e.message||'그림을 만들지 못했어요')+(n?` (${n}장은 만들었어요)`:'')}}})},
 halt(){halt=true;redo()},
 pall(){const d=C().l[sel];d.fit=d.fit==='all'?'':'all';X.touch();redo();pics()},
 fit(){const d=C().l[sel];d.fit=d.fit==='cover'?'':'cover';X.touch();redo();pics()},
 nopic(){const d=C().l[sel],o=d.img,p=P0;delete d.img;X.touch();side();pics();X.toast('그림을 뺐어요','되돌리기',()=>{d.img=o;X.touch();if(P0===p&&!el.hidden){side();pics()}})},
 acc0(){C().acc='';delete C().nv;delete C().hl;X.touch();redo();pics()},
 up(){mv(-1)},down(){mv(1)},
 add(){const l=C().l,i=Math.min(sel+1,l.length-1);l.splice(i,0,{id:X.uid(),k:'body',lay:'text',t:'',x:''});X.touch();sel=i;strip();pick(i);$('#cdf-t').focus()},
 del(){const l=C().l,i=sel,c=l[i],p=P0;if(c.k!=='body'||l.length<4)return;l.splice(i,1);X.touch();strip();pick(i);X.toast(`${i+1}번 카드를 지웠어요`,'되돌리기',()=>{p.card.l.splice(Math.min(i,p.card.l.length-1),0,c);X.touch();if(P0===p&&!el.hidden){strip();pick(i)}})},
 ai(){const q=$('#cdAsk').value.trim();if(!q){$('#cdAsk').focus();return}
  work('ai',async p=>{const was=JSON.stringify(p.card.l),o=await X.ask(`${X.rule()}\n\n인스타그램 카드뉴스의 문구를 고쳐 줘. 글은 한눈에 읽혀야 해.\n\n[카드]\n${JSON.stringify(p.card.l.map((c,i)=>({no:i+1,...Object.fromEntries([...AIF(p.card,c)].map(k=>[k,(k==='x'?words(p.card,c):c[k])||'']))})))}\n[카드 끝]\n\n칸 뜻: t 제목, x 덧붙이는 한 줄(없어도 돼), it 아이콘 목록(한 줄에 하나), d 날짜, q 검색어, chip 작은 머리말(예: STEP 1), cta 마지막 장의 댓글 안내, cta2 그 아래 글. q가 화면 제목이고 it가 화면 내용인 카드는 한 줄에 하나씩, 짚어 줄 줄만 {중괄호}, [버튼], 「- 」는 그냥 글이야. {중괄호}는 강조할 말이야.\n\n[고칠 것]\n${q}\n\n- 시킨 것만 고치고, 나머지 칸은 글자 그대로 둬.\n- 카드 수와 번호는 그대로. 없는 사실·숫자·날짜는 만들지 마.\n- 제목은 두 줄까지, 한 줄 11자 안팎. ${p.card.look==='dark'?'x는 설명 한 줄, 25자 이내.':'덧붙이는 한 줄은 25자 이내.'}\nJSON 하나만 출력: {"cards":[{"no":1,"t":"","x":""}]}`);
   if(JSON.stringify(p.card.l)!==was)throw {message:'고치는 동안 카드가 바뀌어서 그대로 뒀어요. 다시 눌러 주세요'};
   let n=0;for(const a of Array.isArray(o.cards)?o.cards:[]){const c=p.card.l[+a.no-1];if(!c)continue;for(const k of [...AIF(p.card,c)])if(typeof a[k]==='string'&&a[k]!==((k==='x'?words(p.card,c):c[k])||'')&&(a[k].trim()||['x','chip','cta','cta2'].includes(k))){c[k==='x'&&p.card.look==='dark'&&c.k==='body'?'n':k]=a[k];n++}}
   X.touch();if(!n)throw {message:'바뀐 것이 없어요. 조금 더 자세히 적어 주세요'};
   X.toast('문구를 고쳤어요','되돌리기',()=>{p.card.l=JSON.parse(was);X.touch();if(P0===p&&!el.hidden){strip();pick(sel)}})})},
 cap(){work('cap',async p=>{const was=p.card.cap,o=await X.ask(`${X.rule()}\n\n[카드뉴스]\n${text()}\n[카드뉴스 끝]\n\n이 카드뉴스를 인스타그램에 올릴 때 쓸 캡션을 써.\n- 첫 줄은 사장님이 겪는 일이나 얻는 것을 한 문장으로.\n- 이어서 무엇이 달라졌는지 한두 문장, 핵심 2~4가지는 줄마다 「✔ 」로 시작하는 짧은 말로.\n- 끝에 지금 해 볼 일 한 가지를 한 문장으로.\n- 문단 사이는 한 줄 띄우고 전체 350자 안팎. 해시태그와 주소는 쓰지 마.\n- 카드에 있는 사실과 날짜·숫자만 써.\nJSON 하나만 출력: {"caption":"줄바꿈은 \\n"}`),t=splitCap(o.caption).cap;if(!t)throw {message:'캡션을 쓰지 못했어요. 다시 눌러 주세요'};if(p.card.cap!==was)return;p.card.cap=t;X.touch();if(was)X.toast('캡션을 새로 썼어요','되돌리기',()=>{p.card.cap=was;X.touch();if(P0===p&&!el.hidden)redo()})})},
 tag(){work('tag',async p=>{const was=p.card.tags,o=await X.ask(`[카드뉴스]\n${text()}\n\n이 카드뉴스를 볼 가게 사장님이 인스타그램에서 찾을 만한 한국어 해시태그 5개를 골라. 내용에 맞는 것만, 띄어쓰기 없이. 사람들이 많이 쓰는 넓은 말 2개와 이 내용에 꼭 맞는 좁은 말 3개.\nJSON 하나만 출력: {"tags":["#예시"]}`),t=[...new Set((Array.isArray(o.tags)?o.tags:[]).map(x=>'#'+String(x).replace(/[#\s]/g,'')).filter(x=>x.length>1))].slice(0,5).join(' ');if(!t)throw {message:'해시태그를 고르지 못했어요. 다시 눌러 주세요'};if(p.card.tags!==was)return;p.card.tags=t;X.touch()})},
 zip(){work('zip',async()=>{const l=await jpgs(P0);X.dl(await X.zip(l.map((c,i)=>({name:`${String(i+1).padStart(2,'0')}.jpg`,blob:c.blob}))),'카드뉴스.zip')})},
 go(){send('')},at(){const v=$('#cdAt').value;if(!v){$('#cdAt').focus();return}send(v)}
};
function mv(d){const l=C().l,j=sel+d;if(l[sel].k!=='body'||!l[j]||l[j].k!=='body')return;[l[sel],l[j]]=[l[j],l[sel]];X.touch();sel=j;strip();pick(j)}
function send(at){
  const c=C(),cap=c.cap.trim(),n=nTag();
  const i=c.l.findIndex(d=>!bare(d.t)&&!(d.lay==='day'&&d.d));
  if(i>=0){pick(i);msg(`${i+1}번 카드에 빠진 것이 있어요`,true);return}
  if(!cap){msg('캡션을 적어 주세요',true);$('#cdCap').focus();return}if(n>5){msg('해시태그는 5개까지예요',true);$('#cdTag').focus();return}
  if(!confirm(at?`카드 ${c.l.length}장을 ${at.replace('T',' ')}에 예약할까요?`:`카드 ${c.l.length}장을 지금 인스타에 올릴까요?`))return;
  work('go',async p=>{const tags=(c.tags.match(/#[^\s#]+/g)||[]).join(' '),r=await YTUP.sendCards({cards:await jpgs(p),title:p.title||'카드뉴스',caption:cap+(tags?'\n\n'+tags:''),at},t=>{if(P0===p)msg(t)});
   p.ig={...p.ig,carousel:{...r,at:Date.now()}};if(X.P()===p)X.touch();else X.toast('카드뉴스를 올렸어요. 그 영상을 다시 열면 표시돼요');if(P0===p)msg(at?`${at.replace('T',' ')} 예약했어요`:'올렸어요')})}
function mount(){
  const st=document.createElement('style');st.textContent=`#cdEd{position:fixed;inset:0;z-index:40;display:grid;grid-template:auto minmax(0,1fr)/150px minmax(0,1fr) minmax(320px,420px);background:var(--bg);color:var(--ink)}#cdEd[hidden]{display:none}.cdon body{overflow:hidden}
#cdEd header{grid-column:1/-1;display:flex;gap:12px;align-items:center;padding:10px 16px;background:var(--panel);border-bottom:1px solid var(--line)}#cdEd header b{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cdL{overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}#cdL button{flex:none;padding:0;border:3px solid transparent;border-radius:12px;background:none;cursor:pointer;line-height:0}#cdL button[aria-pressed=true]{border-color:var(--ac)}#cdL button:focus-visible{outline:3px solid var(--ink);outline-offset:1px}#cdL canvas{width:100%;border-radius:8px}
#cdM{display:grid;place-items:center;padding:18px;min-height:0;min-width:0}#cdBig{max-width:100%;max-height:100%;min-height:0;border-radius:14px;box-shadow:0 10px 40px #0002}
#cdS{overflow-y:auto;background:var(--panel);border-left:1px solid var(--line);padding:4px 18px 28px}#cdS section{padding:14px 0 18px;border-bottom:1px solid var(--line)}#cdS section:last-child{border:0}#cdS h2{font-size:16px;margin:0 0 10px}#cdS h2 span{font-size:14px;color:var(--mute);margin-left:4px}#cdS textarea{display:block;margin-bottom:8px}#cdS .row{display:flex;gap:8px}#cdS .grow{flex:1;min-width:0}
.cdch{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}.cdch [aria-pressed=true]:not(.cdsw),#cdS [data-do=logo][aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.cdsw{width:36px;height:36px;border-radius:50%;border:2px solid var(--panel);box-shadow:0 0 0 1px var(--line);cursor:pointer}.cdch .cdsw[aria-pressed=true]{box-shadow:0 0 0 3px var(--ac)}.cdcol{display:inline-flex;align-items:center;gap:8px;cursor:pointer}.cdcol input[type=color]{width:28px;height:24px;padding:0;border:0;background:none;cursor:pointer}#cdMsg{margin:10px 0 0;font-weight:700}#cdMsg:empty{display:none}#cdMsg.bad{color:light-dark(#b91c1c,#fca5a5)}
@media(max-width:900px){#cdEd{display:block;overflow-y:auto}#cdEd[hidden]{display:none}#cdEd header{position:sticky;top:0;z-index:1}#cdL{flex-direction:row;overflow:auto hidden}#cdL button{width:84px}#cdM{padding:4px 18px 14px}#cdBig{max-height:60vh}#cdS{border:0}}`;document.head.appendChild(st);
  el=document.createElement('section');el.id='cdEd';el.hidden=true;el.setAttribute('aria-label','카드뉴스');el.innerHTML='<header><button type="button" class="btn" data-do="close">← 돌아가기</button><b></b><button type="button" class="btn pri" data-do="top" style="margin-left:auto;flex:none">인스타에 올리기</button></header><div id="cdL"></div><div id="cdM"><canvas id="cdBig" width="1080" height="1350" aria-label="고른 카드"></canvas></div><div id="cdS"></div>';document.body.appendChild(el);
  DO.close=shut;
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    if(d.cd!=null)pick(+d.cd);else if(d.look){C().look=d.look;X.touch();side();pics()}else if(d.ai){C().ai=d.ai;X.touch();redo()}else if(d.ill){const s=d.ill.startsWith('u:')&&CSTYLE.get(d.ill.slice(2));if(s)wear(s);else{const c=C();c.ill=d.ill;if(c.look==='sty')c.look='mint';X.touch();redo();pics()}}else if(d.ac){const c=C();c.acc=d.ac;if(d.nv)c.nv=1;else delete c.nv;if(d.hl)c.hl=1;else delete c.hl;X.touch();redo();pics()}else if(d.ls){C().l[sel].ls=d.ls;X.touch();redo();pics()}else if(d.lay){const c=C().l[sel];c.lay=d.lay;if(d.lay==='list'&&!c.it)c.it='';X.touch();side();pics()}else if(d.do)DO[d.do]()});
  el.addEventListener('input',e=>{const t=e.target,c=C();if(t.dataset.cf){const q=c.l[sel];q[t.dataset.cf==='x'&&c.look==='dark'&&q.k==='body'?'n':t.dataset.cf]=t.value;X.touch();pics()}else if(t.dataset.acc!=null){c.acc=t.value;X.touch();pics()}else if(t.id==='cdPy'||t.id==='cdPz'){c.l[sel][t.id==='cdPy'?'py':'pz']=+t.value;X.touch();pics()}else if(t.id==='cdPr'){c.l[sel].pr=t.value;X.touch()}else if(t.id==='cdIc'){const q=c.l[sel];q.icw=t.value;X.touch();pics()}else if(t.id==='cdCap'){c.cap=t.value;X.touch()}else if(t.id==='cdTag'){c.tags=t.value;X.touch();$('#cdN').textContent=nTag()+'/5'}});
  el.addEventListener('change',async e=>{const t=e.target;if(t.dataset.acc!=null){redo();return}if(t.dataset.pic==null||!t.files[0])return;const p=P0,c=C().l[sel];
    try{const b=await createImageBitmap(t.files[0]),k=Math.min(1,2000/Math.max(b.width,b.height)),v=document.createElement('canvas');v.width=Math.round(b.width*k);v.height=Math.round(b.height*k);const g=v.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,v.width,v.height);g.drawImage(b,0,0,v.width,v.height);
      delete c.fit;delete c.py;delete c.pz;c.img={k:await X.put(await new Promise(r=>v.toBlob(r,'image/jpeg',.93)))};X.touch();await imgs();if(P0===p&&!el.hidden){side();pics()}}catch{X.toast('이 사진은 열 수 없어요')}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cdAsk'&&!e.isComposing){e.preventDefault();DO.ai()}});
  /* 화살표 키: ↓ → 다음 카드, ↑ ← 앞 카드. 글을 쓰는 중이거나 다른 창이 떠 있으면 그대로 둬요 */
  addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d||el.hidden||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;
    e.preventDefault();const i=sel+d;if(i<0||i>=C().l.length)return;pick(i);const b=$(`[data-cd="${sel}"]`);if(b)b.focus({preventScroll:true})});
  addEventListener('beforeunload',e=>{if(busy==='go'){e.preventDefault();e.returnValue=''}});
}
function shut(){if(busy==='go'){X.toast('인스타에 올리는 중이에요. 잠시만요');return}el.hidden=true;document.documentElement.classList.remove('cdon');X.shut&&X.shut()}
window.CARD={init:x=>{X=x},make,draw,
  /* 목록에 보일 1면 */
  async cover(v,p){const o={...opt(),...X.newsOf(p)},t=document.createElement('canvas'),c=JSON.parse(JSON.stringify(p.card)),d=c.l[0],k=d.img&&d.img.k;if(k&&!IMG[k]){const b=await X.blob(k);if(b)try{IMG[k]=await createImageBitmap(b)}catch{}}await fonts();draw(t,c,0,o);await Promise.all(IW);draw(t,c,0,o);v.width=324;v.height=405;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(t,0,0,324,405)},
  async open(){
  if(!el)mount();P0=X.P();if(!P0.card||!Array.isArray(P0.card.l)||P0.card.l.length<3){P0.card=make();P0.card.nt=1;X.touch()}else if(lighten(P0.card))X.touch();
  sel=0;say='';bad=false;el.querySelector('header b').textContent=P0.title||'카드뉴스';el.hidden=false;document.documentElement.classList.add('cdon');const p=P0;await fonts();await imgs();if(P0!==p||el.hidden)return;strip();pick(0);if(p.card.nt){delete p.card.nt;DO.sum()}}};
})();
