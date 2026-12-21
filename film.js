/* 영화 장면 라이브러리 (롱폼 스튜디오 전용, index.html 다음에 읽어요)
   - 영화 원본: 이 브라우저(IndexedDB)에만 둬요. 드라이브에 있는 원본은 「드라이브에서 불러오기」로 받아 와요.
   - 장면 목록·태그: localStorage 'longform-studio.films' → 드라이브 설정 동기화(gdsync SKEYS)로 어느 컴퓨터에서나 같아요.
   - 썸네일: 이 브라우저에만 둬요(없으면 원본으로 다시 만들어요).
   - 장면에 넣을 때는 필요한 몇 초만 잘라 작은 WEBM 컷으로 넣어요(소리 없음, 출처 자막 자동). */
(()=>{
const FK='longform-studio.films',FMAX=5;
const fAll=()=>{try{return JSON.parse(localStorage.getItem(FK)||'{}').films||{}}catch{return {}}};
function fSave(films){try{localStorage.setItem(FK,JSON.stringify({films,t:Date.now()}))}catch{toast('브라우저 저장 공간이 모자라요')}try{window.GDS&&GDS.poke&&GDS.poke()}catch{}}
function fPut(F){const a=fAll();a[F.id]=F;fSave(a)}
let FID=null,TH={},RES=null,SHOWN=60,JOB=null;
const F0=()=>{const a=fAll();if(FID&&a[FID])return a[FID];const k=Object.keys(a);FID=k[0]||null;return FID?a[FID]:null};
const capOf=F=>F.cap||`영화 「${F.title||F.name}」`;

/* 원본 파일 */
async function fUrl(id){const k='film:'+id;if(MURL[k])return MURL[k];const r=await idbGet(k);if(r&&r.blob){MURL[k]=URL.createObjectURL(r.blob);return MURL[k]}return null}
async function fHave(id){return !!(await fUrl(id))}
async function fStore(F,blob){toast('영화를 이 브라우저에 저장하는 중이에요… (크면 1~2분)');await idbPut('film:'+F.id,{blob});const k='film:'+F.id;if(MURL[k])URL.revokeObjectURL(MURL[k]);MURL[k]=URL.createObjectURL(blob);if(!(await idbGet(k)))toast('브라우저 저장 공간이 모자라 이번에만 쓸 수 있어요')}
async function thLoad(id){if(TH[id])return TH[id];const r=await idbGet('fth:'+id);TH[id]=(r&&r.th)||[];return TH[id]}
async function thSave(id){await idbPut('fth:'+id,{th:TH[id]||[]})}

/* 드라이브 */
async function drivePick(){const g=gGet(),cid=g.gdCid||GD_CID_DEF,key=g.gdKey||g.key;if(!key){openAiDlg();throw {message:'AI 설정에 구글 드라이브 API 키를 넣어 주세요'}}
  const tok=await driveToken(cid);await loadJs('https://apis.google.com/js/api.js');await new Promise(ok=>gapi.load('picker',ok));
  return new Promise(ok=>{const view=new google.picker.DocsView(google.picker.ViewId.DOCS_VIDEOS).setIncludeFolders(true);
    new google.picker.PickerBuilder().addView(view).setOAuthToken(tok).setDeveloperKey(key).setLocale('ko').setTitle('드라이브에서 영화 고르기')
      .setCallback(d=>{if(d.action===google.picker.Action.PICKED){const x=d.docs&&d.docs[0];ok(x?{id:x.id,name:x.name||'영화'}:null)}else if(d.action===google.picker.Action.CANCEL)ok(null)}).build().setVisible(true)})}
async function driveGet(id,onP){const tok=await driveToken(gGet().gdCid||GD_CID_DEF);
  const r=await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&supportsAllDrives=true`,{headers:{Authorization:'Bearer '+tok}});
  if(!r.ok)throw {message:`드라이브에서 영화를 받지 못했어요 (${r.status})`};
  const tot=+r.headers.get('Content-Length')||0,rd=r.body.getReader(),parts=[];let buf=[],bn=0,got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;buf.push(value);bn+=value.length;got+=value.length;if(bn>64e6){parts.push(new Blob(buf));buf=[];bn=0}onP&&onP(got,tot)}
  parts.push(new Blob(buf));const ty=r.headers.get('Content-Type')||'video/mp4';return new Blob(parts,{type:/matroska/i.test(ty)?'video/webm':ty})}

/* 영상 다루기 */
function vOpen(url){return new Promise((ok,no)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;v.onloadedmetadata=()=>ok(v);v.onerror=()=>no({message:'영화 파일을 열지 못했어요 (MP4·WEBM을 권해요)'})})}
function seek(v,t){return new Promise(ok=>{let d=false;const f=()=>{if(d)return;d=true;v.removeEventListener('seeked',f);ok()};v.addEventListener('seeked',f);v.currentTime=Math.min(t,(v.duration||t)-.05);setTimeout(f,4000)})}
const tc=document.createElement('canvas');tc.width=240;tc.height=135;
function snap(v){const x=tc.getContext('2d');x.drawImage(v,0,0,240,135);return tc.toDataURL('image/jpeg',.7)}

/* 1) 장면 나누기: 1초마다 작은 화면을 비교해 크게 바뀌면 새 장면 (12초 넘으면 잘라요) */
async function scan(F){const url=await fUrl(F.id);if(!url)throw {message:'먼저 영화 원본을 불러와 주세요'};
  const v=await vOpen(url),dur=v.duration;if(!isFinite(dur)||dur<2)throw {message:'영화 길이를 읽지 못했어요'};
  const cv=document.createElement('canvas');cv.width=48;cv.height=27;const x=cv.getContext('2d',{willReadFrequently:true});
  const shots=[],th=[];let prev=null,ph=null,c0=0,fix=0,step=1;
  for(let t=.5;t<dur;t+=step){if(JOB&&JOB.stop)break;await seek(v,t);x.drawImage(v,0,0,48,27);const d=x.getImageData(0,0,48,27).data,h=new Float32Array(64);let md=0;
    for(let i=0;i<d.length;i+=4){h[(d[i]>>6)*16+(d[i+1]>>6)*4+(d[i+2]>>6)]++;if(prev)md+=Math.abs(d[i]-prev[i])+Math.abs(d[i+1]-prev[i+1])+Math.abs(d[i+2]-prev[i+2])}
    md=prev?md/(48*27*3):0;let hd=0;if(ph){for(let k=0;k<64;k++)hd+=Math.abs(h[k]-ph[k]);hd/=2*48*27}
    const cut=prev&&t-c0>=1.5&&(hd>.35||md>45),long=t-c0>=12;
    if(!prev){th.push(snap(v));fix=1}
    else if(cut||long){const b=+(t-step/2).toFixed(1);shots.push([+c0.toFixed(1),b,'','']);c0=b;th.push(snap(v));fix=1}
    else if(fix){th[th.length-1]=snap(v);fix=0}
    prev=d;ph=h;JOB&&JOB.onP&&JOB.onP(t/dur)}
  shots.push([+c0.toFixed(1),+dur.toFixed(1),'','']);v.src='';
  if(JOB&&JOB.stop&&shots.length<3)throw {message:'장면 나누기를 멈췄어요'};
  F.dur=+dur.toFixed(1);F.shots=shots;fPut(F);TH[F.id]=th.slice(0,shots.length);await thSave(F.id);return shots.length}

/* 썸네일만 다시 만들기 (다른 컴퓨터에서) */
async function rethumb(F){const url=await fUrl(F.id);if(!url)throw {message:'먼저 영화 원본을 불러와 주세요'};const v=await vOpen(url),th=[];
  for(const [i,s] of F.shots.entries()){if(JOB&&JOB.stop)break;await seek(v,s[0]+Math.min(1,(s[1]-s[0])/2));th.push(snap(v));JOB&&JOB.onP&&JOB.onP(i/F.shots.length)}
  v.src='';TH[F.id]=th;await thSave(F.id)}

/* 2) AI 태그: 썸네일 10장씩 제미나이에 보여 줘요 */
async function tag(F){const th=await thLoad(F.id);if(!th.length)throw {message:'썸네일이 없어요. 「썸네일 만들기」를 먼저 눌러 주세요'};
  const todo=F.shots.map((s,i)=>i).filter(i=>!F.shots[i][2]&&th[i]);let n=0;
  for(let a=0;a<todo.length;a+=10){if(JOB&&JOB.stop)break;const ids=todo.slice(a,a+10);
    const parts=ids.map(i=>({inlineData:{mimeType:'image/jpeg',data:th[i].split(',')[1]}}));
    const o=await ask(`영화 「${F.title||F.name}」의 장면 썸네일 ${ids.length}장이야 (순서대로 0~${ids.length-1}번).
장면마다 한국어 검색 태그 6~12개와 한 줄 설명을 붙여.
태그에 넣을 것: 장소, 사물, 인물의 겉모습(고흐, 남자, 여자, 노인, 아이 등), 행동, 시간대, 날씨, 색감, 그리고 인물의 감정·분위기(괴로움, 절망, 고독, 분노, 슬픔, 평온, 기쁨, 긴장 등).
영화 속 인물 이름은 확실할 때만 써.
JSON 하나만 출력: {"items":[{"i":0,"tags":"쉼표로 구분","desc":"30자 이내 한 줄"}]}`,null,{parts,timeout:120});
    for(const it of (o&&o.items)||[]){const i=ids[+it.i];if(i==null)continue;F.shots[i][2]=String(it.tags||'').slice(0,200);F.shots[i][3]=String(it.desc||'').slice(0,80)}
    n+=ids.length;fPut(F);JOB&&JOB.onP&&JOB.onP(n/todo.length)}
  return n}

/* 3) 찾기 */
function kwFind(F,q){const ws=q.toLowerCase().split(/[\s,]+/).filter(Boolean);if(!ws.length)return null;
  return F.shots.map((s,i)=>{const t=(s[2]+' '+s[3]).toLowerCase();let sc=0;for(const w of ws){if(t.includes(w))sc+=2;else if(w.length>=3&&t.includes(w.slice(0,2)))sc+=1}return [i,sc]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(x=>x[0])}
async function aiFind(F,q){const list=F.shots.map((s,i)=>s[2]?`${i}|${s[2]}|${s[3]}`:'').filter(Boolean).join('\n');if(!list)throw {message:'아직 태그가 없어요. 「AI 태그 붙이기」를 먼저 해 주세요'};
  const o=await ask(`아래는 영화 「${F.title||F.name}」의 장면 목록이야 (번호|태그|설명).\n찾는 장면: ${q}\n뜻이 가장 잘 맞는 장면 번호를 잘 맞는 순서대로 최대 24개 골라. 낱말이 똑같지 않아도 뜻이 맞으면 골라.\nJSON 하나만 출력: {"ids":[번호,...]}\n\n${list}`);
  return ((o&&o.ids)||[]).map(Number).filter(i=>F.shots[i])}

/* 4) 장면에 넣기: 그 구간을 재생하며 녹화해 소리 없는 작은 컷으로 */
async function clip(F,i){const url=await fUrl(F.id);if(!url)throw {message:'이 컴퓨터에 영화 원본이 없어요. 위에서 불러와 주세요'};
  const [t0,t1]=F.shots[i],len=Math.min(FMAX,Math.max(1,t1-t0));const v=await vOpen(url);await seek(v,t0);
  const mt=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));if(!mt)throw {message:'이 브라우저는 영상 잘라 내기를 못 해요 (크롬을 써 주세요)'};
  const st=v.captureStream?v.captureStream():v.mozCaptureStream();await v.play();
  const rec=new MediaRecorder(new MediaStream(st.getVideoTracks()),{mimeType:mt,videoBitsPerSecond:8e6}),ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  const done=new Promise(ok=>rec.onstop=ok);rec.start(250);
  await new Promise(ok=>{const f=()=>{if(v.currentTime>=t0+len||v.ended)ok();else requestAnimationFrame(f)};f()});
  rec.stop();await done;v.pause();v.src='';return {blob:new Blob(ch,{type:'video/webm'}),len}}
async function put(F,i,btn){if(JOB){toast('다른 작업이 끝나면 넣어 주세요');return}const s=cur();JOB={};const lb=btn&&btn.innerHTML;if(btn){btn.disabled=true}
  try{toast(`장면을 잘라 오는 중이에요… (약 ${Math.ceil(Math.min(FMAX,F.shots[i][1]-F.shots[i][0]))}초)`);const {blob,len}=await clip(F,i);if(!blob.size)throw {message:'잘라 내지 못했어요. 다시 눌러 주세요'};
    if(modeOf(s)!=='video')setMode(s,'video');s.cuts=s.cuts||[];const k='c'+uid();await idbPut(k,{blob});MURL[k]=URL.createObjectURL(blob);const th=(TH[F.id]||[])[i]||'';
    s.cuts.push({id:uid(),kind:'video',k,thumb:th,vd:len,start:0,end:null,kb:'none',from:'file',ext:'webm',cap:capOf(F),credit:`영화 · ${F.title||F.name} · ${mmss(F.shots[i][0])}`,film:{id:F.id,t:F.shots[i][0]}});
    cutSel=s.cuts.length-1;changed(true);thLabel();toast(`장면 ${sel+1}에 ${len.toFixed(1)}초 넣었어요 · 출처 자막이 붙어요`,'창 닫기',()=>$('filmDlg').close())}
  catch(e){toast(e&&e.message||'넣지 못했어요')}finally{JOB=null;if(btn&&btn.isConnected){btn.disabled=false;btn.innerHTML=lb}render()}}

/* 화면 */
function mount(){if($('filmDlg'))return;const st=document.createElement('style');st.textContent=`dialog#filmDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(1100px,95vw);max-height:92vh;padding:18px}dialog#filmDlg::backdrop{background:rgba(0,0,0,.5)}
#filmDlg .fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-top:10px}#filmDlg .fc{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--bg);display:flex;flex-direction:column}
#filmDlg .fc button.fth{border:0;padding:0;background:#000;aspect-ratio:16/9;cursor:pointer;position:relative;display:block;width:100%}#filmDlg .fc img{width:100%;height:100%;object-fit:cover;display:block}#filmDlg .fc .ft{position:absolute;left:6px;top:6px;background:rgba(0,0,0,.7);color:#fff;font-size:11px;font-weight:700;padding:2px 6px;border-radius:5px}
#filmDlg .fc .fno{color:#ccc;font-size:13px;display:flex;align-items:center;justify-content:center;height:100%}#filmDlg .fc .fb{padding:6px 8px;font-size:12px;line-height:1.4}#filmDlg .fc .fd{font-weight:700}#filmDlg .fc .fg{color:var(--mute)}#filmDlg .frow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}#filmDlg .fbar{height:6px;background:var(--bg);border-radius:4px;overflow:hidden;margin-top:6px}#filmDlg .fbar i{display:block;height:100%;background:var(--ac);width:0}`;document.head.appendChild(st);
  const d=document.createElement('dialog');d.id='filmDlg';d.setAttribute('aria-labelledby','filmT');d.innerHTML=`<div class="row" style="justify-content:space-between"><h2 id="filmT" style="margin:0">영화 장면</h2><button class="btn sm" id="filmClose">닫기</button></div><div id="filmBody"></div><input type="file" id="filmFile" accept="video/*,.mkv,.webm,.mp4,.mov" hidden>`;document.body.appendChild(d);
  d.addEventListener('click',onClick);$('filmFile').addEventListener('change',onFile);
  d.addEventListener('keydown',e=>{if(e.target.id==='filmQ'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();doFind(false)}});
  d.addEventListener('change',e=>{const F=F0();if(!F)return;if(e.target.id==='filmTitle'){F.title=e.target.value.trim();fPut(F)}if(e.target.id==='filmCap'){F.cap=e.target.value.trim();fPut(F)}if(e.target.id==='filmSel'){FID=e.target.value;RES=null;SHOWN=60;render()}});
  d.addEventListener('close',()=>{if(JOB)JOB.stop=1})}
async function render(){const b=$('filmBody');if(!b)return;const a=fAll(),F=F0(),ids=Object.keys(a);$('filmT').textContent=`영화 장면 · 장면 ${sel+1}에 넣기`;
  if(!F){b.innerHTML=`<p class="hint">영화를 한 번 불러오면 장면을 자동으로 나누고 AI가 태그를 붙여요. 그다음 낱말이나 문장으로 찾아 장면에 몇 초씩 넣을 수 있어요.</p><div class="frow"><button class="btn pri" data-f="newDrive">드라이브에서 영화 불러오기</button><button class="btn" data-f="newFile">내 컴퓨터 파일로</button></div>`;return}
  const have=await fHave(F.id),th=await thLoad(F.id),ns=(F.shots||[]).length,untag=(F.shots||[]).filter(s=>!s[2]).length;
  const job=JOB&&JOB.name?`<div class="frow"><b id="filmJob">${esc(JOB.name)}</b><button class="btn sm" data-f="stop">멈추기</button></div><div class="fbar"><i id="filmBar"></i></div>`:'';
  let h=`<div class="frow">${ids.length>1?`<select id="filmSel">${ids.map(k=>`<option value="${k}"${k===F.id?' selected':''}>${esc(a[k].title||a[k].name)}</option>`).join('')}</select>`:''}<label class="hint" style="margin:0">제목</label><input type="text" id="filmTitle" value="${esc(F.title||'')}" style="width:180px"><label class="hint" style="margin:0">출처 자막</label><input type="text" id="filmCap" value="${esc(F.cap||'')}" placeholder="${esc(capOf(F))}" style="width:220px"><button class="btn sm ghost" data-f="newDrive">+ 다른 영화</button></div>
  <div class="frow"><span class="hint" style="margin:0">원본: ${have?'이 컴퓨터에 있어요 ✓':'이 컴퓨터에 없어요 · 새 장면을 넣으려면 불러와 주세요'}</span>${have?'':`<button class="btn sm pri" data-f="getDrive">${F.driveId?'드라이브에서 불러오기':'드라이브에서 고르기'}</button><button class="btn sm" data-f="getFile">내 컴퓨터 파일로</button>`}</div>`;
  if(!ns)h+=`<div class="frow"><button class="btn pri" data-f="scan"${have&&!JOB?'':' disabled'}>장면 나누기 시작</button><span class="hint" style="margin:0">영화를 1초 간격으로 훑어요. 두 시간짜리면 5~10분쯤 걸려요. 이 창을 열어 두세요.</span></div>`;
  else h+=`<div class="frow"><span class="hint" style="margin:0">장면 ${ns}개 · 태그 ${ns-untag}개${F.dur?` · ${mmss(F.dur)}`:''}</span>${untag?`<button class="btn sm pri" data-f="tag"${th.length&&!JOB?'':' disabled'}>AI 태그 붙이기 (${untag}개 남음)</button>`:''}${th.length?'':`<button class="btn sm" data-f="rethumb"${have&&!JOB?'':' disabled'}>썸네일 만들기</button>`}<button class="btn sm ghost" data-f="rescan"${have&&!JOB?'':' disabled'}>장면 다시 나누기</button></div>
  <div class="frow"><input type="text" id="filmQ" class="grow" placeholder="예: 까마귀 밀밭 · 고흐가 괴로워하는 장면" autocomplete="off" value="${esc(RES?RES.q:'')}"><button class="btn pri" data-f="find">찾기</button><button class="btn" data-f="aifind">AI로 찾기</button>${RES?'<button class="btn sm ghost" data-f="all">전체 보기</button>':''}</div>`;
  h+=job;
  if(ns){const list=RES?RES.ids:F.shots.map((s,i)=>i),show=list.slice(0,SHOWN);
    h+=RES?`<p class="hint" style="margin:8px 0 0">「${esc(RES.q)}」 ${list.length}개${RES.ai?' · AI가 고른 순서':''}</p>`:'';
    h+=`<div class="fgrid">${show.map(i=>{const s=F.shots[i];return `<div class="fc"><button class="fth" data-put="${i}" title="이 장면을 지금 장면에 넣어요">${th[i]?`<img src="${th[i]}" alt="" loading="lazy">`:'<span class="fno">썸네일 없음</span>'}<span class="ft">${mmss(s[0])} · ${Math.min(FMAX,s[1]-s[0]).toFixed(0)}초</span></button><div class="fb">${s[3]?`<div class="fd">${esc(s[3])}</div>`:''}<div class="fg">${esc(s[2]||'태그 없음')}</div><button class="btn sm ghost" data-edit="${i}" style="margin-top:4px">태그 고치기</button></div></div>`}).join('')||'<p class="hint">찾은 장면이 없어요. 다른 낱말로 찾거나 「AI로 찾기」를 눌러 보세요.</p>'}</div>`;
    if(list.length>SHOWN)h+=`<div class="frow"><button class="btn sm" data-f="more">더 보기 (${list.length-SHOWN}개)</button></div>`}
  b.innerHTML=h}
function onFile(e){const f=e.target.files[0];e.target.value='';if(!f)return;const a=fAll();let F=e.target.dataset.attach&&a[e.target.dataset.attach];
  (async()=>{if(!F){F={id:'f'+uid(),name:f.name,title:f.name.replace(/\.[^.]+$/,''),cap:'',shots:[]};fPut(F);FID=F.id}await fStore(F,/\.mkv$/i.test(f.name)||/matroska/i.test(f.type)?new Blob([f],{type:'video/webm'}):f);toast('영화를 불러왔어요');render()})()}
async function fromDrive(F){$('filmDlg').close();let pick=F&&F.driveId?{id:F.driveId,name:F.name}:null;
  try{if(!pick)pick=await drivePick();if(!pick){$('filmDlg').showModal();render();return}
    if(!F){F={id:'f'+uid(),name:pick.name,title:pick.name.replace(/\.[^.]+$/,''),cap:'',shots:[],driveId:pick.id};fPut(F);FID=F.id}else{F.driveId=pick.id;fPut(F)}
    $('filmDlg').showModal();JOB={name:'드라이브에서 받는 중…'};await render();
    const blob=await driveGet(pick.id,(g,t)=>{const j=$('filmJob'),bar=$('filmBar');if(j)j.textContent=`드라이브에서 받는 중… ${(g/1e6).toFixed(0)}MB${t?` / ${(t/1e6).toFixed(0)}MB`:''}`;if(bar&&t)bar.style.width=(g/t*100)+'%'});
    await fStore(F,blob);toast('영화를 불러왔어요')}
  catch(e){toast(e&&e.message||'드라이브에서 불러오지 못했어요')}finally{JOB=null;if(!$('filmDlg').open)$('filmDlg').showModal();render()}}
async function runJob(name,fn){if(JOB)return;JOB={name,onP:p=>{const bar=$('filmBar');if(bar)bar.style.width=Math.round(p*100)+'%'}};await render();
  try{await fn()}catch(e){toast(e&&e.message||'멈췄어요')}finally{JOB=null;render()}}
async function doFind(ai){const F=F0(),q=($('filmQ').value||'').trim();if(!F||!q){toast('찾을 낱말을 적어 주세요');return}
  if(!ai){RES={q,ids:kwFind(F,q)||[],ai:0};SHOWN=60;render();return}
  const btn=document.querySelector('#filmDlg [data-f="aifind"]');if(btn){btn.disabled=true;btn.textContent='AI가 찾는 중…'}
  try{RES={q,ids:await aiFind(F,q),ai:1};SHOWN=60}catch(e){toast(e&&e.message||'AI로 찾지 못했어요')}render()}
function onClick(e){const b=e.target.closest('button');if(!b)return;const F=F0();
  if(b.id==='filmClose'){$('filmDlg').close();return}
  if(b.dataset.put!=null){put(F,+b.dataset.put,b);return}
  if(b.dataset.edit!=null){const i=+b.dataset.edit,s=F.shots[i],v=prompt(`${mmss(s[0])} 장면 태그 (쉼표로 구분)`,s[2]);if(v==null)return;s[2]=v.trim();fPut(F);render();return}
  const f=b.dataset.f;if(!f)return;
  if(f==='newFile'){$('filmFile').dataset.attach='';$('filmFile').click()}
  else if(f==='getFile'){$('filmFile').dataset.attach=F.id;$('filmFile').click()}
  else if(f==='newDrive')fromDrive(null);
  else if(f==='getDrive')fromDrive(F);
  else if(f==='scan'||f==='rescan'){if(f==='rescan'&&!confirm('장면을 다시 나누면 지금 태그가 모두 지워져요. 계속할까요?'))return;runJob('장면 나누는 중…',async()=>{const n=await scan(F);toast(`장면 ${n}개로 나눴어요. 이제 「AI 태그 붙이기」를 눌러 주세요`)})}
  else if(f==='rethumb')runJob('썸네일 만드는 중…',()=>rethumb(F));
  else if(f==='tag')runJob('AI가 태그 붙이는 중…',async()=>{const n=await tag(F);toast(`장면 ${n}개에 태그를 붙였어요`)});
  else if(f==='stop'){if(JOB)JOB.stop=1}
  else if(f==='find')doFind(false);else if(f==='aifind')doFind(true);
  else if(f==='all'){RES=null;SHOWN=60;render()}else if(f==='more'){SHOWN+=60;render()}}
window.filmOpen=()=>{mount();$('filmDlg').showModal();render()};
})();
