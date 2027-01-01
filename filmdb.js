/* 자료 DB 공통 부분 · DB 페이지(db.html)와 롱폼 스튜디오(index.html)가 함께 써요.
   - 영상 장면: localStorage 'longform-studio.films', 작품: 'longform-studio.works' → 둘 다 드라이브 설정 동기화(gdsync SKEYS)로 어느 컴퓨터에서나 같아요.
   - 장면 한 줄: [시작, 끝, 태그, 설명, 작품 찾기를 했으면 '', [작품 id…], 확인됨이면 1]
   - 영상 원본·썸네일: 이 브라우저(IndexedDB). 장면 파일은 드라이브 폴더에 올려요. */
window.FilmCore=dep=>{
const {idbGet,idbPut,ask,toast,gGet,openAiDlg,loadJs,driveToken,GD_CID_DEF,MURL}=dep;
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const mmss=x=>{x=Math.round(x);return `${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FK='longform-studio.films',WK='longform-studio.works',FMAX=5;
let TH={},JOB=null;
const rd=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'{}')[f]||{}}catch{return {}}};
const wr=(k,o)=>{try{localStorage.setItem(k,JSON.stringify({...o,t:Date.now()}))}catch{toast('브라우저 저장 공간이 모자라요')}try{window.GDS&&GDS.poke&&GDS.poke()}catch{}};
const fAll=()=>rd(FK,'films'),fSave=films=>wr(FK,{films}),wAll=()=>rd(WK,'works'),wSave=works=>wr(WK,{works});
function fPut(F){const a=fAll();a[F.id]=F;fSave(a)}
function fMerge(F,keys){const a=fAll(),c=a[F.id]||F;for(const k of keys)c[k]=F[k];a[F.id]=c;fSave(a)}
const capOf=F=>F.cap||`영화 「${F.title||F.name}」`;

/* 작품 */
const nrm=x=>String(x||'').toLowerCase().replace(/[\s'’"「」.]/g,'');
const wLabel=w=>w?`${w.ko||w.orig||''}${w.ko&&w.orig?`(${w.orig})`:''}${w.no?` ${w.no}`:''}`:'';
/* 글자(제목(원제)) 또는 {ko,orig,…}로 작품을 찾고, 없으면 만들어요. 번호가 다른 같은 제목은 다른 작품이에요 */
function wGet(x,ws){let o=x;if(typeof x==='string'){x=x.trim();const hit=Object.values(ws).find(w=>nrm(wLabel(w))===nrm(x));if(hit)return hit.id;const m=x.match(/^(.+?)\s*\((.+)\)$/);o=m?{ko:m[1].trim(),orig:m[2].trim()}:{ko:x}}
  const c=v=>String(v||'').trim().slice(0,120);o={ko:c(o.ko),orig:c(o.orig),artist:c(o.artist),year:c(o.year),place:c(o.place),no:c(o.no)};if(!o.ko&&!o.orig)return null;
  const same=Object.values(ws).find(w=>!w.no&&!o.no&&nrm(w.ko)===nrm(o.ko)&&nrm(w.orig)===nrm(o.orig)&&(!w.year||!o.year||w.year===o.year));if(same)return same.id;
  const id='w'+uid();ws[id]={id,...o};return id}
const linked=(s,ws)=>(s[5]||[]).map(id=>ws[id]).filter(Boolean);

/* 원본 파일 */
async function fUrl(id){const k='film:'+id;if(MURL[k])return MURL[k];const r=await idbGet(k);if(r&&r.blob){MURL[k]=URL.createObjectURL(r.blob);return MURL[k]}return null}
async function fHave(id){return !!(await fUrl(id))}
async function fStore(F,blob){toast('영상을 이 브라우저에 저장하는 중이에요… (크면 1~2분)');await idbPut('film:'+F.id,{blob});const k='film:'+F.id;if(MURL[k])URL.revokeObjectURL(MURL[k]);MURL[k]=URL.createObjectURL(blob);if(!(await idbGet(k)))toast('브라우저 저장 공간이 모자라 이번에만 쓸 수 있어요')}
async function thLoad(id){if(TH[id]&&TH[id].length)return TH[id];const r=await idbGet('fth:'+id);TH[id]=(r&&r.th)||[];
  const F=fAll()[id];if(!TH[id].length&&F&&F.thumbFile){try{const b=await dGet(F.thumbFile);TH[id]=JSON.parse(await b.text())||[];await thSave(id)}catch{}}return TH[id]}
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

/* 드라이브: 장면 파일 폴더·올리기·받기 */
const DAPI='https://www.googleapis.com/drive/v3/files',DUP='https://www.googleapis.com/upload/drive/v3/files';
async function dTok(){return driveToken(gGet().gdCid||GD_CID_DEF)}
async function dGet(id){const r=await fetch(`${DAPI}/${encodeURIComponent(id)}?alt=media&supportsAllDrives=true`,{headers:{Authorization:'Bearer '+await dTok()}});if(!r.ok)throw {message:`드라이브에서 받지 못했어요 (${r.status})`};return r.blob()}
async function dDir(F){if(F.dir)return F.dir;let par='root';try{const d=JSON.parse(localStorage.getItem('vs.gd.dir')||'null');if(d&&d.p)par=d.p}catch{}
  const r=await fetch(`${DAPI}?fields=id&supportsAllDrives=true`,{method:'POST',headers:{Authorization:'Bearer '+await dTok(),'Content-Type':'application/json'},body:JSON.stringify({name:`영화장면 · ${F.title||F.name}`,parents:[par],mimeType:'application/vnd.google-apps.folder'})});
  if(!r.ok)throw {message:`드라이브 폴더를 만들지 못했어요 (${r.status})`};F.dir=(await r.json()).id;return F.dir}
async function dPut(dir,name,blob){const b='fl'+uid(),meta={name,parents:[dir]},body=new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${blob.type||'application/octet-stream'}\r\n\r\n`,blob,`\r\n--${b}--`]);
  for(let k=0;;k++){const r=await fetch(`${DUP}?uploadType=multipart&fields=id&supportsAllDrives=true`,{method:'POST',headers:{Authorization:'Bearer '+await dTok(),'Content-Type':'multipart/related; boundary='+b},body});
    if(r.ok)return (await r.json()).id;if(k<2&&(r.status>=500||r.status===429||r.status===401)){await sleep(3000*(k+1));continue}throw {message:`드라이브에 올리지 못했어요 (${r.status})`}}}
/* 장면 파일 만들기: 영화를 처음부터 한 번 재생하며 장면마다 소리 없는 720p 파일로 녹화해 드라이브에 올려요 */
async function convert(F){const url=await fUrl(F.id);if(!url)throw {message:'이 컴퓨터에 영화 원본이 없어요'};
  F.clips=F.clips||[];const dir=await dDir(F);fMerge(F,['dir']);
  if(!F.thumbFile){const th=await thLoad(F.id);if(th.length){F.thumbFile=await dPut(dir,'썸네일.json',new Blob([JSON.stringify(th)],{type:'application/json'}));fMerge(F,['thumbFile'])}}
  const v=await vOpen(url),W=1280,H=Math.round(1280*v.videoHeight/v.videoWidth/2)*2||720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));if(!mt)throw {message:'이 브라우저는 영상 녹화를 못 해요 (크롬을 써 주세요)'};
  const ext=mt.startsWith('video/mp4')?'mp4':'webm',st=cv.captureStream(30);let run=true;
  const draw=()=>{if(!run)return;try{x.drawImage(v,0,0,W,H)}catch{}requestAnimationFrame(draw)};draw();
  const up=[];let done=F.clips.filter(Boolean).length,saveN=0;
  try{for(let i=0;i<F.shots.length;i++){if(JOB&&JOB.stop)break;if(F.clips[i])continue;
    const [t0,t1]=F.shots[i],end=Math.min(t1,t0+12);
    if(v.paused||Math.abs(v.currentTime-t0)>.6){v.pause();await seek(v,t0);await v.play()}
    const rec=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:2.5e6}),ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};const stp=new Promise(ok=>rec.onstop=ok);rec.start(500);
    await new Promise(ok=>{const f=()=>{if(v.currentTime>=end||v.ended||(JOB&&JOB.stop))ok();else setTimeout(f,20)};f()});
    rec.stop();await stp;if(JOB&&JOB.stop&&v.currentTime<end-.3)break;
    const blob=new Blob(ch,{type:mt.split(';')[0]}),ii=i;
    up.push(dPut(dir,`${String(ii+1).padStart(4,'0')}_${mmss(t0).replace(':','m')}s.${ext}`,blob).then(id=>{F.clips[ii]=id;done++;if(++saveN%5===0)fMerge(F,['clips'])}).catch(e=>{JOB&&(JOB.err=e&&e.message)}));
    while(up.length>4)await up.shift();
    JOB&&JOB.onP&&JOB.onP(done/F.shots.length,`장면 파일 만드는 중… ${done}/${F.shots.length}`)}}
  finally{run=false;v.pause();await Promise.all(up);fMerge(F,['clips']);v.src=''}
  if(JOB&&JOB.err)toast(JOB.err);return F.clips.filter(Boolean).length}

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
  F.dur=+dur.toFixed(1);F.shots=shots;F.clips=[];fMerge(F,['dur','shots','clips']);TH[F.id]=th.slice(0,shots.length);await thSave(F.id);return shots.length}

/* 썸네일만 다시 만들기 (다른 컴퓨터에서) */
async function rethumb(F){const url=await fUrl(F.id);if(!url)throw {message:'먼저 영화 원본을 불러와 주세요'};const v=await vOpen(url),th=[];
  for(const [i,s] of F.shots.entries()){if(JOB&&JOB.stop)break;await seek(v,s[0]+Math.min(1,(s[1]-s[0])/2));th.push(snap(v));JOB&&JOB.onP&&JOB.onP(i/F.shots.length)}
  v.src='';TH[F.id]=th;await thSave(F.id)}

/* 2) AI 태그: 썸네일 10장씩 AI에 보여 줘요 */
async function tag(F){const th=await thLoad(F.id);if(!th.length)throw {message:'썸네일이 없어요. 「썸네일 만들기」를 먼저 눌러 주세요'};
  const todo=F.shots.map((s,i)=>i).filter(i=>!F.shots[i][2]&&th[i]);let n=0;
  for(let a=0;a<todo.length;a+=10){if(JOB&&JOB.stop)break;const ids=todo.slice(a,a+10);
    const parts=ids.map(i=>({inlineData:{mimeType:'image/jpeg',data:th[i].split(',')[1]}}));
    const o=await ask(`영화 「${F.title||F.name}」의 장면 썸네일 ${ids.length}장이야 (순서대로 0~${ids.length-1}번).
장면마다 한국어 검색 태그 6~12개와 한 줄 설명을 붙여.
태그에 넣을 것: 장소, 사물, 인물의 겉모습(고흐, 남자, 여자, 노인, 아이 등), 행동, 시간대, 날씨, 색감, 그리고 인물의 감정·분위기(괴로움, 절망, 고독, 분노, 슬픔, 평온, 기쁨, 긴장 등).
영화 속 인물 이름은 확실할 때만 써.
art에는 그림·데생·판화·조각 같은 미술 작품이나 작품 설명판이 화면에 보이면 true, 아니면 false를 써.
JSON 하나만 출력: {"items":[{"i":0,"tags":"쉼표로 구분","desc":"30자 이내 한 줄","art":false}]}`,null,{parts,timeout:120,cmodel:'claude-haiku-5-5'});
    const A=fAll(),C=A[F.id];if(!C)break;
    for(const it of (o&&o.items)||[]){const s=C.shots[ids[+it.i]];if(!s)continue;s[2]=String(it.tags||'').slice(0,200);s[3]=String(it.desc||'').slice(0,80);if(it.art===false)s[4]=''}
    fSave(A);n+=ids.length;JOB&&JOB.onP&&JOB.onP(n/todo.length,`AI가 태그 붙이는 중… ${n}/${todo.length}`)}
  return n}

/* 2-2) 작품 찾기: 장면마다 큰 화면 2장을 뽑아 그림·설명판을 보고 작품에 이어요 (확인 전으로) */
const noTitle=F=>(F.shots||[]).map((s,i)=>i).filter(i=>{const s=F.shots[i];return s[2]&&s[4]==null&&!(s[5]||[]).length});
function bigSnap(v){const c=document.createElement('canvas'),k=Math.min(1,1280/v.videoWidth);c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85).split(',')[1]}
async function titles(F){const todo=noTitle(F),url=await fUrl(F.id);let v=url?await vOpen(url):null,n=0,hit=0;
  const two=async(v,a,b)=>{const o=[];for(const p of [.3,.75]){await seek(v,a+(b-a)*p);o.push(bigSnap(v))}return o};
  try{for(let a=0;a<todo.length;a+=4){if(JOB&&JOB.stop)break;const ids=[],parts=[];
    for(const i of todo.slice(a,a+4)){const [t0,t1]=F.shots[i];let im;
      if(v)im=await two(v,t0,t1);
      else{const cid=(F.clips||[])[i];if(!cid)continue;const u=URL.createObjectURL(await dGet(cid));try{const c=await vOpen(u);im=await two(c,0,Math.min(12,t1-t0));c.src=''}finally{URL.revokeObjectURL(u)}}
      ids.push(i);for(const data of im)parts.push({inlineData:{mimeType:'image/jpeg',data}})}
    if(!ids.length)continue;
    const o=await ask(`영상 「${F.title||F.name}」의 장면 ${ids.length}개야. 장면마다 화면이 2장씩 순서대로 있어 (1·2번째 사진이 장면 0, 3·4번째 사진이 장면 1…).
장면에 보이는 미술 작품을 찾아.
- 옆 설명판 글씨가 읽히면 그 제목을 가장 먼저 믿어. 전시 구역 안내문의 제목은 작품 제목이 아니야.
- 설명판이 안 읽히면 그림을 보고 어느 작품인지 확실할 때만 써. 비슷한 그림이 여러 점이라 헷갈리면 쓰지 마. 짐작하지 마.
- 크게 보이는 작품부터 최대 3개. 없거나 모르면 빈 배열.
- ko는 한국어 제목, orig는 원제(영어), artist는 작가(한국어), year는 연도. artist와 year는 모르면 빈 글자.
JSON 하나만 출력: {"items":[{"i":0,"works":[{"ko":"","orig":"","artist":"","year":""}]}]}`,null,{parts,timeout:120});
    const A=fAll(),C=A[F.id],ws=wAll();if(!C)break;
    for(const it of (o&&o.items)||[]){const s=C.shots[ids[+it.i]];if(!s)continue;const w=[...new Set((Array.isArray(it.works)?it.works:[]).slice(0,3).map(x=>x&&wGet(x,ws)).filter(Boolean))];
      s[4]='';if(w.length&&!(s[5]||[]).length){hit++;s[5]=w;s[6]=0}}
    wSave(ws);fSave(A);n+=ids.length;JOB&&JOB.onP&&JOB.onP(n/todo.length,`작품 찾는 중… ${n}/${todo.length}`)}}
  finally{if(v)v.src=''}
  return hit}
/* 작품 표가 생기기 전에 태그 앞에 적어 둔 제목을 작품으로 옮겨요 */
function migrate(){const A=fAll(),ws=wAll();let n=0;for(const F of Object.values(A))for(const s of F.shots||[])if(s[4]&&!(s[5]||[]).length){const t=String(s[4]).split(',').filter(Boolean);s[5]=t.map(x=>wGet(x,ws)).filter(Boolean);s[6]=0;s[2]=String(s[2]).split(',').filter(x=>!t.includes(x)).join(',');s[4]='';n++}if(n){wSave(ws);fSave(A)}return n}

/* 3) 찾기: [영상 id, 장면 번호] 목록을 돌려줘요. fid가 없으면 모든 영상에서 */
const pool=fid=>{const A=fAll();return (fid?[A[fid]].filter(Boolean):Object.values(A)).flatMap(F=>(F.shots||[]).map((s,i)=>[F.id,i,s]))};
const wText=(s,ws)=>linked(s,ws).map(w=>`${wLabel(w)} ${w.artist||''}`).join(' ');
function kwFind(q,fid){const w=q.toLowerCase().split(/[\s,]+/).filter(Boolean),ws=wAll();if(!w.length)return [];
  return pool(fid).map(([f,i,s],n)=>{const a=wText(s,ws).toLowerCase(),t=`${s[2]} ${s[3]}`.toLowerCase();let sc=0;for(const x of w){if(a.includes(x))sc+=3;else if(t.includes(x))sc+=2;else if(x.length>=3&&(a+t).includes(x.slice(0,2)))sc+=1}return [f,i,sc,n]}).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]||a[3]-b[3]).map(x=>[x[0],x[1]])}
async function aiFind(q,fid){const ws=wAll(),P=pool(fid),list=P.map(([f,i,s],n)=>s[2]?`${n}|${wText(s,ws)}|${s[2]}|${s[3]}`:'').filter(Boolean).join('\n');if(!list)throw {message:'아직 태그가 없어요'};
  const o=await ask(`아래는 영상 장면 목록이야 (번호|작품|태그|설명).\n찾는 장면: ${q}\n뜻이 가장 잘 맞는 장면 번호를 잘 맞는 순서대로 최대 24개 골라. 낱말이 똑같지 않아도 뜻이 맞으면 골라.\nJSON 하나만 출력: {"ids":[번호,...]}\n\n${list}`);
  return ((o&&o.ids)||[]).map(Number).filter(n=>P[n]).map(n=>[P[n][0],P[n][1]])}

/* 4) 장면에 넣기: 그 구간을 재생하며 녹화해 소리 없는 작은 컷으로 */
async function clip(F,i){const url=await fUrl(F.id);if(!url)throw {message:'이 컴퓨터에 영상 원본이 없어요. 소재 보관함에서 불러와 주세요'};
  const [t0,t1]=F.shots[i],len=Math.min(FMAX,Math.max(1,t1-t0));const v=await vOpen(url);await seek(v,t0);
  const mt=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));if(!mt)throw {message:'이 브라우저는 영상 잘라 내기를 못 해요 (크롬을 써 주세요)'};
  const st=v.captureStream?v.captureStream():v.mozCaptureStream();await v.play();
  const rec=new MediaRecorder(new MediaStream(st.getVideoTracks()),{mimeType:mt,videoBitsPerSecond:8e6}),ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  const done=new Promise(ok=>rec.onstop=ok);rec.start(250);
  await new Promise(ok=>{const f=()=>{if(v.currentTime>=t0+len||v.ended)ok();else requestAnimationFrame(f)};f()});
  rec.stop();await done;v.pause();v.src='';return {blob:new Blob(ch,{type:'video/webm'}),len}}
return {FMAX,uid,mmss,fAll,fSave,fPut,fMerge,wAll,wSave,wGet,wLabel,linked,capOf,fUrl,fHave,fStore,thLoad,drivePick,driveGet,dGet,convert,scan,rethumb,tag,titles,noTitle,migrate,pool,kwFind,aiFind,clip,get TH(){return TH},get job(){return JOB},set job(v){JOB=v}};
};
