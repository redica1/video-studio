/* 올리기: 만든 영상을 올릴 곳(유튜브 · 인스타 릴스)에 한 번에 보내요. 지금 올리거나 시각을 정해 예약해요
   - 유튜브: 로그인한 채널로 (YouTube Data API v3, 이어 올리기 방식). 예약은 비공개로 올려 두고 그 시각에 유튜브가 공개해요 (publishAt)
   - 인스타 릴스: 지오래빗 관리자의 올리기 화면(/admin/instagram/studio/)을 안 보이는 틀로 열어 파일을 건네고 시켜요. 예약은 지오래빗 서버가 10분 단위로 올려요 */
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
    body:JSON.stringify({snippet:{title:o.title,description:o.desc,categoryId:o.cat||'27',defaultLanguage:'ko',defaultAudioLanguage:'ko',...(o.tags&&o.tags.length?{tags:o.tags}:{})},status:{privacyStatus:o.pub?'private':o.priv,...(o.pub?{publishAt:o.pub}:{}),selfDeclaredMadeForKids:false}})});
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
    say('유튜브가 영상을 처리하는 중…');await nap(6000)}
  say('썸네일 넣는 중…');
  const r=await fetch(`${UT}?videoId=${encodeURIComponent(id)}&uploadType=media`,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'image/png'},body:img});
  if(!r.ok){const j=await r.json().catch(()=>({})),rs=((j.error||{}).errors||[{}])[0].reason;if(r.status===403&&!/quota|rateLimit|accessNotConfigured/i.test(rs||''))throw {message:'유튜브가 이 채널의 썸네일을 받지 않았어요. '+((j.error||{}).message||'')};throw fail(r.status,j)}
}
/* 후보 세 장 */
let th=null,thN=0,thBusy=false,only='',look=false,mode=''; /* mode: '' 영상 올리기 · 'carousel' 인스타 카드뉴스 */ /* look: 올리지 않고 썸네일만 보고 골라 둬요 */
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
const LIM=5000,bytes=s=>new TextEncoder().encode(s).length;
/* 올릴 곳: to 고른 곳 · okd 이 창에서 이미 올린 곳 (다시 눌러도 두 번 올라가지 않게) */
let to={yt:true,ig:false},okd={};
const igCan=()=>!mode&&!only&&!look&&X.vert()&&!!X.insta();
const ytGoes=()=>to.yt&&!okd.yt,igGoes=()=>igCan()&&to.ig&&!okd.ig;
const NM=()=>({yt:X.vert()?'유튜브 쇼츠':'유튜브',ig:'인스타 릴스'});
function line(k,t,bad){const e=$(`[data-to="${k}"] .ytst`);e.textContent=t;e.classList.toggle('bad',!!bad)}
/* 예약 시각은 한국 시각 'YYYY-MM-DDTHH:MM', 10분 단위 */
const KST=9*36e5,kst=ms=>new Date(ms+KST).toISOString().slice(0,16),kms=v=>Date.parse(v+':00+09:00');
const when=()=>$('#ytW').value==='at'?$('#ytAt').value:'';
const say=v=>{const [d,t]=v.split('T'),[,m,n]=d.split('-');return `${+m}월 ${+n}일 ${t}`};
function timeBad(v){const t=kms(v);if(!v||isNaN(t))return '예약할 날짜와 시각을 골라 주세요';if(t%6e5)return '예약 시각은 10분 단위로 골라 주세요';if(t<Date.now()+15*6e4)return '예약은 지금부터 15분 뒤 이후로 골라 주세요';if(t>Date.now()+60*864e5)return '예약은 60일 안으로 골라 주세요';return ''}
function draw(msg,link){
  $('#ytH').textContent=look?'썸네일':only?'썸네일 바꾸기':mode?'인스타 카드뉴스':'올리기';for(const q of ['#ytT','[for=ytT]'])$(q).style.display=mode?'none':'';$('[for=ytD]').textContent=mode?'본문':'설명';if(!$('#ytCap').disabled||busy)$('#ytCap').textContent=capT();$('#ytF').hidden=!!only||look;$('#ytTo').hidden=look||!!mode;$('#ytGo').style.display=look||mode?'none':'';
  {const all=!mode&&!only,n=NM(),y=ytGoes(),g=igGoes(),at=$('#ytW').value==='at';$('[data-to=yt] b').textContent=n.yt;$('#ytToH').hidden=!!only;
    for(const k of ['yt','ig']){const c=$(`[data-to="${k}"] input`);c.checked=!!to[k]||!!okd[k];c.disabled=busy||!!okd[k];c.hidden=!!only||!igCan()}
    $('[data-to=ig]').hidden=!igCan();$('#ytIa').textContent=X.insta()?X.insta().n:'';
    $('#ytYf').hidden=all&&!y&&!okd.yt;$('#ytIf').hidden=!igCan()||!to.ig&&!okd.ig;$('#ytWf').hidden=!all;$('#ytAt').hidden=!at;$('#ytPf').hidden=!all||at||!y;$('#ytWh').textContent=!at?'':'한국 시각, 10분 단위'+(y?' · 유튜브에는 비공개로 올려 두고 그때 공개돼요':'')}
  {const y=X.prjYt(key);$('#ytCh').textContent=ch&&live()?ch.name:(y?y.name+' · ':'')+'연결 안 됨'}$('#ytPick').textContent=ch&&live()?'채널 바꾸기':'유튜브 연결';
  const v=look||mode?'':only||X.P().yt&&X.P().yt.id;$('#ytSeo').hidden=!!mode;$('#ytTs').style.display=mode?'none':'';$('#ytChF').hidden=X.vert();$('#ytOld').innerHTML=[v&&['https://youtu.be/'+v,'올린 영상 보기'],...igLinks()].filter(Boolean).map(l=>`<a href="${esc(l[0])}" target="_blank" rel="noopener">${l[1]}</a>`).join(' · ');
  {const k=[ytGoes()&&NM().yt,igGoes()&&NM().ig].filter(Boolean);$('#ytGo').textContent=only?'썸네일 바꾸기':!k.length?'올릴 곳을 골라 주세요':`${k.join(', ')}에 ${$('#ytW').value==='at'?'예약하기':'올리기'}`;$('#ytGo').hidden=!only&&!k.length&&(okd.yt||okd.ig)}$('#ytIg').hidden=!mode;$('#ytIg').disabled=thBusy||!th;$('#ytGo').disabled=busy||(only||ytGoes())&&!(ch&&live())||!only&&!ytGoes()&&!igGoes()||thOn()&&!th;$('#ytPick').disabled=busy;$('#ytBar').hidden=!busy||!!only||!ytGoes();$('#ytTh').querySelectorAll('button,textarea,input').forEach(e=>e.disabled=busy||thBusy||!th);$('#ytX').textContent=busy&&xhr?'멈추기':'닫기';$('#ytX').disabled=busy&&!xhr&&!only;
  for(const q of ['#ytTag','#ytChap','#ytCat'])$(q).disabled=busy;for(const q of ['#ytT','#ytD','#ytP','#ytCap','#ytIc','#ytW','#ytAt'])$(q).disabled=busy;
  if(msg!=null)$('#ytMsg').innerHTML=esc(msg)+(link?` <a href="${esc(link)}" target="_blank" rel="noopener">켜러 가기</a>`:'')}
function mount(){
  if(dlg)return;const st=document.createElement('style');st.textContent=`dialog#ytDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(520px,94vw);max-height:92vh;padding:20px}dialog#ytDlg::backdrop{background:rgba(0,0,0,.5)}#ytDlg h2{margin:0 0 10px;font-size:19px}#ytDlg textarea,#ytDlg input:not([type=checkbox]),#ytDlg select{width:100%}.ytto{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;margin:6px 0 0}.ytto label{flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:32px;cursor:pointer}.ytto input{width:20px;height:20px;accent-color:var(--ac)}.ytto small{font-size:14px;color:var(--mute)}.ytst{flex-basis:100%;margin:0;font-size:14px;color:light-dark(#15713f,#5fd38d)}.ytst.bad{color:light-dark(#b42318,#fca5a5)}.ytst:empty,#ytWh:empty{display:none}#ytWf .row{flex-wrap:nowrap}#ytWh{margin:6px 0 0;font-size:14px;color:var(--mute)}#ytDlg progress{width:100%;height:12px;accent-color:var(--ac);margin-top:14px}#ytThs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 10px}#ytThs button{aspect-ratio:2/3;padding:0;border:0;border-radius:10px;overflow:hidden;background:var(--bg);color:var(--mute);font:inherit;font-size:14px;cursor:pointer;box-shadow:0 0 0 1px var(--line)}dialog#ytDlg.wide{width:min(860px,94vw)}#ytDlg.wide #ytThs button,#ytDlg.wide .wtst button{aspect-ratio:16/9}#ytDlg.wide .wtst{grid-template-columns:repeat(7,minmax(0,1fr))}#ytThs button[aria-pressed=true]{box-shadow:0 0 0 4px var(--ac)}#ytThs button:focus-visible{outline:3px solid var(--ink);outline-offset:4px}#ytThs canvas{display:block;width:100%;height:100%;object-fit:cover}#ytDlg [hidden]{display:none}#ytDlg>.row:last-child{position:sticky;bottom:-20px;margin-bottom:-20px;padding:12px 0 20px;background:var(--panel)}#ytDlg a{color:var(--ac)}#ytTs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ytTs:empty{display:none}#ytTs button{text-align:left;white-space:normal;height:auto;min-height:36px}#ytMsg:empty,#ytOld:empty{display:none}#ytMsg,#ytOld{margin:12px 0 0}`;document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='ytDlg';dlg.setAttribute('aria-labelledby','ytH');
  dlg.innerHTML=`<h2 id="ytH">올리기</h2><div id="ytTo"><span class="f" id="ytToH">올릴 곳</span><div class="ytto" data-to="yt"><label><input type="checkbox"><b></b><small id="ytCh"></small></label><button class="btn sm" id="ytPick" type="button"></button><p class="ytst" role="status"></p></div><div class="ytto" data-to="ig"><label><input type="checkbox"><b>인스타 릴스</b><small id="ytIa"></small></label><p class="ytst" role="status"></p></div></div>
  <div id="ytTh"><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytThT" style="margin:0">썸네일</label><button class="btn sm" id="ytThR" type="button">다시 만들기</button></div><div id="ytThs"></div><div id="ytThSt" class="wtst" role="group" aria-label="썸네일 틀"></div><textarea id="ytThT" rows="4" aria-label="썸네일 문장"></textarea><div id="ytThA" class="wtaf" role="group" aria-label="그림 속 글"></div></div>
  <div id="ytF"><div id="ytYf"><label class="f" for="ytT">제목</label><input type="text" id="ytT" maxlength="100"><div id="ytTs" role="group" aria-label="제목 후보"></div><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytD" style="margin:0">설명</label><button class="btn sm" id="ytCap" type="button">설명 다시 쓰기</button></div><textarea id="ytD" rows="6"></textarea><div id="ytSeo"><div id="ytChF"><label class="f" for="ytChap">챕터</label><textarea id="ytChap" rows="4"></textarea></div><div class="row" style="align-items:center;margin:12px 0 6px"><label class="f grow" for="ytTag" style="margin:0">태그</label><button class="btn sm" id="ytSeoR" type="button">제목 · 챕터 · 태그 다시 쓰기</button></div><textarea id="ytTag" rows="2"></textarea><label class="f" for="ytCat">카테고리</label><select id="ytCat"><option value="27">교육</option><option value="26">노하우 · 스타일</option><option value="22">인물 · 블로그</option><option value="24">엔터테인먼트</option><option value="1">영화 · 애니메이션</option><option value="25">뉴스 · 정치</option><option value="28">과학 · 기술</option></select></div></div>
  <div id="ytIf"><label class="f" for="ytIc">인스타 본문</label><textarea id="ytIc" rows="5" maxlength="2100"></textarea></div>
  <div id="ytWf"><label class="f" for="ytW">언제 올릴까요?</label><div class="row"><select id="ytW"><option value="now">지금 올리기</option><option value="at">예약하기</option></select><input type="datetime-local" id="ytAt" step="600" aria-label="예약 시각" hidden></div><p id="ytWh"></p></div>
  <div id="ytPf"><label class="f" for="ytP">유튜브 공개 범위</label><select id="ytP"><option value="public">공개</option><option value="unlisted">일부 공개</option><option value="private">비공개</option></select></div></div>
  <progress id="ytBar" max="1" value="0" hidden></progress><p id="ytMsg" role="status"></p><p id="ytOld"></p>
  <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" id="ytX" type="button">닫기</button><button class="btn pri" id="ytIg" type="button" hidden>확인하고 올리기</button><button class="btn pri" id="ytGo" type="button">올리기</button></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  $('#ytX').onclick=()=>{if(busy){stop=true;xhr&&xhr.abort()}else dlg.close()};
  $('#ytPick').onclick=async()=>{try{await connect(key);draw('')}catch(e){draw(e&&e.message||'연결하지 못했어요',e&&e.link)}};
  $('#ytThR').onclick=()=>thMake(true);
  $('#ytThs').onclick=e=>{const b=e.target.closest('[data-th]');if(!b||!th)return;th.sel=+b.dataset.th;X.keepTh(th);thDraw();thText();$(`[data-th="${th.sel}"]`).focus()};
  $('#ytThSt').onclick=e=>{const b=e.target.closest('[data-st]'),t=thSel();if(!b||!t||busy)return;t.st=b.dataset.st;X.keepTh(th);thDraw();$(`[data-st="${t.st}"]`).focus()};
  $('#ytThT').oninput=e=>{const t=thSel();if(!t)return;if(!THUMB.edit(t,e.target.value))return;THUMB.draw($(`[data-th="${th.sel}"] canvas`),thOpt(t));THUMB.styles($('#ytThSt'),thOpt(t),'',busy);X.keepTh(th)};
  $('#ytThA').oninput=e=>{const t=thSel();if(!t||e.target.dataset.af==null)return;THUMB.setArt(t,e.target);if(e.target.type==='checkbox'){THUMB.fields($('#ytThA'),thOpt(t),busy);$('#ytThA [data-af=off]').focus()}THUMB.draw($(`[data-th="${th.sel}"] canvas`),thOpt(t));THUMB.styles($('#ytThSt'),thOpt(t),'',busy);X.keepTh(th)};
  $('#ytCap').onclick=caption;$('#ytSeoR').onclick=seoMake;$('#ytTs').onclick=e=>{const b=e.target.closest('button');if(b&&!busy)$('#ytT').value=b.textContent};
  for(const q of ['#ytTag','#ytChap','#ytCat'])$(q).addEventListener('input',seoKeep);
  $('#ytTo').onchange=e=>{const k=e.target.closest('[data-to]').dataset.to;to[k]=e.target.checked;line(k,'');draw('')};
  $('#ytW').onchange=()=>{if($('#ytW').value==='at'&&!$('#ytAt').value){const t=Math.ceil((Date.now()+36e5)/36e5)*36e5;$('#ytAt').value=kst(t)}$('#ytAt').min=kst(Date.now());$('#ytAt').max=kst(Date.now()+60*864e5);draw('');if($('#ytW').value==='at')$('#ytAt').focus()};
  $('#ytIc').oninput=()=>X.keepIg($('#ytIc').value);
  $('#ytGo').onclick=go;$('#ytIg').onclick=insta}
/* 검색 설정: 제목 후보 · 챕터 · 태그 · 카테고리 */
let seo={},seoN=0;
function seoKeep(){seo={...seo,tags:$('#ytTag').value,chap:$('#ytChap').value,cat:$('#ytCat').value,sig:seo.sig||X.seoSig()};X.keepSeo(seo)}
function seoShow(){$('#ytTag').value=seo.tags||'';$('#ytChap').value=seo.chap||'';$('#ytCat').value=seo.cat||'27';$('#ytTs').innerHTML=(seo.titles||[]).map(t=>`<button class="btn sm" type="button">${esc(t)}</button>`).join('')}
async function seoMake(){const n=++seoN,pid=X.P().id,b=$('#ytSeoR'),was=$('#ytTag').value+'|'+$('#ytChap').value;b.disabled=true;b.textContent='쓰는 중…';
  try{const sig=X.seoSig(),r=await X.seo();if(n!==seoN||X.P().id!==pid||busy||$('#ytTag').value+'|'+$('#ytChap').value!==was)return;seo={...r,cat:$('#ytCat').value,sig};X.keepSeo(seo);seoShow()}
  catch(e){if(n===seoN)draw(e&&e.message||'태그를 쓰지 못했어요')}finally{if(n===seoN){b.disabled=busy;b.textContent='제목 · 챕터 · 태그 다시 쓰기'}}}
let cur=null,capN=0;const capT=()=>(mode?'본문':'설명')+' 다시 쓰기';
/* 인스타 카드뉴스: 지오래빗 관리자 창을 열고, 준비됐다는 말이 오면 영상·표지·카드를 건네요. 올리기는 그 창에서 사람이 눌러요 */
let ig=null;
const igLinks=()=>{const g=X.P().ig||{};return [['reel','올린 릴스 보기'],['carousel','올린 카드뉴스 보기']].filter(([k])=>(k===mode||!mode&&k==='reel'&&igCan())&&g[k]&&/^https:\/\/www\.instagram\.com\//.test(g[k].link||'')).map(([k,n])=>[g[k].link,n])};
function insta(){
  const c=X.insta(),o=thumbOf();if(!c||!o)return;
  const w=window.open(c.url,'zr-insta','popup,width=780,height=900');if(!w){draw('새 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요');return}
  const pid=X.P().id,caption=plain($('#ytD').value),title=$('#ytT').value.trim();
  const cards=(async()=>[{blob:await THUMB.jpg(o,'card'),title:o.lines.join(' '),text:''},...await X.cards()])();cards.catch(()=>{});
  ig={w,org:new URL(c.url).origin,pid,async give(){
    w.postMessage({t:'zri-data',kind:'carousel',title,caption},this.org);
    try{w.postMessage({t:'zri-cards',cards:await cards},this.org)}catch(e){w.postMessage({t:'zri-cards',cards:[],error:'만들지 못했어요'},this.org)}}}}
window.addEventListener('message',e=>{if(!ig||e.source!==ig.w||e.origin!==ig.org||!e.data)return;const m=e.data;
  if(m.t==='zri-ready')ig.give();else if(m.t==='zri-done'&&m.kind==='carousel'&&X.P().id===ig.pid){X.doneIg(m.kind,{link:String(m.link||''),sched:String(m.at||''),at:Date.now()});if(dlg&&dlg.open)draw()}});
/* 인스타 릴스: 안 보이는 틀로 열린 지오래빗 화면이 올려요. 새 창이 뜨지 않아요 */
function reelSend(o,step){return new Promise((ok,no)=>{
  const f=document.createElement('iframe');f.name='zrReel'+Date.now();f.title='인스타 올리기';f.style.cssText='position:fixed;width:1px;height:1px;left:-9px;top:0;border:0;opacity:0';f.tabIndex=-1;f.setAttribute('aria-hidden','true');document.body.appendChild(f);
  let t=0;const end=(fn,v)=>{clearTimeout(t);removeEventListener('message',on);f.remove();fn(v)},late=ms=>{clearTimeout(t);t=setTimeout(()=>end(no,{message:'지오래빗이 답하지 않아요. 인스타에 올라갔는지 확인하고 다시 눌러 주세요'}),ms)};
  const org=window.HUB&&HUB.frame?HUB.frame(X.pk(),f.name,'/admin/instagram/studio/'):'';
  function on(e){if(e.source!==f.contentWindow||e.origin!==org||!e.data)return;const m=e.data;
    if(m.t==='zri-ready'){late(9*6e4);f.contentWindow.postMessage({t:'zri-data',kind:o.cards?'carousel':'reel',title:o.title,caption:o.caption,seconds:o.seconds,video:o.video,cover:o.cover},org);if(o.cards)f.contentWindow.postMessage({t:'zri-cards',cards:o.cards},org);f.contentWindow.postMessage({t:'zri-go',at:o.at||''},org)}
    else if(m.t==='zri-step'){late(9*6e4);step(String(m.text||''))}
    else if(m.t==='zri-done')end(ok,{link:String(m.link||''),sched:String(m.at||'')});
    else if(m.t==='zri-fail')end(no,{message:String(m.error||'인스타에 올리지 못했어요')});
    else if(m.type==='zr:link')end(no,{message:'지오래빗과 먼저 연결해 주세요. 미디어 설정의 인스타그램 「연결 상태 보기」에서 한 번만 하면 돼요'});
    else if(m.type==='hub:login')end(no,{message:'허브에 다시 로그인해 주세요'});
    else if(m.type==='hub:error')end(no,{message:'지오래빗에 연결하지 못했어요. 잠시 뒤 다시 눌러 주세요'})}
  addEventListener('message',on);
  if(!org){end(no,{message:'허브에 아이디로 로그인해야 인스타에 올릴 수 있어요'});return}
  late(45e3)})}
/* 썸네일이 없는 숏츠는 영상의 1초쯤 화면을 표지로 써요 */
function frameJpg(blob){return new Promise((ok,no)=>{
  const v=document.createElement('video'),u=URL.createObjectURL(blob),bad=()=>{URL.revokeObjectURL(u);no({message:'영상에서 표지를 만들지 못했어요'})},t=setTimeout(bad,20e3);
  v.muted=true;v.playsInline=true;v.preload='auto';v.onerror=()=>{clearTimeout(t);bad()};
  v.onloadeddata=()=>{v.onseeked=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const k=Math.max(1080/v.videoWidth,1920/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;
      c.getContext('2d').drawImage(v,(1080-w)/2,(1920-h)/2,w,h);clearTimeout(t);c.toBlob(b=>{URL.revokeObjectURL(u);b?ok(b):no({message:'영상에서 표지를 만들지 못했어요'})},'image/jpeg',.9)};
    v.currentTime=Math.min(1,(v.duration||2)/3)};
  v.src=u})}
async function caption(){
  const n=++capN,pid=X.P().id,was=$('#ytD').value,b=$('#ytCap');b.disabled=true;b.textContent='쓰는 중…';
  try{const c=noUrl(await X.caption());if(n!==capN||X.P().id!==pid)return;if(c&&!busy&&$('#ytD').value===was){$('#ytD').value=lead(c);X.keep(c);if(!mode&&!X.P().igCap)$('#ytIc').value=c}}
  catch(e){if(n===capN)draw(e&&e.message||'설명을 쓰지 못했어요')}finally{if(n===capN){b.disabled=busy;b.textContent=capT()}}}
/* 유튜브는 <, > 를 받지 않아요: 메뉴 순서의 > 는 → 로 바꿔요 */
const plain=s=>s.replace(/>/g,'→').replace(/</g,'');
/* 프로젝트에 정해 둔 머리글로 유튜브 설명을 시작해요. 인스타 본문에는 넣지 않아요 */
/* 글로 만든 영상은 그 글 주소도 넣어요. 지오래빗 사이트가 이 주소를 보고 글에 영상을 붙여요 */
const lead=s=>{const h0=X.head(),a=X.src?X.src():'',h=[h0,a].filter(Boolean).join('\n');s=String(s||'');if(!h)return s;let b=s;for(const x of [h,h0])if(x&&b.startsWith(x)){b=b.slice(x.length);break}if(a&&b.trim().startsWith(a))b=b.trim().slice(a.length);b=b.trim();return mode?b:h+(b?'\n\n'+b:'')};
const noUrl=s=>String(s||'').split('\n').map(l=>l.replace(/(?:https?:\/\/|www\.)\S+/gi,'').trimEnd()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
const thumbOf=()=>thOn()&&thSel()?thOpt(JSON.parse(JSON.stringify(thSel()))):null;
async function goThumb(id,o,was){
  try{await setThumb(id,o,m=>draw(m));busy=false;draw(was?'영상과 썸네일을 올렸어요':'썸네일을 바꿨어요')}
  catch(e){busy=false;if(was)only=id;draw((was?'영상은 올렸어요. 썸네일은 넣지 못했어요: ':'')+(e&&e.message||'썸네일을 넣지 못했어요'),e&&e.link)}}
async function goYt(o,title,desc,priv,at,pid,more){
  let id='';
  try{line('yt','올리는 중… 0%');const pub=at?new Date(kms(at)).toISOString():'';
    const j=await send(cur,{title,priv,pub,...more},p=>{$('#ytBar').value=p;line('yt',`올리는 중… ${Math.floor(p*100)}%`)});id=j.id;xhr=null;okd.yt=1;
    if(X.P().id===pid)X.done({id,title,desc,priv:pub?'private':priv,pub,at:Date.now()});
    const fin=at?`${say(at)} 공개로 예약했어요`:'올렸어요';
    if(o){draw();await setThumb(id,o,m=>line('yt',`${fin} · ${m}`))}
    line('yt',fin);return ''}
  catch(e){xhr=null;if(!id){line('yt',e&&e.message||'올리지 못했어요',true);return e&&e.link||'x'}
    line('yt','영상은 올렸어요. 썸네일은 넣지 못했어요: '+(e&&e.message||''),true);return 'th:'+id}}
async function goIg(o,title,caption,at,pid){
  try{line('ig','표지 만드는 중…');const cover=o?await THUMB.jpg(o,'reel'):await frameJpg(cur);line('ig','지오래빗에 연결하는 중…');
    const r=await reelSend({video:cur,cover,title,caption,seconds:X.secs(),at},t=>line('ig',t));okd.ig=1;
    if(X.P().id===pid)X.doneIg('reel',{...r,at:Date.now()});line('ig',at?`${say(at)} 예약했어요`:'올렸어요');return ''}
  catch(e){line('ig',e&&e.message||'올리지 못했어요',true);return 'x'}}
async function go(){
  if(busy)return;stop=false;const o=thumbOf();
  if(only){if(!o)return;busy=true;draw('');await goThumb(only,o,false);return}
  if(!cur)return;const y=ytGoes(),g=igGoes();if(!y&&!g)return;
  const title=plain($('#ytT').value).trim(),desc=plain($('#ytD').value),chap=X.vert()?'':plain($('#ytChap').value).trim(),full=chap?desc.trimEnd()+'\n\n'+chap:desc,priv=$('#ytP').value,cap=$('#ytIc').value.trim(),at=when(),pid=X.P().id;
  if(!title){draw('제목을 적어 주세요');return}
  if(y&&bytes(full)>LIM){draw('유튜브 설명이 너무 길어요');return}
  if($('#ytW').value==='at'){const m=timeBad(at);if(m){draw(m);$('#ytAt').focus();return}}
  if(g){const n=(cap.match(/#[^\s#]+/g)||[]).length,sec=X.secs();
    if(!cap){draw('인스타 본문을 적어 주세요');return}if(n>5){draw(`인스타 해시태그는 5개까지예요. 지금 ${n}개예요`);return}
    if(!/mp4/.test(cur.type)){draw('인스타에는 MP4 영상만 올릴 수 있어요. 인스타를 빼고 올리거나 크롬에서 다시 만들어 주세요');return}
    if(sec<3||sec>180){draw('인스타 릴스는 3초에서 3분까지예요');return}}
  busy=true;$('#ytBar').value=0;const run=[y?goYt(o,title,desc,priv,at,pid,{desc:full,tags:YTSEO.tags($('#ytTag').value),cat:$('#ytCat').value}):'',g?goIg(o,title,cap,at,pid):''];draw('');
  const [a,b]=await Promise.all(run);busy=false;
  if(a.startsWith('th:')&&!b)only=a.slice(3);
  draw(!a&&!b?'완료되었습니다':a.startsWith('th:')?'':'올리지 못한 곳은 다시 눌러 주세요. 올린 곳에는 또 올라가지 않아요',/^https:/.test(a)?a:'')}
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
window.YTUP={init:x=>{X=x},async open(blob,id){
  mount();if(dlg.open)return;use(X.pk());cur=blob;look=id==='look';mode=id==='carousel'?id:'';okd={};{const d=X.dest(),P=X.P();to={yt:!X.vert()||!X.insta()||d.includes('yt')&&!(P.yt&&P.yt.id),ig:d.includes('ig')&&!(P.ig&&P.ig.reel)}}only=look||mode?'':id||'';th=null;thBusy=false;thN++;const P=X.P(),y=P.yt||{},d=P.ytCap;
  $('#ytT').value=y.title||X.title();$('#ytD').value=lead(y.desc!=null?y.desc:d||'');$('#ytP').value=y.pub?'public':y.priv||'public';$('#ytW').value='now';$('#ytAt').value='';$('#ytIc').value=P.igCap||noUrl(d||'');line('yt','');line('ig','');thDraw();draw('');dlg.showModal();if(thOn())thMake();
  if(!mode)loadGsi().catch(e=>draw(e.message));seo=P.ytSeo||{};seoN++;$('#ytSeoR').disabled=false;$('#ytSeoR').textContent='제목 · 챕터 · 태그 다시 쓰기';seoShow();if(!only&&!look&&!mode&&seo.sig!==X.seoSig())seoMake();if(!only&&!look&&y.desc==null&&!d)caption()},busy:()=>busy,connect,sendCards:reelSend, /* {cards:[{blob,title,text}],title,caption,at} */
  /* 이 프로젝트로 로그인해 둔 유튜브로 읽어요. 로그인 전이면 {scope:true} */
  async get(k,path){const t=k===key?{tok,exp}:TK[k]||{};if(!t.tok||Date.now()>t.exp-60e3)throw {scope:true};const r=await fetch(API+path,{headers:{Authorization:'Bearer '+t.tok}}),j=await r.json().catch(()=>({}));if(!r.ok)throw {status:r.status,message:(j.error||{}).message||''};return j}};
})();
