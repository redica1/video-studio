/* 썸네일: 쇼츠(1080×1920)와 유튜브 가로(1280×720). 유튜브 목록은 위아래를 150px쯤 잘라 보여 줘서 글과 그림은 그 안쪽에만 놓아요.
   o = {name:브랜드, dt:날짜, lines:[문장 줄], hl:강조할 줄, st:틀, art:{k:그림 종류, ...}} */
(()=>{
const W=1080,H=1920,INK='#1F2A44',BLUE='#3A63E6',MUTE='#5B6475',FF="Pretendard,'Noto Sans KR',sans-serif";
/* 틀: 기본 · 흰 바탕 · 신문 · 초록파랑 · 꽉 찬 글자 · 말풍선 · 방송 자막 */
const STS=[['base','기본'],['white','흰 바탕'],['paper','신문'],['grad','초록파랑'],['full','꽉 찬 글자'],['bubble','말풍선'],['cast','방송 자막']];
/* 유튜브 가로에서만 더 고를 수 있는 틀. 세로에서는 기본으로 그려요 */
const WIDE=[['punch','큰 한 줄'],['warn','경고 띠'],['search','검색창'],['check','체크리스트'],['phone','휴대폰'],['board','메뉴판'],['slant','사선']];
/* 천원아파트(skin won) 틀 4개. 저장되는 이름은 위의 틀과 같이 쓰고, 여기 없는 이름은 WMAP으로 바꿔 그려요 */
const WSTS=[['base','간판'],['white','가격표'],['full','반반'],['grad','아파트']],WMAP={base:'base',white:'white',paper:'white',grad:'grad',full:'full',bubble:'full',cast:'base'};
const wst=st=>WMAP[st]||'base',stsOf=o=>o.skin==='won'?WSTS:o.fmt==='wide'?[...STS,...WIDE]:STS;
const ARTS=['empty','grid','ask','list','change','chat','fill'];
function draw(cv,o){
  /* fmt: 없으면 9:16 · 'card' 4:5 카드(1080×1350) · 'reel' 인스타 칸에서 안 잘리게 조금 줄인 9:16 · 'wide' 유튜브 가로 */
  cv.width=o.fmt==='wide'?1280:W;cv.height=o.fmt==='wide'?720:o.fmt==='card'?1350:H;const c=cv.getContext('2d');
  if(o.fmt==='card'){c.scale(5/6,5/6);c.translate(108,-150)}else if(o.fmt==='reel'){c.translate(W/2,H/2);c.scale(.9,.9);c.translate(-W/2,-H/2)}
  const bgR=(y,h)=>{const a=y<=0?-200:y,b=y+h>=H?H+200:y+h;c.fillRect(-200,a,W+400,b-a)};
  const font=(s,w=900,ls=-.04)=>{c.font=`${w} ${s}px ${FF}`;c.letterSpacing=(s*ls).toFixed(2)+'px'};
  const fit=(t,s,max,w,ls)=>{font(s,w,ls);const m=c.measureText(t).width;if(m>max){s*=max/m;font(s,w,ls)}return s};
  const text=(t,x,y,s,col,o={})=>{const f=fit(t,s,o.max||952,o.w,o.ls);c.fillStyle=col;c.textAlign=o.al||'center';c.textBaseline='alphabetic';c.fillText(t,x,y+f*.355);return c.measureText(t).width};
  const box=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
  const dash=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x+4,y+4,w-8,h-8,r);c.strokeStyle=MUTE;c.lineWidth=8;c.setLineDash([22,14]);c.stroke();c.setLineDash([])};
  let CARD='#fff';const a=o.art||{},X=64,CW=952,no=!!a.off;
  function art(y){if(no)return;
  if(a.k==='grid'){box(X,y,CW,504,36,CARD);for(let i=0;i<6;i++){const w=(CW-104-56)/3,x=X+52+(i%3)*(w+28),yy=y+48+(i>2?218:0);box(x,yy,w,190,32,i===4?BLUE:'#D9DDE3');if(i===4)text(a.v||'?',x+w/2,yy+95,140,'#fff',{max:w-32})}}
  else if(a.k==='ask'){box(X,y,CW,460,36,CARD);text(a.t||'',W/2,y+98,84,INK,{max:848});text(a.v||'?',W/2,y+290,250,BLUE,{max:848,ls:0})}
  else if(a.k==='list'){box(X,y,CW,484,36,CARD);box(X+52,y+48,848,112,24,BLUE);text(a.t||'',X+88,y+104,60,'#fff',{al:'left',w:700,max:776});[0,1].forEach(i=>{const t=(a.i||[])[i],yy=y+186+i*138;if(t){box(X+52,yy,848,112,24,'#D9DDE3');text(t,X+88,yy+56,60,INK,{al:'left',w:700,max:776})}else dash(X+52,yy,848,112,24)})}
  else if(a.k==='change'){box(X,y,CW,440,36,CARD);const w=text(a.a||'',W/2,y+98,84,MUTE,{max:848});c.fillStyle=MUTE;c.fillRect((W-w)/2,y+94,w,8);
    c.strokeStyle=BLUE;c.lineWidth=11;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(W/2,y+176);c.lineTo(W/2,y+232);c.moveTo(W/2-26,y+206);c.lineTo(W/2,y+232);c.lineTo(W/2+26,y+206);c.stroke();c.lineCap='butt';text(a.b||'',W/2,y+330,104,INK,{max:848})}
  else if(a.k==='chat'){const q=a.q||'?',r=a.a||'…',f1=fit(q,100,760),w1=c.measureText(q).width+112;box(W-X-w1,y,w1,194,[48,48,8,48],CARD);text(q,W-X-w1/2,y+97,f1,INK);
    const f2=fit(r,100,760),w2=c.measureText(r).width+112;box(X,y+226,w2,194,[48,48,48,8],BLUE);text(r,X+w2/2,y+323,f2,'#fff')}
  else{box(X,y,CW,350,36,CARD);text(a.t||'우리 가게',X+52,y+102,92,INK,{al:'left',max:848});const it=(a.i||[]).filter(Boolean);
    if(it.length){const n=it.length,w=(CW-72-(n-1)*14)/n,f=Math.min(...it.map(t=>fit(t,72,w-36)));it.forEach((t,i)=>{const x=X+36+i*(w+14);box(x,y+184,w,126,60,grd(x,0,x+w,0));text(t,x+w/2,y+247,f,'#fff')})}
    else for(let i=0;i<3;i++)dash(X+52+i*290.6,y+190,266.6,112,52)}
  }
  const grd=(x0,y0,x1,y1,a='#0FA958',b='#3A63E6')=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const LN=(o.lines||[]).slice(0,4),Q=LN.length>3?3/LN.length:1,HL=o.hl>=0&&o.hl<LN.length?o.hl:LN.length-1,size=(s,max)=>Math.min(s,...LN.map(t=>fit(t,s,max)));
  /* NEWS 배지와 날짜 한 줄. al: left·center */
  const badge=(y,ink,al='center',inv)=>{font(50,900,.02);const bw=c.measureText('NEWS').width+48;font(66);const dw=o.dt?c.measureText(o.dt).width+24:0,x=al==='left'?64:(W-bw-dw)/2;
    box(x,y,bw,84,18,inv?'#fff':grd(x,y,x+bw,y+84));text('NEWS',x+bw/2,y+42,50,inv?'#1C56C4':'#fff',{ls:.02});if(o.dt)text(o.dt,x+bw+24,y+42,66,ink,{al:'left',max:W-64-x-bw-24})};
  /* 그림을 줄여서 아래 자리에 */
  const small=(y,h,al='center')=>{const ah={grid:504,ask:460,list:484,change:440,chat:420}[(o.art||{}).k]||350,k=Math.min(1,h/ah),x=al==='left'?64*(1-k):W/2*(1-k);c.save();c.translate(x,y+(al==='left'?0:Math.max(0,(h-ah*k)/2)));c.scale(k,k);art(0);c.restore()};
  /* 유튜브 가로 썸네일(1280×720). 오른쪽 아래는 영상 길이가 덮으니 비워 둬요 */
  if(o.fmt==='wide'){
    if(o.skin==='won'){won(c,{o,LN,HL,W:1280,H:720,wide:true,fit,font,text,box,bgR:(y,h,x)=>c.fillRect(0,y,1280,h),fill:(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}});return}
    const VW=1280,VH=720,st=o.st||'base',news=o.news!==false,full=x=>{c.fillStyle=x;c.fillRect(0,0,VW,VH)};
    /* 배지 · 이름 · 날짜 한 줄. 넘치면 통째로 줄여요 */
    const head=(y,ink,al='left',inv)=>{const L=[];font(44);if(news)L.push(['b','NEWS',126]);if(o.name)L.push(['t',o.name,c.measureText(o.name).width]);if(news&&o.dt)L.push(['d',o.dt,c.measureText(o.dt).width]);if(!L.length)return;
      const sum=L.reduce((a,b)=>a+b[2]+22,-22),k=Math.min(1,1168/sum);c.save();c.translate(al==='left'?56:(VW-sum*k)/2,y);c.scale(k,k);let x=0;
      L.forEach(([q,t,w])=>{if(q==='b'){box(x,-30,w,60,13,inv?'#fff':grd(x,-30,x+w,30));text(t,x+w/2,0,36,inv?'#1C56C4':'#fff',{ls:.02})}else{c.globalAlpha=q==='d'?.72:1;text(t,x,0,44,ink,{al:'left',max:9999});c.globalAlpha=1}x+=w+22});c.restore()};
    /* 문장: x·y·w·h 자리에 맞춰 키우고 세로 가운데에 놓아요. on: 강조 줄 바탕을 먼저 그려요 */
    const say=(x,y,w,h,max,al,col,on,pad=0)=>{const n=LN.length,f=Math.min(size(max,w-pad*2),h/(n*1.24)),lh=f*1.24;let yy=y+(h-lh*n)/2;
      LN.forEach((t,i)=>{font(f);const tw=c.measureText(t).width,x0=al==='left'?x:x+(w-tw)/2-pad;if(i===HL&&on)on(x0,yy,tw+pad*2,lh);text(t,x0+(i===HL||al!=='left'?pad:0),yy+lh/2,f,col(i,x0,tw),{al:'left',max:9999});yy+=lh})};
    const pic=(x,y,w,h)=>{const ah={grid:504,ask:460,list:484,change:440,chat:420}[a.k]||350,k=Math.min(w/952,h/ah);c.save();c.translate(x+(w-952*k)/2-64*k,y+(h-ah*k)/2);c.scale(k,k);art(0);c.restore()};
    if(st==='white'){full('#fff');head(74,INK);c.fillStyle=grd(56,0,1224,0);c.fillRect(56,122,1168,10);say(56,150,no?1168:700,530,no?230:190,'left',(i,x,w)=>i===HL?grd(x,0,x+w,0):'#15181F');CARD='#EDF1F7';pic(790,180,434,430);return}
    if(st==='paper'){const K='#1B1B1B';full('#F4F0E6');c.fillStyle=K;c.fillRect(56,28,1168,8);head(82,K,'center');c.fillRect(56,128,1168,4);say(56,150,no?1168:700,530,no?230:180,no?'center':'left',()=>K,(x,y,w,h)=>{c.fillStyle='#8FE9BD';c.fillRect(x-10,y+h*.5,w+20,h*.42)});
      if(no)return;c.fillStyle=K;c.fillRect(778,160,4,500);pic(808,160,416,250);c.fillStyle='#C9C3B4';for(let i=0;i<6;i++)c.fillRect(808,436+i*32,i===5?190:416,13);return}
    if(st==='grad'){full(grd(0,0,VW,VH,'#0B9A55','#2B4FD8'));head(74,'#fff','left',true);say(56,136,no?1168:720,540,no?230:180,no?'center':'left',i=>i===HL?'#1C4FCB':'#fff',(x,y,w,h)=>box(x,y+3,w,h-6,22,'#fff'),26);pic(806,180,418,430);return}
    if(st==='full'){full('#10131C');head(74,'#fff','center');const fs=LN.map(t=>fit(t,300,1140)),sum=fs.reduce((p,b)=>p+b*1.14,0),k=Math.min(1,540/sum);let y=130+(550-sum*k)/2;
      LN.forEach((t,i)=>{const f=fs[i]*k,h=f*1.14;font(f);const w=c.measureText(t).width;text(t,VW/2,y+h/2,f,i===HL?grd((VW-w)/2,0,(VW+w)/2,0,'#3BE38B','#6F95FF'):'#fff',{max:9999});y+=h});return}
    if(st==='bubble'){full('#CFF5E1');head(74,INK);box(56,140,790,520,56,'#fff');c.beginPath();c.moveTo(836,330);c.lineTo(916,392);c.lineTo(836,430);c.fillStyle='#fff';c.fill();say(96,164,710,472,170,'center',i=>i===HL?'#0A8F4C':INK);
      c.save();c.translate(1060,370);c.scale(.8,.8);c.fillStyle=BLUE;c.beginPath();c.roundRect(-210,150,420,500,170);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(-110,270,220,400,34);c.fill();c.fillRect(-92,150,28,140);c.fillRect(64,150,28,140);
      c.fillStyle='#F6C9A4';c.beginPath();c.arc(0,0,150,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(0,-14,156,Math.PI*1.02,Math.PI*1.98);c.fill();c.beginPath();c.arc(-52,24,13,0,7);c.arc(52,24,13,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=10;c.lineCap='round';c.beginPath();c.arc(0,48,46,.25,Math.PI-.25);c.stroke();c.restore();return}
    if(st==='cast'){full('#0E1B3D');c.strokeStyle='rgba(110,150,255,.16)';c.lineWidth=3;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(1010,360,Math.abs(i)*130+1,420,0,0,7);c.stroke();c.beginPath();c.moveTo(0,360+i*115);c.lineTo(VW,360+i*115);c.stroke()}
      head(74,'#fff');const f=Math.min(size(no?200:150,no?1080:650),520/(LN.length*1.32)),h=f*1.3,g2=12,top=680-(h+g2)*LN.length;pic(806,150,418,430);
      LN.forEach((t,i)=>{const y=top+i*(h+g2);font(f);const w=c.measureText(t).width+96;box(-40,y,w+40,h,[0,12,12,0],i===HL?grd(0,0,w,0):'#fff');if(i!==HL){c.fillStyle=BLUE;c.fillRect(0,y,18,h)}text(t,56,y+h/2,f,i===HL?'#fff':INK,{al:'left',max:9999})});return}
    /* 줄마다 자리 폭을 채워 키워요 */
    const fill=(L,x,y,w,h,cap,al,col,on)=>{const fs=L.map(t=>fit(t,cap,w)),k=Math.min(1,h/fs.reduce((p,f)=>p+f*1.16,0));let yy=y+(h-fs.reduce((p,f)=>p+f*1.16,0)*k)/2;
      L.forEach((t,i)=>{const f=fs[i]*k,lh=f*1.16;font(f);const tw=c.measureText(t).width,x0=al==='left'?x:x+(w-tw)/2;if(on)on(i,x0,yy,tw,lh);text(t,x0,yy+lh/2,f,col(i),{al:'left',max:9999});yy+=lh})};
    /* 작은 줄이 많으면 앞에서부터 붙여 n줄로 줄여요 */
    const pack=(L,n)=>{L=[...L];while(L.length>n){let j=0;for(let i=1;i<L.length-1;i++)if((L[i]+L[i+1]).length<(L[j]+L[j+1]).length)j=i;L.splice(j,2,L[j]+' '+L[j+1])}return L},row=L=>pack(L,L.join(' ').length>20?2:1);
    const tick=(x,y,s,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-s*.5,y+s*.02);c.lineTo(x-s*.12,y+s*.38);c.lineTo(x+s*.52,y-s*.4);c.stroke();c.lineCap='butt';c.lineJoin='miter'};
    if(st==='punch'){full('#fff');head(70,INK,'center');const up=row(LN.slice(0,HL)),dn=row(LN.slice(HL+1)),uh=up.length*(up.length>1?105:124),dh=dn.length*(dn.length>1?105:124),y0=122,bh=VH-y0-uh-dh-(dn.length?24:0);
      if(up.length)fill(up,56,y0,1168,uh,108,'center',()=>INK);
      const by=y0+uh+(up.length?10:0),hh=bh-(up.length?10:0);c.fillStyle=grd(0,by,VW,by+hh);c.fillRect(0,by,VW,hh);fill([LN[HL]],56,by,1168,hh,360,'center',()=>'#fff');
      if(dn.length)fill(dn,150,by+hh+10,980,dh,108,'center',()=>INK);return}
    if(st==='warn'){const K='#15171C',Y='#FFD21F';full(Y);const tape=y=>{c.save();c.beginPath();c.rect(0,y,VW,46);c.clip();c.fillStyle=K;c.fillRect(0,y,VW,46);c.fillStyle=Y;for(let x=-60;x<VW+60;x+=92){c.beginPath();c.moveTo(x,y+46);c.lineTo(x+46,y);c.lineTo(x+92,y);c.lineTo(x+46,y+46);c.fill()}c.restore()};tape(0);tape(VH-46);
      head(98,K);
      fill(LN,56,146,820,510,230,'left',i=>i===HL?Y:K,(i,x,y,w,h)=>{if(i===HL)box(x-22,y+4,w+44,h-8,14,K)});
      /* 느낌표 세모 */
      c.fillStyle=c.strokeStyle=K;c.lineWidth=44;c.lineJoin='round';c.beginPath();c.moveTo(1092,268);c.lineTo(1190,440);c.lineTo(994,440);c.closePath();c.stroke();c.fill();c.lineJoin='miter';box(1078,296,28,92,14,Y);c.fillStyle=Y;c.beginPath();c.arc(1092,422,17,0,7);c.fill();return}
    if(st==='search'){full('#EAF7F0');head(74,INK,'center');const G='#0A9F4F',up=pack(LN.slice(0,HL),2),dn=pack(LN.slice(HL+1),2),nu=up.length,nd=dn.length,bh=176,sp=VH-130-bh-(nd?40:nu?72:0),uh=nu?sp*nu/(nu+nd):0,by=nu||nd?130+uh:290;
      if(nu)fill(up,56,130,1168,uh-22,190,'center',()=>INK);if(nd)fill(dn,150,by+bh+16,980,sp-uh-16,190,'center',()=>INK);
      box(72,by,1136,bh,88,G);box(84,by+12,1112,bh-24,76,'#fff');const f=fit(LN[HL],112,860);text(LN[HL],140,by+bh/2,f,INK,{al:'left',max:9999});font(f);const w=c.measureText(LN[HL]).width;c.fillStyle=G;c.fillRect(140+w+14,by+bh/2-f*.48,7,f*.96);
      box(1052,by+22,132,bh-44,66,G);c.strokeStyle='#fff';c.lineWidth=13;c.lineCap='round';c.beginPath();c.arc(1111,by+bh/2-8,27,0,7);c.stroke();c.beginPath();c.moveTo(1131,by+bh/2+13);c.lineTo(1150,by+bh/2+33);c.stroke();c.lineCap='butt';return}
    if(st==='check'){full('#DCE6FF');head(70,INK);box(56,122,1168,640,36,'#fff');const n=LN.length,rh=Math.min(180,540/n),f=Math.min(size(170,900),rh*.8),y0=136+(556-rh*n)/2,b=Math.min(108,rh*.66);
      LN.forEach((t,i)=>{const y=y0+rh*i,m=y+rh/2,on=i===HL;if(i){c.fillStyle='#E3E8F2';c.fillRect(100,y-2,1080,4)}
        if(on)box(100,m-b/2,b,b,24,'#D93A3A');else box(100,m-b/2,b,b,24,'#0A9F4F');
        if(on){text('!',100+b/2,m,b*.82,'#fff',{ls:0})}else tick(100+b/2,m,b*.56,'#fff',b*.13);
        text(t,100+b+38,m,f,on?'#D93A3A':INK,{al:'left',max:9999})});return}
    if(st==='phone'){full('#fff');c.fillStyle=grd(760,0,VW,VH);c.beginPath();c.moveTo(830,0);c.lineTo(VW,0);c.lineTo(VW,VH);c.lineTo(690,VH);c.fill();
      c.save();c.beginPath();c.rect(0,0,770,VH);c.clip();head(74,INK);c.restore();say(56,140,no?680:660,530,190,'left',i=>i===HL?BLUE:INK);
      c.save();c.translate(1004,392);c.rotate(.07);box(-206,-330,412,900,58,'#10131C');box(-188,-312,376,900,42,'#F1F4F9');box(-58,-296,116,26,13,'#10131C');
      box(-164,-246,72,72,36,'#C9D2E3');box(-78,-236,190,22,11,'#C9D2E3');box(-78,-200,120,18,9,'#DDE3EE');
      if(no){for(let i=0;i<3;i++){box(-164,-146+i*140,328,120,20,'#fff');box(-144,-126+i*140,80,80,14,'#C9D2E3');box(-48,-116+i*140,180,20,10,'#C9D2E3');box(-48,-80+i*140,120,18,9,'#DDE3EE')}}
      else{const u=y=>{box(-164,y,328,20,10,'#C9D2E3');box(-164,y+34,220,18,9,'#DDE3EE')};pic(-172,-146,344,250);u(134);u(210)}
      c.restore();return}
    if(st==='board'){const Y='#FFE27A';full('#8A5A34');box(26,26,VW-52,VH-52,14,'#6E4526');box(38,38,VW-76,VH-76,8,'#20352D');
      c.save();c.translate(0,10);c.beginPath();c.rect(38,38,VW-76,VH-76);c.clip();head(92,'#F4F1E6','center');c.restore();c.strokeStyle='rgba(244,241,230,.55)';c.lineWidth=4;c.setLineDash([16,12]);c.beginPath();c.moveTo(90,152);c.lineTo(1190,152);c.stroke();c.setLineDash([]);
      say(90,166,1100,490,200,'center',i=>i===HL?Y:'#F4F1E6',(x,y,w,h)=>{c.strokeStyle=Y;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(x,y+h*.97);c.quadraticCurveTo(x+w*.5,y+h*.9,x+w,y+h*.96);c.stroke();c.lineCap='butt'});return}
    if(st==='slant'){full('#fff');const one=LN.length<2,cut=one?0:HL===0?1:HL,A=pack(LN.slice(0,cut),2),B=LN.slice(cut),sp=one?150:140+Math.round(500*Math.min(.6,Math.max(.36,A.length/(A.length+B.length)*.9)));
      c.fillStyle='#10131C';c.beginPath();c.moveTo(0,sp+46);c.lineTo(VW,sp-46);c.lineTo(VW,VH);c.lineTo(0,VH);c.fill();c.strokeStyle='#FF4B3E';c.lineWidth=16;c.beginPath();c.moveTo(-10,sp+46);c.lineTo(VW+10,sp-46);c.stroke();
      head(66,INK);if(A.length)fill(A,56,108,1168,sp-108-50,200,'left',i=>i===HL?'#E0362A':INK);
      fill(B,56,sp+56,1060,VH-sp-56-28,260,'left',i=>i+cut===HL?'#FFD84A':'#fff');return}
    full(INK);c.fillStyle='#E7FBF3';c.fillRect(0,0,VW,124);const g=c.createLinearGradient(0,0,VW,0);['#CBFC7F','#77FBAF','#56E0FD','#4A76F1'].forEach((x,i)=>g.addColorStop(i/3,x));c.fillStyle=g;c.fillRect(0,124,VW,12);head(62,INK);
    say(56,156,no?1168:720,530,no?230:176,no?'center':'left',()=>'#fff',(x,y,w,h)=>box(x,y+3,w,h-6,20,BLUE),24);pic(806,190,418,430);return}
  if(o.skin==='won'){won(c,{o,LN,HL,W,H,fit,font,text,box,bgR,fill:(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}});return}
  if(o.st==='white'){
    c.fillStyle='#fff';bgR(0,H);badge(185,INK,'left');text(o.name||'',64,335,84,INK,{al:'left'});c.fillStyle=grd(64,0,1016,0);c.fillRect(64,410,952,14);
    const f=size((no?300:196)*Q,952),h=f*1.2;let y=no?1080-h*LN.length/2:500;LN.forEach((t,i)=>{font(f);const w=c.measureText(t).width;text(t,64,y+h/2,f,i===HL?grd(64,0,64+w,0):'#15181F',{al:'left'});y+=h});
    CARD='#EDF1F7';small(y+60,Math.min(504,1720-y-60),'left');return}
  if(o.st==='paper'){
    c.fillStyle='#F4F0E6';bgR(0,H);const K='#1B1B1B';c.fillStyle=K;c.fillRect(64,170,952,12);text(o.name||'',W/2,252,104,K);c.fillRect(64,328,952,5);badge(352,K);c.fillRect(64,456,952,5);
    const f=size((no?300:180)*Q,940),h=f*1.2;let y=no?1100-h*LN.length/2:500;LN.forEach((t,i)=>{font(f);const w=c.measureText(t).width;if(i===HL){c.fillStyle='#8FE9BD';c.fillRect((W-w)/2-20,y+h*.5,w+40,h*.42)}text(t,W/2,y+h/2,f,K);y+=h});
    if(no)return;y+=36;c.fillStyle=K;c.fillRect(64,y,952,5);y+=40;const bh=Math.min(440,1740-y);CARD='#fff';c.save();c.translate(64,y);const k=.62,ah=(o.art||{}).k==='grid'?504:460;c.scale(k,k);c.translate(-64,Math.max(0,(bh/k-ah)/2));art(0);c.restore();
    c.fillStyle='#C9C3B4';for(let i=0;i*44<bh-20;i++)c.fillRect(694,y+8+i*44,i%5===4?190:322,16);return}
  if(o.st==='grad'){
    c.fillStyle=grd(0,0,W,H,'#0B9A55','#2B4FD8');bgR(0,H);badge(185,'#fff','center',true);text(o.name||'',W/2,335,92,'#fff');
    const f=size((no?280:180)*Q,880),h=f*1.32;let y=no?1070-h*LN.length/2:470;LN.forEach((t,i)=>{if(i===HL){font(f);const w=c.measureText(t).width+72;box((W-w)/2,y+4,w,h-8,30,'#fff')}text(t,W/2,y+h/2,f,i===HL?'#1C4FCB':'#fff');y+=h});
    small(y+60,Math.min(504,1720-y-60));return}
  if(o.st==='full'){
    c.fillStyle='#10131C';bgR(0,H);badge(185,'#fff');text(o.name||'',W/2,335,80,'#fff');
    const fs=LN.map(t=>Math.min(360,fit(t,360,952))),sum=fs.reduce((a,b)=>a+b*1.14,0),k=Math.min(1,1290/sum);let y=430+(1290-sum*k)/2;
    LN.forEach((t,i)=>{const f=fs[i]*k,h=f*1.14;font(f);const w=c.measureText(t).width;text(t,W/2,y+h/2,f,i===HL?grd((W-w)/2,0,(W+w)/2,0,'#3BE38B','#6F95FF'):'#fff');y+=h});return}
  if(o.st==='bubble'){
    c.fillStyle='#CFF5E1';bgR(0,H);badge(185,INK);text(o.name||'',W/2,335,88,INK);
    const f=size(170*Q,836),h=f*1.24,bh=h*LN.length+110;box(64,440,952,bh,64,'#fff');c.beginPath();c.moveTo(430,440+bh-4);c.lineTo(540,440+bh+104);c.lineTo(600,440+bh-4);c.fillStyle='#fff';c.fill();
    let y=495;LN.forEach((t,i)=>{text(t,W/2,y+h/2,f,i===HL?'#0A8F4C':INK);y+=h});
    /* 앞치마를 두른 사장님 */
    const cy=440+bh+290;c.fillStyle=BLUE;c.beginPath();c.roundRect(W/2-300,cy+150,600,900,230);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(W/2-150,cy+300,300,800,40);c.fill();c.fillRect(W/2-120,cy+150,34,170);c.fillRect(W/2+86,cy+150,34,170);
    c.fillStyle='#F6C9A4';c.beginPath();c.arc(W/2,cy,150,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(W/2,cy-14,156,Math.PI*1.02,Math.PI*1.98);c.fill();
    c.beginPath();c.arc(W/2-52,cy+24,13,0,7);c.arc(W/2+52,cy+24,13,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=10;c.lineCap='round';c.beginPath();c.arc(W/2,cy+48,46,.25,Math.PI-.25);c.stroke();c.lineCap='butt';return}
  if(o.st==='cast'){
    c.fillStyle='#0E1B3D';bgR(0,H);c.strokeStyle='rgba(110,150,255,.16)';c.lineWidth=4;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(W/2,760,Math.abs(i)*190+1,620,0,0,7);c.stroke();c.beginPath();c.moveTo(0,760+i*170);c.lineTo(W,760+i*170);c.stroke()}
    badge(185,'#fff');text(o.name||'',W/2,335,88,'#fff');
    const f=size((no?260:164)*Q,860),h=f*1.3,g2=14,top=(no?1090+(h+g2)*LN.length/2:1730)-(h+g2)*LN.length;small(420,top-470);
    LN.forEach((t,i)=>{const y=top+i*(h+g2);font(f);const w=c.measureText(t).width+110;box(-200,y,Math.min(W,w+36)+200,h,[0,14,14,0],i===HL?grd(0,0,w,0):'#fff');if(i!==HL){c.fillStyle=BLUE;c.fillRect(o.fmt==='card'?-108:o.fmt==='reel'?-60:0,y,24,h)}text(t,64,y+h/2,f,i===HL?'#fff':INK,{al:'left'})});return}
  c.fillStyle=INK;bgR(0,H);c.fillStyle='#E7FBF3';bgR(0,430);
  let g=c.createLinearGradient(0,0,W,0);['#CBFC7F','#77FBAF','#56E0FD','#4A76F1'].forEach((x,i)=>g.addColorStop(i/3,x));c.fillStyle=g;bgR(430,22);
  /* 배지 · 날짜 · 브랜드 */
  font(50,900,.02);const bw=c.measureText('NEWS').width+48;font(72);const dw=o.dt?c.measureText(o.dt).width+24:0,x0=(W-bw-dw)/2;
  g=c.createLinearGradient(x0,185,x0+bw,269);g.addColorStop(0,'#0FA958');g.addColorStop(1,'#4A76F1');box(x0,185,bw,84,18,g);
  text('NEWS',x0+bw/2,227,50,'#fff',{ls:.02});if(o.dt)text(o.dt,x0+bw+24,227,72,INK,{al:'left'});
  text(o.name||'',W/2,339,96,INK,{max:984});
  /* 문장 */
  const L=LN,fs=size((no?260:156)*Q,892),hl=o.hl>=0&&o.hl<L.length?o.hl:L.length-1;const rh=no?fs*1.23:192*Q;let y=no?1090-rh*L.length/2:548;
  L.forEach((t,i)=>{if(i===hl){font(fs);const w=c.measureText(t).width+60;box((W-w)/2,y,w,rh,22,BLUE)}text(t,W/2,y+rh/2,fs,'#fff');y+=rh});
  art(y+96);
}
/* 천원아파트: 노랑·검정. 세로는 y 150~1770 안쪽에만 글을 놓아요 */
function won(c,{o,LN,HL,W,H,wide,fit,font,text,box,bgR,fill}){
  const Y='#FFD400',K='#17191C',st=wst(o.st),a=o.art||{},M=wide?56:64,CW=W-M*2,top=wide?40:170,bot=wide?H-40:1740,n=LN.length;
  const bg=(col,y=0,h=H)=>{c.fillStyle=col;bgR(y,h)};
  /* 단지 이름이나 바뀐 값 한 줄 */
  const label=a.off?'':a.k==='change'&&a.a&&a.b?`${a.a} → ${a.b}`:(a.t||'').trim();
  const head=(ink,pb,pi)=>{const f=wide?46:62,h=f*1.6;font(f);const w=c.measureText('천원아파트').width+f*.9;box(M,top,w,h,10,pb);text('천원아파트',M+w/2,top+h/2,f,pi);if(o.dt)text(o.dt,W-M,top+h/2,wide?34:46,ink,{al:'right',w:700,max:CW-w-30});return top+h};
  /* 줄마다 폭을 채워 키워요 */
  const say=(x,y,w,h,col,o2={})=>{const cap=o2.cap||(wide?200:300),lh=1.16,fs=LN.map(t=>fit(t,cap,w-(o2.pad||0)*2)),sum=fs.reduce((p,f)=>p+f*lh,0),k=Math.min(1,h/sum);let yy=y+(h-sum*k)/2;
    LN.forEach((t,i)=>{const f=fs[i]*k,hh=f*lh;font(f);const tw=c.measureText(t).width,al=o2.al||'left',x0=al==='left'?x:x+(w-tw)/2;if(i===HL&&o2.on)o2.on(x0,yy,tw,hh);text(t,x0,yy+hh/2,f,col(i),{al:'left',max:9999});yy+=hh})};
  /* 아파트 한 동: 창문 몇 칸에 불이 켜져요 */
  const tower=(x,y,w,h,col,off,lit,cols,seed)=>{fill(x,y,w,h,col);const g=w/(cols*1.7+.7),ww=g,wh=g*1.05;let r=0;for(let yy=y+g;yy+wh<y+h;yy+=wh+g*.75,r++)for(let i=0;i<cols;i++)fill(x+g*.7+i*g*1.7,yy,ww,wh,(r*7+i*5+seed)%6===0?lit:off)};
  if(st==='base'){bg(Y);const y0=head(K,K,Y),gy=wide?H-150:1330;
    if(wide){tower(850,250,170,H-250,K,'#3a3d42',Y,4,1);tower(1040,130,184,H-130,K,'#3a3d42',Y,4,3)}
    else{tower(-140,1500,300,620,K,'#3a3d42',Y,4,2);tower(190,1390,300,730,K,'#3a3d42',Y,4,1);tower(520,1300,300,820,K,'#3a3d42',Y,4,3);tower(850,1450,370,670,K,'#3a3d42',Y,5,5)}
    const lf=wide?46:72,ly=y0+(wide?46:90);if(label)text(label,M,ly,lf,K,{al:'left',w:800,max:wide?760:CW});
    say(M,ly+lf*.7,wide?760:CW,(wide?H-40:1250)-ly-lf*.7,i=>i===HL?Y:K,{on:(x,y,w,h)=>fill(x-18,y+h*.03,w+36,h*.94,K)});return}
  if(st==='white'){bg(K);const y0=head('#fff',Y,K);
    /* 끈이 달린 가격표 */
    const x=wide?M+110:M,y=y0+(wide?36:250),w=wide?CW-110:CW,h=(wide?H-36:1700)-y,cut=wide?120:190;
    c.fillStyle=Y;c.beginPath();if(wide){c.moveTo(x+cut,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x+cut,y+h);c.lineTo(x,y+h-cut);c.lineTo(x,y+cut)}else{c.moveTo(x+cut,y);c.lineTo(x+w-cut,y);c.lineTo(x+w,y+cut);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.lineTo(x,y+cut)}c.closePath();c.fill();
    const hx=wide?x+62:W/2,hy=wide?y+h/2:y+105;c.strokeStyle='#fff';c.lineWidth=wide?9:13;c.beginPath();if(wide){c.moveTo(hx,hy);c.quadraticCurveTo(M-10,hy-60,-20,hy-170)}else{c.moveTo(hx,hy);c.quadraticCurveTo(W/2+30,y-60,W/2+150,y0+20)}c.stroke();
    c.fillStyle=K;c.beginPath();c.arc(hx,hy,wide?26:44,0,7);c.fill();
    const ix=wide?x+cut+20:x+56,iw=wide?w-cut-70:w-112,lf=wide?48:78,iy=wide?y+34:y+210;if(label){text(label,wide?ix:W/2,iy+lf*.6,lf,K,{al:wide?'left':'center',w:800,max:iw});fill(ix,iy+lf*1.35,iw,wide?6:9,K)}
    const sy=iy+(label?lf*1.6:0);say(ix,sy,iw,y+h-(wide?24:50)-sy,i=>i===HL?Y:K,{al:wide?'left':'center',pad:18,on:(x,y,w,h)=>fill(x-18,y+h*.03,w+36,h*.94,K)});return}
  if(st==='full'){
    /* 위는 검정에 흰 글자, 아래는 노랑에 강조 줄부터. 읽는 순서는 그대로예요 */
    const cut=n>1?Math.max(1,HL):0,hi=LN.slice(cut),rest=LN.slice(0,cut),sp=wide?(rest.length?390:0):rest.length?1010:0;bg(K);bg(Y,sp,H-sp);const y0=rest.length?head('#fff',Y,K):head(K,K,Y);
    const lines=(L,y,h,col,cap)=>{const fs=L.map(t=>fit(t,cap,CW)),sum=fs.reduce((p,f)=>p+f*1.14,0),k=Math.min(1,h/sum);let yy=y+(h-sum*k)/2;L.forEach((t,i)=>{const f=fs[i]*k;text(t,M,yy+f*.57,f,col,{al:'left',max:9999});yy+=f*1.14})};
    if(rest.length)lines(rest,y0+(wide?14:40),sp-y0-(wide?28:80),'#fff',wide?170:300);
    const lf=wide?46:78,by=Math.max(sp,rest.length?0:y0);if(label)text(label,M,by+(wide?50:110),lf,K,{al:'left',w:800,max:CW});
    const t0=by+(label?(wide?80:170):30);lines(hi,t0,(wide?bot:1700)-t0,K,wide?240:420);return}
  /* 아파트: 흰 바탕, 오른쪽에 한 동 */
  bg('#fff');const tw=wide?300:330,tx=W-tw-(wide?0:0);c.fillStyle=Y;c.fillRect(tx-(wide?50:60),0,tw+400,H+400);if(!wide)c.fillRect(tx-60,-300,tw+400,400);
  tower(tx,wide?150:330,tw+(wide?0:200),H,K,'#3a3d42',Y,wide?5:6,2);
  const y0=(()=>{const f=wide?46:62,h=f*1.6;font(f);const w=c.measureText('천원아파트').width+f*.9;box(M,top,w,h,10,K);text('천원아파트',M+w/2,top+h/2,f,Y);if(o.dt)text(o.dt,M,top+h+(wide?36:56),wide?32:44,'#5A6068',{al:'left',w:700,max:tx-M-90});return top+h+(wide?60:100)})();
  const rw=tx-(wide?50:60)-M-(wide?30:34),lf=wide?46:70;if(label)text(label,M,y0+lf*.9,lf,K,{al:'left',w:800,max:rw});const sy=y0+(label?lf*1.7:20);
  say(M,sy,rw,(wide?bot:1650)-sy,i=>K,{on:(x,y,w,h)=>fill(x-8,y+h*.56,w+16,h*.36,Y)});
}
const ready=()=>Promise.all([document.fonts.load("900 100px Pretendard",'가A'),document.fonts.load("700 60px Pretendard",'가A')]).catch(()=>{});
const S=(x,n)=>String(x??'').replace(/[{}<>\n]/g,'').trim().slice(0,n);
/* 틀 고르기 줄: el 안에 틀마다 작은 그림을 넣어요 */
function styles(el,o,attr,off){const L=stsOf(o),now=L.some(x=>x[0]===o.st)||o.skin==='won'?o.st||'base':'base';const cur=o.skin==='won'?wst(now):now;if(el.childElementCount!==L.length||el.dataset.sk!==(o.skin||''))el.dataset.sk=o.skin||'',el.innerHTML=L.map(([k,n])=>`<button type="button" ${attr} data-st="${k}" aria-label="${n}" title="${n}"><canvas></canvas></button>`).join('');
  [...el.children].forEach((b,i)=>{b.disabled=!!off;b.setAttribute('aria-pressed',L[i][0]===cur);draw(b.firstChild,{...o,st:L[i][0]})})}
/* 문장 밑 그림에 들어가는 글 칸. [이름, 자리, 비었을 때 그려지는 글] */
const FLD={grid:[['가운데 글','v','?']],ask:[['제목','t'],['큰 글','v','?']],list:[['첫째 줄','t'],['둘째 줄',0],['셋째 줄',1]],change:[['바뀌기 전','a'],['바뀐 뒤','b']],chat:[['묻는 말','q','?'],['답하는 말','a','…']],fill:[['제목','t','우리 가게'],['첫째 칸',0],['둘째 칸',1],['셋째 칸',2]]};
const fldOf=o=>{const k=(o.art||{}).k;if(o.skin==='won')return k==='change'?FLD.change:[['문장 위 글','t']];return o.st==='full'||o.st==='bubble'||(o.fmt==='wide'&&o.st!=='phone'&&WIDE.some(x=>x[0]===o.st))?[]:FLD[k]||FLD.fill};
function fields(el,o,off){const a=o.art||{},L=fldOf(o);el.hidden=!L.length;
  const nm=o.skin==='won'?'문장 위 글':'박스';
  el.innerHTML=`<label><input type="checkbox" data-af="off"${a.off?'':' checked'}${off?' disabled':''}>${nm}</label>`+(a.off?'':L.map(([n,k])=>`<input type="text" maxlength="20" data-af="${k}" aria-label="${n}" placeholder="${n}"${off?' disabled':''}>`).join(''));
  el.querySelectorAll('[type=text]').forEach((x,i)=>{const [,k,d]=L[i];x.value=(typeof k==='number'?(a.i||[])[k]||'':a[k]||(o.skin==='won'?'':d)||'').trim()})}
/* 칸에서 고친 글을 t에 넣어요. 지운 칸은 빈칸 하나로 둬서 기본 글이 다시 나오지 않게 해요 */
function setArt(t,x){const k=x.dataset.af,v=x.value.trim(),a=t.art=t.art||{k:'empty'};if(k==='off')a.off=!x.checked;else if(/^\d$/.test(k)){const i=[0,1,2].map(n=>(a.i||[])[n]||'');i[+k]=v;a.i=i}else a[k]=v||' '}
window.THUMB={draw,ready,STS,styles,fields,setArt,
  /* 후보마다 다른 틀로: 영상마다 시작하는 틀이 달라요. 가로는 가로 전용 틀도 섞어요 */
  vary(l,id,o={}){const wd=o.fmt==='wide'&&o.skin!=='won',T=wd?[...STS,...WIDE]:STS,k=wd?5:2;let n=0;for(const x of String(id||''))n=(n*31+x.charCodeAt(0))>>>0;l.forEach((t,i)=>{t.st=T[(n+i*k)%T.length][0]});return l},
  async jpg(o,fmt){await ready();const cv=document.createElement('canvas');draw(cv,{...o,fmt});return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no({message:'이미지를 만들지 못했어요'}),'image/jpeg',.93))},
  async blob(o){await ready();const cv=document.createElement('canvas');draw(cv,o);return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no({message:'썸네일 그림을 만들지 못했어요'}),'image/png'))},
  /* AI가 준 값을 그릴 수 있는 모양으로 정리해요 */
  safe(t){const lines=(Array.isArray(t&&t.lines)?t.lines:[]).map(x=>S(x,14)).filter(Boolean).slice(0,3);if(!lines.length)return null;const a=t.art||{},k=ARTS.includes(a.k)?a.k:'empty';
    return {lines,...(STS.some(x=>x[0]===t.st)?{st:t.st}:{}),hl:Number.isInteger(t.hl)&&t.hl>=0&&t.hl<lines.length?t.hl:lines.length-1,art:{k,t:S(a.t,12),v:S(a.v,8),a:S(a.a,14),b:S(a.b,14),q:S(a.q,12),...(k==='fill'?{i:(Array.isArray(a.i)?a.i:[]).map(x=>S(x,8)).filter(Boolean).slice(0,3)}:{})}}},
  /* 문장 칸에서 고친 글을 넣어요. 비었으면 그대로 두고 false */
  edit(t,v){const l=String(v).split('\n').map(x=>x.trim()).filter(Boolean).slice(0,4);if(!l.length)return false;const last=t.hl>=t.lines.length-1;t.lines=l;t.hl=last?l.length-1:Math.min(t.hl,l.length-1);return true},
  /* AI를 못 쓸 때: 제목을 세 줄로 나눠요 */
  title(s){const w=String(s||'').replace(/[{}]/g,'').trim().split(/\s+/),n=Math.min(3,w.length),L=[];let left=w.join(' ').length;
    for(let i=0;i<n;i++){let l=w.shift()||'';const goal=left/(n-i);while(w.length>n-i-1&&(i===n-1||(l+' '+w[0]).length<=goal+1))l+=' '+w.shift();L.push(l);left-=l.length+1}
    return {lines:L.filter(Boolean),hl:n-1,art:{k:'empty',t:'우리 가게'}}}};
})();
