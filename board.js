/* 영상 목록과 완성 영상 화면
   - 첫 화면(#home): 프로젝트 목록이에요. 프로젝트마다 유튜브 채널·템플릿·기본 설정이 따로예요.
   - 영상 목록(#list/프로젝트): 그 프로젝트에서 지금 만드는 영상, 앞으로 만들 영상, 완성한 영상을 한눈에 보고 지금 할 일을 눌러요.
   - 완성 영상(#review, 내보내기 안): 완성 영상을 보면서 장면마다 고칠 점을 적어요.
   프로젝트에 저장하는 값 (프로젝트 파일과 함께 드라이브에 저장돼요)
     flow  {topic:앞으로 만들 영상, ord:순서, ok:콘티 확정 시각, hide:숨김}
     memo  영상 전체에 남긴 고칠 점, scene.memo {t:글, at:시각, done:끝난 시각}
     final {fid:드라이브 영상 ID 또는 k:브라우저 저장 키, at, sig:[완성 때 장면 상태], t:[장면 시작 초](선택)} */
(()=>{
const $=id=>document.getElementById(id);
let X=null,esc=null;
const STAGES=['주제','콘티','목소리','완성'];
const CHIPS=['글씨 크게','글씨 줄이기','다른 화면으로','사진 넣기','말을 더 짧게'];
const flow=p=>p.flow||{};
const said=p=>(p.scenes||[]).filter(s=>String(s.narration||'').trim());
/* 예전에 만든 영상(flow 없음)은 목소리까지 다 있으면 확정한 것으로 봐요 */
const contiOk=p=>flow(p).ok?true:!p.flow&&said(p).length>0&&(!!p.approved||!!p.qkSaved||said(p).every(s=>s.tts));
const memoOn=s=>!!(s.memo&&String(s.memo.t||'').trim()&&!s.memo.done);
const memos=p=>(p.scenes||[]).filter(memoOn).length+(String(p.memo||'').trim()?1:0);
const hash=x=>{let h=5381;const s=JSON.stringify(x);for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const sceneSig=s=>hash([s.narration,s.tpl,s.f,s.style,s.mode||'',s.media||'',s.img&&(s.img.k||s.img.id)||'',(s.cuts||[]).map(c=>[c.k||c.url||'',c.start,c.end,c.len])]);
const changedAfter=p=>{const g=p.final&&p.final.sig;if(!g)return [];return p.scenes.filter(s=>g[s.id]!==sceneSig(s))};
const FIN={}; /* 드라이브에서 제목으로 찾은 완성 영상 */
const normT=t=>String(t||'').normalize('NFC').replace(/\.(mp4|mov|webm)$/i,'').replace(/[\\/:*?"<>|\s_]+/g,'');
const finalOf=p=>p.final||FIN[normT(p.title)]||null;
/* 0 주제 · 1 콘티 확인 · 2 목소리 · 3 영상 만들기 · 4 완성 */
function stageOf(p){
  if(finalOf(p))return 4;
  if(!said(p).length)return 0;
  if(!contiOk(p))return 1;
  return X.voiced(p)?3:2;
}
function todo(p){
  const st=stageOf(p),n=memos(p);
  if(st===0)return p.wiz&&p.wiz.story?['시나리오를 읽어 보고 장면으로 넘겨 주세요','시나리오 보기']:['시나리오를 쓸 차례예요','시나리오 쓰기'];
  if(need3(p))return ['3D 그림 콘티를 만들 차례예요','3D 만들기'];
  if(st===1)return ['콘티를 확인하고 확정해 주세요','장면 확인하기'];
  if(st===2)return ['목소리를 넣을 차례예요','목소리 넣기'];
  if(st===3)return ['영상 파일을 만들 차례예요','영상 만들기'];
  const c=changedAfter(p).length;
  return [n?`고칠 점 ${n}개를 남겨 두었어요`:c?`완성한 뒤 장면 ${c}개를 고쳤어요`:'영상을 보고 고칠 장면이 있으면 적어 주세요','영상 보기'];
}
async function readFinals(){
  if(!(window.GDS&&GDS.on&&GDS.json))return;
  try{const q=encodeURIComponent("mimeType contains 'video/' and 'me' in owners and trashed=false");
    const r=await GDS.json(`files?q=${q}&fields=files(id,name,createdTime)&orderBy=createdTime desc&pageSize=300`);
    for(const f of (r.files||[])){const k=normT(f.name);if(k&&!FIN[k])FIN[k]={fid:f.id,at:+new Date(f.createdTime)}}
    if(X.step()===0)home();else if(X.step()===5&&!X.P().final&&finalOf(X.P()))review();
  }catch(e){console.warn('완성 영상 찾기 실패',e)}
}

/* ---------- 유튜브: 올렸는지 · 조회수 · 좋아요 · 댓글 ---------- */
const YSM={};let YS=null; /* 프로젝트마다 따로 */
const ysOf=k=>YSM[k]||(YSM[k]={k,ok:false,need:false,v:{},byT:{},t:{},d:{},sh:new Set(),ids:new Set(),at:0,run:false,err:false});
const mine=()=>LIST.filter(p=>X.prjOf(p)===X.prj());
const ytGet=async(k,path)=>{try{return await GDS.yt(path)}catch(e){if(e&&e.scope)return YTUP.get(k,path);throw e}};
const ytNew=()=>mine().some(p=>p.yt&&p.yt.id&&!YS.ids.has(p.yt.id)); /* 아직 조회하지 않은 영상 */
const ytN=t=>String(t||'').normalize('NFC').replace(/^\s*\[[^\]]*\]/,'').replace(/#\S+/g,'').replace(/[^\p{L}\p{N}]+/gu,'').toLowerCase();
const ytIdOf=p=>p.yt&&p.yt.id||YS.byT[ytN(p.title)]||'';
/* 유튜브에 올라가 있으면 완성으로 쳐요. 지워져서 볼 수 없는 영상은 빼요 */
const upOf=p=>{const id=ytIdOf(p);return !!id&&!(YS.ok&&!YS.v[id]&&(p.yt&&p.yt.priv)!=='private'&&YS.ids.has(id))};
const isDone=p=>stageOf(p)>=4||upOf(p)||!!(p.ig&&p.ig.reel);
const ytLink=u=>(String(u).match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live|video)\/)([\w-]{11})(?![\w-])/)||[])[1]||'';
const thCan=p=>p.ar!=='9:16'||!!(p.news&&p.news.on);
const thBtn=p=>thCan(p)&&said(p).length?'<button type="button" data-b="ytsee">썸네일 보기</button>':'';
/* 예약: 아직 오지 않은 공개 시각 */
const at=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const pubOf=(p,v)=>{const t=Date.parse((v?v.pub:p&&p.yt&&p.yt.pub)||'');return t>Date.now()?at(t):''};
function igLine(p){const g=p.ig&&p.ig.reel;if(!g)return '';
  if(/^https:\/\/www\.instagram\.com\//.test(g.link||''))return `<a href="${esc(g.link)}" target="_blank" rel="noopener">인스타 릴스 올라감</a>`;
  return `<span>인스타 릴스 ${g.sched?esc(at(Date.parse(g.sched+':00+09:00')))+' 예약':'올라감'}</span>`}
const ytLine=p=>ytLine0(p)+igLine(p);
function ytLine0(p){
  const id=ytIdOf(p);
  if(!id)return YS.ok?(X.prjYt(YS.k)?'<span>업로드 안 됨</span>':'')+'<button type="button" data-b="ytadd">링크 넣기</button>'+thBtn(p):thBtn(p);
  const v=YS.v[id],pr=v?v.priv:p.yt&&p.yt.priv,n=(k,x)=>x==null?'':`${k} ${(+x).toLocaleString('ko-KR')}`;
  if(YS.ok&&!v&&pr!=='private'&&YS.ids.has(id))return '<span>유튜브에서 볼 수 없음</span><button type="button" data-b="ytadd">링크 넣기</button>'+thBtn(p);
  return `<a href="https://youtu.be/${esc(id)}" target="_blank" rel="noopener">${[pubOf(p,v)?`${pubOf(p,v)} 공개 예약`:pr==='private'?'업로드됨(비공개)':pr==='unlisted'?'업로드됨(일부 공개)':'업로드됨',...(v?[n('조회수',v.view),n('좋아요',v.like),n('댓글',v.com)]:[])].filter(Boolean).join(' · ')}</a>${thCan(p)?'<button type="button" data-b="ytth">썸네일 바꾸기</button>':''}`;
}
function ytDraw(){
  const el=$('v0');if(!el||el.dataset.on!=='list')return;
  el.querySelectorAll('.bdrow').forEach(li=>{const p=LIST.find(x=>x.id===li.dataset.id),y=li.querySelector('.bdyt');if(p&&y&&!y.querySelector('input'))y.innerHTML=ytLine(p)});
  const b=el.querySelector('[data-yton]');if(b)b.textContent=X.prjYt(YS.k)&&!YS.need?'바꾸기':'유튜브 연결';
}
async function ytLoad(force){
  const S=YS;if(!S||S.run||!mine().length&&!X.prjYt(S.k)||!(window.GDS&&GDS.on&&GDS.yt)||(!force&&S.at&&!ytNew()&&Date.now()-S.at<60e3))return;
  S.run=true;
  try{
    const byT={},v={},tt={},dd={},sh=new Set(),ids=new Set(mine().map(p=>p.yt&&p.yt.id).filter(Boolean));
    {const y=X.prjYt(S.k);if(y){const c=y.id;let pt='';
      do{const r=await ytGet(S.k,`playlistItems?part=snippet&maxResults=50&playlistId=UU${c.slice(2)}${pt?'&pageToken='+pt:''}`);
        for(const i of r.items||[]){const id=i.snippet.resourceId.videoId,k=ytN(i.snippet.title);ids.add(id);tt[id]=i.snippet.title;dd[id]=i.snippet.publishedAt;if(k&&!byT[k])byT[k]=id}
        pt=r.nextPageToken}while(pt);
      /* 숏츠만 모인 목록으로 숏츠와 롱폼을 나눠요. 없으면 모두 롱폼으로 봐요 */
      try{pt='';do{const r=await ytGet(S.k,`playlistItems?part=contentDetails&maxResults=50&playlistId=UUSH${c.slice(2)}${pt?'&pageToken='+pt:''}`);for(const i of r.items||[])sh.add(i.contentDetails.videoId);pt=r.nextPageToken}while(pt)}catch(e){if(e&&e.scope)throw e}}}
    const a=[...ids];
    for(let i=0;i<a.length;i+=50){const r=await ytGet(S.k,`videos?part=statistics,status&maxResults=50&id=${a.slice(i,i+50).join(',')}`);
      for(const x of r.items||[]){const s=x.statistics||{};v[x.id]={priv:x.status&&x.status.privacyStatus,pub:x.status&&x.status.publishAt||'',view:s.viewCount,like:s.likeCount,com:s.commentCount}}}
    Object.assign(S,{v,byT,ids,t:tt,d:dd,sh,ok:true,need:false,err:false,at:Date.now()});
  }catch(e){if(e&&e.scope)S.need=true;else{S.err=true;console.warn('유튜브 읽기 실패',e)}}
  finally{S.run=false}
  if(S!==YS){ytLoad();return}
  statDraw();
  const el=$('v0');if(el&&el.dataset.on==='list'&&[...el.querySelectorAll('.bdrow')].some(li=>{const p=LIST.find(x=>x.id===li.dataset.id);return p&&isDone(p)!==!!li.closest('[data-done]')}))await home();
  ytDraw();if(YS.ok&&!YS.need&&YS.ids.size&&Date.now()-YS.at<5e3&&ytNew())ytLoad();
}

/* ---------- 영상 목록 ---------- */
let LIST=[],asked=false,stF=''; /* stF: 제작 상태 칩 '' · ing · done */
/* 완성한 영상 번호: 프로젝트마다 먼저 올린(완성한) 영상이 1번. 숨긴 영상도 세어서 번호가 밀리지 않아요 */
const doneAt=p=>{const y=p.yt||{},f=finalOf(p)||{};return +(y.first||y.at||f.at||(p.wiz||{}).designed||p.updatedAt)||0};
const doneNos=l=>new Map(l.filter(isDone).sort((a,b)=>doneAt(a)-doneAt(b)||(a.id<b.id?-1:1)).map((p,i)=>[p.id,i+1]));
const day=t=>{if(!t)return '';const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일`};
const len=p=>{const f=finalOf(p);if(f&&!f.d)return '';const s=f?f.d:X.total(p);return s?`${Math.floor(s/60)}분 ${Math.round(s%60)}초`:''};
const bar=st=>`<ol class="bdst" aria-label="진행 단계">${STAGES.map((n,i)=>{const k=st>=4||i<(st===3?3:st)?'done':i===Math.min(st,3)?'now':'';return `<li class="${k}"${k==='now'?' aria-current="step"':''}>${n}</li>`}).join('')}</ol>`;
/* 콘텐츠 종류 표시: 목록 맨 앞에 */
/* 3D 숏츠: 3D로 쓰기 시작했거나(m3) 3D로 바꾼 복사본(d3) */
const is3=p=>!!(p.m3||p.d3&&!p.d3.one),need3=p=>!!(p.m3&&!p.d3&&said(p).length);
const kindOf=p=>is3(p)?`<span class="bdk t3">3D ${p.ar==='9:16'?'숏츠':'롱폼'}</span>`:p.ar==='9:16'?'<span class="bdk s">숏츠</span>':'<span class="bdk l">롱폼</span>';
function row(p,no){
  const up=(upOf(p)||!!(p.ig&&p.ig.reel))&&stageOf(p)<4,st=up?4:stageOf(p),n=memos(p),[tx,bt]=up?[n?`고칠 점 ${n}개를 남겨 두었어요`:'','장면 보기']:todo(p);
  return `<li class="bdrow" data-id="${esc(p.id)}"${no?' data-done':''}><button class="bdth" data-b="open" aria-label="${esc(p.title||'제목 없음')} 열기"><span class="stage"></span></button>
  <div class="bdtx"><h3>${kindOf(p)}<span class="bdk ${no?'dn">제작완료':'ig">제작중'}</span>${no?`<span class="bdn">${no}</span>`:''}${esc(p.title||'제목 없음')}</h3><p class="bdmt">${[said(p).length?`장면 ${p.scenes.length}개`:'',len(p),day(p.updatedAt)].filter(Boolean).join(' · ')}</p>${bar(st)}<p class="bdyt">${ytLine(p)}</p>${window.D3&&said(p).length&&!(need3(p)&&st<4)?`<button type="button" class="bd3" data-b="d3">${p.d3&&!p.d3.one?'3D 작업 이어 하기':p.m3?'3D 만들기':'3D로 바꾸기'}</button>`:''}</div>
  <div class="bddo"><p class="${n||st<4?'hot':''}">${tx}</p><div class="row"><button class="btn${st<4||n?' pri':''}" data-b="go">${bt}</button><button class="btn ghost sm" data-b="hide" title="목록 아래 「숨긴 영상」으로 옮겨요. 지워지지 않아요">숨기기</button></div></div></li>`;
}
function topicRow(p,i,n){
  const w=p.wiz||{},link=w.src==='link'?w.url:'';
  return `<li class="bdtp" data-id="${esc(p.id)}"><b class="bdno">${i+1}</b><div class="bdtx"><input type="text" data-b="title" value="${esc(p.title||'')}" aria-label="${i+1}번째 주제">${link?`<a href="${esc(link)}" target="_blank" rel="noopener">${esc(link.replace(/^https?:\/\//,''))}</a>`:''}</div>
  <div class="row"><button class="btn sm ghost" data-b="up" aria-label="위로"${i?'':' disabled'}>↑</button><button class="btn sm ghost" data-b="down" aria-label="아래로"${i<n-1?'':' disabled'}>↓</button><button class="btn sm ghost" data-b="rm">빼기</button><button class="btn sm pri" data-b="go">${w.story?'시나리오 보기':'시나리오 쓰기'}</button></div></li>`;
}
const topics=()=>mine().filter(p=>flow(p).topic&&!said(p).length&&!flow(p).hide).sort((a,b)=>(flow(a).ord||0)-(flow(b).ord||0));
/* 롱폼(가로) · 숏츠(세로) 탭: 고른 탭은 이 브라우저에 기억해요 */
/* 프로젝트 화면의 세 묶음. 모든 프로젝트가 같고, 안에 들어가는 것만 프로젝트마다 달라요 (hub.js SITE) */
const TABS=[['make','컨텐츠 제작'],['media','미디어 설정'],['stat','통계']];
let tab='make';try{const t=sessionStorage.getItem('vs.hub.tab');if(TABS.some(x=>x[0]===t))tab=t}catch{}
const num=n=>(+n||0).toLocaleString('ko-KR');
const setRow=(n,v,b,d)=>`<li><div><h3>${n}</h3><p>${v}</p>${d?`<small>${d}</small>`:''}</div><div class="row">${b}</div></li>`;
function media(pk,yt){
  const site=window.HUB&&HUB.site(pk),go=window.HUB?HUB.media(pk):{},ig=X.prjInsta(pk),dom=String(site||'').replace(/^https?:\/\/(www\.)?/,'');
  return `<section><h2>미디어</h2><ul class="bdset">
  ${site?setRow('사이트',`<a href="${esc(site)}" target="_blank" rel="noopener">${esc(dom)} ↗</a>`,go.site?`<button class="btn" type="button" data-hgo="${go.site}">사이트 설정</button>`:''):''}
  ${setRow('유튜브',yt?`<a href="https://www.youtube.com/channel/${esc(yt.id)}" target="_blank" rel="noopener">${esc(yt.name)} ↗</a>`:'연결 안 됨',`<button class="btn" type="button" data-yton>${yt&&!YS.need?'바꾸기':'유튜브 연결'}</button>`)}
  ${window.HUB&&HUB.nums(pk)?setRow('광고 픽셀 · 방문 측정',`<span id="bdTag">${tagTx(HUB.nums(pk))}</span>`,'<a class="btn" href="https://tagmanager.google.com/" target="_blank" rel="noopener">태그 관리자 ↗</a>','설정과 전환은 구글 태그 관리자에서 해요. 여기서는 연결됐는지만 보여 줘요'):''}
  ${ig?setRow('인스타그램',`<a href="https://www.instagram.com/${esc(ig.n.replace(/^@/,''))}/" target="_blank" rel="noopener">${esc(ig.n)} ↗</a>`,go.insta?`<button class="btn" type="button" data-hgo="${go.insta}">연결 상태 보기</button>`:''):''}
  </ul></section>
  <section><h2>콘텐츠마다 올릴 곳</h2><ul class="bdset">
  ${site?setRow('블로그 글',esc(dom)+(HUB.naver(pk)?' · 네이버 블로그 (다시 써서)':''),''):''}
  ${setRow('숏츠 영상',ig?'올릴 때 미리 체크해 둘 곳이에요':'유튜브 쇼츠',ig?[['yt','유튜브 쇼츠'],['ig','인스타 릴스']].map(([k,n])=>`<label class="bdck"><input type="checkbox" data-dest="${k}"${X.dest(pk).includes(k)?' checked':''}> ${n}</label>`).join(''):'')}
  ${setRow('롱폼 영상','유튜브','')}
  ${go.insta||site?setRow('카드뉴스','인스타그램',''):''}
  </ul></section>
  <section><h2>만들 때 쓰는 기본값</h2><ul class="bdset">${setRow('말투 · 목소리 · 영상 종류',esc(X.prjSum(pk)||'아직 정하지 않았어요'),'<button class="btn" type="button" data-pset>고치기</button>',esc(X.prjDesc(pk)))}</ul></section>`;
}
const ERR={login:'허브에 아이디로 로그인하면 보여요.',link:'지오래빗과 먼저 연결해 주세요. 미디어 설정의 인스타그램 「연결 상태 보기」에서 한 번만 하면 돼요.'};
function tagTx(o){if(o.err)return ERR[o.err]||'확인하지 못했어요';if(!o.d)return '확인하는 중이에요…';
  const d=o.d;return !d.gtm?'연결 안 됨':d.tags==null?`태그 관리자 연결됨 (${esc(d.gtm)})`:d.tags.length?`연결됨 · ${d.tags.join(', ')}`:`태그 관리자만 연결됨 (${esc(d.gtm)})`}
/* 올린 것 모두: 유튜브 · 인스타 · 사이트 글을 한 표로. 종류 칩으로 걸러요 */
const KD={b:['블로그 글','b'],s:['숏츠','s'],d:['3D 영상','t3'],l:['롱폼','l'],c:['카드뉴스','c'],e:['그 밖','e']},chip=k=>`<span class="bdk ${KD[k][1]}">${KD[k][0]}</span>`;
let alK='',alS='at',alN=20;
const ms=t=>Date.parse(String(t||'').replace(/([+-]\d\d)(\d\d)$/,'$1:$2'))||0;
const dy=t=>{if(!t)return '–';const d=new Date(t);return (d.getFullYear()===new Date().getFullYear()?'':`${d.getFullYear()}년 `)+day(t)};
function allRows(pk){
  const S=YS,own=Object.fromEntries(mine().map(p=>[ytIdOf(p),p]).filter(x=>x[0])),o=window.HUB&&HUB.nums(pk),d=o&&o.d,out=[];
  if(S&&S.ok)for(const [id,v] of Object.entries(S.v)){const p=own[id];out.push({k:p?is3(p)?'d':arOf(p):S.sh.has(id)?'s':'l',t:S.t[id]||p&&p.title||'제목 없음',u:'https://youtu.be/'+id,w:'유튜브',at:ms(S.d[id])||p&&p.yt&&(p.yt.first||p.yt.at)||0,view:v.view,like:v.like,com:v.com,
    note:v.priv&&v.priv!=='public'?pubOf(null,v)?pubOf(null,v)+' 공개 예약':v.priv==='private'?'비공개':'일부 공개':''})}
  for(const v of d&&d.insta?d.insta.items:[])out.push({k:{reel:'s',card:'c'}[v.kind]||'e',t:v.title||'글 없음',u:/^https:\/\/www\.instagram\.com\//.test(v.url)?v.url:'',w:'인스타그램',at:ms(v.at),like:v.likes,com:v.comments});
  for(const x of window.HUB&&HUB.posts(pk)||[])out.push({k:'b',t:x.title,u:x.url,w:'사이트',at:ms(x.at),view:d&&d.views?d.views[x.slug]||0:null});
  return out}
const tbl=l=>`<div class="bdtw"><table class="bdtb"><thead><tr><th scope="col">콘텐츠</th><th scope="col">올린 곳</th><th scope="col">올린 날</th><th scope="col">조회수</th><th scope="col">좋아요</th><th scope="col">댓글</th></tr></thead><tbody>${l.map(v=>`<tr><th scope="row">${chip(v.k)}${v.u?`<a href="${esc(v.u)}" target="_blank" rel="noopener">${esc(v.t)}</a>`:esc(v.t)}${v.note?` <small>${v.note}</small>`:''}</th><td>${v.w}</td><td>${dy(v.at)}</td>${['view','like','com'].map(k=>`<td>${v[k]==null?'–':num(v[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* 아직 못 받은 곳 안내 */
function allNote(pk){const o=window.HUB&&HUB.nums(pk);if(!o)return '';
  return o.err||o.d&&!o.d.insta?`<p class="bdemp bdnt">${o.err&&ERR[o.err]?'인스타그램: '+ERR[o.err]:'인스타그램 숫자를 불러오지 못했어요.'} <button class="btn sm" type="button" data-igre>다시 불러오기</button></p>`:!o.d?'<p class="bdemp bdnt">인스타그램을 불러오는 중이에요…</p>':''}
function allSec(pk){
  const a=allRows(pk),n=k=>a.filter(v=>v.k===k).length,ks=Object.keys(KD).filter(n);if(alK&&!ks.includes(alK))alK='';
  const l=a.filter(v=>!alK||v.k===alK).sort((x,y)=>(+y[alS]||0)-(+x[alS]||0)||y.at-x.at);
  return `<section><h2>올린 콘텐츠</h2><div class="bdfl"><div role="group" aria-label="종류">${[['','전체',a.length],...ks.map(k=>[k,KD[k][0],n(k)])].map(([k,t,c])=>`<button type="button" class="bdfc ${k&&KD[k][1]}" data-alk="${k}" aria-pressed="${k===alK}">${t} <b>${c}</b></button>`).join('')}</div>
   <label>순서 <select data-als>${[['at','최근 올린 순'],['view','조회수 많은 순'],['like','좋아요 많은 순'],['com','댓글 많은 순']].map(([k,t])=>`<option value="${k}"${k===alS?' selected':''}>${t}</option>`).join('')}</select></label></div>
   ${allNote(pk)}${l.length?tbl(l.slice(0,alN)):'<p class="bdemp">아직 올린 콘텐츠가 없어요.</p>'}${l.length>alN?`<button class="btn bdmore" type="button" data-almore>더 보기 ${l.length-alN}</button>`:''}${a.some(v=>v.k==='b')?'<p class="bdnt2">블로그 글에는 좋아요와 댓글이 없고, 인스타그램 조회수는 아직 가져오지 않아서 –로 보여요.</p>':''}</section>`}
function numsGo(force){const pk=X.prj(),o=window.HUB&&HUB.nums(pk,force?'force':'go');if(o&&o.run)o.run.then(()=>{if(X.prj()!==pk)return;statDraw();const t=$('bdTag');if(t)t.innerHTML=tagTx(o)})}
const nums4=a=>`<dl class="bdnum">${a.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function stat(pk){
  const go=window.HUB?HUB.media(pk):{},site=window.HUB&&HUB.site(pk),S=YS,yt=X.prjYt(pk),o=window.HUB&&HUB.nums(pk),sum=(l,k)=>l.reduce((a,v)=>a+(+v[k]||0),0);
  let y;
  if(!yt&&!S.ok||S.need&&!S.ok)y=`<p class="bdemp">${yt?'유튜브에 다시 로그인하면':'유튜브 채널을 연결하면'} 조회수가 보여요. <button class="btn" type="button" data-yton>유튜브 연결</button></p>`;
  else if(!S.ok)y=S.err?'<p class="bdemp">유튜브 숫자를 불러오지 못했어요. <button class="btn" type="button" data-ystat>다시 불러오기</button></p>':'<p class="bdemp">유튜브 숫자를 불러오는 중이에요…</p>';
  else{const l=Object.values(S.v);y=nums4([['영상',l.length+'편'],['조회수',num(sum(l,'view'))],['좋아요',num(sum(l,'like'))],['댓글',num(sum(l,'com'))]])}
  const g=o&&o.d&&o.d.insta&&o.d.insta.items,ig=g?nums4([['게시물',g.length+'개'],['릴스 · 카드뉴스',`${g.filter(v=>v.kind==='reel').length} · ${g.filter(v=>v.kind==='card').length}`],['좋아요',num(sum(g,'likes'))],['댓글',num(sum(g,'comments'))]]):'';
  return [`<section><h2>유튜브 <small>지금까지 쌓인 숫자</small></h2>${y}</section>${ig?`<section><h2>인스타그램 <small>${g.length>=200?'최근 200개':'지금까지 쌓인 숫자'}</small></h2>${ig}</section>`:''}${allSec(pk)}`,
  `${site?`<section><h2>사이트</h2>${go.stat?`<ul class="bdset">${setRow('방문 · 검색','방문자, 유입 경로, 많이 본 글, 구글·네이버 검색',`<button class="btn" type="button" data-hgo="${go.stat}">사이트 통계 보기</button>`)}</ul>`:'<p class="bdemp">이 사이트에는 아직 방문 통계가 없어요.</p>'}</section>`:''}`];
}
/* 댓글(com.js)은 쓰던 답글이 지워지지 않게 따로 그려요 */
function statDraw(){const b=$('bdStat');if(b)[b.innerHTML,$('bdStat2').innerHTML]=stat(X.prj());const c=$('bdCards');if(c){c.innerHTML=cardSec(X.prj());$('bdL').innerHTML=cardN(X.prj())}}
/* 카드뉴스 메뉴: 인스타에 올라간 카드뉴스 */
const cardN=pk=>{if(inHub(pk))return '';const n=allRows(pk).filter(v=>v.k==='c').length;return `<strong aria-hidden="true">올린 카드뉴스${n?` ${n}개`:''}</strong>`};
/* 허브에서 만든 카드뉴스: 영상마다 하나 (p.card) */
const inHub=pk=>!!window.CARD&&!!X.prjInsta(pk),hasCard=p=>p.card&&Array.isArray(p.card.l)&&p.card.l.length>2,cardUp=p=>(p.ig||{}).carousel;
const madeCards=()=>mine().filter(p=>hasCard(p)).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
const cardTitle=p=>String(p.card.l[0].t||p.title||'').replace(/[{}]/g,'').replace(/\n/g,' ');
function madeSec(pk){if(!inHub(pk))return '';const l=madeCards();return `<section><h2>만든 카드뉴스</h2>${l.length?`<ul class="bdcds">${l.map(p=>`<li><button type="button" data-cdo="${esc(p.id)}"><canvas data-cdv="${esc(p.id)}" width="324" height="405"></canvas><b>${esc(cardTitle(p))}</b><small>${p.card.l.length}장 · ${cardUp(p)?'인스타에 올림':'안 올림'}</small></button></li>`).join('')}</ul>`:'<p class="bdemp">아직 만든 카드뉴스가 없어요.</p>'}</section>`}
async function openCard(id){const p=LIST.find(x=>x.id===id);if(p&&await X.switchTo(p.id))CARD.open()}
/* 어느 영상으로 카드뉴스를 만들지 고르기 */
function pickCard(){let d=$('cdPick');if(!d){d=document.createElement('dialog');d.id='cdPick';d.setAttribute('aria-labelledby','cdPT');document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;d.close();if(b.dataset.id)openCard(b.dataset.id)})}
  const l=mine().filter(p=>p.ar==='9:16'&&said(p).length>2&&!hasCard(p)&&!flow(p).hide&&!is3(p)).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  d.innerHTML=`<div class="row" style="justify-content:space-between"><h2 id="cdPT" style="margin:0">어느 영상으로 만들까요?</h2><button type="button" class="btn sm">닫기</button></div>${l.length?`<ul>${l.map(p=>`<li><button type="button" data-id="${esc(p.id)}">${esc(p.title||'제목 없음')}</button></li>`).join('')}</ul>`:'<p class="bdemp">카드뉴스를 만들 숏츠 영상이 없어요.</p>'}`;d.showModal()}
function cardSec(pk){const l=allRows(pk).filter(v=>v.k==='c').sort((a,b)=>b.at-a.at);return `<section><h2${inHub(pk)?'':' class="bdsr"'}>올린 카드뉴스${inHub(pk)&&l.length?` ${l.length}개`:''}</h2>${allNote(pk)}${l.length?tbl(l.slice(0,alN)):allNote(pk)?'':'<p class="bdemp">아직 올린 카드뉴스가 없어요.</p>'}${l.length>alN?`<button class="btn bdmore" type="button" data-almore>더 보기 ${l.length-alN}</button>`:''}</section>`}
document.addEventListener('hubposts',()=>{if(YS)statDraw()});
/* 콘텐츠 종류 메뉴 (위쪽 둘째 줄) */
const KM=[['','전체'],['b','블로그 글'],['s','숏츠 영상'],['l','롱폼 영상'],['c','카드뉴스'],['3','3D 영상'],['g','굿즈']];
const kinds=pk=>{const m=window.HUB?HUB.make(pk):{};return KM.filter(([k])=>k==='b'?m.blog:k==='c'?m.card:k==='g'?!!window.GOODS&&pk!=='-':true)};
const arOf=p=>p.ar==='9:16'?'s':'l';
let arTab='';try{arTab=localStorage.getItem('vs.listAr')||''}catch{}
async function home(){
  const el=$('v0');if(!el)return;
  const atList=X.atList();
  LIST=await X.all();if(X.step()!==0||X.atList()!==atList)return;X.prjSel();
  if(!atList){
    const vis=LIST.filter(p=>!flow(p).hide),ks=X.prjs();if(vis.some(p=>X.prjOf(p)==='-'))ks.push('-');
    el.dataset.on='home';gnb('');
    el.innerHTML=`<div class="bdhead"><div class="bdht"><h1>프로젝트</h1><button class="btn pri" type="button" data-pnew>프로젝트 만들기</button></div></div>
    <ul class="bdpj">${ks.map(k=>{const y=X.prjYt(k);return `<li><button type="button" data-prj="${esc(k)}"><span class="bdth"><span class="stage"></span></span><b>${esc(X.prjName(k))}</b><small>영상 ${vis.filter(p=>X.prjOf(p)===k).length}편${k==='-'?'':` · ${y?esc(y.name):'유튜브 연결 안 됨'}`}</small></button></li>`}).join('')}</ul>`;
    el.querySelectorAll('[data-prj]').forEach(b=>{const p=vis.find(x=>X.prjOf(x)===b.dataset.prj&&said(x).length),th=b.querySelector('.bdth');if(p)X.thumb(th.querySelector('.stage'),p,said(p)[0],th.clientWidth)});
    return}
  if(document.activeElement&&el.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&el.dataset.on==='list')return;
  const pk=X.prj(),yt=X.prjYt(pk);YS=ysOf(pk);
  const all=mine(),tp=topics(),made=all.filter(p=>!flow(p).hide&&!tp.includes(p)),inTab=p=>arTab==='3'?is3(p):arTab!=='s'&&arTab!=='l'||arOf(p)===arTab&&!is3(p),show=made.filter(inTab),hid=all.filter(p=>flow(p).hide&&inTab(p));
  const nos=doneNos(all),done=show.filter(isDone).sort((a,b)=>nos.get(b.id)-nos.get(a.id)),ing=show.filter(p=>!isDone(p)),fix=show.reduce((a,p)=>a+memos(p),0);
  const at=pk==='-'?'make':tab,km=kinds(pk),kd=km.some(x=>x[0]===arTab)?arTab:'',mk=window.HUB?HUB.make(pk):{},vd=kd===''||kd==='s'||kd==='l'||kd==='3';gnb(pk,at,km,kd);
  const act={'':'',b:`<button class="btn pri" type="button" data-hgo="${mk.blog}">새 글 쓰기</button>`,s:`${pk!=='-'&&window.LAB?'<button class="btn" type="button" data-lab>숏츠 분석</button>':''}<button class="btn pri" type="button" data-mks>숏츠 만들기</button>`,l:'<button class="btn pri" type="button" data-mkl>롱폼 만들기</button>',c:inHub(pk)?'<button class="btn pri" type="button" data-cdnew>카드뉴스 만들기</button>':`<button class="btn pri" type="button" data-hgo="${mk.card}">카드뉴스 만들기</button>`,3:'<button class="btn pri" type="button" data-mk3>3D 만들기</button>',g:'<button class="btn pri" type="button" data-gzm>굿즈 만들기</button>'}[kd];
  el.dataset.on='list';
  el.innerHTML=`<div class="bdhead${at==='make'?'':' no'}"><div class="bdht"><h1 class="bdsr">${at==='make'?kd?km.find(x=>x[0]===kd)[1]:'전체 콘텐츠':TABS.find(x=>x[0]===at)[1]}</h1>${at==='make'&&vd?`<div class="bdfl"><div role="group" aria-label="제작 상태">${[['','전체',made.length?show.length:0],['ing','제작중',ing.length],['done','제작완료',done.length]].map(([k,t,c])=>`<button type="button" class="bdfc" data-stf="${k}" aria-pressed="${k===stF}">${t} <b>${c}</b></button>`).join('')}</div>${fix?`<span class="hot">고칠 점 ${fix}개</span>`:''}</div>`:''}${at==='make'&&!vd?`<div class="bdfl" id="bdL">${kd==='c'?inHub(pk)?'':cardN(pk):kd==='g'?`<strong aria-hidden="true">굿즈 ${GOODS.n(pk)}개</strong>`:''}</div>`:''}<div class="row bdrt">${at==='make'?act:''}</div></div></div>
  ${at==='media'?media(pk,yt):at==='stat'?(([a,b])=>`<div id="bdStat">${a}</div><div id="bdCom">${window.COM?COM.html(pk):''}</div><div id="bdStat2">${b}</div>`)(stat(pk)):`
  <div id="hubBox"></div>${kd==='c'?madeSec(pk):''}${kd==='c'?`<div id="bdCards">${cardSec(pk)}</div>`:''}${kd==='g'?`<section><h2 class="bdsr">굿즈 목록</h2>${GOODS.html(pk)}</section>`:''}${vd?`
  <section><h2 class="bdsr">영상 목록</h2>${(l=>l.length?`<ul class="bdl">${l.join('')}</ul>`:`<p class="bdemp">${{ing:'제작중인 영상이 없어요.',done:'제작완료한 영상이 없어요.'}[stF]||(kd==='3'?'아직 만든 3D 영상이 없어요. 「3D 만들기」를 눌러 주세요.':'아직 만든 영상이 없어요.')}</p>`)([...(stF==='done'?[]:ing.map(p=>row(p))),...(stF==='ing'?[]:done.map(p=>row(p,nos.get(p.id))))])}</section>
  ${kd||stF?'':`<section><h2>앞으로 만들 영상</h2>
   <form class="bdadd" id="bdAdd"><input type="text" id="bdNew" placeholder="만들고 싶은 주제나 글 주소를 넣어 주세요" aria-label="앞으로 만들 주제나 글 주소" autocomplete="off"><button class="btn pri">추가</button></form>
   ${tp.length?`<ul class="bdl">${tp.map((p,i)=>topicRow(p,i,tp.length)).join('')}</ul>`:'<p class="bdemp">아직 정한 주제가 없어요. 여기 넣은 것만 만들어요.</p>'}</section>`}
  ${hid.length?`<details class="bdhid"><summary>숨긴 영상 ${hid.length}편</summary><ul>${hid.map(p=>`<li data-id="${esc(p.id)}"><span>${kindOf(p)}${esc(p.title||'제목 없음')}</span><button class="btn sm" data-b="unhide">다시 보이기</button></li>`).join('')}</ul></details>`:''}`:''}
  <div id="hubSrc"></div>`}`;
  hub(kd==='g'||kd==='3'?'goods':at);if(at!=='make'||kd==='c')numsGo();
  el.querySelectorAll('.bdrow').forEach(li=>{const p=LIST.find(x=>x.id===li.dataset.id),s=said(p)[0];if(s)X.thumb(li.querySelector('.stage'),p,s,li.querySelector('.bdth').clientWidth)});
  el.querySelectorAll('[data-cdv]').forEach(v=>{const p=LIST.find(x=>x.id===v.dataset.cdv);if(p)CARD.cover(v,p).catch(()=>{})});
  if(!asked){asked=true;readFinals()}
  ytLoad();
}
/* 컨텐츠 허브(hub.js): 소재 표가 쓰는 영상과 할 일 */
function hub(at){if(!window.HUB)return;
  HUB[at==='make'?'box':'use']($('hubBox'),{pk:X.prj(),kind:arTab,vids:mine().filter(p=>!flow(p).hide),done:isDone,blank:ar=>X.newBlank(ar),
    open:id=>{const p=LIST.find(x=>x.id===id);if(p)open(p)},
    make:async({url,title,ar})=>{const p=X.blank({...X.prjBase(),title,topic:url,ar,flow:{},wiz:{src:'link',has:true,url,stage:'link',autoTitle:title}});await X.put(p);LIST=await X.all();await open(LIST.find(x=>x.id===p.id)||p)},
    /* 그 글의 유튜브 영상에서 릴스 뽑기 */
    short:async id=>{const p=LIST.find(x=>x.id===id);if(!p)return;await open(p);if(X.P().id===id)X.toSh()}})}
/* 위쪽 메뉴: 첫째 줄은 프로젝트마다 같은 세 묶음, 둘째 줄은 콘텐츠 종류 */
function gnb(pk,at,km,kd){
  const a=$('gnb'),b=$('gnb2');if(!a)return;a.hidden=!pk||pk==='-';b.hidden=!pk||at!=='make';
  {const l=$('siteLink'),u=pk&&window.HUB?HUB.site(pk):'';l.hidden=!u;if(u)l.href=u}
  const on=f=>f?' aria-current="page"':'';
  a.innerHTML=a.hidden?'':TABS.map(([k,n])=>`<button type="button" data-tab="${k}"${on(k===at)}>${n}</button>`).join('');
  b.innerHTML=b.hidden?'':km.map(([k,n])=>`<button type="button" data-ar="${k}"${on(k===kd)}>${n}</button>`).join('')}
document.addEventListener('click',e=>{
  const g=e.target.closest&&e.target.closest('#gnb [data-tab],#gnb2 [data-ar]');if(!g)return;alN=20;
  const sel=g.dataset.tab!=null?`#gnb [data-tab="${g.dataset.tab}"]`:`#gnb2 [data-ar="${g.dataset.ar}"]`;
  if(g.dataset.tab!=null){tab=g.dataset.tab;try{sessionStorage.setItem('vs.hub.tab',tab)}catch{}}else{arTab=g.dataset.ar;try{localStorage.setItem('vs.listAr',arTab)}catch{}}
  if(document.activeElement)document.activeElement.blur();window.scrollTo(0,0);home().then(()=>{const b=document.querySelector(sel);b&&b.focus({preventScroll:true})})});
async function put(p,fn){ /* 열려 있지 않은 영상도 고쳐요 */
  if(p.id===X.P().id){fn(X.P());X.touch()}
  else{fn(p);p.updatedAt=Date.now();await X.put(p)}
}
async function addTopic(v){
  const m=v.match(/https?:\/\/\S+/i),url=m?m[0]:'',name=v.replace(url,'').trim();
  const last=topics().pop(),title=name||url.replace(/^https?:\/\/(www\.)?/,'').slice(0,60);
  const p=X.blank({...X.prjBase(),title,topic:name||url,flow:{topic:1,ord:(last?flow(last).ord||0:0)+1},wiz:url?{src:'link',has:true,url,stage:'link',autoTitle:name?undefined:title}:{src:'topic',has:false,topic:name,stage:'topic'}});
  await X.put(p);
}
async function open(p,go){
  if(!await X.switchTo(p.id))return;
  const st=stageOf(X.P());
  if(st===0){X.write();return}
  X.setStep(st===4?5:go&&st===3&&!ytIdOf(X.P())?4:3);
}
function homeEv(el){
  el.addEventListener('submit',async e=>{if(e.target.id!=='bdAdd')return;e.preventDefault();const i=$('bdNew'),v=i.value.trim();if(!v){i.focus();return}i.value='';i.blur();await addTopic(v);await home();$('bdNew').focus()});
  el.addEventListener('change',e=>{if(e.target.dataset.als!=null){alS=e.target.value;alN=20;statDraw();el.querySelector('[data-als]').focus();return}if(e.target.dataset.dest){X.setDest(X.prj(),[...el.querySelectorAll('[data-dest]:checked')].map(b=>b.dataset.dest));return}if(e.target.dataset.b!=='title')return;const p=LIST.find(x=>x.id===e.target.closest('[data-id]').dataset.id),v=e.target.value.trim();if(!v||!p)return;
    put(p,q=>{const w=q.wiz||{};if(w.src==='topic'&&(!w.topic||w.topic===q.title))w.topic=v;q.title=v})});
  el.addEventListener('click',e=>{if(e.target.closest('[data-cdnew]')){pickCard();return}{const c=e.target.closest('[data-cdo]');if(c){openCard(c.dataset.cdo);return}}if(e.target.closest('[data-mk3]')){SHNEW.open({pk:X.prj(),plain:()=>X.newAr('9:16')},'d3');return}if(e.target.closest('[data-gzm]')){GOODS.make(X.prj());return}{const g=e.target.closest('[data-gz]');if(g){GOODS.open(X.prj(),g.dataset.gz);return}}{const g=e.target.closest('[data-hgo]');if(g){HUB.inside(g.dataset.hgo);return}}{const k=e.target.closest('[data-stf]');if(k){stF=k.dataset.stf;k.blur();home().then(()=>{const b=el.querySelector(`[data-stf="${stF}"]`);b&&b.focus({preventScroll:true})});return}}{const k=e.target.closest('[data-alk]');if(k){alK=k.dataset.alk;alN=20;statDraw();const b=el.querySelector(`[data-alk="${alK}"]`);b&&b.focus({preventScroll:true});return}}if(e.target.closest('[data-almore]')){alN+=50;statDraw();return}if(e.target.closest('[data-mks]')){const pk=X.prj();SHNEW.open({pk:pk==='-'?'':pk,plain:()=>X.newAr('9:16')});return}if(e.target.closest('[data-mkl]')){X.newAr('16:9');return}if(e.target.closest('[data-igre]')){numsGo(true);statDraw();return}if(e.target.closest('[data-ystat]')){YS.err=false;statDraw();ytLoad(true);return}if(e.target.closest('[data-lab]'))LAB.open(X.prj());if(e.target.closest('[data-pset]'))X.prjOpen(X.prj());if(e.target.closest('[data-pnew]'))X.prjOpen('+new');const b=e.target.closest('[data-prj]');if(b)X.goHome(true,b.dataset.prj);const v=e.target.closest('button[data-nav]');if(v)X.goHome(v.dataset.nav==='list');
    if(e.target.closest('[data-yton]'))YTUP.connect(X.prj()).then(ok=>ok&&home().then(()=>ytLoad(true))).catch(x=>X.toast(x&&x.message||'유튜브에 연결하지 못했어요'))});
  const ytSave=async i=>{if(i._x)return;i._x=1;const v=i.value.trim(),y=i.closest('.bdyt'),p=LIST.find(x=>x.id===i.closest('[data-id]').dataset.id);
    const id=ytLink(v);if(v&&!id)X.toast('유튜브 영상 주소가 아니에요');
    if(id&&p){await put(p,q=>{q.yt={...(q.yt||{}),id,priv:undefined}});y.innerHTML=ytLine(p);await ytLoad(true)}ytDraw();if(y.isConnected&&p)y.innerHTML=ytLine(p)};
  el.addEventListener('focusout',e=>{if(e.target.matches('.bdyt input'))ytSave(e.target)});
  el.addEventListener('keydown',e=>{if(!e.target.matches('.bdyt input')||e.isComposing)return;if(e.key==='Enter')ytSave(e.target);else if(e.key==='Escape'){e.target.value='';ytSave(e.target)}});
  el.addEventListener('click',async e=>{const b=e.target.closest('button[data-b]');if(!b)return;const id=b.closest('[data-id]').dataset.id,p=LIST.find(x=>x.id===id),a=b.dataset.b;if(!p)return;
    if(a==='d3'||a==='go'&&need3(p)&&stageOf(p)<4){D3.open(p.id===X.P().id?X.P():p);return}
    if(a==='ytadd'){const y=b.closest('.bdyt');y.innerHTML='<input type="url" placeholder="유튜브 링크" aria-label="유튜브 링크">';y.firstChild.focus();return}
    if(a==='ytsee'){if(await X.switchTo(p.id))YTUP.open(null,'look');return}
    if(a==='ytth'){const v=ytIdOf(p);if(await X.switchTo(p.id))YTUP.open(null,v);return}
    if(a==='open'||a==='go'){open(p,a==='go');return}
    if(a==='hide'||a==='unhide'||a==='rm'){
      await put(p,q=>{q.flow={...(q.flow||(contiOk(q)?{ok:1}:{})),hide:a==='unhide'?0:1}});home();
      if(a!=='unhide')X.toast(`「${p.title||'제목 없음'}」을 숨겼어요`,'되돌리기',async()=>{const q=(await X.all()).find(x=>x.id===id);if(q){await put(q,z=>{z.flow.hide=0});home()}});return}
    if(a==='up'||a==='down'){const t=topics(),i=t.indexOf(p),j=i+(a==='up'?-1:1);if(!t[j])return;[t[i],t[j]]=[t[j],t[i]];
      for(let k=0;k<t.length;k++)if(flow(t[k]).ord!==k+1)await put(t[k],q=>{q.flow={...q.flow,ord:k+1}});
      b.blur();home()}
  });
}

/* ---------- 완성 영상 ---------- */
let only=false,vurl='',vkey='',nowI=-1;
const vid=()=>$('rvVid');
function starts(p,dur){ /* 완성 영상에서 장면이 시작하는 초. 따로 적힌 값이 없으면 장면 길이 비율로 맞춰요 */
  const f=finalOf(p);if(f&&f.t&&f.t.length===p.scenes.length)return f.t;
  let a=0;const d=p.scenes.map(s=>X.D(s)),tot=d.reduce((x,y)=>x+y,0)||1,k=(dur||tot)/tot;return d.map(x=>{const r=a*k;a+=x;return r});
}
async function videoUrl(f){
  const k=f.fid||f.k||f.url;if(vkey===k&&vurl)return vurl;
  let u='';
  if(f.url)u=f.url;
  else if(f.k){const r=await X.idbGet(f.k);if(r&&r.blob)u=URL.createObjectURL(r.blob)}
  else if(f.fid){const b=await GDS.blob(f.fid);u=URL.createObjectURL(b)}
  if(!u)throw 0;if(vurl.startsWith('blob:'))URL.revokeObjectURL(vurl);vkey=k;return vurl=u;
}
function card(s,i){
  const m=s.memo||{},on=memoOn(s);
  return `<li class="rvc${on?' memo':''}" data-i="${i}"><button class="rvth" data-r="seek" aria-label="${i+1}번 장면 보기"><span class="stage"></span></button>
  <div class="rvb"><div class="rvtop"><b>${i+1}</b><span class="rvt"></span><span class="rvnew" hidden>완성한 뒤 고침</span><button class="btn sm" data-r="more">장면 고치기</button></div>
  <p class="rvs">${esc(s.narration||'')}</p>
  <div class="rvm"><input type="text" data-r="memo" value="${esc(m.t||'')}" placeholder="고칠 점 적기" aria-label="${i+1}번 장면 고칠 점"${m.done?' class="ok"':''}><button class="btn sm ghost" data-r="done"${m.t?'':' hidden'}>${m.done?'다시 고치기':'고쳤어요'}</button></div>
  <div class="rvch">${CHIPS.map(c=>`<button class="chip" data-r="chip">${c}</button>`).join('')}</div></div></li>`;
}
function review(){
  const el=$('v5'),p=X.P();if(!el)return;const f=finalOf(p);
  el.classList.toggle('none',!f);
  if(!f){el.innerHTML='<div class="card rvno"><button class="btn pri" data-r="file">완성 영상 넣기</button><p id="rvMsg" role="status"></p></div>';return}
  if(!f.sig){p.final={...f,sig:Object.fromEntries(p.scenes.map(s=>[s.id,sceneSig(s)]))};X.touch()}
  el.innerHTML=`<div class="rvl"><video id="rvVid" controls playsinline preload="metadata"></video><p id="rvMsg" role="status"></p>
   <p id="rvChg"></p><div class="row"><button class="btn sm" data-r="file">새 완성 영상으로 바꾸기</button></div>
   <label class="f" for="rvAll">영상 전체에서 고칠 점</label><textarea id="rvAll" rows="2" placeholder="예: 배경음악을 조금 더 작게">${esc(p.memo||'')}</textarea></div>
  <div class="rvr"><div class="rvfil"><button data-r="all"></button><button data-r="only"></button></div><ul class="rvlist">${p.scenes.map(card).join('')}</ul><p class="bdemp" id="rvNone" hidden>남겨 둔 고칠 점이 없어요.</p></div>`;
  el.querySelectorAll('.rvc').forEach(c=>paint(+c.dataset.i));
  marks();nowI=-1;hi(X.sel());film(p.final||f);
}
function paint(i){const c=$('v5').querySelector(`.rvc[data-i="${i}"]`),s=X.P().scenes[i];if(c&&s)X.thumb(c.querySelector('.stage'),X.P(),s,c.querySelector('.rvth').clientWidth)}
function marks(){ /* 숫자·표시만 다시 그려요 (글을 쓰는 중에도 부를 수 있게) */
  const el=$('v5'),p=X.P();if(!$('rvNone'))return;const ch=new Set(changedAfter(p)),v=vid(),at=starts(p,v&&v.duration||0),n=p.scenes.filter(memoOn).length;
  el.querySelectorAll('.rvc').forEach(c=>{const i=+c.dataset.i,s=p.scenes[i];if(!s)return;c.classList.toggle('memo',memoOn(s));c.hidden=only&&!memoOn(s);
    const t=at[i]||0;c.querySelector('.rvt').textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;c.querySelector('.rvnew').hidden=!ch.has(s)});
  const a=el.querySelector('[data-r=all]'),o=el.querySelector('[data-r=only]');a.textContent=`장면 ${p.scenes.length}개`;o.textContent=`고칠 점 ${n}개`;a.setAttribute('aria-pressed',!only);o.setAttribute('aria-pressed',only);
  $('rvNone').hidden=!(only&&!n);
  const g=$('rvChg');if(g)g.textContent=ch.size||memos(p)?`${[ch.size&&`완성한 뒤 고친 장면 ${ch.size}개`,memos(p)&&`고칠 점 ${memos(p)}개`].filter(Boolean).join(', ')}가 있어요. 새로 만들어야 완성 영상에 들어가요.`:'';
}
function hi(i){if(i===nowI)return;nowI=i;const el=$('v5');el.querySelectorAll('.rvc.now').forEach(c=>c.classList.remove('now'));const c=el.querySelector(`.rvc[data-i="${i}"]`);if(!c)return;c.classList.add('now');return c}
async function film(f){
  const v=vid(),m=$('rvMsg');m.textContent='완성 영상을 불러오는 중이에요…';
  try{const u=await videoUrl(f);if(vid()!==v)return;v.src=u;m.textContent=''}catch(e){if(vid()===v)m.textContent=e&&e.auth?'구글 드라이브에 로그인하면 완성 영상이 보여요.':'완성 영상을 불러오지 못했어요.'}
  v.addEventListener('loadedmetadata',()=>{const p=X.P();if(p.final&&!p.final.d&&vid()===v){p.final.d=Math.round(v.duration*10)/10;X.touch()}marks()});
  v.addEventListener('timeupdate',()=>{if(v.paused&&v.dataset.pin)return;const a=starts(X.P(),v.duration);let i=a.findIndex(x=>x>v.currentTime+.05);i=(i<0?a.length:i)-1;
    const c=hi(Math.max(0,i));if(c&&!v.paused&&!$('v5').querySelector('.rvr').contains(document.activeElement))c.scrollIntoView({block:'nearest',behavior:'smooth'})});
  v.addEventListener('play',()=>{delete v.dataset.pin});
}
function seek(i){
  if(vid().duration){const v=vid(),a=starts(X.P(),v.duration),e=a[i+1]||v.duration;if(v.paused){v.dataset.pin=1;v.currentTime=a[i]+(e-a[i])*.7}else v.currentTime=a[i]+.05}
  hi(i);
}
/* 화면 종류를 바꿀 때 지금 화면에 있던 글을 새 화면의 칸으로 옮겨요 */
const L=x=>String(x||'').split('\n').map(v=>v.trim()).filter(Boolean),bare=x=>x.replace(/^[a-z0-9-]+\s*\|\s*/,'').trim();
function carry(s,to){
  const f=s.f||{},T=X.fields(to),o=Object.fromEntries(T.map(k=>[k,'']));
  const head=[f.headline,f.title,f.q,f.after,f.query,f.label].find(v=>String(v||'').trim())||X.head(s.narration);
  const items=(L(f.items).length?L(f.items):[...L(f.li),...L(f.ri)]).map(bare);
  const main=['headline','title','q','query','after','label'].find(k=>T.includes(k));if(main)o[main]=main==='query'?String(head).replace(/[{}]/g,'').replace(/\n/g,' '):head;
  if(T.includes('icon'))o.icon=(L(f.items)[0]||'').match(/^([a-z0-9-]+)\s*\|/)?.[1]||f.icon||'lightbulb';
  if(T.includes('items')&&to!=='search'){
    if(items.length<2)return null;
    const ic=L(f.items).map(x=>(x.match(/^([a-z0-9-]+)\s*\|/)||[])[1]);
    if(to==='iconrow'||to==='flow')o.items=items.map((x,i)=>`${ic[i]||'check'} | ${x}`).join('\n');
    else if(['check','steps','review','rank','sign'].includes(to))o.items=items.join('\n');
    else return null}
  else if(!main||['compare','count','donut','strike','notice','quote','before'].includes(to))return null;
  return o;
}
const SW={}; /* 장면마다 마지막에 고른 화면만 받아요 */
async function swap(i,to){
  const p=X.P(),s=p.scenes[i],tk=SW[p.scenes[i].id]={},old=JSON.parse(JSON.stringify(s)),name=X.tplName(to);
  const back=()=>{const j=X.P().scenes.findIndex(x=>x.id===old.id);if(X.P().id!==p.id||j<0)return;X.P().scenes[j]=old;after(j)};
  const after=j=>{X.touch();X.redraw(j);X.swapped(j)};
  const own=()=>{if(X.P().id!==p.id||!p.scenes.includes(s))return;X.setTpl(s,to,{...X.defs(to)});after(p.scenes.indexOf(s))};
  const f=carry(s,to),ai=X.hasAi();
  if(!f&&!ai){own();return}
  if(f){X.setTpl(s,to,f);after(i);X.toast(`화면을 바꿨어요 · ${name}`,'되돌리기',back)}
  if(!ai)return;
  const say=s.narration,snap=f&&JSON.stringify(f),wait=()=>{if(SW[s.id]===tk)X.toast(`「${name}」에 맞게 글을 고르는 중이에요…`)};wait();const tm=setInterval(wait,2500);
  try{const g=await X.fillTpl(old,to);const j=X.P().id===p.id?X.P().scenes.indexOf(s):-1;if(j<0||SW[s.id]!==tk||s.narration!==say||(!f&&(s.tpl!==old.tpl||JSON.stringify(s.f)!==JSON.stringify(old.f)))||(f&&(s.tpl!==to||JSON.stringify(s.f)!==snap)))return;
    if(!g){if(!f)throw {message:`이 장면 말로는 「${name}」을 채우기 어려워요`};return}
    X.setTpl(s,to,g);after(j);X.toast(`화면을 바꿨어요 · ${name}`,'되돌리기',back)}
  catch(e){if(SW[s.id]!==tk||X.P().id!==p.id)return;if(!f){after(p.scenes.indexOf(s));X.toast(e&&e.message||'화면을 바꾸지 못했어요','직접 쓰기',own);return}X.toast(`화면을 바꿨어요 · ${name}`,'되돌리기',back)}
  finally{clearInterval(tm)}
}
function setMemo(i,t){const s=X.P().scenes[i];if(String(t).trim())s.memo={t,at:Date.now()};else delete s.memo;X.touch();
  const c=$('v5').querySelector(`.rvc[data-i="${i}"]`),d=c.querySelector('[data-r=done]');d.hidden=!s.memo;d.textContent='고쳤어요';c.querySelector('[data-r=memo]').classList.remove('ok');const o=only;only=false;marks();only=o}
function reviewEv(el){
  el.addEventListener('focusin',e=>{const c=e.target.closest('.rvc');if(c&&e.target.dataset.r==='memo'&&+c.dataset.i!==nowI&&vid().paused)seek(+c.dataset.i)});
  el.addEventListener('input',e=>{const p=X.P();if(e.target.id==='rvAll'){p.memo=e.target.value;X.touch();marks();return}
    const c=e.target.closest('.rvc');if(!c)return;const i=+c.dataset.i;
    if(e.target.dataset.r==='memo')setMemo(i,e.target.value)});
  el.addEventListener('mousedown',e=>{if(e.target.closest('[data-r=chip]'))e.preventDefault()});
  el.addEventListener('click',async e=>{const b=e.target.closest('button[data-r]');if(!b)return;const a=b.dataset.r,p=X.P(),c=b.closest('.rvc'),i=c?+c.dataset.i:-1;
    if(a==='seek')seek(i);
    else if(a==='more'){X.select(i);X.setStep(2)}
    else if(a==='chip'){const m=c.querySelector('[data-r=memo]'),v=m.value.trim();m.value=v?(v.includes(b.textContent)?v:`${v}, ${b.textContent}`):b.textContent;setMemo(i,m.value)}
    else if(a==='done'){const m=p.scenes[i].memo;if(m.done)delete m.done;else m.done=Date.now();X.touch();b.textContent=m.done?'다시 고치기':'고쳤어요';c.querySelector('[data-r=memo]').classList.toggle('ok',!!m.done);marks()}
    else if(a==='all'||a==='only'){only=a==='only';marks()}
    else if(a==='file')pick();
  });
}
function confirmConti(){const p=X.P();p.flow={...flow(p),ok:Date.now()};X.touch()}
function pick(){const i=document.createElement('input');i.type='file';i.accept='video/mp4,video/*';i.onchange=async()=>{const file=i.files[0],p=X.P();if(!file)return;
  const say=m=>{const e=$('rvMsg');if(e)e.textContent=m};say('완성 영상을 드라이브에 저장하는 중이에요…');
  try{let f;if(window.GDS&&GDS.on){const r=await GDS.save(`${X.safeName()}.mp4`,file,'04_완성영상');f={fid:r}}else{const k='f'+X.uid();await X.idbPut(k,{blob:file});f={k}}
    if(X.P()!==p)return;p.final={...f,at:Date.now(),sig:Object.fromEntries(p.scenes.map(s=>[s.id,sceneSig(s)]))};X.touch();if(X.step()===5)review()}
  catch(e){say(e&&e.message||'저장하지 못했어요. 다시 골라 주세요')}};i.click()}

const css=`
#v0{display:none;max-width:1100px;margin:0 auto}#v0.on{display:block}#v0 section{margin:0 0 34px}#v0 h2{font-size:18px;margin:0 0 10px}
.bdht{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bdht h1{margin-right:auto!important}.bdych{display:flex;align-items:center;gap:10px;margin-top:10px}.bdych a{color:var(--ink);font-weight:700;text-decoration:none}.bdych a:hover{text-decoration:underline}
.bdpj{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}.bdpj button{display:block;width:100%;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--panel);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.bdpj button:hover{border-color:var(--ac)}.bdpj button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}.bdpj button>b{display:block;margin-top:12px;font-size:19px}.bdpj button>small{display:block;margin-top:2px;font-size:14px;color:var(--mute)}
.bdset{list-style:none;margin:0;padding:0;background:var(--panel);border:1px solid var(--line);border-radius:14px}.bdset li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px;padding:16px 20px}.bdset li+li{border-top:1px solid var(--line)}.bdset li>div:first-child{flex:1 1 260px}.bdset h3{margin:0;font-size:16px}.bdset p{margin:2px 0 0;font-size:15px;color:var(--mute);word-break:keep-all}.bdset p a{color:var(--ink);font-weight:700}.bdset small{display:block;margin-top:2px;font-size:14px;color:var(--mute)}.bdck{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:15px;cursor:pointer}.bdck input{width:20px;height:20px;accent-color:var(--ac)}.bdset a.btn{color:var(--ink);text-decoration:none;display:inline-flex;align-items:center}
#v0 h2 small{font-size:14px;font-weight:400;color:var(--mute);margin-left:6px}.bdnum{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:0 0 12px;background:var(--panel);border:1px solid var(--line);border-radius:14px}.bdnum div{padding:16px 20px}.bdnum dt{font-size:14px;color:var(--mute)}.bdnum dd{margin:2px 0 0;font-size:26px;font-weight:800;font-variant-numeric:tabular-nums}
.bdtw{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px}.bdtb{width:100%;min-width:560px;border-collapse:collapse;font-size:15px}.bdtb th,.bdtb td{padding:12px 16px;border-top:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.bdtb thead th{border-top:0;font-size:14px;color:var(--mute)}.bdtb th:first-child{text-align:left;white-space:normal;word-break:keep-all;font-weight:600}.bdtb a{color:var(--ink);text-decoration:none}.bdtb a:hover{text-decoration:underline}.bdtb small{color:var(--mute);font-weight:400}.bdmore{display:block;margin:12px auto 0}
.bd3{margin:6px 0 0;padding:4px 0;border:0;background:none;color:var(--ac);font:inherit;font-size:14px;cursor:pointer}.bd3:hover{text-decoration:underline}.bd3:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.bdyt{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0 0;font-size:14px;color:var(--mute)}.bdyt:empty{display:none}.bdyt a{color:var(--ink);font-weight:700;text-decoration:none}.bdyt a:hover{text-decoration:underline}.bdyt button{flex-shrink:0;white-space:nowrap;border:0;background:none;padding:0;color:var(--ac);font:inherit;cursor:pointer}.bdyt input{width:100%;max-width:340px;min-height:34px}
.bdhead{margin:10px 0 26px}.bdhead h1{font-size:26px;margin:0;letter-spacing:-.02em}.bdhead p{margin:4px 0 0;font-size:16px;color:var(--mute)}.bdhead b{color:var(--ink)}
.hot,.bdhead b.hot{color:light-dark(#b45309,#fbbf24)}
.bdcds{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:20px 16px}.bdcds button{display:flex;flex-direction:column;gap:6px;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.bdcds canvas{width:100%;height:auto;aspect-ratio:4/5;border-radius:12px;background:var(--line);display:block}.bdcds button:hover canvas,.bdcds button:focus-visible canvas{outline:3px solid var(--ac);outline-offset:2px}.bdcds small{color:var(--mute)}dialog#cdPick{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(560px,94vw);max-height:84vh;padding:20px}dialog#cdPick::backdrop{background:rgba(0,0,0,.45)}#cdPick h2{font-size:18px}#cdPick ul{list-style:none;margin:14px 0 0;padding:0}#cdPick li+li{border-top:1px solid var(--line)}#cdPick li button{width:100%;padding:14px 8px;border:0;background:none;color:inherit;font:inherit;font-weight:700;text-align:left;cursor:pointer}#cdPick li button:hover,#cdPick li button:focus-visible{background:var(--acs);color:var(--ac)}
.bdl{list-style:none;margin:0;padding:0;background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden}.bdl>li+li{border-top:1px solid var(--line)}
.bdrow{display:grid;grid-template-columns:184px minmax(0,1fr) 250px;gap:20px;align-items:center;padding:14px 16px}
.bdth,.rvth{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;border-radius:8px;overflow:hidden;background:var(--bg);cursor:pointer}.bdth .stage,.rvth .stage{pointer-events:none;display:block}
.bdk{display:inline-block;margin-right:8px;padding:0 9px;border-radius:7px;font-size:14px;font-weight:700;line-height:24px;white-space:nowrap;vertical-align:1px}.bdk.s{background:light-dark(#ffe4e6,#4c1620);color:light-dark(#9f1239,#fda4af)}.bdk.t3{background:light-dark(#ede9fe,#2e1f5e);color:light-dark(#5b21b6,#c4b5fd)}.bdk.l{background:light-dark(#dbeafe,#172f5c);color:light-dark(#1e40af,#93c5fd)}.bdk.b{background:light-dark(#dcfce7,#12381f);color:light-dark(#166534,#86efac)}.bdsr{position:absolute!important;width:1px;height:1px;margin:0!important;overflow:hidden;clip-path:inset(50%)}.bdht .bdfl{margin:0;justify-content:flex-start}.bdrt{margin-left:auto}#siteLink{color:inherit;text-decoration:none;display:inline-flex;align-items:center}#siteLink[hidden],body:not(.athome) #siteLink{display:none}#bdL strong{font-size:18px}#bdL .bdck{margin-left:4px;min-height:40px;color:var(--ink)}.bdhead.no{margin:0 0 20px}.bdht .bdfc b{color:inherit}.bdk.ig,.bdk.dn{border:1px solid;line-height:22px;background:none}.bdk.ig{color:light-dark(#b45309,#fbbf24)}.bdk.dn{color:light-dark(#4b5563,#b6bcc6)}.bdk.c{background:light-dark(#fef3c7,#3f2d08);color:light-dark(#854d0e,#fcd34d)}.bdk.e{background:light-dark(#e5e7eb,#2f3339);color:light-dark(#374151,#d1d5db)}.bdfl{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:0 0 12px}.bdfl>div{display:flex;flex-wrap:wrap;gap:8px}.bdfc{min-height:40px;padding:0 14px;border:1px solid var(--line);border-radius:20px;background:var(--panel);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}.bdfc:hover{border-color:var(--ac)}.bdfc[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--panel);font-weight:700}.bdfc:focus-visible{outline:3px solid var(--ac);outline-offset:2px}.bdfl label{display:inline-flex;align-items:center;white-space:nowrap;font-size:15px;color:var(--mute)}.bdfl select{width:auto;min-height:40px;margin-left:6px;padding:0 10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink);font-size:15px}.bdnt{margin:0 0 12px}.bdnt2{margin:10px 0 0;font-size:14px;color:var(--mute)}#gnb,#gnb2{display:flex;overflow-x:auto}#gnb[hidden],#gnb2[hidden],body:not(.athome) #gnb,body:not(.athome) #gnb2{display:none}#gnb button,#gnb2 button{flex:none;border:0;background:none;color:var(--mute);font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}#gnb button{min-height:44px;padding:0 14px;font-size:16px;border-radius:10px}#gnb button[aria-current]{color:var(--ac);background:var(--acs)}#gnb2{width:100%;max-width:1132px;margin:0 auto;padding:0 16px;gap:22px}#gnb2 button{min-height:44px;padding:0 2px;font-size:15px;border-bottom:3px solid transparent}#gnb2 button[aria-current]{color:var(--ink);border-color:var(--ac)}#gnb button:not([aria-current]):hover,#gnb2 button:hover{color:var(--ink)}#gnb button:focus-visible,#gnb2 button:focus-visible{outline:3px solid var(--ink);outline-offset:-3px;border-radius:8px}body.athome header{display:flex;flex-wrap:wrap;align-items:center;padding-bottom:0}body.athome .hbrand{flex:1 1 auto;padding:0 0 0 16px}body.athome .hgrid{flex:none;margin:0;min-height:50px}body.athome #prjSel{margin-left:0}.bdn{display:inline-block;min-width:26px;margin-right:8px;padding:0 7px;border-radius:7px;background:var(--ink);color:var(--panel);font-size:14px;line-height:24px;text-align:center;vertical-align:1px;font-variant-numeric:tabular-nums}.bdtx h3{margin:0;font-size:17px;line-height:1.35;word-break:keep-all}.bdmt{margin:2px 0 10px;color:var(--mute);font-size:14px}
.bdst{list-style:none;display:flex;gap:4px;margin:0;padding:0;max-width:340px}.bdst li{flex:1;font-size:13px;color:var(--mute);border-top:4px solid var(--line);padding-top:4px}.bdst li.done{border-color:var(--ac);color:var(--ink)}.bdst li.now{border-color:light-dark(#d97706,#fbbf24);color:var(--ink);font-weight:700}
.bddo p{margin:0 0 8px;font-size:14px;word-break:keep-all}.bddo .row,.bdtp .row{gap:6px;flex-wrap:nowrap}
.bdadd{display:flex;gap:8px;margin:0 0 10px}.bdadd input{flex:1;min-height:46px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--panel);font-size:16px}.bdadd .btn{min-width:80px;justify-content:center}
.bdemp{margin:0;color:var(--mute);font-size:15px}
.bdtp{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 16px}.bdno{color:var(--mute);text-align:center}.bdtp input{width:100%;border:1px solid transparent;background:transparent;font-weight:700;font-size:16px;padding:6px 8px;border-radius:8px}.bdtp input:hover,.bdtp input:focus{border-color:var(--line);background:var(--bg)}.bdtp a{display:block;padding:0 8px;font-size:13px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bdhid summary{cursor:pointer;color:var(--mute)}.bdhid ul{list-style:none;padding:0;margin:8px 0}.bdhid li{display:flex;justify-content:space-between;align-items:center;padding:6px 0;max-width:600px}
body.athome nav.steps,body.athome #ptitle,body.athome #arTabs,body.athome #newP{display:none}
#v5{display:none;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:22px;align-items:start}#v5.on{display:grid}#v5.none{grid-template-columns:minmax(0,1fr)}.rvno{display:grid;place-items:center;align-content:center;min-height:240px}.rvs{margin:0 0 8px;font-size:15px;line-height:1.5;word-break:keep-all}#rvChg:empty{display:none}
.rvl{position:sticky;top:112px;max-height:calc(100vh - 124px);overflow:auto;padding-bottom:12px}.rvl video{width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;display:block}.rvl video[hidden]{display:none}.rvl .narr{display:none}#rvMsg{margin:6px 0;min-height:0;font-size:14px;color:var(--mute)}#rvMsg:empty{display:none}
.rvfil{display:flex;gap:4px;margin:0 0 10px}.rvfil button{border:0;background:transparent;color:var(--mute);font-weight:700;padding:7px 12px;border-radius:9px;cursor:pointer}.rvfil button[aria-pressed=true]{background:var(--panel);color:var(--ink);box-shadow:0 1px 3px #0002}
.rvl .bdst{margin:16px 0 10px;max-width:none}.rvact{margin:0 0 14px}.rvact p{margin:0 0 10px;word-break:keep-all}.rvl>textarea{width:100%}
.rvlist{list-style:none;margin:0;padding:0;display:grid;gap:10px}.rvc{display:grid;grid-template-columns:168px minmax(0,1fr);gap:14px;padding:12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;scroll-margin:120px}.rvc[hidden]{display:none}.rvc.now{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac)}
.rvtop{display:flex;align-items:center;gap:8px;margin-bottom:6px}.rvt{color:var(--mute);font-size:13px;font-variant-numeric:tabular-nums}.rvnew{font-size:12px;color:light-dark(#b45309,#fbbf24);white-space:nowrap}.rvtop .btn{margin-left:auto}.rvtop select{max-width:130px;min-height:32px;padding:2px 6px;border:1px solid var(--line);border-radius:8px;background:var(--panel);font-size:14px}
.rvb textarea{width:100%;font-size:15px;line-height:1.5;padding:6px 8px;border:1px solid transparent;border-radius:8px;background:transparent;resize:none;field-sizing:content;min-height:0}.rvb textarea:hover,.rvb textarea:focus{border-color:var(--line);background:var(--bg)}
.rvm{display:flex;gap:6px}.rvm input{flex:1;min-height:34px;padding:4px 10px;border:1px dashed var(--line);border-radius:8px;background:transparent;font-size:14px}.rvc.memo .rvm input{border:1px solid light-dark(#f59e0b,#b45309);background:light-dark(#fffbeb,#2a2110)}.rvm input.ok{text-decoration:line-through;color:var(--mute)}
.rvch{display:none;flex-wrap:wrap;gap:4px;margin-top:6px}.rvc:has(.rvm input:focus) .rvch{display:flex}.rvch .chip{font-size:13px;min-height:30px;padding:3px 10px}
@media(max-width:860px){body.athome header{position:static}body.athome .hbrand{flex-wrap:wrap;gap:6px 14px}.bdrow{grid-template-columns:120px minmax(0,1fr)}.bddo{grid-column:1/-1}.bdtp{grid-template-columns:22px minmax(0,1fr)}.bdtp .row{grid-column:2;flex-wrap:wrap}#v5{grid-template-columns:minmax(0,1fr)}.rvl{position:static;max-height:none}.rvc{grid-template-columns:104px minmax(0,1fr)}.rvtop{flex-wrap:wrap}}
`;
window.BOARD={vidTitle:id=>YS&&YS.t[id]||'',
  init(ctx){X=ctx;esc=X.esc;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);homeEv($('v0'));reviewEv($('v5'));},
  home,review,swap,contiOk,confirmConti,
  open(){asked=false},
  leave(){const v=vid();if(v)v.pause();only=false}
};
})();
