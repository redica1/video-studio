/* 구글 드라이브 자동 저장 · 롱폼 스튜디오(index.html)와 쇼츠 스튜디오(shorts.html)가 함께 써요.
   - 프로젝트(.json)와 소재(클립·사진·목소리)를 내 드라이브 「동영상프로젝트/08_웹앱저장」에 올려요.
   - 다른 브라우저·컴퓨터에서 구글로 로그인하면 드라이브의 프로젝트를 이 브라우저로 가져와요.
   - AI 키·채널·템플릿 설정은 드라이브의 「앱 전용 숨김 공간」(appDataFolder)에 보관해요. 폴더에 보이지 않고 이 앱만 읽어요.
   - 이 브라우저 저장은 그대로 두고(오프라인용), 드라이브는 그 사본을 맞춰 두는 방식이에요. */
(()=>{
if(window.GDS)return;
const CID_DEF='603964053161-40bauc23v0dk5q8cbh0fvelrr82rvp05.apps.googleusercontent.com';
const ROOT='1_nIyOHFtFxYXXNHksNywC-zTojQZftWz'; /* 내 드라이브 > 클로드 > 동영상프로젝트 */
const DIRN='08_웹앱저장', MEDN='소재', FALLBACK='동영상프로젝트 웹앱저장';
const S_DRIVE='https://www.googleapis.com/auth/drive', S_APP='https://www.googleapis.com/auth/drive.appdata';
const API='https://www.googleapis.com/drive/v3/', UP='https://www.googleapis.com/upload/drive/v3/files';
const GSI='https://accounts.google.com/gsi/client';
const LK={on:'vs.gd.on',tok:'vs.gd.tok',dir:'vs.gd.dir',map:'vs.gd.map',med:'vs.gd.med',set:'vs.gd.set',last:'vs.gd.last',noset:'vs.gd.noset'};
const GK='longform-studio.gemini';
const SKEYS=[GK,'longform-studio.channels','longform-studio.vspeed','vs.mytemplates','shorts-studio.channels','longform-studio.films'];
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

/* 페이지가 자기 저장 함수를 넘겨주면(롱폼은 메모리 사본이 있어서) 그걸 써요 */
const H={};
const KIND={
  lf:{db:['longform-studio-audio','tts'],
    async all(){if(H.lf)return await H.lf.all()||{};const o=await iget('longform-studio-kv','kv','projects');return o||lj('longform-studio.v1',{})},
    async put(p){if(H.lf)return H.lf.put(p);const o=(await iget('longform-studio-kv','kv','projects'))||{};o[p.id]=p;if(!await iput('longform-studio-kv','kv','projects',o))throw {message:'브라우저 저장소에 쓰지 못했어요'}}},
  sh:{db:['shorts-studio','clips'],
    async all(){return lj('shorts-studio.projects',{})},
    async put(p){const o=lj('shorts-studio.projects',{});o[p.id]=p;if(!ls('shorts-studio.projects',o))throw {message:'브라우저 저장 공간(5MB)이 꽉 찼어요. 쇼츠 하나를 지우고 다시 해 주세요'}}}
};
const real=p=>p&&typeof p==='object'&&p.id&&!p.isSample&&Array.isArray(p.scenes)&&(p.scenes.length||String(p.title||'').trim());

/* ---------- 구글 로그인 (토큰은 1시간짜리) ---------- */
let tok=null,exp=0;{const t=lj(LK.tok,null);if(t&&t.exp>Date.now()+60e3){tok=t.tok;exp=t.exp}}
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`)&&window.google?.accounts?.oauth2){ok();return}const e=document.createElement('script');e.src=src;e.async=true;e.onload=ok;e.onerror=()=>no({message:'구글 로그인 스크립트를 불러오지 못했어요'});document.head.appendChild(e)});
const cid=()=>{const g=lj(GK,{})||{};return g.gdCid||CID_DEF};
const live=()=>!!tok&&Date.now()<exp-60e3;
async function token(interactive){
  if(live())return tok;
  if(!interactive)throw {auth:true,message:'드라이브 연결이 끊겼어요'};
  if(!window.google?.accounts?.oauth2)await loadJs(GSI);
  return new Promise((ok,no)=>{
    const tc=google.accounts.oauth2.initTokenClient({client_id:cid(),scope:S_DRIVE+' '+S_APP,
      callback:r=>{if(r.error){no({message:'구글 로그인을 하지 못했어요 ('+r.error+')'});return}
        if(!google.accounts.oauth2.hasGrantedAllScopes(r,S_DRIVE,S_APP)){no({message:'드라이브 권한 체크 칸을 모두 켜 주세요'});return}
        tok=r.access_token;exp=Date.now()+(+r.expires_in||3600)*1000;ls(LK.tok,{tok,exp});ok(tok)},
      error_callback:e=>no({message:e&&e.type==='popup_failed_to_open'?'로그인 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요':'구글 로그인 창이 닫혔어요'})});
    tc.requestAccessToken({prompt:lj(LK.on,0)?'':'consent'})});
}
async function api(path,opt={}){
  const t=await token(false);
  const r=await fetch(/^https:/.test(path)?path:API+path,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+t}});
  if(r.status===401){tok=null;exp=0;try{localStorage.removeItem(LK.tok)}catch{}throw {auth:true,message:'드라이브 연결이 끊겼어요'}}
  if(!r.ok){let m='';try{m=(await r.json()).error?.message||''}catch{}throw {status:r.status,message:`드라이브 오류 (${r.status}) ${m}`.trim()}}
  return r;
}
const aj=async(p,o)=>(await api(p,o)).json();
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
  if(lj(LK.noset,0))return [];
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
let busy=false,again=false,state='off',msg='',errMsg='',prog='',setErr='';
const on=()=>!!lj(LK.on,0);
async function sync(){
  if(!on())return;
  if(!live()){setState('need');return}
  if(busy){again=true;return}
  busy=true;setState('sync');errMsg='';
  try{
    const d=await dirs();
    let got=[];setErr='';try{got=await syncSettings()}catch(e){if(e.auth)throw e;setErr=e&&e.message||'설정을 드라이브에 보관하지 못했어요';console.warn('설정 동기화 실패',e)}
    if(got.length&&H.settings)try{H.settings(got)}catch{}
    const rem=await remoteProjects(d),map=lj(LK.map,{}),rk={};
    for(const r of rem){const k=r.kind+':'+r.id;if(!rk[k]||rk[k].upd<r.upd)rk[k]=r}
    const ups=[],downs=[];
    for(const kind of ['lf','sh']){
      const loc=await KIND[kind].all(),pulled=[];
      /* 드라이브 → 이 브라우저 */
      for(const k in rk){const r=rk[k];if(r.kind!==kind)continue;const L=loc[r.id],m=map[k];
        if(!L){if(m&&m.fid===r.fid&&m.upd>=r.upd){ /* 이 브라우저에서 지운 프로젝트 → 드라이브 휴지통으로(30일 동안 되살릴 수 있어요) */
            try{await api(`files/${r.fid}?supportsAllDrives=true`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})})}catch(e){if(e.auth)throw e}
            delete map[k];continue}}
        else if(r.upd<=(L.updatedAt||0))continue;
        prog=`드라이브에서 가져오는 중: ${r.title}`;setState('sync');
        const p=await (await api(`files/${r.fid}?alt=media&supportsAllDrives=true`)).json();
        if(!p||!p.id)continue;
        if(L&&m&&(L.updatedAt||0)>m.upd&&real(L)){ /* 두 곳에서 따로 고쳤으면 이 브라우저 것을 사본으로 남겨요 */
          const c=clone(L);c.id=uid();c.title=(L.title||'')+' (이 브라우저 사본)';await KIND[kind].put(c)}
        await KIND[kind].put(p);map[k]={fid:r.fid,upd:+p.updatedAt||r.upd};pulled.push(p.id);downs.push([kind,p])}
      if(pulled.length&&H.changed)try{await H.changed(kind,pulled)}catch(e){console.warn(e)}
      /* 이 브라우저 → 드라이브 */
      const loc2=await KIND[kind].all();
      for(const id in loc2){const L=loc2[id];if(!real(L))continue;const k=kind+':'+id,r=rk[k],m=map[k],u=+L.updatedAt||0;
        if(r&&r.upd>=u){map[k]={fid:r.fid,upd:r.upd};continue}
        if(!r&&m&&m.gone&&u<=m.upd)continue;
        if(!r&&m&&!m.gone&&u<=m.upd){m.gone=1;continue} /* 다른 곳에서 지움 → 이 브라우저 것은 남겨 두고, 다시 고치면 그때 올려요 */
        prog=`드라이브에 저장 중: ${L.title||'제목 없음'}`;setState('sync');
        const fid=await pushProject(d,kind,L,r&&r.fid);map[k]={fid,upd:u};ls(LK.map,map);ups.push([kind,L])}
    }
    ls(LK.map,map);
    /* 소재 */
    const med=lj(LK.med,{}),todoUp=[],todoDown=[];
    for(const [kind,p] of ups)for(const key of mediaKeys(p)){const mk=kind+':'+key;if(!med[mk])todoUp.push([kind,key,mk])}
    for(const [kind,p] of downs)for(const key of mediaKeys(p)){const db=KIND[kind].db;if(!(await iget(db[0],db[1],key)))todoDown.push([kind,key,kind+':'+key])}
    if(todoUp.length||todoDown.length){
      const rm=await remoteMedia(d);for(const mk in rm)med[mk]=rm[mk].fid;ls(LK.med,med);
      let n=0;const got2={};
      for(const [kind,key,mk] of todoUp){if(rm[mk])continue;const db=KIND[kind].db,e=enc(await iget(db[0],db[1],key));if(!e)continue;
        prog=`소재 올리는 중 ${++n}/${todoUp.length}`;setState('sync');
        try{med[mk]=await upload(null,{name:`${kind}_${key}`,parents:[d.m],appProperties:{vsMk:cut(mk,100),vsT:e.t,vsR:String(e.rate||'')}},e.blob);ls(LK.med,med)}catch(er){if(er.auth)throw er;console.warn('소재 올리기 실패',key,er)}}
      n=0;
      for(const [kind,key,mk] of todoDown){const m=rm[mk];if(!m)continue;prog=`소재 받는 중 ${++n}/${todoDown.length}`;setState('sync');
        try{const b=await (await api(`files/${m.fid}?alt=media&supportsAllDrives=true`)).blob();const db=KIND[kind].db;await iput(db[0],db[1],key,await dec(b,m));(got2[kind]=got2[kind]||[]).push(key)}catch(er){if(er.auth)throw er;console.warn('소재 받기 실패',key,er)}}
      for(const kind in got2)if(H.media)try{H.media(kind,got2[kind])}catch{}
    }
    ls(LK.last,Date.now());prog='';setState('ok');
  }catch(e){prog='';if(e&&e.auth)setState('need');else{errMsg=e&&e.message||'드라이브에 저장하지 못했어요';setState('err');console.warn('드라이브 동기화 실패',e)}}
  finally{busy=false;if(again){again=false;setTimeout(sync,500)}}
}
let pokeT=0;
function poke(){if(!on())return;clearTimeout(pokeT);pokeT=setTimeout(sync,4000)}

/* ---------- 화면: 머리줄 버튼 + 창 ---------- */
let btn=null,dlg=null;
function setState(s){state=s;const last=lj(LK.last,0);
  msg=s==='off'?'드라이브 저장 켜기':s==='sync'?'드라이브에 저장 중…':s==='ok'?`드라이브 저장됨 ${md(last).split(' ')[1]||''}`:s==='need'?'드라이브 다시 연결':'드라이브 저장 오류';
  if(btn){btn.querySelector('span').textContent=msg;btn.dataset.st=s;btn.title=s==='need'?'구글 로그인이 1시간마다 끝나요. 누르면 바로 다시 이어져요':s==='err'?errMsg:prog||'구글 드라이브 저장'}
  if(dlg&&dlg.open)fillDlg(false);
}
const CSS=`#gdsBtn{display:inline-flex;align-items:center;gap:6px}#gdsBtn i{width:8px;height:8px;border-radius:50%;background:#9ca3af;display:inline-block}
#gdsBtn[data-st=ok] i{background:#16a34a}#gdsBtn[data-st=sync] i{background:#2563eb;animation:gdsP 1s infinite}#gdsBtn[data-st=need] i,#gdsBtn[data-st=err] i{background:#dc2626}
#gdsBtn[data-st=need],#gdsBtn[data-st=off]{border-color:#2563eb;color:#2563eb}
@keyframes gdsP{50%{opacity:.3}}
dialog#gdsDlg{border:1px solid var(--line,#ddd);border-radius:14px;background:var(--panel,#fff);color:var(--ink,#111);width:min(720px,95vw);max-height:90vh;padding:20px}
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
  btn.onclick=async()=>{if(state==='need'){try{await token(true);sync()}catch(e){openDlg(e.message)}return}openDlg()};
  dlg=document.createElement('dialog');dlg.id='gdsDlg';dlg.setAttribute('aria-labelledby','gdsT');document.body.appendChild(dlg);
  dlg.addEventListener('click',onDlgClick);dlg.addEventListener('input',e=>{if(e.target.id==='gdsQ')fillList()});
  dlg.addEventListener('change',e=>{if(e.target.id==='gdsFile')importFile(e.target.files[0]);if(e.target.id==='gdsSet'){ls(LK.noset,e.target.checked?0:1)}});
}
let remCache=null,listQ='';
async function openDlg(note){fillDlg(true,note);if(!dlg.open)dlg.showModal();if(on()&&live()){try{remCache=await remoteProjects(await dirs())}catch{}}fillList()}
function setTxt(){if(lj(LK.noset,0))return '설정은 이 브라우저에만 있어요.';if(setErr)return '설정 보관 오류: '+esc(setErr);const st=lj(LK.set,null);if(!st||!st.at)return on()?'설정은 다음 저장 때 드라이브에 보관돼요.':'드라이브 저장을 켜면 AI 키도 드라이브에 보관돼요.';return `설정 보관됨 ${md(st.at)} · AI 키 ${st.keys?'들어 있음 ✓':'없음 (AI 설정에서 키를 넣고 저장하세요)'}`}
function fillDlg(full,note){
  const d=lj(LK.dir,null),last=lj(LK.last,0),c=on(),lv=live();
  const stTxt=!c?'꺼져 있어요. 지금은 이 브라우저에만 저장돼요.':state==='need'?'구글 로그인이 끝났어요(1시간마다). 「다시 연결」을 누르면 이어서 저장해요.':state==='err'?'오류: '+esc(errMsg):state==='sync'?esc(prog||'저장 중…'):`켜져 있어요. 마지막 저장 ${md(last)}`;
  const head=`<h2 id="gdsT">구글 드라이브 저장</h2>
  <p class="hint" style="margin:0">작업이 내 구글 드라이브 <b>동영상프로젝트 › ${DIRN}</b> 폴더에 자동으로 저장돼요. 다른 브라우저·컴퓨터에서도 구글로 로그인하면 그대로 이어서 할 수 있어요. 이 브라우저 저장도 그대로 남아요(인터넷이 끊겨도 돼요).</p>
  <p id="gdsSt" style="margin:10px 0 0;font-weight:700">${note?esc(note)+'<br>':''}${stTxt}</p>
  <div class="gr">${!c?'<button class="btn sm pri" data-g="on">구글로 로그인하고 켜기</button>':(!lv?'<button class="btn sm pri" data-g="re">다시 연결</button>':'<button class="btn sm" data-g="now">지금 저장·가져오기</button>')}
  ${d?`<a class="btn sm" href="https://drive.google.com/drive/folders/${esc(d.p)}" target="_blank" rel="noopener">드라이브 폴더 열기</a>`:''}${c?'<button class="btn sm ghost" data-g="off">끄기</button>':''}</div>
  <label class="gr" style="font-size:13px;cursor:pointer"><input type="checkbox" id="gdsSet"${lj(LK.noset,0)?'':' checked'}> AI 키·채널·템플릿 설정도 드라이브에 보관 <span class="hint" style="margin:0">(폴더에 안 보이는 앱 전용 공간, 나만 읽을 수 있어요)</span></label>
  <p class="hint" id="gdsSetSt" style="margin:2px 0 0">${setTxt()}</p>`;
  if(full||!dlg.querySelector('#gdsHead')){dlg.innerHTML=`<div id="gdsHead">${head}</div>`+`<h3>프로젝트 찾기</h3>
  <p class="hint" style="margin:0">이 브라우저에 있는 롱폼·쇼츠와 드라이브에 있는 것을 모두 보여 줘요. 예전 작업이 안 보이면, 그 작업을 했던 브라우저(또는 주소)에서 이 창을 열고 드라이브 저장을 켜 주세요. 그 브라우저의 프로젝트가 모두 드라이브로 올라가요.</p>
  <div class="gr"><input type="search" id="gdsQ" placeholder="제목으로 찾기 (예: 고흐)" value="${esc(listQ)}"></div>
  <div id="gdsList"></div>
  <h3>파일로 백업</h3>
  <div class="gr"><button class="btn sm" data-g="exp">이 브라우저의 모든 프로젝트 파일로 받기 (.json)</button><label class="btn sm" style="cursor:pointer">백업 파일 불러오기<input type="file" id="gdsFile" accept=".json,application/json" hidden></label></div>
  <p class="hint">백업 파일에는 대본·장면 설정이 들어가요. 클립·목소리 파일은 크기 때문에 빠지니, 그건 드라이브 저장으로 옮겨 주세요. AI 키는 넣지 않아요.</p>
  <div class="gr" style="justify-content:flex-end"><button class="btn sm" data-g="close">닫기</button></div>`}
  else dlg.querySelector('#gdsHead').innerHTML=head;
}
async function fillList(){
  const box=dlg&&dlg.querySelector('#gdsList');if(!box)return;
  const q=listQ=(dlg.querySelector('#gdsQ')?.value||'').trim().toLowerCase(),rows={};
  for(const kind of ['lf','sh']){const o=await KIND[kind].all();for(const id in o){const p=o[id];if(!real(p))continue;rows[kind+':'+id]={kind,id,title:p.title||'',upd:+p.updatedAt||0,ar:p.ar||'',n:(p.scenes||[]).length,loc:1}}}
  for(const r of remCache||[]){const k=r.kind+':'+r.id,x=rows[k];if(x){x.drv=1;if(r.upd>x.upd)x.newer=1}else rows[k]={kind:r.kind,id:r.id,title:r.title,upd:r.upd,ar:r.ar,drv:1}}
  const arr=Object.values(rows).filter(x=>!q||String(x.title).toLowerCase().includes(q)).sort((a,b)=>b.upd-a.upd);
  box.innerHTML=arr.length?`<table><thead><tr><th>종류</th><th>제목</th><th>마지막 수정</th><th>어디에</th><th></th></tr></thead><tbody>${arr.map(x=>`<tr><td>${x.kind==='sh'?'쇼츠':x.ar==='9:16'?'세로':'롱폼'}</td><td>${esc(x.title||'제목 없음')}${x.n!=null?` <span class="hint" style="margin:0">· 장면 ${x.n}</span>`:''}</td><td>${md(x.upd)}</td><td>${x.loc&&x.drv?'<span class="tag d">드라이브 ✓</span>':x.loc?'<span class="tag o">이 브라우저만</span>':'<span class="tag">드라이브만</span>'}${x.newer?' <span class="tag">드라이브가 더 새것</span>':''}</td><td><button class="btn sm" data-open="${esc(x.kind+':'+x.id)}"${x.loc?'':' disabled title="드라이브 저장을 켜면 가져와요"'}>열기</button></td></tr>`).join('')}</tbody></table>`
    :`<p class="hint">${q?'찾는 제목이 없어요.':'아직 프로젝트가 없어요.'}</p>`;
}
async function onDlgClick(e){
  const o=e.target.closest('[data-open]');if(o){const [kind,id]=o.dataset.open.split(':');dlg.close();if(H.open)H.open(kind,id);return}
  const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
  if(g==='close'){dlg.close();return}
  if(g==='on'||g==='re'){try{await token(true);ls(LK.on,1);dirOk=false;fillDlg(false);await sync();remCache=await remoteProjects(await dirs()).catch(()=>remCache);fillDlg(false);fillList()}catch(er){fillDlg(false,er.message)}return}
  if(g==='now'){await sync();try{remCache=await remoteProjects(await dirs())}catch{}fillList();return}
  if(g==='off'){ls(LK.on,0);tok=null;exp=0;try{localStorage.removeItem(LK.tok)}catch{}setState('off');fillDlg(true);fillList();return}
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

/* 시작할 때: 드라이브가 꺼져 있거나 로그인이 끝났으면 먼저 로그인부터 권해요 (클라우드가 기본) */
function gate(){
  if(!dlg||dlg.open)return;const re=on();
  dlg.innerHTML=`<h2 id="gdsT">${re?'구글 드라이브에 다시 연결할까요?':'구글 드라이브로 시작할까요?'}</h2>
  <p style="margin:6px 0 0">${re?'구글 로그인이 끝났어요(1시간마다). 다시 연결하면 드라이브의 최신 작업을 가져오고, 고치는 대로 드라이브에 저장해요.':'구글로 로그인하면 작업·소재·AI 키가 내 드라이브(동영상프로젝트 › '+DIRN+')에 저장돼요. 어느 브라우저·컴퓨터에서든 로그인만 하면 그대로 이어서 할 수 있어요.'}</p>
  <div class="gr" style="margin-top:14px"><button class="btn pri" data-g="${re?'re':'on'}">구글로 ${re?'다시 연결':'로그인하고 시작'}</button><button class="btn sm ghost" data-g="close">이 브라우저에서만 하기</button></div>
  <p class="hint" id="gdsSt"></p>`;
  dlg.showModal();
  const h=async e=>{const b=e.target.closest('[data-g=on],[data-g=re]');if(!b)return;e.stopImmediatePropagation();b.disabled=true;
    try{await token(true);ls(LK.on,1);dirOk=false;dlg.close();setState('sync');await sync()}catch(er){b.disabled=false;const st=dlg.querySelector('#gdsSt');if(st)st.textContent=er.message}};
  dlg.addEventListener('click',h,{capture:true,once:false});dlg.addEventListener('close',()=>dlg.removeEventListener('click',h,{capture:true}),{once:true});
}
/* 로그인이 끝났을 때: 화면을 누르는 순간 조용히 다시 이어요(구글 창이 잠깐 떴다 닫혀요) */
let lastAuto=0;
document.addEventListener('pointerdown',e=>{
  if(!on()||live()||busy||e.target.closest('#gdsBtn,#gdsDlg')||Date.now()-lastAuto<5*60e3||!window.google?.accounts?.oauth2)return;
  lastAuto=Date.now();token(true).then(()=>sync()).catch(()=>setState('need'))},true);

window.GDS={
  hook(o){Object.assign(H,o||{})},
  start(){mountUi();setState(on()?(live()?'ok':'need'):'off');if(on())loadJs(GSI).catch(()=>{});else setTimeout(()=>loadJs(GSI).catch(()=>{}),3000);
    if(on()&&live())setTimeout(sync,1500);
    else if(!sessionStorage.getItem('vs.gd.ask'))setTimeout(()=>{try{sessionStorage.setItem('vs.gd.ask','1')}catch{}gate()},800);
    setInterval(()=>{if(on()&&live()&&!document.hidden)sync()},120e3);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on()&&live())sync()})},
  poke,sync,open:()=>openDlg(),
  token:interactive=>token(interactive),
  get on(){return on()}
};
})();
