/* 유튜브에 바로 올리기: 만든 영상 파일을 로그인한 채널로 보내요 (YouTube Data API v3, 이어 올리기 방식) */
(()=>{
const SC=['https://www.googleapis.com/auth/youtube.upload','https://www.googleapis.com/auth/youtube.readonly'];
const GSI='https://accounts.google.com/gsi/client',API='https://www.googleapis.com/youtube/v3/',UP='https://www.googleapis.com/upload/youtube/v3/videos';
const CID_DEF='603964053161-40bauc23v0dk5q8cbh0fvelrr82rvp05.apps.googleusercontent.com';
let X=null,dlg=null,tok='',exp=0,ch=null,busy=false,xhr=null;
const $=s=>dlg.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
const LIM=5000,bytes=s=>new TextEncoder().encode(s).length;
function draw(msg,link){
  $('#ytCh').textContent=ch&&live()?ch.name:'연결 안 됨';$('#ytPick').textContent=ch&&live()?'채널 바꾸기':'유튜브 연결';
  const v=X.P().yt&&X.P().yt.id;$('#ytOld').innerHTML=v?`<a href="https://youtu.be/${esc(v)}" target="_blank" rel="noopener">올린 영상 보기</a>`:'';
  $('#ytGo').textContent=v?'새로 올리기':'올리기';$('#ytGo').disabled=busy||!(ch&&live());$('#ytPick').disabled=busy;$('#ytBar').hidden=!busy;$('#ytX').textContent=busy?'멈추기':'닫기';
  for(const q of ['#ytT','#ytD','#ytP','#ytCap'])$(q).disabled=busy;
  if(msg!=null)$('#ytMsg').innerHTML=esc(msg)+(link?` <a href="${esc(link)}" target="_blank" rel="noopener">켜러 가기</a>`:'')}
function mount(){
  if(dlg)return;const st=document.createElement('style');st.textContent=`dialog#ytDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(520px,94vw);max-height:92vh;padding:20px}dialog#ytDlg::backdrop{background:rgba(0,0,0,.5)}#ytDlg h2{margin:0 0 10px;font-size:19px}#ytDlg textarea,#ytDlg input,#ytDlg select{width:100%}#ytDlg progress{width:100%;height:12px;accent-color:var(--ac);margin-top:14px}#ytDlg a{color:var(--ac)}#ytMsg:empty,#ytOld:empty{display:none}#ytMsg,#ytOld{margin:12px 0 0}`;document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='ytDlg';dlg.setAttribute('aria-labelledby','ytH');
  dlg.innerHTML=`<h2 id="ytH">유튜브에 올리기</h2><div class="row" style="align-items:center"><b class="grow" id="ytCh"></b><button class="btn sm" id="ytPick" type="button"></button></div>
  <label class="f" for="ytT">제목</label><input type="text" id="ytT" maxlength="100"><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytD" style="margin:0">설명</label><button class="btn sm" id="ytCap" type="button">설명 다시 쓰기</button></div><textarea id="ytD" rows="6"></textarea>
  <label class="f" for="ytP">공개 범위</label><select id="ytP"><option value="private">비공개</option><option value="unlisted">일부 공개</option><option value="public">공개</option></select>
  <progress id="ytBar" max="1" value="0" hidden></progress><p id="ytMsg" role="status"></p><p id="ytOld"></p>
  <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" id="ytX" type="button">닫기</button><button class="btn pri" id="ytGo" type="button">올리기</button></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  $('#ytX').onclick=()=>{if(busy){xhr&&xhr.abort()}else dlg.close()};
  $('#ytPick').onclick=async()=>{const had=live();try{tok='';await login(had);ch=null;await channel();draw('')}catch(e){draw(e&&e.message||'연결하지 못했어요',e&&e.link)}};
  $('#ytCap').onclick=caption;
  $('#ytGo').onclick=go}
let cur=null,capN=0;
async function caption(){
  const n=++capN,pid=X.P().id,was=$('#ytD').value,b=$('#ytCap');b.disabled=true;b.textContent='쓰는 중…';
  try{const c=noUrl(await X.caption());if(n!==capN||X.P().id!==pid)return;if(c&&!busy&&$('#ytD').value===was){$('#ytD').value=c;X.keep(c)}}
  catch(e){if(n===capN)draw(e&&e.message||'설명을 쓰지 못했어요')}finally{if(n===capN){b.disabled=busy;b.textContent='설명 다시 쓰기'}}}
/* 유튜브는 <, > 를 받지 않아요: 메뉴 순서의 > 는 → 로 바꿔요 */
const plain=s=>s.replace(/>/g,'→').replace(/</g,'');
const noUrl=s=>String(s||'').split('\n').map(l=>l.replace(/(?:https?:\/\/|www\.)\S+/gi,'').trimEnd()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
async function go(){
  if(busy||!cur)return;const title=plain($('#ytT').value).trim(),desc=plain($('#ytD').value),priv=$('#ytP').value,pid=X.P().id;
  if(!title){draw('제목을 적어 주세요');return}if(bytes(desc)>LIM){draw('설명이 너무 길어요');return}
  busy=true;$('#ytBar').value=0;draw('올리는 중… 0%');
  try{const j=await send(cur,{title,desc,priv},p=>{$('#ytBar').value=p;$('#ytMsg').textContent=`올리는 중… ${Math.floor(p*100)}%`});
    busy=false;if(X.P().id===pid)X.done({id:j.id,title,desc,priv,at:Date.now()});draw('올렸어요')}
  catch(e){busy=false;draw(e&&e.message||'올리지 못했어요',e&&e.link)}finally{xhr=null}}
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
window.YTUP={init:x=>{X=x},async open(blob){
  mount();cur=blob;const P=X.P(),y=P.yt||{},d=P.ytCap;
  $('#ytT').value=y.title||X.title();$('#ytD').value=y.desc!=null?y.desc:d||'';$('#ytP').value=y.priv||'private';draw('');dlg.showModal();
  loadGsi().catch(e=>draw(e.message));if(y.desc==null&&!d)caption()},busy:()=>busy};
})();
