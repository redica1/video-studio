/* 구글 드라이브 저장 · 롱폼 스튜디오(index.html)와 쇼츠 스튜디오(shorts.html)가 함께 써요.
   - 프로젝트(.json)는 내 드라이브 「동영상프로젝트/08_웹앱저장」에 저장해요. 원본은 언제나 드라이브예요.
     이 컴퓨터에는 빨리 열려고 받은 그대로의 사본만 둬요 (vs-hub-copy). 드라이브 목록과 수정 시각이 같을 때만 쓰고, 로그아웃하거나 다른 아이디로 들어오면 지워요.
   - 그래서 로그인해야 쓸 수 있어요. 열 때마다 드라이브에서 불러와요.
   - 소재(클립·사진·목소리)도 드라이브에 저장하고, 재생하려고 받은 파일만 브라우저에 임시로 둬요(IndexedDB, 없어지면 다시 받아요).
   - AI 키·채널·템플릿 설정은 드라이브의 「앱 전용 숨김 공간」(appDataFolder)에 보관해요.
   - 예전 버전이 브라우저에 남긴 프로젝트는 드라이브에 올린 걸 확인한 뒤에 지워요. */
(()=>{
if(window.GDS)return;
const CID_DEF='603964053161-40bauc23v0dk5q8cbh0fvelrr82rvp05.apps.googleusercontent.com';
const ROOT='1_nIyOHFtFxYXXNHksNywC-zTojQZftWz'; /* 내 드라이브 > 클로드 > 동영상프로젝트 */
const DIRN='08_웹앱저장', MEDN='소재', FALLBACK='동영상프로젝트 웹앱저장';
const S_DRIVE='https://www.googleapis.com/auth/drive', S_APP='https://www.googleapis.com/auth/drive.appdata';
/* 유튜브 읽기: 영상 목록의 조회수·좋아요·댓글 수. 허용하지 않아도 드라이브 저장은 그대로 돼요 */
const S_YT='https://www.googleapis.com/auth/youtube.readonly', YT='https://www.googleapis.com/youtube/v3/';
const API='https://www.googleapis.com/drive/v3/', UP='https://www.googleapis.com/upload/drive/v3/files';
const GSI='https://accounts.google.com/gsi/client';
const LK={on:'vs.gd.on',tok:'vs.gd.tok',dir:'vs.gd.dir',map:'vs.gd.map',med:'vs.gd.med',set:'vs.gd.set',last:'vs.gd.last',who:'vs.gd.who'};
const GK='longform-studio.gemini';
const SKEYS=[GK,'longform-studio.channels','longform-studio.vspeed','vs.mytemplates','vs.myicons','shorts-studio.channels','longform-studio.films','longform-studio.works','longform-studio.icons','vs.hub.cards','vs.hub.shorts','vs.hub.naver','vs.hub.d3','vs.hub.goods','vs.hub.music','vs.hub.cardstyle','vs.hub.lib'];
const KN={lf:'롱폼',sh:'쇼츠'};
const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch{return d}};
const ls=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const clone=o=>JSON.parse(JSON.stringify(o));
const md=t=>{if(!t)return '';const d=new Date(+t),z=n=>String(n).padStart(2,'0');return `${d.getMonth()+1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}`};
/* appProperties는 키+값 124바이트까지라 제목을 바이트 기준으로 줄여요 */
const cut=(s,n)=>{s=String(s||'');const e=new TextEncoder();while(e.encode(s).length>n)s=s.slice(0,-1);return s};

/* ---------- 브라우저 저장소 (페이지와 같은 IndexedDB를 열어요) ---------- */
const DBS={};
function odb(name,store){return DBS[name]||(DBS[name]=new Promise((ok,no)=>{const r=indexedDB.open(name,1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(store))r.result.createObjectStore(store)};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();delete DBS[name]};ok(d)};r.onerror=()=>{delete DBS[name];no(r.error)}}))}
async function iget(name,store,k){try{const d=await odb(name,store);return await new Promise(ok=>{const q=d.transaction(store).objectStore(store).get(k);q.onsuccess=()=>ok(q.result??null);q.onerror=()=>ok(null)})}catch{return null}}
async function iput(name,store,k,v){try{const d=await odb(name,store);return await new Promise(ok=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put(v,k);tx.oncomplete=()=>ok(true);tx.onerror=tx.onabort=()=>ok(false)})}catch{return false}}

async function idel(name,store,k){try{const d=await odb(name,store);await new Promise(ok=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).delete(k);tx.oncomplete=tx.onerror=tx.onabort=()=>ok()})}catch{}}

/* ---------- 프로젝트 사본: 바뀌지 않은 것은 다시 받지 않아요. 키 'lf:id' → {fid,upd,t: 드라이브에 있는 JSON 글자 그대로} ---------- */
const CP=['vs-hub-copy','p'];
const cpPut=(k,fid,upd,t)=>iput(CP[0],CP[1],k,{fid,upd,t});
async function cpAll(kind){try{const d=await odb(...CP);return await new Promise(ok=>{const o={},q=d.transaction(CP[1]).objectStore(CP[1]).openCursor(IDBKeyRange.bound(kind+':',kind+';'));
  q.onsuccess=()=>{const c=q.result;if(c){o[c.key]=c.value;c.continue()}else ok(o)};q.onerror=()=>ok(o)})}catch{return {}}}
async function cpClear(){try{const d=await odb(...CP);await new Promise(ok=>{const tx=d.transaction(CP[1],'readwrite');tx.objectStore(CP[1]).clear();tx.oncomplete=tx.onerror=tx.onabort=()=>ok()})}catch{}}

/* ---------- 프로젝트: 쓰는 동안은 메모리에 (원본은 드라이브) ---------- */
const H={};
const OLD={lf:'longform-studio.v1',sh:'shorts-studio.projects'};
const mem={lf:{},sh:lj(OLD.sh,null)||{}};
const legacy=new Set(Object.keys(mem.sh).map(id=>'sh:'+id));
let map={}; /* 'lf:id' → {fid,upd} : 드라이브에 저장된 상태 */
const dels=new Map(); /* 지웠지만 아직 드라이브에서 못 지운 것 */
let bootP=null;
const boot=()=>bootP||(bootP=(async()=>{
  const a=await iget('longform-studio-kv','kv','projects')||{},b=lj(OLD.lf,null)||{};
  for(const o of [a,b])for(const id in o){const c=mem.lf[id];if(!c||(+o[id].updatedAt||0)>(+c.updatedAt||0))mem.lf[id]=o[id];legacy.add('lf:'+id)}
  if(legacy.size)map=lj(LK.map,null)||{};else try{localStorage.removeItem(LK.map)}catch{}
})());
async function clearLegacy(){
  if(!legacy.size)return;
  for(const k of legacy){const [kind,id]=[k.slice(0,2),k.slice(3)],p=mem[kind][id];if(p&&real(p)&&!saved(k,p))return}
  try{localStorage.removeItem(LK.map);localStorage.removeItem(OLD.sh);localStorage.removeItem(OLD.lf)}catch{}
  await idel('longform-studio-kv','kv','projects');legacy.clear();
}
const KIND={
  lf:{db:['longform-studio-audio','tts'],all:()=>mem.lf,put:p=>{mem.lf[p.id]=p}},
  sh:{db:['shorts-studio','clips'],all:()=>mem.sh,put:p=>{mem.sh[p.id]=p}}
};
const saved=(k,p)=>!!map[k]&&map[k].upd>=(+p.updatedAt||0);
function unsaved(){if(dels.size||medBusy)return true;for(const kind of ['lf','sh'])for(const id in mem[kind]){const p=mem[kind][id];if(real(p)&&!saved(kind+':'+id,p))return true}return false}
const real=p=>p&&typeof p==='object'&&p.id&&!p.isSample&&Array.isArray(p.scenes)&&(p.scenes.length||String(p.title||'').trim());

/* ---------- 구글 로그인 (토큰은 1시간짜리) ---------- */
let tok=null,exp=0;{const t=lj(LK.tok,null);if(t&&t.exp>Date.now()+60e3){tok=t.tok;exp=t.exp}}
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`)&&window.google?.accounts?.oauth2){ok();return}const e=document.createElement('script');e.src=src;e.async=true;e.onload=ok;e.onerror=()=>no({message:'구글 로그인 스크립트를 불러오지 못했어요'});document.head.appendChild(e)});
const cid=()=>{const g=lj(GK,{})||{};return g.gdCid||CID_DEF};
const live=()=>!!tok&&Date.now()<exp-60e3;
/* ---------- 아이디 로그인: 렌토 서버가 확인하고 1시간짜리 구글 열쇠를 줘요 (팝업 없이 저절로 이어져요)
   서버 준비가 안 됐으면(status.ready=false) 예전처럼 구글로 로그인해요 ---------- */
const HUBAPI=window.HUB_API||'https://www.lentoart.com/api/hub/',HK={s:'vs.hub.session',r:'vs.hub.ready',i:'vs.hub.id'};
let hubOn=false,checking=false,hubP=null;
const hubS=()=>hubOn?lj(HK.s,''):'';
const can=()=>live()||!!hubS();
async function hubCheck(){
  let r=lj(HK.r,false);
  try{const j=await (await fetch(HUBAPI+'status',{signal:AbortSignal.timeout(6000)})).json();r=!!j.ready;ls(HK.r,r)}catch{}
  hubOn=r;if(!hubOn)return;
  if(hubS())ls(LK.on,1);else{tok=null;exp=0;try{localStorage.removeItem(LK.tok)}catch{}}
}
async function hubPost(path,o){
  let r;try{r=await fetch(HUBAPI+path,{method:'POST',signal:AbortSignal.timeout(20000),...o})}catch{throw {message:'서버에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요'}}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw {status:r.status,message:j.error||'서버에 연결하지 못했어요'};return j}
const hubTok=()=>hubP||(hubP=(async()=>{
  try{const j=await hubPost('google',{headers:{Authorization:'Bearer '+hubS()}});tok=j.token;exp=Date.now()+(+j.expiresIn||3600)*1000;ls(LK.tok,{tok,exp});return tok}
  catch(e){if(e.status===401||e.status===403){try{localStorage.removeItem(HK.s)}catch{}gateMsg=e.message;need=true;throw {auth:true,message:e.message}}throw e}
  finally{hubP=null}})());
async function hubLogin(id,password){
  const j=await hubPost('login',{headers:{'Content-Type':'application/json'},body:JSON.stringify({id,password})});
  if(lj(HK.i,'')!==id)await cpClear(); /* 다른 사람이 들어오면 앞사람의 사본을 지워요 */
  ls(HK.i,id);ls(HK.s,j.session);ls(LK.on,1);tok=null;exp=0;
  for(const k of [LK.tok,LK.who,LK.dir,LK.med])try{localStorage.removeItem(k)}catch{} /* 드라이브 계정이 달라졌을 수 있어 폴더를 다시 찾아요 */
  need=false;gateMsg='';dirOk=false;state='sync';gateDraw();sync()}
async function token(interactive,renew){
  if(live()&&(!renew||hubOn))return tok;
  if(hubOn){if(hubS())return hubTok();throw {auth:true,message:'다시 로그인해 주세요'}}
  if(!interactive)throw {auth:true,message:'드라이브 연결이 끊겼어요'};
  if(!window.google?.accounts?.oauth2)await loadJs(GSI);
  return new Promise((ok,no)=>{
    const tc=google.accounts.oauth2.initTokenClient({client_id:cid(),scope:[S_DRIVE,S_APP,S_YT].join(' '),login_hint:lj(LK.who,'')||undefined,
      callback:r=>{if(r.error){no({message:'구글 로그인을 하지 못했어요 ('+r.error+')'});return}
        if(!google.accounts.oauth2.hasGrantedAllScopes(r,S_DRIVE,S_APP)){no({message:'드라이브 권한 체크 칸을 모두 켜 주세요'});return}
        tok=r.access_token;exp=Date.now()+(+r.expires_in||3600)*1000;ls(LK.tok,{tok,exp});ok(tok)},
      error_callback:e=>no({message:e&&e.type==='popup_failed_to_open'?'로그인 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요':'구글 로그인 창이 닫혔어요'})});
    tc.requestAccessToken({prompt:lj(LK.on,0)?'':'consent'})});
}
async function api(path,opt={}){
  const t=await token(false);
  const r=await fetch(/^https:/.test(path)?path:API+path,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+t}});
  if(r.status===401){tok=null;exp=0;try{localStorage.removeItem(LK.tok)}catch{}if(hubS()&&!opt.again)return api(path,{...opt,again:true});throw {auth:true,message:'드라이브 연결이 끊겼어요'}}
  if(!r.ok){let m='';try{m=(await r.json()).error?.message||''}catch{}throw {status:r.status,message:`드라이브 오류 (${r.status}) ${m}`.trim()}}
  return r;
}
const aj=async(p,o)=>(await api(p,o)).json();
async function ytj(path){
  const r=await fetch(YT+path,{headers:{Authorization:'Bearer '+await token(false)}}),j=await r.json().catch(()=>({}));
  if(r.ok)return j;const e=j.error||{};
  throw {status:r.status,scope:r.status===403&&/insufficient/i.test(JSON.stringify([e.errors,e.details,e.message])),message:e.message||''};
}
const qs=q=>encodeURIComponent(q);
/* 파일 올리기: 작으면 한 번에(multipart), 크면 이어 올리기(resumable) */
async function upload(fid,meta,blob){
  const type=blob.type||'application/octet-stream',f='?fields=id&supportsAllDrives=true&uploadType=';
  if(blob.size>4e6){
    const r=await api(UP+(fid?'/'+fid:'')+f+'resumable',{method:fid?'PATCH':'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':type},body:JSON.stringify(meta)});
    const loc=r.headers.get('Location');
    if(loc){const t=await token(false);const u=await fetch(loc,{method:'PUT',headers:{Authorization:'Bearer '+t,'Content-Type':type},body:blob});if(!u.ok)throw {status:u.status,message:`드라이브에 올리지 못했어요 (${u.status})`};return (await u.json()).id}
  }
  const b='vs'+uid(),body=new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${type}\r\n\r\n`,blob,`\r\n--${b}--`]);
  return (await aj(UP+(fid?'/'+fid:'')+f+'multipart',{method:fid?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})).id;
}

/* ---------- 드라이브 폴더 ---------- */
let dirOk=false;
async function folder(name,parent){
  const r=await aj(`files?fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true&q=${qs(`name='${name.replace(/'/g,"\\'")}' and '${parent}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`)}`);
  if(r.files&&r.files.length)return r.files[0].id;
  return (await aj('files?fields=id&supportsAllDrives=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,parents:[parent],mimeType:'application/vnd.google-apps.folder'})})).id;
}
async function dirs(){
  let d=lj(LK.dir,null);
  if(d&&!dirOk){try{const f=await aj(`files/${d.p}?fields=id,trashed&supportsAllDrives=true`);if(f.trashed)d=null}catch(e){if(e.auth)throw e;d=null}}
  if(!d){let par=ROOT,name=DIRN;try{const f=await aj(`files/${ROOT}?fields=id,trashed,capabilities(canAddChildren)&supportsAllDrives=true`);if(f.trashed||f.capabilities?.canAddChildren===false)throw 0}catch(e){if(e&&e.auth)throw e;par='root';name=FALLBACK}
    const p=await folder(name,par);d={p,m:await folder(MEDN,p)};ls(LK.dir,d)}
  dirOk=true;return d;
}
async function remoteProjects(d){
  const out=[];let pt='';
  do{const r=await aj(`files?pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true&fields=nextPageToken,files(id,name,appProperties)&q=${qs(`'${d.p}' in parents and trashed=false and mimeType='application/json'`)}${pt?'&pageToken='+pt:''}`);
    for(const f of r.files||[]){const a=f.appProperties||{};if(KN[a.vsKind]&&a.vsId)out.push({fid:f.id,kind:a.vsKind,id:a.vsId,upd:+a.vsUpd||0,title:a.vsTitle||f.name.replace(/\.json$/,''),ar:a.vsAr||''})}
    pt=r.nextPageToken}while(pt);
  return out;
}
async function remoteMedia(d){
  const m={};let pt='';
  do{const r=await aj(`files?pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true&fields=nextPageToken,files(id,appProperties)&q=${qs(`'${d.m}' in parents and trashed=false`)}${pt?'&pageToken='+pt:''}`);
    for(const f of r.files||[]){const a=f.appProperties||{};if(a.vsMk)m[a.vsMk]={fid:f.id,t:a.vsT||'b',rate:+a.vsR||0}}
    pt=r.nextPageToken}while(pt);
  return m;
}
const pname=(kind,p)=>`${kind==='sh'?'쇼츠':p.ar==='9:16'?'세로':'롱폼'} - ${String(p.title||'').trim()||'제목 없음'}.json`.replace(/[\\/]/g,'·');
async function pushProject(d,kind,p,fid){
  const meta={name:pname(kind,p),mimeType:'application/json',appProperties:{vsKind:kind,vsId:String(p.id),vsUpd:String(p.updatedAt||0),vsAr:String(p.ar||''),vsTitle:cut(p.title,80)}};
  if(!fid)meta.parents=[d.p];
  return upload(fid,meta,new Blob([JSON.stringify(p)],{type:'application/json'}));
}

/* ---------- 소재: 프로젝트 안의 {k:'…'} 열쇠로 IndexedDB 파일을 찾아요 ---------- */
function mediaKeys(p){const out=new Set();const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(walk);return}
  if(typeof o.k==='string'&&o.k.length<100)out.add(o.k);for(const v of Object.values(o))if(v&&typeof v==='object')walk(v)};walk(p);return [...out]}
function enc(v){
  if(v instanceof Blob)return {blob:v,t:'b'};
  if(v&&v.blob instanceof Blob)return {blob:v.blob,t:'ob'};
  if(v&&v.pcm instanceof ArrayBuffer)return {blob:new Blob([v.pcm],{type:'application/octet-stream'}),t:'pcm',rate:v.rate||24000};
  return null;
}
async function dec(blob,m){if(m.t==='pcm')return {rate:m.rate||24000,pcm:await blob.arrayBuffer()};if(m.t==='ob')return {blob};return blob}

/* ---------- 설정(키·채널·템플릿) : appDataFolder/settings.json ---------- */
async function syncSettings(){
  const st=lj(LK.set,{fid:null,sv:{}});let fid=st.fid,rem=null;
  if(!fid){const r=await aj(`files?spaces=appDataFolder&fields=files(id)&q=${qs("name='settings.json'")}`);fid=r.files&&r.files[0]?.id||null}
  if(fid){try{rem=await (await api(`files/${fid}?alt=media`)).json()}catch(e){if(e.auth)throw e;if(e.status===404)fid=null;else throw e}}
  const rv=(rem&&rem.vals)||{},out={},got=[];let dirty=!fid;
  for(const k of SKEYS){
    const lv=localStorage.getItem(k),last=st.sv[k],r=rv[k];
    const lc=lv!=null&&lv!==last,rc=r!=null&&r!==last;
    let v=lv!=null?lv:r;
    if(rc&&(!lc||(k===GK&&((()=>{try{return (JSON.parse(r).t||0)>(JSON.parse(lv).t||0)}catch{return false}})())))){v=r}
    if(v!=null&&v!==lv){try{localStorage.setItem(k,v);got.push(k)}catch{}}
    if(v!=null){out[k]=v;if(v!==r)dirty=true}
  }
  if(got.includes(GK)){try{await iput('longform-studio-kv','kv','gemini',JSON.parse(out[GK]))}catch{}}
  if(dirty){const meta={name:'settings.json',mimeType:'application/json'};if(!fid)meta.parents=['appDataFolder'];fid=await upload(fid,meta,new Blob([JSON.stringify({vals:out,t:Date.now()})],{type:'application/json'}))}
  ls(LK.set,{fid,sv:out,at:Date.now(),keys:!!(out[GK]&&/"(key|ckey)":"[^"]/.test(out[GK]))});
  return got;
}

/* ---------- 맞추기 ---------- */
let busy=false,again=false,state='off',msg='',errMsg='',prog='',setErr='',medBusy=false,loaded=false;
let rdyOk,fullOk;const ready=new Promise(ok=>rdyOk=ok),full=new Promise(ok=>fullOk=ok);
const on=()=>!!lj(LK.on,0);
const pulls=kind=>!H.kinds||H.kinds.includes(kind);
const trash=fid=>api(`files/${fid}?supportsAllDrives=true`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});
/* 목록에 안 보이는 파일이 정말 지워졌는지 확인해요 (방금 만든 파일은 목록에 늦게 나와요) */
async function gone(fid){try{return !!(await aj(`files/${fid}?fields=trashed&supportsAllDrives=true`)).trashed}catch(e){if(e.status===404)return true;throw e}}
async function sync(){
  if(checking)return;
  if(!on()||!can()){setState(on()?'need':'off');return}
  if(busy){again=true;return}
  busy=true;setState('sync');errMsg='';
  try{
    await boot();
    if(!lj(LK.who,''))try{const w=(await aj('about?fields=user(emailAddress)')).user?.emailAddress;if(w)ls(LK.who,w)}catch(e){if(e.auth)throw e}
    const d=await dirs();
    let got=[];setErr='';try{got=await syncSettings()}catch(e){if(e.auth)throw e;setErr=e&&e.message||'설정을 드라이브에 보관하지 못했어요';console.warn('설정 동기화 실패',e)}
    if(got.length&&H.settings)try{H.settings(got)}catch{}
    const rem=await remoteProjects(d),rk={};
    for(const r of rem){const k=r.kind+':'+r.id;if(!rk[k]||rk[k].upd<r.upd)rk[k]=r}
    /* 앱에서 지운 프로젝트 → 드라이브 휴지통 (30일 동안 되살릴 수 있어요) */
    for(const [k,fid] of [...dels]){const f=rk[k]?.fid||fid;if(f)try{await trash(f)}catch(e){if(e.status!==404)throw e}dels.delete(k);delete rk[k];delete map[k]}
    for(const kind of ['lf','sh']){
      const loc=mem[kind],pulled=[],want=[];
      /* 드라이브 → 화면 */
      if(pulls(kind))for(const k in rk){const r=rk[k];if(r.kind===kind&&!(loc[r.id]&&r.upd<=(+loc[r.id].updatedAt||0)))want.push([k,r])}
      /* 사본의 수정 시각이 드라이브와 같으면 그대로 써요 */
      const cp=want.length?await cpAll(kind):{};for(const k in cp)if(!rk[k])idel(...CP,k);
      let n=0;const total=want.filter(([k,r])=>!(cp[k]&&cp[k].fid===r.fid&&cp[k].upd===r.upd)).length;
      const work=async()=>{for(let w;w=want.shift();){const [k,r]=w;
        const c=cp[k];let p=null;if(c&&c.fid===r.fid&&c.upd===r.upd)try{p=JSON.parse(c.t)}catch{}
        if(!p){const t=await (await api(`files/${r.fid}?alt=media&supportsAllDrives=true`)).text();p=JSON.parse(t);cpPut(k,r.fid,r.upd,t);
          prog=`불러오는 중 ${Math.min(++n,total||n)}/${total||n}`;setState('sync')}
        if(!p||!p.id||dels.has(k))continue;
        const L=loc[r.id];if(L&&(+L.updatedAt||0)>=(+p.updatedAt||r.upd))continue;
        if(L&&real(L)&&!saved(k,L)){const c=clone(L);c.id=uid();c.title=(L.title||'')+' (사본)';loc[c.id]=c} /* 두 곳에서 따로 고쳤으면 둘 다 남겨요 */
        loc[p.id]=p;map[k]={fid:r.fid,upd:+p.updatedAt||r.upd};pulled.push(p.id)}};
      await Promise.all(Array.from({length:12},work));
      /* 다른 곳에서 지운 프로젝트는 여기서도 빼요 */
      let dropped=0;
      for(const id of Object.keys(loc)){const k=kind+':'+id,m=map[k];if(!m||rk[k]||legacy.has(k))continue;
        if(!(await gone(m.fid))){rk[k]={fid:m.fid,kind,id,upd:m.upd};continue}
        const was=saved(k,loc[id]);delete map[k];if(was){delete loc[id];dropped++}}
      if((pulled.length||dropped)&&H.changed)try{await H.changed(kind,pulled)}catch(e){console.warn(e)}
      /* 화면 → 드라이브 */
      for(const id of Object.keys(loc)){const L=loc[id];if(!L||!real(L))continue;const k=kind+':'+id,r=rk[k],u=+L.updatedAt||0;
        if(r&&r.upd>=u){map[k]={fid:r.fid,upd:r.upd};continue}
        prog='';setState('sync');
        const t=JSON.stringify(L),fid=await pushProject(d,kind,L,r&&r.fid);map[k]={fid,upd:u};cpPut(k,fid,u,t)}
    }
    await clearLegacy();
    if(!loaded){loaded=true;rdyOk();gateDraw()}
    /* 소재 */
    const med=lj(LK.med,{}),todoUp=[],todoDown=[];
    /* 굿즈 사진과 음악 보관함은 프로젝트가 아니라 설정(vs.hub.goods · vs.hub.music)에 열쇠가 있어요 */
    const own=[['lf',lj('vs.hub.goods',{})],['lf',lj('vs.hub.music',{})],['lf',lj('vs.hub.lib',{})]];for(const kind of ['lf','sh'])for(const id in mem[kind])if(real(mem[kind][id]))own.push([kind,mem[kind][id]]);
    for(const [kind,p] of own){const db=KIND[kind].db;
      for(const key of mediaKeys(p)){const mk=kind+':'+key,has=okMed.has(mk)||!!(await iget(db[0],db[1],key));if(has)okMed.add(mk);
        if(has&&!med[mk])todoUp.push([kind,key,mk]);else if(!has&&!noMed.has(mk))todoDown.push([kind,key,mk])}}
    let fail=0;
    if(todoUp.length||todoDown.length){
      const rm=await remoteMedia(d);for(const mk in rm)med[mk]=rm[mk].fid;ls(LK.med,med);
      let n=0;const got2={};
      medBusy=todoUp.some(x=>!rm[x[2]]);
      for(const [kind,key,mk] of todoUp){n++;if(med[mk])continue;const db=KIND[kind].db,e=enc(await iget(db[0],db[1],key));if(!e)continue;
        prog=`소재 올리는 중 ${n}/${todoUp.length}`;setState('sync');
        try{med[mk]=await upload(null,{name:`${kind}_${key}`,parents:[d.m],appProperties:{vsMk:cut(mk,100),vsT:e.t,vsR:String(e.rate||'')}},e.blob);ls(LK.med,med)}catch(er){if(er.auth)throw er;fail++;console.warn('소재 올리기 실패',key,er)}}
      medBusy=false;n=0;
      for(const [kind,key,mk] of todoDown){n++;const m=rm[mk];if(!m){noMed.add(mk);continue}prog=`소재 받는 중 ${n}/${todoDown.length}`;setState('sync');
        try{const b=await (await api(`files/${m.fid}?alt=media&supportsAllDrives=true`)).blob();const db=KIND[kind].db;if(await iput(db[0],db[1],key,await dec(b,m)))okMed.add(mk);(got2[kind]=got2[kind]||[]).push(key)}catch(er){if(er.auth)throw er;console.warn('소재 받기 실패',key,er)}}
      for(const kind in got2)if(H.media)try{H.media(kind,got2[kind])}catch{}
    }
    prog='';fullOk();
    if(fail)throw {message:`소재 ${fail}개를 드라이브에 올리지 못했어요`};
    ls(LK.last,Date.now());setState('ok');
  }catch(e){prog='';medBusy=false;if(e&&e.auth)setState('need');else{errMsg=e&&e.message||'드라이브에 저장하지 못했어요';setState('err');console.warn('드라이브 동기화 실패',e)}}
  finally{busy=false;if(again){again=false;setTimeout(sync,500)}}
}
const okMed=new Set(),noMed=new Set();
/* 앱에서 프로젝트를 지울 때 */
function del(kind,id){const k=kind+':'+id;dels.set(k,map[k]?.fid||null);legacy.delete(k);delete mem[kind][id];delete map[k];idel(...CP,k);sync()}
let pokeT=0;
function poke(){clearTimeout(pokeT);pokeT=setTimeout(sync,2000)}

/* ---------- 화면: 머리줄 버튼 + 창 ---------- */
let btn=null,dlg=null,gt=null,gateMsg='',lock=false;
function setState(s){state=s;const last=lj(LK.last,0);
  msg=s==='off'?'드라이브 로그인':s==='sync'?'드라이브에 저장 중…':s==='ok'?`드라이브 저장됨 ${md(last).split(' ')[1]||''}`:s==='need'?'드라이브 다시 연결':'드라이브 저장 오류';
  if(btn){btn.querySelector('span').textContent=msg;btn.dataset.st=s;btn.title=s==='err'?errMsg:prog||'구글 드라이브'}
  if(dlg&&dlg.open)fillDlg(false);
  gateDraw();
}
const CSS=`#gdsBtn{display:inline-flex;align-items:center;gap:6px}#gdsBtn i{width:8px;height:8px;border-radius:50%;background:#9ca3af;display:inline-block}
#gdsBtn[data-st=ok] i{background:#16a34a}#gdsBtn[data-st=sync] i{background:#2563eb;animation:gdsP 1s infinite}#gdsBtn[data-st=need] i,#gdsBtn[data-st=err] i{background:#dc2626}
#gdsBtn[data-st=need],#gdsBtn[data-st=off]{border-color:#2563eb;color:#2563eb}
@keyframes gdsP{50%{opacity:.3}}
dialog#gdsDlg{border:1px solid var(--line,#ddd);border-radius:14px;background:var(--panel,#fff);color:var(--ink,#111);width:min(720px,95vw);max-height:90vh;padding:20px}
dialog#gdsGate{border:0;border-radius:14px;background:var(--panel,#fff);color:var(--ink,#111);width:min(360px,92vw);padding:28px 24px;text-align:center}#gdsGate h2{margin:0 0 16px;font-size:19px}#gdsGate p{margin:12px 0 0;font-size:14px}#gdsGate p:empty{display:none}
dialog#gdsGate::backdrop{background:rgba(0,0,0,.6)}
#gdsGate form{display:flex;flex-direction:column;gap:8px;text-align:left}#gdsGate [hidden]{display:none!important}#gdsGate label{font-size:14px;font-weight:700}#gdsGate input{width:100%;box-sizing:border-box;min-height:48px;padding:0 14px;border:1px solid var(--line,#ddd);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px}#gdsGate form .btn{min-height:50px;margin-top:8px;font-size:16px}
dialog#gdsDlg::backdrop{background:rgba(0,0,0,.45)}
#gdsDlg h2{margin:0 0 6px;font-size:19px}#gdsDlg h3{margin:16px 0 4px;font-size:15px}
#gdsDlg .gr{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
#gdsDlg table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}#gdsDlg td,#gdsDlg th{padding:6px 4px;border-bottom:1px solid var(--line,#eee);text-align:left;vertical-align:middle}
#gdsDlg th{color:var(--mute,#666);font-weight:600}#gdsDlg .tag{font-size:11px;border:1px solid var(--line,#ddd);border-radius:6px;padding:1px 5px;white-space:nowrap}
#gdsDlg .tag.d{border-color:#16a34a;color:#16a34a}#gdsDlg .tag.o{border-color:#d97706;color:#b45309}
#gdsDlg input[type=search]{flex:1;min-width:160px;padding:7px 10px;border:1px solid var(--line,#ddd);border-radius:8px;background:transparent;color:inherit}
#gdsList{max-height:44vh;overflow:auto}`;
function mountUi(){
  if(btn)return;
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  btn=document.createElement('button');btn.className='btn sm';btn.id='gdsBtn';btn.type='button';btn.innerHTML='<i></i><span></span>';
  const slot=document.querySelector('.hdr-r');if(slot)slot.insertBefore(btn,slot.firstChild);else{btn.style.cssText='position:fixed;right:12px;bottom:12px;z-index:50';document.body.appendChild(btn)}
  btn.onclick=()=>{if(state==='need'||state==='off')login();else openDlg()};
  gt=document.createElement('dialog');gt.id='gdsGate';gt.innerHTML='<h2>구글 드라이브 로그인</h2><form hidden><label for="hubId">아이디</label><input id="hubId" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required><label for="hubPw">비밀번호</label><input id="hubPw" type="password" autocomplete="current-password" required><button class="btn pri">로그인</button></form><button class="btn pri" type="button" id="gdsGo">구글로 로그인</button><p role="status"></p>';document.body.appendChild(gt);
  gt.addEventListener('cancel',e=>e.preventDefault());gt.addEventListener('close',()=>setTimeout(gateDraw,0));
  gt.querySelector('#gdsGo').onclick=()=>{if(can())sync();else login()};
  gt.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button'),pw=f.querySelector('#hubPw');b.disabled=true;gateMsg='';gateDraw();
    try{await hubLogin(f.querySelector('#hubId').value.trim(),pw.value);pw.value=''}catch(x){gateMsg=x&&x.message||'로그인하지 못했어요';gateDraw();pw.select()}finally{b.disabled=false}};
  dlg=document.createElement('dialog');dlg.id='gdsDlg';dlg.setAttribute('aria-labelledby','gdsT');document.body.appendChild(dlg);
  dlg.addEventListener('click',onDlgClick);dlg.addEventListener('input',e=>{if(e.target.id==='gdsQ')fillList()});
  dlg.addEventListener('change',e=>{if(e.target.id==='gdsFile')importFile(e.target.files[0])});
}
let remCache=null,listQ='';
async function openDlg(note){fillDlg(true,note);if(!dlg.open)dlg.showModal();if(can()){try{remCache=await remoteProjects(await dirs())}catch{}}fillList()}
function fillDlg(full,note){
  const d=lj(LK.dir,null),last=lj(LK.last,0),who=lj(LK.who,'');
  const stTxt=state==='err'?'오류: '+esc(errMsg):state==='sync'?esc(prog||'저장 중…'):state==='ok'?`저장됨 ${md(last)}`:'로그인이 필요해요';
  const head=`<h2 id="gdsT">구글 드라이브</h2>
  <p id="gdsSt" style="margin:6px 0 0;font-weight:700">${note?esc(note)+'<br>':''}${who?esc(who)+' · ':''}${stTxt}${setErr?'<br>'+esc(setErr):''}</p>
  <div class="gr"><button class="btn sm" data-g="now">지금 저장·가져오기</button>${d?`<a class="btn sm" href="https://drive.google.com/drive/folders/${esc(d.p)}" target="_blank" rel="noopener">드라이브 폴더 열기</a>`:''}<button class="btn sm ghost" data-g="off">로그아웃</button></div>`;
  if(full||!dlg.querySelector('#gdsHead')){dlg.innerHTML=`<div id="gdsHead">${head}</div>`+`<h3>프로젝트 찾기</h3>
  <div class="gr"><input type="search" id="gdsQ" placeholder="제목으로 찾기 (예: 고흐)" value="${esc(listQ)}"></div>
  <div id="gdsList"></div>
  <h3>파일로 백업</h3>
  <div class="gr"><button class="btn sm" data-g="exp">모든 프로젝트 파일로 받기 (.json)</button><label class="btn sm" style="cursor:pointer">백업 파일 불러오기<input type="file" id="gdsFile" accept=".json,application/json" hidden></label></div>
  <div class="gr" style="justify-content:flex-end"><button class="btn sm" data-g="close">닫기</button></div>`}
  else dlg.querySelector('#gdsHead').innerHTML=head;
}
async function fillList(){
  const box=dlg&&dlg.querySelector('#gdsList');if(!box)return;
  const q=listQ=(dlg.querySelector('#gdsQ')?.value||'').trim().toLowerCase(),rows={};
  for(const kind of ['lf','sh']){const o=await KIND[kind].all();for(const id in o){const p=o[id];if(!real(p))continue;rows[kind+':'+id]={kind,id,title:p.title||'',upd:+p.updatedAt||0,ar:p.ar||'',n:(p.scenes||[]).length,loc:1}}}
  for(const r of remCache||[]){const k=r.kind+':'+r.id,x=rows[k];if(x){x.drv=1;if(r.upd>x.upd)x.newer=1}else rows[k]={kind:r.kind,id:r.id,title:r.title,upd:r.upd,ar:r.ar,drv:1}}
  const arr=Object.values(rows).filter(x=>!q||String(x.title).toLowerCase().includes(q)).sort((a,b)=>b.upd-a.upd);
  box.innerHTML=arr.length?`<table><thead><tr><th>종류</th><th>제목</th><th>마지막 수정</th><th></th></tr></thead><tbody>${arr.map(x=>`<tr><td>${x.kind==='sh'?'쇼츠':x.ar==='9:16'?'세로':'롱폼'}</td><td>${esc(x.title||'제목 없음')}${x.n!=null?` <span class="hint" style="margin:0">· 장면 ${x.n}</span>`:''}</td><td>${md(x.upd)}</td><td><button class="btn sm" data-open="${esc(x.kind+':'+x.id)}">열기</button></td></tr>`).join('')}</tbody></table>`
    :`<p class="hint">${q?'찾는 제목이 없어요.':'아직 프로젝트가 없어요.'}</p>`;
}
async function onDlgClick(e){
  const o=e.target.closest('[data-open]');if(o){const [kind,id]=o.dataset.open.split(':');dlg.close();if(H.open)H.open(kind,id);return}
  const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
  if(g==='close'){dlg.close();return}
  if(g==='now'){if(!can()){dlg.close();login();return}await sync();try{remCache=await remoteProjects(await dirs())}catch{}fillList();return}
  if(g==='off'){if(H.flush)H.flush();if(unsaved()&&!confirm('드라이브에 아직 저장하지 못한 내용이 있어요. 로그아웃하면 사라져요.'))return;
    lock=true;await cpClear();for(const k of [HK.s,HK.i,LK.on,LK.tok,LK.dir,LK.med,LK.set,LK.who,LK.last])try{localStorage.removeItem(k)}catch{}location.reload();return}
  if(g==='exp'){const out={format:'video-studio-backup',v:1,at:Date.now(),lf:{},sh:{}};
    for(const kind of ['lf','sh']){const o=await KIND[kind].all();for(const id in o)if(real(o[id]))out[kind][id]=o[id]}
    const n=Object.keys(out.lf).length+Object.keys(out.sh).length,d=new Date(),z=x=>String(x).padStart(2,'0');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download=`영상스튜디오_백업_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
    fillDlg(false,`프로젝트 ${n}개를 파일로 받았어요`);return}
}
async function importFile(f){if(!f)return;let n=0;
  try{const o=JSON.parse(await f.text());
    const put=async(kind,p)=>{if(!real(p))return;const cur=(await KIND[kind].all())[p.id];if(cur&&(+cur.updatedAt||0)>=(+p.updatedAt||0))return;await KIND[kind].put(p);n++};
    if(o&&o.format==='video-studio-backup'){for(const kind of ['lf','sh'])for(const id in o[kind]||{})await put(kind,o[kind][id]);for(const kind of ['lf','sh'])if(H.changed)await H.changed(kind,Object.keys(o[kind]||{}))}
    else if(o&&o.id&&Array.isArray(o.scenes)){const kind=o.scenes.some(s=>s&&Array.isArray(s.clips))||o.om?'sh':'lf';await put(kind,o);if(H.changed)await H.changed(kind,[o.id])}
    else throw 0;
    fillDlg(false,`프로젝트 ${n}개를 불러왔어요${n?'':' (이미 같은 것이나 더 새것이 있어요)'}`);fillList();poke()}
  catch{fillDlg(false,'백업 파일을 읽지 못했어요')}}

/* 로그인 창: 드라이브에서 불러오기 전에는 닫을 수 없어요 */
let need=false;
function gateDraw(){
  if(!gt)return;
  const show=need||!loaded;
  if(show){
    const wait=checking||can()&&state==='sync',err=can()&&state==='err',ask=hubOn&&!wait&&!err;
    gt.querySelector('h2').textContent=checking?'컨텐츠 허브':wait?'드라이브에서 불러오는 중':hubOn&&!err?'컨텐츠 허브 로그인':'구글 드라이브 로그인';
    if(err)gt.querySelector('h2').textContent='드라이브에서 불러오지 못했어요';
    gt.querySelector('form').hidden=!ask;const b=gt.querySelector('#gdsGo');b.hidden=wait||ask;b.textContent=err?'다시 불러오기':'구글로 로그인';
    gt.querySelector('p').textContent=checking?'':wait?prog:err?errMsg:gateMsg;
    if(!gt.open){if(dlg&&dlg.open)dlg.close();gt.showModal()}
  }else if(gt.open)gt.close();
}
async function login(renew){
  if(hubOn){if(hubS())sync();else{need=true;setState('need')}return}
  try{await token(true,renew);ls(LK.on,1);need=false;gateMsg='';dirOk=false;state='sync';gateDraw();sync()}
  catch(e){if(live())return;gateMsg=e&&e.message||'구글 로그인을 하지 못했어요';need=true;setState(on()?'need':'off')}
}
/* 로그인은 1시간마다 끝나요. 끝나기 5분 전부터 화면을 누르면 다시 이어요. 실패하면 로그인 창을 띄워요 */
let asking=false,askT=0;
document.addEventListener('pointerdown',e=>{
  if(hubOn||!loaded||!on()||asking||(live()&&Date.now()-askT<60e3)||exp-Date.now()>5*60e3||e.target.closest('#gdsBtn,#gdsDlg,#gdsGate')||!window.google?.accounts?.oauth2)return;
  asking=true;askT=Date.now();login(true).finally(()=>asking=false)},true);
window.addEventListener('beforeunload',e=>{if(lock)return;try{H.flush&&H.flush()}catch{}if(loaded&&unsaved()){sync();e.preventDefault();e.returnValue=''}});

window.GDS={
  hook(o){Object.assign(H,o||{})},
  start(){mountUi();checking=true;setState('off');
    hubCheck().finally(()=>{checking=false;if(!hubOn)loadJs(GSI).catch(()=>{});setState(on()?(can()?'sync':'need'):'off');if(on()&&can())sync()});
    setInterval(()=>{if(on()&&can()&&!document.hidden)sync()},120e3);
    document.addEventListener('visibilitychange',()=>{if(checking||!on()||!can())return;if(document.hidden)try{H.flush&&H.flush()}catch{}sync()})},
  mem,boot,del,ready,full,
  poke,sync,open:()=>openDlg(),
  token:(interactive,renew)=>token(interactive,renew),
  json:path=>aj(path),
  yt:path=>ytj(path),
  /* 드라이브에 있는 파일 내용을 받아요 (완성 영상 보기) */
  blob:async fid=>(await api(`files/${encodeURIComponent(fid)}?alt=media&supportsAllDrives=true`)).blob(),
  /* 완성된 파일을 「동영상프로젝트」 안의 폴더에 새 파일로 저장해요 (있던 파일은 덮어쓰지 않아요) */
  async save(name,blob,sub){let par=ROOT;try{const f=await aj(`files/${ROOT}?fields=trashed,capabilities(canAddChildren)&supportsAllDrives=true`);if(f.trashed||f.capabilities?.canAddChildren===false)throw 0}catch(e){if(e&&e.auth)throw e;par=(await dirs()).p}
    return upload(null,{name,parents:[await folder(sub,par)]},blob)},
  /* 원고 사본: 「동영상프로젝트」 › sub 폴더에 구글 문서로 저장해요. 같은 key 는 같은 문서를 고쳐 써요 */
  async doc(key,name,md,sub){let par=ROOT;try{const f=await aj(`files/${ROOT}?fields=trashed,capabilities(canAddChildren)&supportsAllDrives=true`);if(f.trashed||f.capabilities?.canAddChildren===false)throw 0}catch(e){if(e&&e.auth)throw e;par=(await dirs()).p}
    for(const n of sub)par=await folder(n,par);
    const r=await aj(`files?fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true&q=${qs(`'${par}' in parents and trashed=false and appProperties has { key='vsDoc' and value='${key}' }`)}`),fid=r.files&&r.files[0]&&r.files[0].id;
    return upload(fid||null,{name,mimeType:'application/vnd.google-apps.document',appProperties:{vsDoc:key},...(fid?{}:{parents:[par]})},new Blob([md],{type:'text/markdown'}))},
  /* 허브 로그인 표 (허브 안에 여는 화면에 건네요) · 다시 로그인받기 */
  session:()=>hubS(),
  relogin(msg){try{localStorage.removeItem(HK.s)}catch{}gateMsg=msg||'';need=true;setState('need')},
  get on(){return on()}
};
})();
