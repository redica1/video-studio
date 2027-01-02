/* 카드뉴스 편집기: 영상 장면으로 카드 초안을 만들고 디자인 → 그림·문구 → 캡션 → 해시태그를 다듬어 인스타에 올려요.
   그림이 주인공: 위 2/3는 그림(사진 · AI 그림 · 아이콘 · 날짜 · 검색 화면), 아래에 제목 한두 줄. 자세한 말은 캡션에.
   카드는 P.card 에 저장돼요 (드라이브에 같이). 올리기만 지오래빗 서버를 거쳐요 (YTUP.sendCards).
   P.card = {v:2, look, acc, ill:그림체('u:아이디'는 학습한 것),sty:{id,pal,deco}, l:[{id,k:'cover'|'body'|'end',lay,chip,d,q,t,it,x,icw:이모지,say:장면 나레이션(AI 그림 참고),img:{k,ai},fit}], cap, tags} · 강조는 {중괄호} */
(()=>{
const W=1080,H=1350,M=84,FF="Pretendard,'Noto Sans KR',sans-serif",MAX=10;
const LOOKS=[['mint','알록달록'],['block','초록'],['cream','미색'],['dark','어둡게']];
const LAYS=[['text','그림'],['list','목록'],['day','날짜'],['search','검색 화면']];
const ILL=[['soft3d','귀여운 3D'],['water','수채화'],['flat','플랫'],['photo','사진처럼']],WON=100;
/* 그림 그리는 AI. 챗GPT는 자리만 있어요: index.html CARD.init 의 paint.gpt 에 (지시문,{ar,parts})=>Blob 함수를 넣으면 버튼이 켜져요 */
const AIS=[['gemini','제미나이'],['gpt','챗GPT']],aiOf=c=>X.paint[c.ai]?c.ai:'gemini';
/* 카드마다 쓰는 칸 */
const FIELDS={text:['t','x'],day:['d','t','x'],list:['t','it','x'],search:['q','t','x']};
const LAB={chip:'작은 머리말',d:'날짜',q:'검색어',t:'제목',it:'목록 (한 줄에 하나, 6개까지)',x:'덧붙이는 한 줄'};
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
function draw(cv,c,i,o){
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
    const onM=lum(Z.main)>.6?Z.ink:'#FFFFFF',onP=lum(Z.point)>.45?(lum(Z.ink)<.45?Z.ink:'#14181F'):'#FFFFFF',band=c.sty.deco==='band',SK=.24;
    const slant=(x,y,w,h,col)=>{const k=h*SK;g.beginPath();g.moveTo(x+k,y);g.lineTo(x+w+k,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fillStyle=col;g.fill()};
    if(band){g.strokeStyle=Z.main;g.globalAlpha=.35;g.lineWidth=3;g.beginPath();g.arc(W+40,-30,330,0,7);g.stroke();g.globalAlpha=.3;g.fillStyle=Z.main;for(let a=0;a<5;a++)for(let b=0;b<4;b++){g.beginPath();g.arc(W-170+a*26,190+b*26,3.4,0,7);g.fill()}g.globalAlpha=1}
    /* 제목: 강조한 줄에 띠 · 밑줄 · 형광펜. 강조가 없으면 띠는 마지막 줄에 */
    const title=(txt,s0,y,mx,day)=>{let s=s0,T=[];for(;s>46;s-=4){T=lines(txt,s,900,cw-(band?50:0));if(T.length*s*1.34<=mx&&T.length<=(s>70?3:5))break}const has=T.some(l=>l.some(q=>q.em)),lh=band?1.42:1.22;
      T.forEach((l,k)=>{if(!l.length)return;font(s,900);const e=l[l.length-1],w=e.x+g.measureText(e.s).width,yy=y+k*s*lh,em=l.filter(q=>q.em),on=band&&(day||(has?em.length:k===T.length-1&&!!T.length));
        if(on){const h=s*1.32;slant(M-46,yy,w+78,h,Z.main);slant(M-46+w+78+h*.06,yy,s*.16,h,Z.point);put([l],M+6,yy+h/2-s*.5,s,900,1,onM,l.every(q=>q.em)?onM:Z.point);return}
        for(const q of em){const qw=g.measureText(q.s).width,x=M+q.x,yb=yy+s*lh/2+s*.43;if(c.sty.deco==='mark')slant(x-10,yy+s*.62,qw+14,s*.46,Z.point);else if(!band){g.strokeStyle=Z.point;g.lineWidth=s*.13;g.lineCap='round';g.beginPath();g.moveTo(x-4,yb+6);g.quadraticCurveTo(x+qw*.5,yb-s*.07,x+qw+6,yb);g.stroke()}}
        put([l],M,yy+s*(lh-1)/2,s,900,1,Z.ink,Z.ink)});return y+T.length*s*lh};
    let y=168;if(d.chip){font(36,800);const w=g.measureText(d.chip).width+56;box(M,y,w,66,33,Z.point);g.fillStyle=onP;font(36,800);g.fillText(d.chip,M+28,y+33+36*.355);y+=92}
    if(lay==='day'){y=title(String(d.d||''),230,y,330,true)+34;y=title(d.t,84,y,240)}
    else y=title(d.t,cover?138:end?132:104,y,cover?560:400);
    if(d.x&&!end){const q=lines(d.x,46,650,cw);put(q,M,y+22,46,650,1.42,Z.ink,Z.ink);y+=22+q.length*46*1.42}
    if(lay==='search'){const h=124;y+=36;box(M,y,cw,h,62,'#fff');g.lineWidth=8;g.strokeStyle=Z.main;g.stroke();let z=54;font(z,800);const q=String(d.q||'');while(z>32&&g.measureText(q).width>cw-210){z-=2;font(z,800)}g.fillStyle='#14181F';g.fillText(q,M+52,y+h/2+z*.355);const cx2=W-M-78,cy2=y+h/2-5;g.strokeStyle=Z.main;g.lineWidth=10;g.lineCap='round';g.beginPath();g.arc(cx2,cy2,21,0,7);g.moveTo(cx2+15,cy2+15);g.lineTo(cx2+33,cy2+33);g.stroke();y+=h}
    /* 아래 항목 줄 · 마지막 장 버튼 */
    const it=lay==='list'?String(d.it||'').split('\n').map(x=>x.replace(/[{}]/g,'').trim()).filter(Boolean).slice(0,6):[],rh=it.length>4?96:it.length>3?112:128,foot=end&&d.x?176:it.length?it.length*rh+54:0,y1=H-foot;
    const ph=Math.max(120,y1-y-16),pt=y1-ph;
    if(im&&!d.img.ai){const z=Math.min((cw+20)/im.width,(ph-70)/im.height),iw=im.width*z,ih=im.height*z;turn(W/2,pt+ph/2,-2,()=>{white(-iw/2-14,-ih/2-14,iw+28,ih+28,34);g.beginPath();g.roundRect(-iw/2,-ih/2,iw,ih,22);g.clip();g.drawImage(im,-iw/2,-ih/2,iw,ih)})}
    else if(im){const k=Math.max(W/im.width,ph/im.height),iw=im.width*k,ih=im.height*k;g.save();g.beginPath();g.rect(0,pt,W,ph);g.clip();g.drawImage(im,(W-iw)/2,pt+Math.min(0,ph-ih)*.22,iw,ih);const q=g.createLinearGradient(0,pt,0,pt+90);q.addColorStop(0,B);q.addColorStop(1,rgba(B,0));g.fillStyle=q;g.fillRect(0,pt,W,91);g.restore()}
    else if(ph>260){const z=Math.min(470,ph*.8),cy=pt+ph/2;g.globalAlpha=.16;g.fillStyle=Z.main;g.beginPath();g.arc(W/2,cy,z*.64,0,7);g.fill();g.globalAlpha=1;em(E[0],W/2,cy,z,-5);em(E[1]||'✨',W/2-z*.8,cy+z*.24,z*.4,-10);em(E[2]||'💡',W/2+z*.8,cy-z*.24,z*.4,10)}
    if(it.length){g.fillStyle=B;g.fillRect(0,y1,W,foot);const S2=it.map(x=>x.split(/\s*[|:]\s*/)),two=S2.every(x=>x.length>1);S2.forEach((x,k)=>{const yy=y1+14+k*rh,h=rh*.6,a=two?x[0]:String(k+1),b=two?x.slice(1).join(' '):x.join(' ');let z=46;font(z,900);const tw=two?Math.min(300,Math.max(...S2.map(q=>g.measureText(q[0]).width))+64):92;while(z>28&&g.measureText(a).width>tw-40){z-=2;font(z,900)}slant(M-20,yy+(rh-h)/2,tw,h,Z.main);g.fillStyle=Z.point;if(lum(Z.main)>.6)g.fillStyle=Z.ink;g.textAlign='center';g.fillText(a,M-20+tw/2+h*SK/2,yy+rh/2+z*.355);g.textAlign='left';
        z=50;font(z,750);const mx=cw-tw-24;while(z>30&&g.measureText(b).width>mx){z-=2;font(z,750)}g.fillStyle=Z.ink;g.fillText(b,M+tw+22,yy+rh/2+z*.355);if(k){g.globalAlpha=.35;g.fillStyle=Z.main;g.fillRect(M-20,yy,cw+40,2.5);g.globalAlpha=1}})}
    if(end&&d.x){g.fillStyle=B;g.fillRect(0,y1,W,foot);box(M-34,y1+18,cw+68,122,34,Z.point);let z=52;font(z,850);const q=bare(d.x);while(z>32&&g.measureText(q).width>cw-20){z-=2;font(z,850)}g.fillStyle=onP;g.textAlign='center';g.fillText(q,W/2,y1+79+z*.355);g.textAlign='left'}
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
const lum=c=>{const v=hx(c).map(x=>x/255);return .2126*v[0]+.7152*v[1]+.0722*v[2]},rgba=(c,a)=>`rgba(${hx(c).join()},${a})`,styled=c=>!!(c.sty&&c.ill==='u:'+c.sty.id);
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const x=hx(a),y=hx(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const fonts=()=>Promise.all([550,700,750,800,900].map(w=>document.fonts.load(`${w} 60px Pretendard`,'가A1'))).catch(()=>{});
/* ---------- 장면 → 카드 초안 ---------- */
const flat=t=>String(t||'').replace(/\*\*/g,'').trim(),bare=t=>flat(t).replace(/[{}]/g,'');
function fromScene(s){
  const f=s.f||{},say=String(s.narration||'').replace(/\s+/g,' ').trim(),c={id:X.uid(),k:'body',lay:'text',t:'',x:'',say},tp=s.tpl;
  const it=String(f.items||'').split('\n').map(x=>flat(x)).filter(Boolean);
  c.t=flat(tp==='warn'?f.text:tp==='strike'?f.after:f.headline||f.title||f.q||f.text||f.label||f.name||'')||say.split(/(?<=[.?!])\s/)[0].slice(0,40);
  if(tp==='cal'){const [d,...w]=bare(it[0]).split('|').map(x=>x.trim()),m=bare(f.month);if(m&&/^\d+$/.test(d))Object.assign(c,{lay:'day',d:`${m} ${d}일`,t:w[0]||c.t})}
  else if(tp==='search'&&f.query)Object.assign(c,{lay:'search',q:bare(f.query),t:f.title?c.t:bare(it[0])||c.t});
  else if(['check','iconrow','flow','steps','words','blocks','rank','memo','funnel'].includes(tp)&&it.length>1&&it.length<7)Object.assign(c,{lay:'list',it:it.map(x=>x.split('|').map(y=>y.trim()).filter(Boolean).slice(tp==='iconrow'?-1:0).join(' · ')).join('\n')});
  if(s.img&&s.img.k&&(c.lay==='text'||c.lay==='search')){c.lay='text';c.img={k:s.img.k}}
  return c}
function splitCap(t){const tags=[],cap=String(t||'').replace(/\r/g,'').split('\n').filter(l=>{if(!/^\s*(#[^\s#]+\s*)+$/.test(l))return true;tags.push(...l.match(/#[^\s#]+/g));return false}).join('\n').replace(/\n{3,}/g,'\n\n').trim();return {cap,tags:[...new Set(tags)].slice(0,5).join(' ')}}
function make(){
  const P=X.P(),S=P.scenes.filter(s=>String(s.narration||'').trim()),h=P.ytTh&&(P.ytTh.list||[])[P.ytTh.sel];
  let l=S.slice(/뉴스/.test((S[0]||{}).narration||'')?1:0,S.length>2?-1:undefined).map(fromScene);
  /* 10장까지: 넘치면 빼지 않고 짧은 이웃 카드끼리 합쳐요(뒤 제목은 덧붙이는 한 줄로). 날짜·목록·사진은 되도록 따로 둬요 */
  while(l.length>MAX-2){let m=0,best=1e9;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],z=a.say.length+b.say.length+[a,b].reduce((q,c)=>q+({day:1e5,list:1e3,search:1e3}[c.lay]||0)+(c.img?1e4:0)+(c.x?500:0),0);if(z<best){best=z;m=i}}
    const a=l[m],b=l[m+1],k=a.lay==='text'&&!a.img&&(b.lay!=='text'||b.img)?b:a,o=k===a?b:a;l.splice(m,2,{...k,say:a.say+' '+b.say,x:[k.x,bare(o.t).replace(/\n/g,' '),o.x].filter(Boolean).join(' · ')})}
  return {v:2,look:'mint',acc:'',ill:'soft3d',l:[{id:X.uid(),k:'cover',lay:'text',chip:'',t:h?h.lines.map((t,i)=>i===h.hl?`{${t}}`:t).join('\n'):P.title||'',x:'',say:P.title||''},...l,{id:X.uid(),k:'end',lay:'text',t:'사장님 최고!',x:'지오래빗 플레이스 마케팅'}],...splitCap(P.igCap||P.ytCap)}}
/* 글이 많던 처음 판(v 없음)으로 만든 카드: 나레이션을 그대로 옮긴 글만 걷어 내요. 직접 고친 글은 그대로 */
function lighten(c){
  if(c.v===2)return false;const say=X.P().scenes.map(s=>String(s.narration||'').replace(/\s+/g,' ').trim());
  for(const d of c.l){if(d.lay==='photo')d.lay='text';if(d.k!=='body')continue;const L=String(d.x||'').split('\n');d.say=d.x;if(L.every(t=>!t||say.includes(t)))d.x=''}
  c.v=2;c.ill=c.ill||'soft3d';return true}
/* ---------- 화면 ---------- */
let X=null,el=null,sel=0,busy='',P0=null,IMG={},ICO={},say='',bad=false,tm=0,halt=false,prog='';
const $=q=>el.querySelector(q),C=()=>P0.card,esc=t=>X.esc(String(t??''));
const opt=()=>({...X.news(),img:c=>c.img&&IMG[c.img.k],em:e=>{const k=cp(e);if(ICO[k]===undefined){ICO[k]=null;const get=u=>new Promise((ok,no)=>{const m=new Image();m.crossOrigin='anonymous';m.onload=()=>ok(m);m.onerror=no;m.src=EMU(u)});
  /* 파일 이름에 fe0f 가 있는 것과 없는 것이 섞여 있어요 */
  IW.push(get(k).catch(()=>get(k.endsWith('-fe0f')?k.slice(0,-5):k+'-fe0f')).then(m=>{ICO[k]=m;if(el&&!el.hidden)pics()}).catch(()=>{}))}return ICO[k]}});
const IW=[];
async function imgs(){for(const c of C().l){const k=c.img&&c.img.k;if(k&&!IMG[k]){const b=await X.blob(k);if(b)try{IMG[k]=await createImageBitmap(b)}catch{}}}
  /* 쓰는 아이콘도 미리 받아요 */
  const v=document.createElement('canvas');C().l.forEach((c,i)=>draw(v,C(),i,opt()));await Promise.all(IW);await new Promise(r=>setTimeout(r));}
function big(){draw($('#cdBig'),C(),sel,opt())}
function thumb(i){const v=$(`[data-cd="${i}"] canvas`);if(!v)return;const t=document.createElement('canvas');draw(t,C(),i,opt());v.width=270;v.height=338;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(t,0,0,270,338)}
function strip(){$('#cdL').innerHTML=C().l.map((c,i)=>`<button type="button" data-cd="${i}" aria-label="${i+1}번 카드" aria-pressed="${i===sel}"><canvas width="270" height="338"></canvas></button>`).join('');C().l.forEach((c,i)=>thumb(i))}
function pics(){big();clearTimeout(tm);tm=setTimeout(()=>{if(!el.hidden)C().l.forEach((c,i)=>thumb(i))},150)}
const nTag=()=>(C().tags.match(/#[^\s#]+/g)||[]).length;
function side(){
  const c=C(),d=c.l[sel],n=c.l.length,body=d.k==='body',lay=d.k==='end'?'text':d.lay,ins=X.insta(),dis=busy?' disabled':'',link=(P0.ig||{}).carousel;
  const fl=[...(d.k==='cover'?['chip']:[]),...FIELDS[lay]];
  $('#cdS').innerHTML=`<section><h2>디자인</h2>${styled(c)?'':`<div class="cdch" role="group" aria-label="모양">${LOOKS.map(([k,t])=>`<button type="button" class="btn sm" data-look="${k}" aria-pressed="${c.look===k}">${t}</button>`).join('')}</div>
   <div class="cdch"><label class="btn sm cdcol">강조색 <input type="color" data-acc value="${HEX.test(c.acc||'')?c.acc:'#03c75a'}"></label>${c.acc?'<button type="button" class="btn sm" data-do="acc0">기본색</button>':''}</div>`}
   <label class="f">그림 AI</label><div class="cdch" role="group" aria-label="그림 AI">${AIS.map(([k,t])=>`<button type="button" class="btn sm" data-ai="${k}" aria-pressed="${aiOf(c)===k}"${X.paint[k]?'':' disabled'}>${t}${X.paint[k]?'':' · 준비 중'}</button>`).join('')}</div>
   <label class="f">그림체</label><div class="cdch" role="group" aria-label="그림체">${[...CSTYLE.all().map(x=>['u:'+x.id,x.name]),...ILL].map(([k,t])=>`<button type="button" class="btn sm" data-ill="${k}" aria-pressed="${c.ill===k}">${esc(t)}</button>`).join('')}<button type="button" class="btn sm" data-do="study"${dis}>그림체 학습</button></div>
   ${busy==='pics'?`<button type="button" class="btn" data-do="halt">${halt?'지금 것까지만 그려요…':`그리는 중… ${prog} · 멈추기`}</button>`:left().length?`<button type="button" class="btn" data-do="pics"${dis}>남은 카드 ${left().length}장 그림 만들기 · 약 ${(left().length*WON).toLocaleString()}원</button>`:''}</section>
  ${d.k==='end'&&!styled(c)?'':`<section><h2>그림 · ${sel+1}번 카드</h2>${d.k==='end'?'':`<div class="cdch" role="group" aria-label="카드 종류">${LAYS.map(([k,t])=>`<button type="button" class="btn sm" data-lay="${k}" aria-pressed="${lay===k}">${t}</button>`).join('')}</div>`}${lay==='text'||styled(c)?`<div class="cdch"><button type="button" class="btn sm" data-do="pic1"${dis}>${busy==='pic1'?'그리는 중…':`${d.img&&d.img.ai?'AI로 다시 그리기':'AI로 그리기'} · 약 ${WON}원`}</button><label class="btn sm cdcol">사진 올리기<input type="file" accept="image/*" data-pic hidden></label>${d.img?`${d.img.ai&&styled(c)?`<button type="button" class="btn sm" data-do="teach"${dis}>학습에 추가</button>`:''}${d.img.ai||styled(c)?'':`<button type="button" class="btn sm" data-do="fit">${d.fit==='cover'?'사진 전체 보이기':'사진 꽉 채우기'}</button>`}<button type="button" class="btn sm danger" data-do="nopic">그림 빼기</button>`:''}</div><label class="f" for="cdPr">그릴 모습</label><textarea id="cdPr" rows="2" placeholder="비워 두면 AI가 정해요">${esc(d.pr)}</textarea>${d.img?'':`<label class="f" for="cdIc">입체 그림 · 이모지</label><input type="text" id="cdIc" placeholder="예: 🏡 🔍 📱" value="${esc(d.icw)}">`}`:''}</section>`}
  <section><h2>문구 · ${sel+1}번 카드</h2>
   ${fl.map(k=>`<label class="f" for="cdf-${k}">${LAB[k]}${k==='t'?' · 강조는 {중괄호}':''}</label>${['t','x','it'].includes(k)?`<textarea id="cdf-${k}" data-cf="${k}" rows="${k==='it'?5:2}">${esc(d[k])}</textarea>`:`<input type="text" id="cdf-${k}" data-cf="${k}" value="${esc(d[k])}">`}`).join('')}
   <div class="cdch" style="margin-top:10px"><button type="button" class="btn sm" data-do="up"${body&&sel>1?'':' disabled'}>← 앞으로</button><button type="button" class="btn sm" data-do="down"${body&&sel<n-2?'':' disabled'}>뒤로 →</button><button type="button" class="btn sm" data-do="add"${n<MAX?'':' disabled'}>카드 추가</button><button type="button" class="btn sm danger" data-do="del"${body&&n>3?'':' disabled'}>삭제</button></div>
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
const text=()=>C().l.map((c,i)=>`${i+1}. ${[c.chip,c.d,c.q&&'검색어: '+c.q,c.t,c.it,c.x].filter(Boolean).map(bare).join(' / ')}${c.say?` (${c.say})`:''}`).join('\n');
async function work(k,fn){if(busy)return;const p=P0;busy=k;msg('');redo();try{await fn(p)}catch(e){if(P0===p)msg(e&&e.message||'다시 눌러 주세요',true);else X.toast(e&&e.message||'카드뉴스를 마치지 못했어요')}finally{busy='';if(!el.hidden){await imgs();strip();redo();big()}}}
const jpgs=async p=>{await fonts();await imgs();const out=[],n=p.card.l.length,c=JSON.parse(JSON.stringify(p.card)),o=opt();for(let i=0;i<n;i++){const v=document.createElement('canvas');draw(v,c,i,o);out.push({blob:await new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no({message:'이미지를 만들지 못했어요'}),'image/jpeg',.94)),title:bare([c.l[i].d,c.l[i].t].filter(Boolean).join(' ')).replace(/\s+/g,' ').slice(0,80),text:bare(c.l[i].x||c.l[i].it||'').slice(0,220)})}return out};
/* ---------- AI 그림 ---------- */
const left=()=>C().l.filter(d=>(styled(C())||d.k!=='end'&&(d.lay||'text')==='text')&&(!d.img||d.img.ai&&d.img.ill!==C().ill));
async function plan(p,l){const q=l.filter(d=>!(d.pr||'').trim());if(!q.length)return;
  const o=await X.ask(`인스타그램 카드뉴스에 넣을 그림을 장면마다 하나씩 정해 줘. 그림만 봐도 무슨 이야기인지 알 수 있어야 해.\n\n[카드뉴스 제목]\n${p.title}\n\n[카드]\n${q.map(d=>`${p.card.l.indexOf(d)+1}. ${bare(d.t).replace(/\n/g,' ')} / ${d.say||d.x||''}`).join('\n')}\n\n- 카드마다 눈에 보이는 장면 하나를 한국어 한 문장(50자 안팎)으로. 누가 어디서 무엇을 하는지, 주인공이 되는 물건이나 장소를 또렷하게.\n- 카드끼리 장면과 구도가 겹치지 않게. 표지는 가장 눈길을 끄는 장면으로.\n- 글자·숫자·로고·실제 앱 화면은 그리지 않아. 휴대폰 화면은 그림과 색 덩어리로만.\n- 카드에 없는 사실(할인, 금액, 순위)을 그림으로 지어내지 마.\nJSON 하나만 출력: {"pics":[{"no":1,"pic":""}]}`);
  for(const a of Array.isArray(o.pics)?o.pics:[]){const d=p.card.l[+a.no-1];if(d&&q.includes(d)&&typeof a.pic==='string')d.pr=a.pic.trim()}}
async function paint(p,d){
  if(styled(p.card)){const s=CSTYLE.get(p.card.sty.id);if(!s)throw {message:'이 그림체를 찾지 못했어요. 그림체를 다시 골라 주세요'};const n=d.lay==='list'?String(d.it||'').split('\n').filter(x=>x.trim()).length:0,wide=n>2||d.lay==='search';
    const k=await X.put(await X.paint[aiOf(p.card)](CSTYLE.prompt(s,(d.pr||'').trim()||bare(d.t)+'. '+(d.say||''),{wide}),{ar:d.k==='cover'?'1:1':wide?'16:9':'5:4',parts:CSTYLE.parts(s)}));if(p.card.l.includes(d))d.img={k,ai:1,ill:p.card.ill};return}
  const ref=p.card.l.find(x=>x!==d&&x.img&&x.img.ai&&x.img.ill===p.card.ill),parts=[];if(ref){const b=await X.blob(ref.img.k);if(b)parts.push({inlineData:await X.b64(b)})}
  const cover=d.k==='cover',b=await X.paint[aiOf(p.card)](`${ref?'The attached image is a style reference only: use the same rendering style, lighting and color mood, but draw a completely new scene and do not copy its people or objects. ':''}${X.style(p.card.ill,p.card.acc||'#03C75A')}. Scene: ${(d.pr||'').trim()||bare(d.t)+'. '+(d.say||'')}. One clear main subject, large in the frame, simple uncluttered background that fills the whole picture edge to edge${cover?', main subject in the upper half, calm darker area in the lower third':''}. Absolutely no text, letters, numbers, logos, watermarks or user-interface words anywhere.`,{ar:cover?'4:5':'5:4',parts});
  const k=await X.put(b);if(!p.card.l.includes(d))return;d.img={k,ai:1,ill:p.card.ill}}
const wear=s=>{const c=C();c.ill='u:'+s.id;c.sty={id:s.id,pal:{...s.pal},deco:s.deco};X.touch();if(!el.hidden){redo();pics()}};
const DO={
 study(){const c=C();CSTYLE.open(styled(c)&&CSTYLE.get(c.sty.id)?c.sty.id:'',s=>wear(s))},
 async teach(){const d=C().l[sel];try{await CSTYLE.add(C().sty.id,await X.blob(d.img.k));X.toast('학습에 추가했어요')}catch(e){X.toast(e&&e.message||'추가하지 못했어요')}},
 pic1(){const d=C().l[sel];work('pic1',async p=>{await plan(p,[d]);await paint(p,d);X.touch()})},
 pics(){halt=false;prog='';work('pics',async p=>{const l=left();let n=0;try{await plan(p,l);X.touch();for(const d of l){if(halt||P0!==p)break;prog=`${n+1}/${l.length}`;redo();if(!left().includes(d))continue;await paint(p,d);n++;if(X.P()===p)X.touch();if(P0===p&&!el.hidden){await imgs();pics()}}}catch(e){throw {message:(e&&e.message||'그림을 만들지 못했어요')+(n?` (${n}장은 만들었어요)`:'')}}})},
 halt(){halt=true;redo()},
 fit(){const d=C().l[sel];d.fit=d.fit==='cover'?'':'cover';X.touch();redo();pics()},
 nopic(){const d=C().l[sel],o=d.img,p=P0;delete d.img;X.touch();side();pics();X.toast('그림을 뺐어요','되돌리기',()=>{d.img=o;X.touch();if(P0===p&&!el.hidden){side();pics()}})},
 acc0(){C().acc='';X.touch();redo();pics()},
 up(){mv(-1)},down(){mv(1)},
 add(){const l=C().l,i=Math.min(sel+1,l.length-1);l.splice(i,0,{id:X.uid(),k:'body',lay:'text',t:'',x:''});X.touch();sel=i;strip();pick(i);$('#cdf-t').focus()},
 del(){const l=C().l,i=sel,c=l[i],p=P0;if(c.k!=='body'||l.length<4)return;l.splice(i,1);X.touch();strip();pick(i);X.toast(`${i+1}번 카드를 지웠어요`,'되돌리기',()=>{p.card.l.splice(Math.min(i,p.card.l.length-1),0,c);X.touch();if(P0===p&&!el.hidden){strip();pick(i)}})},
 ai(){const q=$('#cdAsk').value.trim();if(!q){$('#cdAsk').focus();return}
  work('ai',async p=>{const was=JSON.stringify(p.card.l),o=await X.ask(`${X.rule()}\n\n인스타그램 카드뉴스의 문구를 고쳐 줘. 그림이 주인공이고 글은 한눈에 읽혀야 해.\n\n[카드]\n${JSON.stringify(p.card.l.map((c,i)=>({no:i+1,...Object.fromEntries([...(c.k==='cover'?['chip']:[]),...FIELDS[c.k==='end'?'text':c.lay]].map(k=>[k,c[k]||'']))})))}\n[카드 끝]\n\n칸 뜻: t 제목, x 덧붙이는 한 줄(없어도 돼), it 아이콘 목록(한 줄에 하나), d 날짜, q 검색어, chip 작은 머리말. {중괄호}는 강조할 말이야.\n\n[고칠 것]\n${q}\n\n- 시킨 것만 고치고, 나머지 칸은 글자 그대로 둬.\n- 카드 수와 번호는 그대로. 없는 사실·숫자·날짜는 만들지 마.\n- 제목은 두 줄까지, 한 줄 11자 안팎. 덧붙이는 한 줄은 25자 이내.\nJSON 하나만 출력: {"cards":[{"no":1,"t":"","x":""}]}`);
   if(JSON.stringify(p.card.l)!==was)throw {message:'고치는 동안 카드가 바뀌어서 그대로 뒀어요. 다시 눌러 주세요'};
   let n=0;for(const a of Array.isArray(o.cards)?o.cards:[]){const c=p.card.l[+a.no-1];if(!c)continue;for(const k of [...(c.k==='cover'?['chip']:[]),...FIELDS[c.k==='end'?'text':c.lay]])if(typeof a[k]==='string'&&a[k]!==(c[k]||'')&&(a[k].trim()||k==='x')){c[k]=a[k];n++}}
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
.cdch{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}.cdch [aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.cdcol{display:inline-flex;align-items:center;gap:8px;cursor:pointer}.cdcol input[type=color]{width:28px;height:24px;padding:0;border:0;background:none;cursor:pointer}#cdMsg{margin:10px 0 0;font-weight:700}#cdMsg:empty{display:none}#cdMsg.bad{color:light-dark(#b91c1c,#fca5a5)}
@media(max-width:900px){#cdEd{display:block;overflow-y:auto}#cdEd[hidden]{display:none}#cdEd header{position:sticky;top:0;z-index:1}#cdL{flex-direction:row;overflow:auto hidden}#cdL button{width:84px}#cdM{padding:4px 18px 14px}#cdBig{max-height:60vh}#cdS{border:0}}`;document.head.appendChild(st);
  el=document.createElement('section');el.id='cdEd';el.hidden=true;el.setAttribute('aria-label','카드뉴스');el.innerHTML='<header><button type="button" class="btn" data-do="close">← 영상으로</button><b></b></header><div id="cdL"></div><div id="cdM"><canvas id="cdBig" width="1080" height="1350" aria-label="고른 카드"></canvas></div><div id="cdS"></div>';document.body.appendChild(el);
  DO.close=shut;
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
    if(d.cd!=null)pick(+d.cd);else if(d.look){C().look=d.look;X.touch();redo();pics()}else if(d.ai){C().ai=d.ai;X.touch();redo()}else if(d.ill){const s=d.ill.startsWith('u:')&&CSTYLE.get(d.ill.slice(2));if(s)wear(s);else{C().ill=d.ill;X.touch();redo();pics()}}else if(d.lay){const c=C().l[sel];c.lay=d.lay;if(d.lay==='list'&&!c.it)c.it='';X.touch();side();pics()}else if(d.do)DO[d.do]()});
  el.addEventListener('input',e=>{const t=e.target,c=C();if(t.dataset.cf){c.l[sel][t.dataset.cf]=t.value;X.touch();pics()}else if(t.dataset.acc!=null){c.acc=t.value;X.touch();pics()}else if(t.id==='cdPr'){c.l[sel].pr=t.value;X.touch()}else if(t.id==='cdIc'){const q=c.l[sel];q.icw=t.value;X.touch();pics()}else if(t.id==='cdCap'){c.cap=t.value;X.touch()}else if(t.id==='cdTag'){c.tags=t.value;X.touch();$('#cdN').textContent=nTag()+'/5'}});
  el.addEventListener('change',async e=>{const t=e.target;if(t.dataset.acc!=null){redo();return}if(t.dataset.pic==null||!t.files[0])return;const p=P0,c=C().l[sel];
    try{const b=await createImageBitmap(t.files[0]),k=Math.min(1,2000/Math.max(b.width,b.height)),v=document.createElement('canvas');v.width=Math.round(b.width*k);v.height=Math.round(b.height*k);const g=v.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,v.width,v.height);g.drawImage(b,0,0,v.width,v.height);
      delete c.fit;c.img={k:await X.put(await new Promise(r=>v.toBlob(r,'image/jpeg',.93)))};X.touch();await imgs();if(P0===p&&!el.hidden){side();pics()}}catch{X.toast('이 사진은 열 수 없어요')}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cdAsk'&&!e.isComposing){e.preventDefault();DO.ai()}});
  addEventListener('beforeunload',e=>{if(busy==='go'){e.preventDefault();e.returnValue=''}});
}
function shut(){if(busy==='go'){X.toast('인스타에 올리는 중이에요. 잠시만요');return}el.hidden=true;document.documentElement.classList.remove('cdon')}
window.CARD={init:x=>{X=x},make,draw,async open(){
  if(!el)mount();P0=X.P();if(!P0.card||!Array.isArray(P0.card.l)||P0.card.l.length<3){P0.card=make();X.touch()}else if(lighten(P0.card))X.touch();
  sel=0;say='';bad=false;el.querySelector('header b').textContent=P0.title||'카드뉴스';el.hidden=false;document.documentElement.classList.add('cdon');const p=P0;await fonts();await imgs();if(P0!==p||el.hidden)return;strip();pick(0)}};
})();
