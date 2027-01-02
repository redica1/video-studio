/* 컨텐츠 허브 첫 화면: 무엇을 만들지 고르기 + 소재(글)마다 블로그·카드뉴스·유튜브·릴스를 만들었는지
   - 글 목록은 각 사이트의 읽기 전용 주소에서 받아요. 이미 공개된 글의 제목·주소만 와요.
     지오래빗: zeorabbit.com/api/hub/posts (유튜브·인스타에 올라갔는지도) · 렌토: lentoart.com/api/hub/posts
   - 「만드는 중」은 이 허브의 영상 가운데 그 글 주소로 만든 것을 찾아요 (wiz.url)
   - 지오래빗 글쓰기 · 카드뉴스와 렌토 뮤즈 · 글쓰기 · 카드뉴스는 그 사이트 화면을 허브 안에 띄워요 (inside)
   - 이어 만들기: 글마다 카드뉴스 → 유튜브 → 릴스 가운데 아직 없는 것을 「다음」으로 보여 줘요. 릴스는 그 글의 유튜브 영상이 있으면 거기서 뽑아요
   - 안에 띄우는 화면(pages)의 네 번째 값은 묶음이에요: 없으면 컨텐츠 제작, media 미디어 설정, stat 통계. 위쪽 메뉴에는 같은 묶음만 보여요
   - 이 파일은 공개돼요. 열쇠·비밀번호를 넣지 마세요. */
(()=>{
const Z='https://zeorabbit.com',L='https://www.lentoart.com';
const SITE={
  geo_mkt:{api:Z+'/api/hub/posts',post:s=>`${Z}/guide/${s}/`,re:/zeorabbit\.com\/guide\/([a-z0-9-]+)/,tabs:[['guide','플레이스 노트'],['news','플레이스 뉴스']],
    site:Z,naver:1,in:{name:'지오래빗',enter:Z+'/api/hub/enter',link:Z+'/api/hub/link',insta:Z+'/api/hub/insta',origin:Z,doc:['블로그 원고','지오래빗'],pages:[['note','플레이스 노트','/admin/note-write/'],['news','플레이스 뉴스','/admin/place-news/'],['card','카드뉴스','/admin/instagram/'],['insta','인스타 연결','/admin/instagram/','media'],['stat','사이트 통계','/admin/site-stats/','stat']],blog:'note',card:'card',set:{insta:'insta',stat:'stat'}}},
  rento:{api:L+'/api/hub/posts',post:s=>`${L}/posts/${s}`,re:/lentoart\.com\/posts\/([a-z0-9-]+)/,tabs:[['','렌토 글']],
    site:L,in:{name:'렌토',enter:L+'/api/hub/enter',origin:L,pages:[['muse','렌토 뮤즈','/studio/muse'],['write','새 글','/studio/write'],['board','글쓰기 보드','/studio/writing'],['card','카드뉴스','/studio'],['site','사이트 설정','/studio/site','media'],['users','관리자 계정','/studio/users','media']],set:{site:'site'},muse:'muse',blog:'write',card:'card',cardOf:s=>'/studio/'+s}}
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DATA={},UI={};let V=null; /* V: 지금 보는 프로젝트의 {pk,vids,done,make,open} */
async function load(pk){
  const d=DATA[pk];if(d&&(d.run||d.items&&Date.now()-d.at<60e3))return;
  const n=DATA[pk]={...(d||{}),run:true,err:false};
  try{const r=await fetch(SITE[pk].api,{signal:AbortSignal.timeout(15000)}),j=await r.json();if(!r.ok||!j.ok)throw 0;n.items=j.items;n.at=Date.now()}catch{n.err=true;n.at2=Date.now()}
  n.run=false;if(V&&V.pk===pk)table();document.dispatchEvent(new Event('hubposts'));
}
const slugOf=(pk,p)=>{const w=p.wiz||{},m=String(w.src==='link'&&w.url||'').match(SITE[pk].re);if(m)return m[1];
  const l=p.fromLong&&V&&V.vids.find(x=>x.id===p.fromLong);return l&&l!==p&&!l.fromLong?slugOf(pk,l):''}; /* 롱폼에서 뽑은 쇼츠는 그 롱폼의 글 */
/* 만든 카드뉴스 표시: 렌토는 저장하거나 내려받을 때, 지오래빗은 「다음」을 누를 때 적어요. 드라이브 설정과 함께 다른 컴퓨터에도 가요 */
const CK='vs.hub.cards',cards=()=>{try{return JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch{return {}}};
const cardOn=(pk,s)=>{const c=cards();if(c[pk+'/'+s])return;c[pk+'/'+s]=Date.now();try{localStorage.setItem(CK,JSON.stringify(c))}catch{}window.GDS&&GDS.poke()};
const byPost=()=>{const by={};for(const p of V.vids){const s=slugOf(V.pk,p);if(s)(by[s]=by[s]||[]).push(p)}return by};
const talks=p=>(p.scenes||[]).some(s=>String(s.narration||'').trim());
/* 글 하나의 네 칸: {k:'done'|'ing'|'none', url|id} */
function cells(x,by){
  const vs=by[x.slug]||[],pick=vert=>{const a=vs.filter(p=>(p.ar==='9:16')===vert);return a.find(V.done)||a[0]};
  const yv=pick(false),rv=pick(true),ig=k=>{for(const p of vs)if(p.ig&&p.ig[k])return p.ig[k].link||'#';return ''};
  const vid=(url,p)=>url?{k:'done',url}:p?V.done(p)?{k:'done',id:p.id}:{k:'ing',id:p.id}:{k:'none'};
  const card=x.card||ig('carousel');
  return {blog:{k:'done',url:SITE[V.pk].post(x.slug)},card:card?{k:'done',url:card==='#'?'':card}:cards()[V.pk+'/'+x.slug]?{k:'done',open:1}:{k:'none'},long:yv&&talks(yv)?yv.id:'',yt:vid(x.yt&&`https://youtu.be/${x.yt}`,yv),reel:vid(x.reel||(ig('reel')!=='#'&&ig('reel')),rv)};
}
function cell(c,kind,title){
  const n={blog:'블로그',card:'카드뉴스',yt:'롱폼 영상',reel:'숏츠 영상'}[kind],lab=t=>` aria-label="${esc(title)} ${n} ${t}"`;
  if(c.open)return `<button type="button" class="hbok" data-hmake="${kind}"${lab('열기')}>✓ 만듦</button>`;
  if(c.k==='done')return c.url?`<a class="hbrg" href="${esc(c.url)}" target="_blank" rel="noopener"${lab('새 창에서 보기')}>등록 ↗</a>`:c.id?`<button type="button" class="hbok" data-hopen="${esc(c.id)}"${lab('보기')}>✓ 완성</button>`:'<span class="hbrg">등록</span>';
  if(c.k==='ing')return `<button type="button" class="hbing" data-hopen="${esc(c.id)}"${lab('이어서 만들기')}>만드는 중</button>`;
  return `<button type="button" class="btn" data-hmake="${kind}"${lab('만들기')}>만들기</button>`;
}
/* 네이버 블로그용 (nblog.js): 올렸으면 그 글로 가는 링크와, 써 둔 글을 다시 여는 「고치기」 */
function nbCell(x){const o=NBLOG.state(V.pk,x.slug),k=o.k;
  if(k==='done')return `<a class="hbrg" href="${esc(o.url)}" target="_blank" rel="noopener" aria-label="${esc(x.title)} 네이버 블로그 새 창에서 보기">등록 ↗</a><button type="button" class="hbed" data-hnb aria-label="${esc(x.title)} 네이버 블로그 고치기">고치기</button>`;
  const [c,t]={ing:['hbing','만드는 중'],none:['btn','만들기']}[k];return `<button type="button" class="${c}" data-hnb aria-label="${esc(x.title)} 네이버 블로그 ${t}">${t}</button>`}
/* 이어 만들기: 글의 다음 순서 */
const STEP=[['card','카드뉴스'],['yt','롱폼 영상'],['reel','숏츠 영상']];
const nextOf=(c,after)=>STEP.find(([k])=>k!==after&&c[k].k!=='done');
function run(k,slug,btn){
  const x=(DATA[V.pk].items||[]).find(i=>i.slug===slug);if(!x)return;const I=SITE[V.pk].in,c=cells(x,byPost());
  if(k==='card'){inside(I.card,'',I.cardOf?I.cardOf(slug):'',slug);return}
  if(c[k].k==='ing'){V.open(c[k].id);return}
  if(k==='reel'&&c.long){V.short(c.long);return}
  make(k,x,btn);
}
function make(k,x,btn){
  if(k==='reel'&&window.SHNEW){const v=V,pk=V.pk;SHNEW.open({pk,url:SITE[pk].post(x.slug),title:x.title,plain:()=>v.make({url:SITE[pk].post(x.slug),title:x.title,ar:'9:16'})});return}
  if(btn)btn.disabled=true;V.make({url:SITE[V.pk].post(x.slug),title:x.title,ar:k==='reel'?'9:16':'16:9'})}
function table(){
  const box=document.getElementById('hubT');if(!box||!V)return;
  const S=SITE[V.pk],d=DATA[V.pk]||{},u=UI[V.pk]=UI[V.pk]||{tab:S.tabs[0][0],no:false,n:8};
  if(!d.items){box.innerHTML=d.err?'<p class="bdemp">글 목록을 불러오지 못했어요. <button type="button" class="btn sm" data-hre>다시 불러오기</button></p>':'<p class="bdemp">글 목록을 불러오는 중이에요…</p>';return}
  const by=byPost(),nb=S.naver&&window.NBLOG;
  const inTab=d.items.filter(x=>!u.tab||x.kind===u.tab).map(x=>[x,cells(x,by)]),list=u.no?inTab.filter(([,c])=>c.yt.k!=='done'):inTab,show=list.slice(0,u.n);
  /* 블로그 글 메뉴: 거르는 칩을 오른쪽 버튼과 같은 줄(#bdL)에 둬요 */
  const L=V.kind==='b'&&!S.in.muse&&document.getElementById('bdL');
  if(L)L.innerHTML=`<div role="group" aria-label="글 종류">${S.tabs.map(([k,n])=>`<button type="button" class="bdfc" data-htab="${k}" aria-pressed="${u.tab===k}">${n} <b>${d.items.filter(x=>!k||x.kind===k).length}</b></button>`).join('')}</div><label class="bdck"><input type="checkbox" data-hno${u.no?' checked':''}> 롱폼 없는 글만</label>`;
  box.innerHTML=`${L?'':`<div class="hbtop">${S.tabs.length>1?S.tabs.map(([k,n])=>`<button type="button" class="btn" data-htab="${k}" aria-pressed="${u.tab===k}">${n} ${d.items.filter(x=>x.kind===k).length}</button>`).join(''):''}<label><input type="checkbox" data-hno${u.no?' checked':''}> 롱폼 없는 글만</label></div>`}
  ${show.length?`<div class="hbtw"><table class="hbt${nb?' nb':''}"><thead><tr><th scope="col">글</th><th scope="col">블로그</th>${nb?'<th scope="col">네이버 블로그</th>':''}<th scope="col">카드뉴스</th><th scope="col">롱폼 영상</th><th scope="col">숏츠 영상</th></tr></thead><tbody>${show.map(([x,c])=>`<tr data-slug="${esc(x.slug)}"><th scope="row"><span class="bdk b">블로그 글</span><a class="hbtt" href="${esc(S.post(x.slug))}" target="_blank" rel="noopener">${esc(x.title)}</a>${(n=>n?`<button type="button" class="hbnx" data-hnext="${n[0]}" aria-label="${esc(x.title)} 이어 만들기, 다음은 ${n[1]}">다음: ${n[1]} →</button>`:'')(nextOf(c))}</th>${['blog',...(nb?['naver']:[]),'card','yt','reel'].map(k=>`<td>${k==='naver'?nbCell(x):cell(c[k],k,x.title)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="bdemp">모두 만들었어요.</p>'}
  ${list.length>show.length?`<button type="button" class="btn hbmore" data-hmore>더 보기 ${list.length-show.length}</button>`:''}`;
}
function box(el,v){
  V=null;if(!el||!SITE[v.pk])return;V=v;const S=SITE[v.pk];
  el.innerHTML=`${S.in.muse&&(!v.kind||v.kind==='b')?`<section><h2${v.kind==='b'?' class="bdsr"':''}>렌토 뮤즈로 소재 찾기</h2><form class="hbmu" id="hubMu"><textarea rows="2" maxlength="1000" aria-label="찾고 싶은 맥락" placeholder="찾고 싶은 맥락 (예: 붓꽃을 그린 화가와 그 꽃을 쓴 향수 이야기)">${esc((UI[v.pk]||{}).q||'')}</textarea><button class="btn pri">재료 모으기</button></form></section>`:''}`;
  {const L=v.kind==='b'&&S.in.muse&&document.getElementById('bdL');if(L)L.innerHTML='<strong aria-hidden="true">렌토 뮤즈로 소재 찾기</strong>'}
  /* 소재 표는 영상 목록 아래에 */
  document.getElementById('hubSrc').innerHTML=`<section><h2${v.kind==='b'&&!S.in.muse?' class="bdsr"':''}>${v.kind==='b'?'올린 글':'소재'}</h2><div id="hubT"></div></section>`;
  table();load(v.pk);
}
/* 이 영상의 바탕이 된 글 주소 (유튜브 설명에 넣으면 지오래빗 글에 저절로 붙어요) */
const src=p=>{const w=p&&p.wiz||{},m=String(w.src==='link'&&w.url||'').match(SITE.geo_mkt.re);return m?SITE.geo_mkt.post(m[1]):''};
document.addEventListener('click',e=>{
  const h=e.target.closest('#hubBox,#hubSrc,#bdL');if(!h||!V)return;const u=UI[V.pk]||{},q=s=>e.target.closest(s);let b;
  if(b=q('[data-hopen]'))V.open(b.dataset.hopen);
  else if(b=q('[data-hnext]'))run(b.dataset.hnext,b.closest('tr').dataset.slug,b);
  else if(b=q('[data-hnb]')){const s=b.closest('tr').dataset.slug;NBLOG.open(V.pk,s,DATA[V.pk].items.find(i=>i.slug===s).title)}
  else if(b=q('[data-hmake]')){const s=b.closest('tr').dataset.slug;if(b.dataset.hmake==='card')run('card',s);else make(b.dataset.hmake,DATA[V.pk].items.find(i=>i.slug===s),b)}
  else if(b=q('[data-htab]')){u.tab=b.dataset.htab;u.n=8;table();h.querySelector(`[data-htab="${u.tab}"]`).focus()}
  else if(q('[data-hmore]')){u.n+=20;table()}
  else if(q('[data-hre]')){load(V.pk);table()}
});
document.addEventListener('change',e=>{if(V&&e.target.matches('#hubSrc [data-hno],#bdL [data-hno]')){const u=UI[V.pk];u.no=e.target.checked;u.n=8;table();document.querySelector('[data-hno]').focus()}});
document.addEventListener('input',e=>{if(V&&e.target.matches('#hubMu textarea'))(UI[V.pk]=UI[V.pk]||{tab:SITE[V.pk].tabs[0][0],no:false,n:8}).q=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='hubMu'||!V)return;e.preventDefault();const t=e.target.querySelector('textarea'),q=t.value.trim();if(!q){t.focus();return}inside(SITE[V.pk].in.muse,q)});
/* ---------- 허브 안에서 글쓰기 · 카드뉴스: 사이트의 관리자 화면을 안에 띄워요
   허브 로그인 표를 폼으로 건네면 그 사이트 서버가 확인하고 열어 줘요. 처음 한 번은 그 사이트 관리자 로그인과 이어요 (zr:link) ---------- */
let ins=null; /* {S,pk,page,path,slug,q,el,frame,docs,t} · q: 뮤즈에 넘기는 맥락 · path: 그 글의 카드뉴스처럼 바로 열 주소 */
function inside(page,q='',path='',slug=''){
  const S=SITE[V.pk].in;
  if(ins&&ins.S!==S){ins.el.remove();ins=null}
  if(!ins){
    const el=document.createElement('section');el.id='hubIn';el.setAttribute('aria-label',S.name+' 글쓰기');
    el.innerHTML=`<div class="hibar"><button type="button" class="btn" data-hi="close">← ${S.name}</button><nav>${S.pages.length>1?S.pages.map(([k,n])=>`<button type="button" class="btn" data-hi="${k}">${n}</button>`).join(''):''}</nav><span role="status"></span>${SITE[V.pk].site?`<a class="btn" href="${SITE[V.pk].site}" target="_blank" rel="noopener">사이트 보기 ↗</a>`:''}<button type="button" class="btn pri" data-hi="next" hidden></button></div><div class="hilink" hidden><p>처음 한 번만 ${S.name} 관리자 계정과 연결해요</p><button type="button" class="btn pri" data-hi="link">${S.name}과 연결</button><p role="alert"></p></div><iframe name="hubInF" title="${S.name} 관리자 화면" allow="clipboard-write"></iframe>`;
    document.body.appendChild(el);ins={S,pk:V.pk,slug:'',page:'',el,docs:new Map(),t:0};
    el.addEventListener('click',e=>{const b=e.target.closest('[data-hi]');if(!b)return;const k=b.dataset.hi;if(k==='close')shut();else if(k==='next')onward();else if(k==='link'){if(!window.open(S.link,'hubLink','width=480,height=600'))el.querySelector('[role=alert]').textContent='새 창이 막혔어요. 주소창 오른쪽에서 팝업을 허용해 주세요.'}else{ins.slug='';go(k)}});
  }
  ins.el.hidden=false;document.documentElement.classList.add('hubin');if(slug||page!==S.card)ins.slug=slug;
  /* 같은 맥락을 다시 누르면 모아 둔 결과를 그대로 보여 줘요 */
  if(ins.page!==page||!ins.ok||(q&&q!==ins.q)||(path&&path!==ins.path)){if(q){ins.q=q;ins.run=true}go(page,'',path)}
  nextBtn();
}
/* 카드뉴스를 보던 글의 다음 순서 (위쪽 오른쪽 버튼) */
function nextBtn(){
  const b=ins.el.querySelector('[data-hi=next]'),x=ins.slug&&ins.page===ins.S.card&&V&&V.pk===ins.pk&&((DATA[V.pk]||{}).items||[]).find(i=>i.slug===ins.slug),n=x&&nextOf(cells(x,byPost()),'card');
  b.hidden=!n;if(n){b.textContent=`다음: ${n[1]} →`;b.dataset.k=n[0]}
}
function onward(){const s=ins.slug,k=ins.el.querySelector('[data-hi=next]').dataset.k;cardOn(ins.pk,s);shut();run(k,s)}
/* 위쪽 메뉴: 지금 화면과 같은 묶음만. 하나뿐이면 메뉴를 빼요 */
function navG(){const P=ins.S.pages,g=k=>(P.find(p=>p[0]===k)||[])[3]||'make',now=g(ins.page),n=P.filter(p=>(p[3]||'make')===now).length;
  ins.el.querySelectorAll('nav [data-hi]').forEach(b=>{b.hidden=n<2||g(b.dataset.hi)!==now})}
function go(page,code,path=''){
  const ses=window.GDS&&GDS.session(),S=ins.S;
  if(!ses){shut();GDS.relogin('아이디로 로그인해 주세요');return}
  ins.page=page;ins.path=path;ins.ok=true;navG();ins.el.querySelector('.hilink').hidden=true;ins.el.querySelector('iframe').hidden=false;
  ins.el.querySelectorAll('nav [data-hi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hi===page));
  const next=(path||S.pages.find(p=>p[0]===page)[2])+(page===S.muse&&ins.q?`?${ins.run?'go=1&':''}q=${encodeURIComponent(ins.q)}`:'');
  ins.run=false;enter(S,'hubInF',ses,next,code);
}
function enter(S,target,session,next,code=''){
  const f=document.createElement('form');f.method='POST';f.action=S.enter;f.target=target;f.hidden=true;
  for(const [k,v] of Object.entries({session,next,code})){const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)}
  document.body.appendChild(f);f.submit();f.remove();
}
function shut(){back('← '+ins.S.name);if(V&&V.tmp)V=null;ins.el.hidden=true;document.documentElement.classList.remove('hubin');docs();if(V){const d=DATA[V.pk];if(d)d.at=0;table();load(V.pk)}}
addEventListener('message',e=>{
  if(!ins||e.origin!==ins.S.origin||!e.data)return;const d=e.data,mine=e.source===ins.el.querySelector('iframe').contentWindow;
  if(d.type==='zr:code'&&typeof d.code==='string')go(ins.page,d.code,ins.path);
  if(!mine)return;
  if(d.type==='zr:link'){ins.ok=false;ins.el.querySelector('iframe').hidden=true;ins.el.querySelector('.hilink').hidden=false}
  if(d.type==='hub:login'){ins.ok=false;shut();GDS.relogin('다시 로그인해 주세요')}
  if(d.type==='hub:error')ins.ok=false;
  if(d.type==='hub:cards-ready'&&vid)e.source.postMessage({type:'hub:video-cards',...vid.m},ins.S.origin);
  if((d.type==='hub:video-card'||d.type==='hub:video-done')&&vid&&+d.id)vid.on({id:+d.id,link:d.type==='hub:video-done'?String(d.link||'#'):''});
  if(d.type==='hub:card'&&/^[a-z0-9-]{1,80}$/.test(d.slug))cardOn(ins.pk,d.slug);
  /* 렌토: 화면 안에서 넘어간 곳을 따라가요. 쓰던 글·단락·검토 화면은 새 글로 쳐서, 「블로그 글」을 다시 눌러도 그대로 나와요 (카드뉴스도 같아요) */
  if(d.type==='hub:page'){const p=ins.S.pages.find(x=>x[2]===d.path);ins.page=p?p[0]:/^\/studio\/[^/]+$/.test(d.path)?ins.S.card:ins.S.blog;ins.path=d.path;ins.slug=!p&&ins.page===ins.S.card?d.path.split('/').pop():'';ins.el.querySelectorAll('nav [data-hi]').forEach(b=>b.setAttribute('aria-pressed',!!p&&b.dataset.hi===p[0]));navG();nextBtn()}
  if(d.type==='hub:doc'&&/^[a-z]+-\d+$/.test(d.key)){ins.docs.set(d.key,{title:String(d.title).slice(0,150),md:String(d.md).slice(0,200000)});clearTimeout(ins.t);ins.t=setTimeout(docs,15e3)}
});
/* 원고 사본을 드라이브에: 고치기를 멈추고 15초 뒤나 화면을 닫을 때 */
let docP=null;
function docs(){
  if(docP||!ins||!ins.docs.size)return;clearTimeout(ins.t);const me=ins,s=me.el.querySelector('.hibar [role=status]');
  docP=(async()=>{for(const [k,o] of [...me.docs]){me.docs.delete(k);try{await GDS.doc(k,o.title,o.md,me.S.doc);s.textContent='드라이브에 사본 저장됨'}catch(e){if(!me.docs.has(k))me.docs.set(k,o);s.textContent='드라이브 사본을 저장하지 못했어요';return}}})().finally(()=>{docP=null});
}
/* 영상 → 카드뉴스: 지오래빗 카드뉴스 편집 화면을 열고, 준비됐다고 하면 장면 글을 건네요. 디자인·문구·캡션·해시태그·올리기는 그 화면에서 */
let vid=null;
const back=t=>{ins.el.querySelector('[data-hi=close]').textContent=t};
function video(pk,m,on){
  if(!((SITE[pk]||{}).in||{}).insta)return false;
  if(!V||V.pk!==pk)V={pk,vids:[],done:()=>false,make(){},open(){},tmp:true};
  vid={m,on};inside(SITE[pk].in.card,'',`/admin/instagram/?from=video&n=${Date.now()}`);if(!ins.el.hidden)back('← 영상으로');return true}
const NUM={};
function nums(pk,go){
  const S=(SITE[pk]||{}).in;if(!S||!S.insta)return null;const o=NUM[pk]||(NUM[pk]={at:0,run:null,d:null,err:''});
  if(!o.run&&go&&(go==='force'||Date.now()-o.at>6e5))o.run=(async()=>{
    await null; /* 바로 실패해도 o.run 이 정해진 뒤에 비우게 */
    try{const ses=window.GDS&&GDS.session();if(!ses)throw 'login';
      const r=await fetch(S.insta,{headers:{Authorization:'Bearer '+ses},signal:AbortSignal.timeout(30000)}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw j.error||'server';
      /* 태그 관리자 안에 무엇이 들어 있는지: 공개된 gtm.js 를 읽어 봐요 */
      let tags=null;if(/^GTM-[A-Z0-9]+$/.test(j.gtm||''))try{const t=await (await fetch('https://www.googletagmanager.com/gtm.js?id='+j.gtm,{signal:AbortSignal.timeout(15000)})).text();
        tags=[['구글 애널리틱스',/\bG-[A-Z0-9]{8,12}\b/],['메타 픽셀',/connect\.facebook\.net|fbevents/],['구글 광고',/\bAW-\d{6,}/],['네이버 로그분석',/wcs\.naver|wcslog/],['카카오 픽셀',/kakaoPixel/]].filter(x=>x[1].test(t)).map(x=>x[0])}catch{}
      o.d={...j,tags};o.err='';o.at=j.insta?Date.now():0}
    catch(e){o.err=typeof e==='string'?e:'server';o.at=0}
    o.run=null})();
  return o}
const st=document.createElement('style');st.textContent=`
.hbok:focus-visible,.hbing:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.hbmu{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch}.hbmu textarea{flex:1 1 320px;min-width:0;font-size:16px;line-height:1.6}
#hubIn{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:var(--panel);color:var(--ink)}#hubIn[hidden],#hubIn [hidden]{display:none!important}.hubin body{overflow:hidden}.hibar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--line)}.hibar nav{display:flex;flex-wrap:wrap;gap:8px}.hibar .btn[aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.hibar span{margin-left:auto;font-size:14px;color:var(--mute)}#hubIn iframe{flex:1;width:100%;min-height:0;border:0;background:#fff}.hilink{margin:auto;text-align:center;font-size:17px}.hilink .btn{min-height:50px;font-size:16px}
.hbtop{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.hbtop .btn[aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.hbtop label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 6px;font-size:15px;cursor:pointer}.hbtop input{width:18px;height:18px}
.hbtw{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px}.hbt{width:100%;min-width:760px;border-collapse:collapse;table-layout:fixed}.hbt th,.hbt td{padding:12px 10px;border-top:1px solid var(--line);text-align:center;font-size:15px}.hbt.nb{min-width:880px}.hbt.nb th:first-child{width:36%}.hbt thead th{border-top:0;font-size:14px;color:var(--mute)}.hbt th:first-child{width:42%;padding-left:20px;text-align:left}.hbt tbody th{line-height:1.45;word-break:keep-all}
.hbt a.btn{color:var(--ink);text-decoration:none;display:inline-flex;align-items:center}.hbok,.hbing{display:inline-flex;align-items:center;min-height:40px;border:0;background:none;padding:0 6px;font:inherit;font-weight:700;text-decoration:none;color:light-dark(#15713f,#5fd38d)}a.hbok:hover,button.hbok:hover,.hbing:hover{text-decoration:underline}button.hbok,.hbing{cursor:pointer}.hbing{color:light-dark(#9a5200,#fbbf24)}.hbnx{display:block;margin:4px 0 0;padding:6px 0;border:0;background:none;font:inherit;font-size:14px;font-weight:700;color:var(--ac);cursor:pointer;text-align:left}.hbrg{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border:1px solid light-dark(#fca5a5,#7f1d1d);border-radius:8px;background:light-dark(#fee2e2,#450a0a);color:light-dark(#b91c1c,#fca5a5);font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap}a.hbrg:hover{border-color:currentColor}.hbrg:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.hbtt{color:inherit;text-decoration:none}.hbtt:hover{text-decoration:underline}.hbtt:focus-visible,.hbed:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.hbed{display:block;margin:0 auto;padding:4px 8px;border:0;background:none;font:inherit;font-size:14px;color:var(--mute);cursor:pointer}.hbed:hover{text-decoration:underline}.hbnx:hover{text-decoration:underline}.hbnx:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.hibar [data-hi=next]{margin-left:0}.hibar a.btn,.bdht a.btn{display:inline-flex;align-items:center;color:var(--ink);text-decoration:none}.hbmore{margin:12px auto 0;display:block}`;
document.head.appendChild(st);
window.HUB={box,src,video,make:k=>{const S=(SITE[k]||{}).in||{};return {blog:S.blog,card:S.card}},
  /* 사이트 글 목록 (통계). 아직이면 null 을 주고 받아 와서 hubposts 로 알려요 */
  posts:k=>{if(!SITE[k])return [];if(!(DATA[k]&&DATA[k].err&&Date.now()-DATA[k].at2<60e3))load(k);const d=DATA[k];return d&&d.items?d.items.map(x=>({...x,url:SITE[k].post(x.slug)})):null},
  redraw:()=>table(),naver:k=>!!(SITE[k]||{}).naver,site:k=>(SITE[k]||{}).site||'',use:(el,v)=>{V=SITE[v.pk]?v:null},media:k=>((SITE[k]||{}).in||{}).set||{},inside:k=>inside(k),
  /* 안 보이는 틀(name)에 그 프로젝트 사이트의 관리자 화면을 로그인된 채로 열어요. 그 사이트 주소를 돌려줘요 */
  /* 인스타 게시물 숫자와 태그(픽셀) 연결 여부. 10분 동안은 받아 둔 것을 써요 (실패는 기억하지 않아요). 없는 프로젝트는 null.
     go 없이 부르면 지금 가진 것만 돌려줘요 · 'go' 오래됐으면 받기 · 'force' 지금 받기 */
  nums:(pk,go)=>nums(pk,go),
  frame(pk,name,next){const S=(SITE[pk]||{}).in,ses=window.GDS&&GDS.session();if(!S||!ses)return '';enter(S,name,ses,next);return S.origin}};
})();
