/* 유튜브에 바로 올리기: 만든 영상 파일을 로그인한 채널로 보내요 (YouTube Data API v3, 이어 올리기 방식) */
(()=>{
const SC=['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube.readonly'];
const GSI='https://accounts.google.com/gsi/client',API='https://www.googleapis.com/youtube/v3/',UP='https://www.googleapis.com/upload/youtube/v3/videos',UT='https://www.googleapis.com/upload/youtube/v3/thumbnails/set';
const CID_DEF='603964053161-40bauc23v0dk5q8cbh0fvelrr82rvp05.apps.googleusercontent.com';
let X=null,dlg=null,tok='',exp=0,ch=null,busy=false,xhr=null;
const $=s=>dlg.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 프로젝트마다 유튜브 로그인을 따로 둬요 */
const TK={};let key=null;
function use(k){if(k===key)return;if(key!=null)TK[key]={tok,exp,ch};key=k;const t=TK[k]||{};tok=t.tok||'';exp=t.exp||0;ch=t.ch||null}
async function connect(k){
  if(busy)return false;await loadGsi();use(k);const old={tok,exp,ch};
  try{tok='';await login(true);ch=null;await channel();const y=X.prjYt(k);
    if(y&&y.id!==ch.id&&!confirm(`이 프로젝트의 유튜브를 「${y.name}」에서 「${ch.name}」로 바꿀까요?`)){({tok,exp,ch}=old);return false}
    X.setPrjYt(k,ch);return true}
  catch(e){({tok,exp,ch}=old);throw e}}
const live=()=>!!tok&&Date.now()<exp-60e3;
const loadGsi=()=>new Promise((ok,no)=>{if(window.google?.accounts?.oauth2){ok();return}const e=document.createElement('script');e.src=GSI;e.onload=ok;e.onerror=()=>no({message:'구글 로그인 스크립트를 불러오지 못했어요'});document.head.appendChild(e)});
function login(pick){return new Promise((ok,no)=>{
  const c=google.accounts.oauth2.initTokenClient({client_id:X.cid()||CID_DEF,scope:SC.join(' '),include_granted_scopes:false,
    callback:r=>{if(r.error){no({message:'유튜브에 연결하지 못했어요 ('+r.error+')'});return}
      if(!google.accounts.oauth2.hasGrantedAllScopes(r,...SC)){no({message:'유튜브 권한 체크 칸을 모두 켜 주세요'});return}
      tok=r.access_token;exp=Date.now()+(+r.expires_in||3600)*1000;ok()},
    error_callback:e=>no({message:e&&e.type==='popup_failed_to_open'?'로그인 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요':'로그인 창이 닫혔어요'})});
  c.requestAccessToken({prompt:pick?'select_account':''})})}
function fail(status,j){
  const e=j&&j.error||{},rs=(e.errors&&e.errors[0]&&e.errors[0].reason)||'',m=e.message||'';
  if(status===401){tok='';return {message:'유튜브 연결이 끊겼어요. 다시 연결해 주세요'}}
  if(rs==='accessNotConfigured'||/has not been used in project|is disabled/.test(m))return {message:'구글 클라우드에서 YouTube Data API를 켜야 해요',link:(m.match(/https:\/\/console\.\S+?(?=\s|$)/)||['https://console.cloud.google.com/apis/library/youtube.googleapis.com'])[0]};
  if(rs==='youtubeSignupRequired')return {message:'이 구글 계정에는 유튜브 채널이 없어요'};
  if(rs==='uploadLimitExceeded')return {message:'이 채널에서 오늘 올릴 수 있는 개수를 다 썼어요'};
  if(/quota|rateLimit/i.test(rs))return {message:'오늘 쓸 수 있는 유튜브 업로드 한도를 다 썼어요'};
  return {message:`유튜브 오류 (${status}) ${m}`.trim()}}
async function channel(){
  const r=await fetch(API+'channels?part=snippet&mine=true',{headers:{Authorization:'Bearer '+tok}}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw fail(r.status,j);const c=(j.items||[])[0];if(!c)throw {message:'이 구글 계정에는 유튜브 채널이 없어요'};
  ch={id:c.id,name:c.snippet.title}}
async function send(blob,o,onP){
  const r=await fetch(UP+'?uploadType=resumable&part=snippet,status',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type.split(';')[0]||'video/mp4','X-Upload-Content-Length':String(blob.size)},
    body:JSON.stringify({snippet:{title:o.title,description:o.desc,categoryId:'22',defaultLanguage:'ko'},status:{privacyStatus:o.priv,selfDeclaredMadeForKids:false}})});
  if(!r.ok)throw fail(r.status,await r.json().catch(()=>({})));
  const loc=r.headers.get('Location');if(!loc)throw {message:'유튜브가 올릴 주소를 주지 않았어요. 다시 눌러 주세요'};
  return new Promise((ok,no)=>{const x=xhr=new XMLHttpRequest();x.open('PUT',loc);x.setRequestHeader('Content-Type',blob.type.split(';')[0]||'video/mp4');
    x.upload.onprogress=e=>e.lengthComputable&&onP(e.loaded/e.total);
    x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}if(x.status>=200&&x.status<300&&j.id)ok(j);else no(fail(x.status,j))};
    x.onerror=()=>no({message:'올리는 중에 인터넷이 끊겼어요. 유튜브 스튜디오에 올라갔는지 보고 다시 눌러 주세요'});x.onabort=()=>no({stop:1,message:'올리기를 멈췄어요'});x.send(blob)})}
/* 썸네일: 쇼츠는 유튜브가 영상을 다 처리한 뒤에 넣어야 적용돼요 */
let stop=false;
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function setThumb(id,o,say){
  const img=await THUMB.blob(o),t0=Date.now();
  for(;;){if(stop)throw {stop:1,message:'썸네일 적용을 멈췄어요'};
    const r=await fetch(API+'videos?part=processingDetails&id='+encodeURIComponent(id),{headers:{Authorization:'Bearer '+tok}}),j=await r.json().catch(()=>({}));
    if(!r.ok)throw fail(r.status,j);const v=(j.items||[])[0];if(!v)throw {message:'연결한 채널에서 이 영상을 찾지 못했어요'};
    const st=v.processingDetails&&v.processingDetails.processingStatus;
    if(!v.processingDetails)throw {message:'이 영상을 올린 채널로 연결해 주세요'};
    if(st==='succeeded')break;if(st==='failed'||st==='terminated')throw {message:'유튜브가 영상을 처리하지 못했어요'};
    if(Date.now()-t0>15*60e3)throw {message:'유튜브가 아직 영상을 처리하고 있어요'};
    {const g=v.processingDetails.processingProgress||{},a=+g.partsTotal,b=+g.partsProcessed;say('영상 올리기 끝 · 유튜브가 처리하는 중',a>0&&b>=0?Math.min(1,b/a):null)}await nap(6000)}
  say('영상 올리기 끝 · 썸네일 넣는 중',null);
  const r=await fetch(`${UT}?videoId=${encodeURIComponent(id)}&uploadType=media`,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'image/png'},body:img});
  if(!r.ok){const j=await r.json().catch(()=>({})),rs=((j.error||{}).errors||[{}])[0].reason;if(r.status===403&&!/quota|rateLimit|accessNotConfigured/i.test(rs||''))throw {message:'유튜브가 이 채널의 썸네일을 받지 않았어요. '+((j.error||{}).message||'')};throw fail(r.status,j)}
}
/* 후보 세 장 */
let th=null,thN=0,thBusy=false,only='',look=false,mode=''; /* mode: '' 유튜브 · 'carousel' 인스타 카드뉴스 · 'reel' 인스타 릴스 */ /* look: 올리지 않고 썸네일만 보고 골라 둬요 */
const thOn=()=>!!(window.THUMB&&X.thumbOn&&X.thumbOn());
const thOpt=t=>({...X.brand(),...t});
const thSel=()=>th&&th.list[th.sel];
function thDraw(){
  const b=$('#ytTh');b.hidden=!thOn();dlg.classList.toggle('wide',X.brand().fmt==='wide');if(b.hidden)return;
  const l=th?th.list:[null,null,null];
  $('#ytThs').innerHTML=l.map((t,i)=>`<button type="button" data-th="${i}" aria-label="${esc(t?t.lines.join(' '):'썸네일 만드는 중')}" aria-pressed="${!!t&&i===th.sel}"${busy||!t?' disabled':''}>${t?'<canvas></canvas>':'만드는 중…'}</button>`).join('');
  $('#ytThs').querySelectorAll('canvas').forEach((c,i)=>THUMB.draw(c,thOpt(l[i])));$('#ytThSt').hidden=!th;if(th)THUMB.styles($('#ytThSt'),thOpt(thSel()),'',busy);if(th)THUMB.fields($('#ytThA'),thOpt(thSel()),busy);else $('#ytThA').hidden=true;
  $('#ytThT').disabled=busy||!th;$('#ytThR').disabled=busy||thBusy}
function thText(){$('#ytThT').value=thSel()?thSel().lines.join('\n'):''}
async function thMake(again){
  const n=++thN,pid=X.P().id;if(!again&&X.P().ytTh&&(X.P().ytTh.list||[]).length){th=JSON.parse(JSON.stringify(X.P().ytTh));await THUMB.ready();if(n===thN){thDraw();thText();draw()}return}
  thBusy=true;const old=th;th=null;thDraw();thText();draw('');let l=[],m='';
  try{l=THUMB.vary((await X.thumbs()).map(THUMB.safe).filter(Boolean).slice(0,3),pid+Date.now(),X.brand())}catch(e){m=e&&e.message||'썸네일 문장을 쓰지 못했어요'}
  await THUMB.ready();if(n!==thN||X.P().id!==pid)return;
  thBusy=false;th=l.length?{list:l,sel:0}:old||{list:[THUMB.title(X.P().title)],sel:0};if(l.length)X.keepTh(th);thDraw();thText();draw(m)}
/* 올리는 동안은 진행률만, 다 되면 「완료되었습니다」만 보여요 */
let done=false;
function prog(m,p){const b=$('#ytBar');$('#ytMsg').textContent=m;$('#ytPc').textContent=p==null?'':Math.floor(p*100)+'%';if(p==null)b.removeAttribute('value');else b.value=p}
function finish(){busy=false;done=true;draw('완료되었습니다');$('#ytX').focus()}
const LIM=5000,bytes=s=>new TextEncoder().encode(s).length;
function draw(msg,link){
  dlg.classList.toggle('run',busy);dlg.classList.toggle('done',done);if(!busy)$('#ytPc').textContent='';
  $('#ytH').textContent=look?'썸네일':only?'썸네일 바꾸기':mode==='carousel'?'인스타 카드뉴스':mode?'인스타 릴스':'유튜브 올리기';for(const q of ['#ytT','#ytP','[for=ytT]','[for=ytP]'])$(q).style.display=mode?'none':'';$('[for=ytD]').textContent=mode?'본문':'설명';if(!$('#ytCap').disabled||busy)$('#ytCap').textContent=capT();$('#ytF').hidden=!!only||look;$('#ytCh').parentNode.style.display=$('#ytGo').style.display=look||mode?'none':'';if(busy||done)$('#ytGo').style.display='none';
  {const y=X.prjYt(key);$('#ytCh').textContent=ch&&live()?ch.name:(y?y.name+' · ':'')+'연결 안 됨'}$('#ytPick').textContent=ch&&live()?'채널 바꾸기':'유튜브 연결';
  const v=look||mode?'':only||X.P().yt&&X.P().yt.id;$('#ytOld').innerHTML=[v&&['https://youtu.be/'+v,'올린 영상 보기'],...(mode?igLinks():[])].filter(Boolean).map(l=>`<a href="${esc(l[0])}" target="_blank" rel="noopener">${l[1]}</a>`).join(' · ');
  $('#ytGo').textContent=only?'썸네일 바꾸기':v?'유튜브에 새로 올리기':'유튜브에 올리기';$('#ytIg').hidden=!mode;$('#ytIg').disabled=thBusy||!th;$('#ytGo').disabled=busy||!(ch&&live())||thOn()&&!th;$('#ytPick').disabled=busy;$('#ytBar').hidden=!busy;$('#ytTh').querySelectorAll('button,textarea,input').forEach(e=>e.disabled=busy||thBusy||!th);$('#ytX').textContent=busy?'멈추기':'닫기';
  for(const q of ['#ytT','#ytD','#ytP','#ytCap'])$(q).disabled=busy;
  if(msg!=null)$('#ytMsg').innerHTML=esc(msg)+(link?` <a href="${esc(link)}" target="_blank" rel="noopener">켜러 가기</a>`:'')}
function mount(){
  if(dlg)return;const st=document.createElement('style');st.textContent=`dialog#ytDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(520px,94vw);max-height:92vh;padding:20px}dialog#ytDlg::backdrop{background:rgba(0,0,0,.5)}#ytDlg h2{margin:0 0 10px;font-size:19px}#ytDlg textarea,#ytDlg input,#ytDlg select{width:100%}#ytDlg progress{width:100%;height:12px;accent-color:var(--ac);margin-top:14px}#ytThs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 10px}#ytThs button{aspect-ratio:2/3;padding:0;border:0;border-radius:10px;overflow:hidden;background:var(--bg);color:var(--mute);font:inherit;font-size:14px;cursor:pointer;box-shadow:0 0 0 1px var(--line)}dialog#ytDlg.wide{width:min(860px,94vw)}#ytDlg.wide #ytThs button,#ytDlg.wide .wtst button{aspect-ratio:16/9}#ytDlg.wide .wtst{grid-template-columns:repeat(7,minmax(0,1fr))}#ytThs button[aria-pressed=true]{box-shadow:0 0 0 4px var(--ac)}#ytThs button:focus-visible{outline:3px solid var(--ink);outline-offset:4px}#ytThs canvas{display:block;width:100%;height:100%;object-fit:cover}#ytDlg [hidden]{display:none}#ytDlg>.row:last-child{position:sticky;bottom:-20px;margin-bottom:-20px;padding:12px 0 20px;background:var(--panel)}#ytDlg a{color:var(--ac)}#ytMsg:empty,#ytOld:empty{display:none}#ytMsg,#ytOld{margin:12px 0 0}#ytPc:empty{display:none}#ytPc{display:block;text-align:center;font-size:56px;font-weight:800;line-height:1.1;margin-top:20px;font-variant-numeric:tabular-nums}#ytDlg:is(.run,.done) :is(#ytTh,#ytF,#ytPick){display:none}#ytDlg:is(.run,.done) :is(#ytMsg,#ytOld){text-align:center}#ytDlg.run #ytMsg{font-size:17px;font-weight:600}#ytDlg.run #ytOld{display:none}#ytDlg.done #ytMsg{font-size:28px;font-weight:800;margin:28px 0 8px}`;document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='ytDlg';dlg.setAttribute('aria-labelledby','ytH');
  dlg.innerHTML=`<h2 id="ytH">올리기</h2><div class="row" style="align-items:center"><b class="grow" id="ytCh"></b><button class="btn sm" id="ytPick" type="button"></button></div>
  <div id="ytTh"><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytThT" style="margin:0">썸네일</label><button class="btn sm" id="ytThR" type="button">다시 만들기</button></div><div id="ytThs"></div><div id="ytThSt" class="wtst" role="group" aria-label="썸네일 틀"></div><textarea id="ytThT" rows="4" aria-label="썸네일 문장"></textarea><div id="ytThA" class="wtaf" role="group" aria-label="그림 속 글"></div></div>
  <div id="ytF"><label class="f" for="ytT">제목</label><input type="text" id="ytT" maxlength="100"><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytD" style="margin:0">설명</label><button class="btn sm" id="ytCap" type="button">설명 다시 쓰기</button></div><textarea id="ytD" rows="6"></textarea>
  <label class="f" for="ytP">공개 범위</label><select id="ytP"><option value="public">공개</option><option value="unlisted">일부 공개</option><option value="private">비공개</option></select></div>
  <b id="ytPc" aria-hidden="true"></b><progress id="ytBar" aria-label="진행률" max="1" value="0" hidden></progress><p id="ytMsg" role="status"></p><p id="ytOld"></p>
  <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" id="ytX" type="button">닫기</button><button class="btn pri" id="ytIg" type="button" hidden>확인하고 올리기</button><button class="btn pri" id="ytGo" type="button">유튜브에 올리기</button></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  $('#ytX').onclick=()=>{if(busy){stop=true;xhr&&xhr.abort()}else dlg.close()};
  $('#ytPick').onclick=async()=>{try{await connect(key);draw('')}catch(e){draw(e&&e.message||'연결하지 못했어요',e&&e.link)}};
  $('#ytThR').onclick=()=>thMake(true);
  $('#ytThs').onclick=e=>{const b=e.target.closest('[data-th]');if(!b||!th)return;th.sel=+b.dataset.th;X.keepTh(th);thDraw();thText();$(`[data-th="${th.sel}"]`).focus()};
  $('#ytThSt').onclick=e=>{const b=e.target.closest('[data-st]'),t=thSel();if(!b||!t||busy)return;t.st=b.dataset.st;X.keepTh(th);thDraw();$(`[data-st="${t.st}"]`).focus()};
  $('#ytThT').oninput=e=>{const t=thSel();if(!t)return;if(!THUMB.edit(t,e.target.value))return;THUMB.draw($(`[data-th="${th.sel}"] canvas`),thOpt(t));THUMB.styles($('#ytThSt'),thOpt(t),'',busy);X.keepTh(th)};
  $('#ytThA').oninput=e=>{const t=thSel();if(!t||e.target.dataset.af==null)return;THUMB.setArt(t,e.target);if(e.target.type==='checkbox'){THUMB.fields($('#ytThA'),thOpt(t),busy);$('#ytThA [data-af=off]').focus()}THUMB.draw($(`[data-th="${th.sel}"] canvas`),thOpt(t));THUMB.styles($('#ytThSt'),thOpt(t),'',busy);X.keepTh(th)};
  $('#ytCap').onclick=caption;
  $('#ytGo').onclick=go;$('#ytIg').onclick=insta}
let cur=null,capN=0;const capT=()=>(mode?'본문':'설명')+' 다시 쓰기';
/* 인스타: 지오래빗 관리자 창을 열고, 준비됐다는 말이 오면 영상·표지·카드를 건네요. 올리기는 그 창에서 사람이 눌러요 */
let ig=null;
const igLinks=()=>{const g=X.P().ig||{};return [['reel','올린 릴스 보기'],['carousel','올린 카드뉴스 보기']].filter(([k])=>k===mode&&g[k]&&/^https:\/\/www\.instagram\.com\//.test(g[k].link||'')).map(([k,n])=>[g[k].link,n])};
function insta(){
  const c=X.insta(),o=thumbOf();const reel=mode==='reel',kind=mode;if(!c||!o||reel&&!cur)return;
  if(reel&&!/mp4/.test(cur.type)){draw('인스타에는 MP4 영상만 올릴 수 있어요');return}
  const w=window.open(c.url,'zr-insta','popup,width=780,height=900');if(!w){draw('새 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요');return}
  const pid=X.P().id,blob=cur,caption=plain($('#ytD').value),title=$('#ytT').value.trim(),seconds=X.secs();
  const cover=reel?THUMB.jpg(o,'reel'):null,cards=reel?null:(async()=>[{blob:await THUMB.jpg(o,'card'),title:o.lines.join(' '),text:''},...await X.cards()])();cover&&cover.catch(()=>{});cards&&cards.catch(()=>{});
  ig={w,org:new URL(c.url).origin,pid,async give(){
    try{w.postMessage({t:'zri-data',kind,title,caption,...(reel?{seconds,video:blob,cover:await cover}:{})},this.org)}catch(e){draw(e&&e.message||'인스타 창에 보내지 못했어요');return}
    if(!reel)try{w.postMessage({t:'zri-cards',cards:await cards},this.org)}catch(e){w.postMessage({t:'zri-cards',cards:[],error:'만들지 못했어요'},this.org)}}}}
window.addEventListener('message',e=>{if(!ig||e.source!==ig.w||e.origin!==ig.org||!e.data)return;const m=e.data;
  if(m.t==='zri-ready')ig.give();else if(m.t==='zri-done'&&(m.kind==='reel'||m.kind==='carousel')&&X.P().id===ig.pid){X.doneIg(m.kind,{link:String(m.link||''),sched:String(m.at||''),at:Date.now()});if(dlg&&dlg.open)draw()}});
async function caption(){
  const n=++capN,pid=X.P().id,was=$('#ytD').value,b=$('#ytCap');b.disabled=true;b.textContent='쓰는 중…';
  try{const c=noUrl(await X.caption());if(n!==capN||X.P().id!==pid)return;if(c&&!busy&&$('#ytD').value===was){$('#ytD').value=lead(c);X.keep(c)}}
  catch(e){if(n===capN)draw(e&&e.message||'설명을 쓰지 못했어요')}finally{if(n===capN){b.disabled=busy;b.textContent=capT()}}}
/* 유튜브는 <, > 를 받지 않아요: 메뉴 순서의 > 는 → 로 바꿔요 */
const plain=s=>s.replace(/>/g,'→').replace(/</g,'');
/* 프로젝트에 정해 둔 머리글로 유튜브 설명을 시작해요. 인스타 본문에는 넣지 않아요 */
/* 글로 만든 영상은 그 글 주소도 넣어요. 지오래빗 사이트가 이 주소를 보고 글에 영상을 붙여요 */
const lead=s=>{const h0=X.head(),a=X.src?X.src():'',h=[h0,a].filter(Boolean).join('\n');s=String(s||'');if(!h)return s;let b=s;for(const x of [h,h0])if(x&&b.startsWith(x)){b=b.slice(x.length);break}if(a&&b.trim().startsWith(a))b=b.trim().slice(a.length);b=b.trim();return mode?b:h+(b?'\n\n'+b:'')};
const noUrl=s=>String(s||'').split('\n').map(l=>l.replace(/(?:https?:\/\/|www\.)\S+/gi,'').trimEnd()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
const thumbOf=()=>thOn()&&thSel()?thOpt(JSON.parse(JSON.stringify(thSel()))):null;
async function goThumb(id,o,was){
  try{await setThumb(id,o,prog);finish()}
  catch(e){busy=false;if(was)only=id;draw((was?'영상은 올렸어요. 썸네일은 넣지 못했어요: ':'')+(e&&e.message||'썸네일을 넣지 못했어요'),e&&e.link)}}
async function go(){
  if(busy)return;stop=false;const o=thumbOf();
  if(only){if(!o)return;busy=true;draw('');prog('썸네일 준비하는 중',null);await goThumb(only,o,false);return}
  if(!cur)return;const title=plain($('#ytT').value).trim(),desc=plain($('#ytD').value),priv=$('#ytP').value,pid=X.P().id;
  if(!title){draw('제목을 적어 주세요');return}if(bytes(desc)>LIM){draw('설명이 너무 길어요');return}
  busy=true;draw('');prog('유튜브에 올리는 중',0);
  try{const j=await send(cur,{title,desc,priv},p=>prog('유튜브에 올리는 중',p));
    if(X.P().id===pid)X.done({id:j.id,title,desc,priv,at:Date.now()});if(o){prog('영상 올리기 끝 · 유튜브가 처리하는 중',null);await goThumb(j.id,o,true);return}finish()}
  catch(e){busy=false;draw(e&&e.message||'올리지 못했어요',e&&e.link)}finally{xhr=null}}
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
window.YTUP={init:x=>{X=x},async open(blob,id){
  mount();if(dlg.open)return;done=false;use(X.pk());cur=blob;look=id==='look';mode=id==='carousel'||id==='reel'?id:'';only=look||mode?'':id||'';th=null;thBusy=false;thN++;const P=X.P(),y=P.yt||{},d=P.ytCap;
  $('#ytT').value=y.title||X.title();$('#ytD').value=lead(y.desc!=null?y.desc:d||'');$('#ytP').value=y.priv||'public';thDraw();draw('');dlg.showModal();if(thOn())thMake();
  if(!mode)loadGsi().catch(e=>draw(e.message));if(!only&&!look&&y.desc==null&&!d)caption()},busy:()=>busy,connect,
  /* 이 프로젝트로 로그인해 둔 유튜브로 읽어요. 로그인 전이면 {scope:true} */
  async get(k,path){const t=k===key?{tok,exp}:TK[k]||{};if(!t.tok||Date.now()>t.exp-60e3)throw {scope:true};const r=await fetch(API+path,{headers:{Authorization:'Bearer '+t.tok}}),j=await r.json().catch(()=>({}));if(!r.ok)throw {status:r.status,message:(j.error||{}).message||''};return j}};
})();
