/* 카드뉴스 편집기: 영상 장면으로 카드 초안을 만들고 디자인 → 문구 → 캡션 → 해시태그를 다듬어 인스타에 올려요.
   카드는 P.card 에 저장돼요 (드라이브에 같이). 올리기만 지오래빗 서버를 거쳐요 (YTUP.sendCards).
   P.card = {look, acc, l:[{id,k:'cover'|'body'|'end',lay,chip,d,q,t,it,x,img:{k}}], cap, tags} · 강조는 {중괄호} */
(()=>{
const W=1080,H=1350,M=84,FF="Pretendard,'Noto Sans KR',sans-serif",MAX=10;
const LOOKS=[['mint','연두'],['cream','미색'],['block','초록 번갈아'],['dark','어둡게']];
const LAYS=[['text','글'],['day','날짜'],['list','목록'],['search','검색창'],['photo','사진']];
/* 카드마다 쓰는 칸 */
const FIELDS={text:['t','x'],day:['d','t','x'],list:['t','it','x'],search:['q','t','x'],photo:['t','x']};
const LAB={chip:'작은 머리말',d:'날짜',q:'검색어',t:'제목',it:'목록 (한 줄에 하나)',x:'글'};
const HEX=/^#[0-9a-f]{6}$/i;
function pal(c,i,n){
  const A=HEX.test(c.acc||'')?c.acc:'',g=A||'#03C75A';
  if(c.look==='cream')return {bg:'#FAF7EF',ink:'#17211B',sub:'#3D4A42',acc:A||'#02994A',fill:g,box:'#FFFFFF',line:'#E5DFCF'};
  if(c.look==='dark')return {bg:'#11151C',ink:'#FFFFFF',sub:'#C6CDD8',acc:A||'#4FDB8B',fill:g,box:'#222936',line:'#323B4B',onbox:'#FFFFFF'};
  if(c.look==='block'){if(i===0||i===n-1)return {bg:g,ink:'#FFFFFF',sub:'#FFFFFF',acc:'#0B3B22',fill:'#0B3B22',box:'#FFFFFF',line:'#FFFFFF',onbox:'#10261A'};
    return i%2?{bg:'#FFFFFF',ink:'#10261A',sub:'#3B4C42',acc:A||'#02994A',fill:g,box:'#EEF6F1',line:'#DCE8E1'}:{bg:'#0B3B22',ink:'#FFFFFF',sub:'#D3E4DA',acc:A||'#5BE08F',fill:g,box:'#154E31',line:'#1F6340',onbox:'#FFFFFF'}}
  return {bg:'#EAF7EF',ink:'#14231A',sub:'#33453A',acc:A||'#02914A',fill:g,box:'#FFFFFF',line:'#CFE8D9'}}
/* ---------- 그리기 ---------- */
function draw(cv,c,i,o){
  cv.width=W;cv.height=H;const g=cv.getContext('2d'),n=c.l.length,d=c.l[i],p=pal(c,i,n),cw=W-M*2,on=p.onbox||p.ink;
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
  const cover=d.k==='cover',end=d.k==='end',al=end?'c':'',X0=end?W/2:M,lay=end?'text':d.lay||'text',im=lay==='photo'&&o.img&&o.img(d);
  /* 머리줄 */
  font(36,700);g.fillStyle=p.ink;if(o.name)g.fillText(o.name,M,118);if(o.dt){g.textAlign='right';g.fillText(o.dt,W-M,118);g.textAlign='left'}
  const top=170,bot=H-120,room=bot-top;
  /* 위에서 아래로 쌓을 덩어리. f: 넘칠 때 줄이는 비율 */
  const stack=f=>{const B=[],add=(h,fn,gap=0)=>{if(B.length)B.push({h:gap*f});B.push({h,fn})};
    const txt=(t,s,w,lh,col,gap,max=cw)=>{s*=f;const L=lines(t,s,w,max);if(L.length)add(L.length*s*lh,y=>put(L,X0,y,s,w,lh,col,p.acc,al),gap)};
    if(cover&&d.chip){font(36*f,800);const w=g.measureText(d.chip).width+56*f,h=68*f;add(h,y=>{box(M,y,w,h,h/2,p.fill);font(36*f,800);g.fillStyle='#fff';g.fillText(d.chip,M+28*f,y+h/2+36*f*.355)})}
    if(lay==='day'){const s0=210*f;font(s0,900);const t=String(d.d||''),s=Math.min(s0,s0*(cw-96)/Math.max(1,g.measureText(t).width)),sub=lines(d.t,60*f,800,cw-96),h=56*f+s*1.12+(sub.length?24*f+sub.length*60*f*1.35:0)+60*f;
      add(h,y=>{box(M,y,cw,h,44,p.box);font(s,900);g.fillStyle=c.look==='block'&&cover?p.bg:p.acc;g.textAlign='center';g.fillText(t,W/2,y+56*f+s*.56+s*.355);g.textAlign='left';put(sub,W/2,y+56*f+s*1.12+24*f,60*f,800,1.35,on,c.look==='block'&&cover?p.bg:p.acc,'c')},30)}
    else{if(lay==='search'){const s=56*f,h=132*f;font(s,700);let q=String(d.q||'');while(q.length>1&&g.measureText(q).width>cw-190*f)q=q.slice(0,-1);
        add(h,y=>{box(M,y,cw,h,34*f,p.box);g.lineWidth=7*f;g.strokeStyle=p.fill;g.stroke();font(s,700);g.fillStyle=on;g.fillText(q,M+44*f,y+h/2+s*.355);
          const cx=W-M-78*f,cy=y+h/2-5*f,r=21*f;g.lineWidth=8*f;g.lineCap='round';g.beginPath();g.arc(cx,cy,r,0,7);g.moveTo(cx+r*.72,cy+r*.72);g.lineTo(cx+r*1.6,cy+r*1.6);g.stroke()},30)}
      txt(d.t,end?124:cover?(im||lay==='search'?104:132):88,900,1.2,p.ink,cover?48:lay==='search'?56:0)}
    if(lay==='list'){const it=String(d.it||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,7);it.forEach((t,k)=>{const s=50*f,L=lines(t,s,750,cw-176*f),h=Math.max(112*f,L.length*s*1.32+52*f);
        add(h,y=>{box(M,y,cw,h,30*f,p.box);const r=27*f,cx=M+62*f,cy=y+h/2;g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=p.fill;g.fill();g.lineWidth=6.5*f;g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';g.beginPath();g.moveTo(cx-r*.42,cy+r*.03);g.lineTo(cx-r*.1,cy+r*.35);g.lineTo(cx+r*.45,cy-r*.3);g.stroke();
          put(L,M+116*f,y+(h-L.length*s*1.32)/2,s,750,1.32,on,cover&&c.look==='block'?p.bg:p.acc)},k?20:44)})}
    const xs=d.x&&(cover?48:50);if(xs&&lay!=='photo')txt(d.x,xs,550,1.5,p.sub,end?36:44);
    if(lay==='photo'){if(d.x)txt(d.x,46,550,1.48,p.sub,30);
      const used=B.reduce((a,b)=>a+b.h,0),left=room-used-44*f;
      if(left<330)return null;
      if(im){const k=Math.min(cw/im.width,left/im.height),w=im.width*k,h=im.height*k;add(h,y=>{g.save();g.beginPath();g.roundRect((W-w)/2,y,w,h,28);g.clip();g.drawImage(im,(W-w)/2,y,w,h);g.restore()},44)}
      else add(Math.min(left,560),y=>{const h=Math.min(left,560);box(M,y,cw,h,28,p.box);font(44,700);g.fillStyle=p.sub;g.textAlign='center';g.fillText('사진',W/2,y+h/2+16);g.textAlign='left'},44)}
    return B};
  let B=null;for(let f=1;f>=.45;f-=.05){const b=stack(f);if(b){B=b;if(b.reduce((a,x)=>a+x.h,0)<=room)break}}
  if(B){const h=B.reduce((a,x)=>a+x.h,0);let y=top+Math.max(0,(room-h)*(end?.46:cover?.42:.36));for(const b of B){if(b.fn)b.fn(y);y+=b.h}}
  if(!cover&&!end){font(34,700);g.globalAlpha=.55;g.fillStyle=p.ink;g.textAlign='right';g.fillText(`${i+1} / ${n}`,W-M,H-62);g.textAlign='left';g.globalAlpha=1}
}
const fonts=()=>Promise.all([550,700,750,800,900].map(w=>document.fonts.load(`${w} 60px Pretendard`,'가A1'))).catch(()=>{});
/* ---------- 장면 → 카드 초안 ---------- */
const flat=t=>String(t||'').replace(/\*\*/g,'').trim(),bare=t=>flat(t).replace(/[{}]/g,'');
function fromScene(s){
  const f=s.f||{},say=String(s.narration||'').replace(/\s+/g,' ').trim(),c={id:X.uid(),k:'body',lay:'text',t:'',x:say},tp=s.tpl;
  const it=String(f.items||'').split('\n').map(x=>flat(x)).filter(Boolean);
  c.t=flat(tp==='warn'?f.text:tp==='strike'?f.after:f.headline||f.title||f.q||f.text||f.label||f.name||'')||say.split(/(?<=[.?!])\s/)[0].slice(0,40);
  if(tp==='cal'){const [d,...w]=bare(it[0]).split('|').map(x=>x.trim()),m=bare(f.month);if(m&&/^\d+$/.test(d))Object.assign(c,{lay:'day',d:`${m} ${d}일`,t:w[0]||c.t})}
  else if(tp==='search'&&f.query)Object.assign(c,{lay:'search',q:bare(f.query),t:f.title?c.t:bare(it[0])||c.t});
  else if(['check','iconrow','flow','steps','words','blocks','rank','memo','funnel'].includes(tp)&&it.length>1&&it.length<8)Object.assign(c,{lay:'list',it:it.map(x=>x.split('|').map(y=>y.trim()).filter(Boolean).slice(tp==='iconrow'?-1:0).join(' · ')).join('\n')});
  if(s.img&&s.img.k&&c.lay==='text'){c.lay='photo';c.img={k:s.img.k}}
  return c}
function splitCap(t){const tags=[],cap=String(t||'').replace(/\r/g,'').split('\n').filter(l=>{if(!/^\s*(#[^\s#]+\s*)+$/.test(l))return true;tags.push(...l.match(/#[^\s#]+/g));return false}).join('\n').replace(/\n{3,}/g,'\n\n').trim();return {cap,tags:[...new Set(tags)].slice(0,5).join(' ')}}
function make(){
  const P=X.P(),S=P.scenes.filter(s=>String(s.narration||'').trim()),h=P.ytTh&&(P.ytTh.list||[])[P.ytTh.sel];
  let l=S.slice(/뉴스/.test((S[0]||{}).narration||'')?1:0,S.length>2?-1:undefined).map(fromScene);
  /* 10장까지: 넘치면 빼지 않고 짧은 이웃 글 카드끼리 합쳐요. 날짜·목록·사진은 되도록 따로 둬요 */
  while(l.length>MAX-2){let m=0,best=1e9;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],z=a.x.length+b.x.length+[a,b].reduce((q,c)=>q+({day:1e5,photo:1e4,list:1e3,search:1e3}[c.lay]||0),0);if(z<best){best=z;m=i}}
    const a=l[m],b=l[m+1],k=a.lay==='text'&&b.lay!=='text'?b:a;l.splice(m,2,{...k,x:a.x+'\n'+b.x})}
  return {look:'mint',acc:'',l:[{id:X.uid(),k:'cover',lay:'text',chip:'',t:h?h.lines.map((t,i)=>i===h.hl?`{${t}}`:t).join('\n'):P.title||'',x:''},...l,{id:X.uid(),k:'end',lay:'text',t:'사장님 최고!',x:'지오래빗 플레이스 마케팅'}],...splitCap(P.igCap||P.ytCap)}}
/* ---------- 화면 ---------- */
let X=null,el=null,sel=0,busy='',P0=null,IMG={},say='',bad=false,tm=0;
const $=q=>el.querySelector(q),C=()=>P0.card,esc=t=>X.esc(String(t??''));
const opt=()=>({...X.news(),img:c=>c.img&&IMG[c.img.k]});
async function imgs(){for(const c of C().l){const k=c.img&&c.img.k;if(k&&!IMG[k]){const b=await X.blob(k);if(b)try{IMG[k]=await createImageBitmap(b)}catch{}}}}
function big(){draw($('#cdBig'),C(),sel,opt())}
function thumb(i){const v=$(`[data-cd="${i}"] canvas`);if(!v)return;const t=document.createElement('canvas');draw(t,C(),i,opt());v.width=270;v.height=338;const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(t,0,0,270,338)}
function strip(){$('#cdL').innerHTML=C().l.map((c,i)=>`<button type="button" data-cd="${i}" aria-label="${i+1}번 카드" aria-pressed="${i===sel}"><canvas width="270" height="338"></canvas></button>`).join('');C().l.forEach((c,i)=>thumb(i))}
function pics(){big();clearTimeout(tm);tm=setTimeout(()=>{if(!el.hidden)C().l.forEach((c,i)=>thumb(i))},150)}
const nTag=()=>(C().tags.match(/#[^\s#]+/g)||[]).length;
function side(){
  const c=C(),d=c.l[sel],n=c.l.length,body=d.k==='body',lay=d.k==='end'?'text':d.lay,ins=X.insta(),dis=busy?' disabled':'',link=(P0.ig||{}).carousel;
  const fl=[...(d.k==='cover'?['chip']:[]),...FIELDS[lay]];
  $('#cdS').innerHTML=`<section><h2>디자인</h2><div class="cdch" role="group" aria-label="모양">${LOOKS.map(([k,t])=>`<button type="button" class="btn sm" data-look="${k}" aria-pressed="${c.look===k}">${t}</button>`).join('')}</div>
   <div class="cdch"><label class="btn sm cdcol">강조색 <input type="color" data-acc value="${HEX.test(c.acc||'')?c.acc:'#03c75a'}"></label>${c.acc?'<button type="button" class="btn sm" data-do="acc0">기본색</button>':''}</div></section>
  <section><h2>문구 · ${sel+1}번 카드</h2>${d.k==='end'?'':`<div class="cdch" role="group" aria-label="카드 종류">${LAYS.map(([k,t])=>`<button type="button" class="btn sm" data-lay="${k}" aria-pressed="${lay===k}">${t}</button>`).join('')}</div>`}
   ${fl.map(k=>`<label class="f" for="cdf-${k}">${LAB[k]}${k==='t'?' · 강조는 {중괄호}':''}</label>${['t','x','it'].includes(k)?`<textarea id="cdf-${k}" data-cf="${k}" rows="${k==='t'?3:k==='it'?5:4}">${esc(d[k])}</textarea>`:`<input type="text" id="cdf-${k}" data-cf="${k}" value="${esc(d[k])}">`}`).join('')}
   ${lay==='photo'?`<label class="btn sm cdcol" style="margin-top:8px">${d.img?'사진 바꾸기':'사진 올리기'}<input type="file" accept="image/*" data-pic hidden></label>`:''}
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
const text=()=>C().l.map((c,i)=>`${i+1}. ${[c.chip,c.d,c.q&&'검색어: '+c.q,c.t,c.it,c.x].filter(Boolean).map(bare).join(' / ')}`).join('\n');
async function work(k,fn){if(busy)return;const p=P0;busy=k;msg('');redo();try{await fn(p)}catch(e){if(P0===p)msg(e&&e.message||'다시 눌러 주세요',true);else X.toast(e&&e.message||'카드뉴스를 마치지 못했어요')}finally{busy='';if(!el.hidden){strip();redo();big()}}}
const jpgs=async p=>{await fonts();await imgs();const out=[],n=p.card.l.length,c=JSON.parse(JSON.stringify(p.card)),o=opt();for(let i=0;i<n;i++){const v=document.createElement('canvas');draw(v,c,i,o);out.push({blob:await new Promise((ok,no)=>v.toBlob(b=>b?ok(b):no({message:'이미지를 만들지 못했어요'}),'image/jpeg',.94)),title:bare([c.l[i].d,c.l[i].t].filter(Boolean).join(' ')).replace(/\s+/g,' ').slice(0,80),text:bare(c.l[i].x).slice(0,220)})}return out};
const DO={
 acc0(){C().acc='';X.touch();redo();pics()},
 up(){mv(-1)},down(){mv(1)},
 add(){const l=C().l,i=Math.min(sel+1,l.length-1);l.splice(i,0,{id:X.uid(),k:'body',lay:'text',t:'',x:''});X.touch();sel=i;strip();pick(i);$('#cdf-t').focus()},
 del(){const l=C().l,i=sel,c=l[i],p=P0;if(c.k!=='body'||l.length<4)return;l.splice(i,1);X.touch();strip();pick(i);X.toast(`${i+1}번 카드를 지웠어요`,'되돌리기',()=>{p.card.l.splice(Math.min(i,p.card.l.length-1),0,c);X.touch();if(P0===p&&!el.hidden){strip();pick(i)}})},
 ai(){const q=$('#cdAsk').value.trim();if(!q){$('#cdAsk').focus();return}
  work('ai',async p=>{const was=JSON.stringify(p.card.l),o=await X.ask(`${X.rule()}\n\n인스타그램 카드뉴스의 문구를 고쳐 줘. 글은 소리 내어 읽는 말이 아니라 카드에서 눈으로 읽는 짧은 글이야.\n\n[카드]\n${JSON.stringify(p.card.l.map((c,i)=>({no:i+1,...Object.fromEntries([...(c.k==='cover'?['chip']:[]),...FIELDS[c.k==='end'?'text':c.lay]].map(k=>[k,c[k]||'']))})))}\n[카드 끝]\n\n칸 뜻: t 제목, x 글, it 목록(한 줄에 하나), d 날짜, q 검색어, chip 작은 머리말. {중괄호}는 강조할 말이야.\n\n[고칠 것]\n${q}\n\n- 시킨 것만 고치고, 나머지 칸은 글자 그대로 둬.\n- 카드 수와 번호는 그대로. 없는 사실·숫자·날짜는 만들지 마.\n- 제목은 한 줄 12자 안팎, 글은 90자 이내로.\nJSON 하나만 출력: {"cards":[{"no":1,"t":"","x":""}]}`);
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
  const i=c.l.findIndex(d=>!bare(d.t)&&!(d.lay==='day'&&d.d)||d.k==='body'&&d.lay==='photo'&&!(d.img&&d.img.k));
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
    if(d.cd!=null)pick(+d.cd);else if(d.look){C().look=d.look;X.touch();redo();pics()}else if(d.lay){const c=C().l[sel];c.lay=d.lay;if(d.lay==='list'&&!c.it)c.it='';X.touch();side();pics()}else if(d.do)DO[d.do]()});
  el.addEventListener('input',e=>{const t=e.target,c=C();if(t.dataset.cf){c.l[sel][t.dataset.cf]=t.value;X.touch();pics()}else if(t.dataset.acc!=null){c.acc=t.value;X.touch();pics()}else if(t.id==='cdCap'){c.cap=t.value;X.touch()}else if(t.id==='cdTag'){c.tags=t.value;X.touch();$('#cdN').textContent=nTag()+'/5'}});
  el.addEventListener('change',async e=>{const t=e.target;if(t.dataset.acc!=null){redo();return}if(t.dataset.pic==null||!t.files[0])return;const p=P0,c=C().l[sel];
    try{const b=await createImageBitmap(t.files[0]),k=Math.min(1,2000/Math.max(b.width,b.height)),v=document.createElement('canvas');v.width=Math.round(b.width*k);v.height=Math.round(b.height*k);const g=v.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,v.width,v.height);g.drawImage(b,0,0,v.width,v.height);
      c.img={k:await X.put(await new Promise(r=>v.toBlob(r,'image/jpeg',.93)))};X.touch();await imgs();if(P0===p&&!el.hidden){side();pics()}}catch{X.toast('이 사진은 열 수 없어요')}});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cdAsk'&&!e.isComposing){e.preventDefault();DO.ai()}});
  addEventListener('beforeunload',e=>{if(busy==='go'){e.preventDefault();e.returnValue=''}});
}
function shut(){if(busy==='go'){X.toast('인스타에 올리는 중이에요. 잠시만요');return}el.hidden=true;document.documentElement.classList.remove('cdon')}
window.CARD={init:x=>{X=x},make,draw,async open(){
  if(!el)mount();P0=X.P();if(!P0.card||!Array.isArray(P0.card.l)||P0.card.l.length<3){P0.card=make();X.touch()}
  sel=0;say='';bad=false;el.querySelector('header b').textContent=P0.title||'카드뉴스';el.hidden=false;document.documentElement.classList.add('cdon');const p=P0;await fonts();await imgs();if(P0!==p||el.hidden)return;strip();pick(0)}};
})();
