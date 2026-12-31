/* 컨텐츠 허브 첫 화면: 무엇을 만들지 고르기 + 소재(글)마다 블로그·카드뉴스·유튜브·릴스를 만들었는지
   - 글 목록은 각 사이트의 읽기 전용 주소에서 받아요. 이미 공개된 글의 제목·주소만 와요.
     지오래빗: zeorabbit.com/api/hub/posts (유튜브·인스타에 올라갔는지도) · 렌토: lentoart.com/api/hub/posts
   - 「만드는 중」은 이 허브의 영상 가운데 그 글 주소로 만든 것을 찾아요 (wiz.url)
   - 지오래빗 글쓰기 · 카드뉴스와 렌토 뮤즈 · 글쓰기는 그 사이트 화면을 허브 안에 띄워요 (inside)
   - 이 파일은 공개돼요. 열쇠·비밀번호를 넣지 마세요. */
(()=>{
const Z='https://zeorabbit.com',L='https://www.lentoart.com';
const SITE={
  geo_mkt:{api:Z+'/api/hub/posts',post:s=>`${Z}/guide/${s}/`,re:/zeorabbit\.com\/guide\/([a-z0-9-]+)/,tabs:[['guide','플레이스 노트'],['news','플레이스 뉴스']],
    in:{name:'지오래빗',enter:Z+'/api/hub/enter',link:Z+'/api/hub/link',origin:Z,doc:['블로그 원고','지오래빗'],pages:[['note','플레이스 노트','/admin/note-write/'],['news','플레이스 뉴스','/admin/place-news/'],['card','카드뉴스','/admin/instagram/']],blog:'note',card:'card'}},
  rento:{api:L+'/api/hub/posts',post:s=>`${L}/posts/${s}`,re:/lentoart\.com\/posts\/([a-z0-9-]+)/,tabs:[['','렌토 글']],card:L+'/studio',cardOf:s=>`${L}/studio/${s}`,
    in:{name:'렌토',enter:L+'/api/hub/enter',origin:L,pages:[['muse','렌토 뮤즈','/studio/muse'],['write','새 글','/studio/write'],['board','글쓰기 보드','/studio/writing']],muse:'muse',blog:'write'}}
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DATA={},UI={};let V=null; /* V: 지금 보는 프로젝트의 {pk,vids,done,make,open} */
const ic=p=>`<svg aria-hidden="true" width="28" height="28" viewBox="0 0 30 30" fill="none" stroke="var(--ac)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const KINDS=[['blog','블로그 글','<path d="M6 3h18v24H6z"/><path d="M10.5 9h9M10.5 14h9M10.5 19h5"/>'],['card','카드뉴스','<path d="M3 8h15v19H3z"/><path d="M8 3h15v19M22 7h5v11"/>'],['yt','유튜브 영상','<path d="M2 6h26v18H2z"/><path d="M12.5 11v8l6.5-4z"/>'],['reel','릴스 영상','<path d="M8 2h14v26H8z"/><path d="M13 11v8l6-4z"/>']];
async function load(pk){
  const d=DATA[pk];if(d&&(d.run||d.items&&Date.now()-d.at<60e3))return;
  const n=DATA[pk]={...(d||{}),run:true,err:false};
  try{const r=await fetch(SITE[pk].api,{signal:AbortSignal.timeout(15000)}),j=await r.json();if(!r.ok||!j.ok)throw 0;n.items=j.items;n.at=Date.now()}catch{n.err=true}
  n.run=false;if(V&&V.pk===pk)table();
}
const slugOf=(pk,p)=>{const w=p.wiz||{},m=String(w.src==='link'&&w.url||'').match(SITE[pk].re);return m?m[1]:''};
/* 글 하나의 네 칸: {k:'done'|'ing'|'none', url|id} */
function cells(x,by){
  const vs=by[x.slug]||[],pick=vert=>{const a=vs.filter(p=>(p.ar==='9:16')===vert);return a.find(V.done)||a[0]};
  const yv=pick(false),rv=pick(true),ig=k=>{for(const p of vs)if(p.ig&&p.ig[k])return p.ig[k].link||'#';return ''};
  const vid=(url,p)=>url?{k:'done',url}:p?V.done(p)?{k:'done',id:p.id}:{k:'ing',id:p.id}:{k:'none'};
  const card=x.card||ig('carousel');
  return {blog:{k:'done',url:SITE[V.pk].post(x.slug)},card:card?{k:'done',url:card==='#'?'':card}:SITE[V.pk].in.card?{k:'none'}:{k:'none',out:SITE[V.pk].cardOf(x.slug)},yt:vid(x.yt&&`https://youtu.be/${x.yt}`,yv),reel:vid(x.reel||(ig('reel')!=='#'&&ig('reel')),rv)};
}
function cell(c,kind,title){
  const n={blog:'블로그',card:'카드뉴스',yt:'유튜브',reel:'릴스'}[kind],lab=t=>` aria-label="${esc(title)} ${n} ${t}"`;
  if(c.k==='done')return c.url?`<a class="hbok" href="${esc(c.url)}" target="_blank" rel="noopener"${lab('보기')}>✓ 올라감</a>`:c.id?`<button type="button" class="hbok" data-hopen="${esc(c.id)}"${lab('보기')}>✓ 완성</button>`:'<span class="hbok">✓ 올라감</span>';
  if(c.k==='ing')return `<button type="button" class="hbing" data-hopen="${esc(c.id)}"${lab('이어서 만들기')}>만드는 중</button>`;
  return c.out?`<a class="btn" href="${esc(c.out)}" target="_blank" rel="noopener"${lab('만들기')}>만들기 ↗</a>`:`<button type="button" class="btn" data-hmake="${kind}"${lab('만들기')}>만들기</button>`;
}
function table(){
  const box=document.getElementById('hubT');if(!box||!V)return;
  const S=SITE[V.pk],d=DATA[V.pk]||{},u=UI[V.pk]=UI[V.pk]||{tab:S.tabs[0][0],no:false,n:8};
  if(!d.items){box.innerHTML=d.err?'<p class="bdemp">글 목록을 불러오지 못했어요. <button type="button" class="btn sm" data-hre>다시 불러오기</button></p>':'<p class="bdemp">글 목록을 불러오는 중이에요…</p>';return}
  const by={};for(const p of V.vids){const s=slugOf(V.pk,p);if(s)(by[s]=by[s]||[]).push(p)}
  const inTab=d.items.filter(x=>!u.tab||x.kind===u.tab).map(x=>[x,cells(x,by)]),list=u.no?inTab.filter(([,c])=>c.yt.k!=='done'):inTab,show=list.slice(0,u.n);
  box.innerHTML=`<div class="hbtop">${S.tabs.length>1?S.tabs.map(([k,n])=>`<button type="button" class="btn" data-htab="${k}" aria-pressed="${u.tab===k}">${n} ${d.items.filter(x=>x.kind===k).length}</button>`).join(''):''}<label><input type="checkbox" data-hno${u.no?' checked':''}> 유튜브 없는 글만</label></div>
  ${show.length?`<div class="hbtw"><table class="hbt"><thead><tr><th scope="col">글</th><th scope="col">블로그</th><th scope="col">카드뉴스</th><th scope="col">유튜브</th><th scope="col">릴스</th></tr></thead><tbody>${show.map(([x,c])=>`<tr data-slug="${esc(x.slug)}"><th scope="row">${esc(x.title)}</th>${['blog','card','yt','reel'].map(k=>`<td>${cell(c[k],k,x.title)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="bdemp">모두 만들었어요.</p>'}
  ${list.length>show.length?`<button type="button" class="btn hbmore" data-hmore>더 보기 ${list.length-show.length}</button>`:''}`;
}
function box(el,v){
  V=null;if(!el||!SITE[v.pk])return;V=v;const S=SITE[v.pk];
  el.innerHTML=`<section><h2>무엇을 만들까요?</h2><div class="hbk">${KINDS.map(([k,n,p])=>S.in[k]?`<button type="button" data-hin="${S.in[k]}">${ic(p)}<b>${n}</b></button>`:k==='blog'||k==='card'?`<a href="${S[k]}" target="_blank" rel="noopener">${ic(p)}<b>${n} ↗</b></a>`:`<button type="button" data-hnew="${k}">${ic(p)}<b>${n}</b></button>`).join('')}</div></section>
  ${S.in.muse?`<section><h2>렌토 뮤즈로 소재 찾기</h2><form class="hbmu" id="hubMu"><textarea rows="2" maxlength="1000" aria-label="찾고 싶은 맥락" placeholder="찾고 싶은 맥락 (예: 붓꽃을 그린 화가와 그 꽃을 쓴 향수 이야기)">${esc((UI[v.pk]||{}).q||'')}</textarea><button class="btn pri">재료 모으기</button></form></section>`:''}`;
  /* 소재 표는 영상 목록 아래에 */
  document.getElementById('hubSrc').innerHTML='<section><h2>소재</h2><div id="hubT"></div></section>';
  table();load(v.pk);
}
/* 이 영상의 바탕이 된 글 주소 (유튜브 설명에 넣으면 지오래빗 글에 저절로 붙어요) */
const src=p=>{const w=p&&p.wiz||{},m=String(w.src==='link'&&w.url||'').match(SITE.geo_mkt.re);return m?SITE.geo_mkt.post(m[1]):''};
document.addEventListener('click',e=>{
  const h=e.target.closest('#hubBox,#hubSrc');if(!h||!V)return;const u=UI[V.pk]||{},q=s=>e.target.closest(s);let b;
  if(b=q('[data-hnew]'))V.blank(b.dataset.hnew==='reel'?'9:16':'16:9');
  else if(b=q('[data-hin]'))inside(b.dataset.hin);
  else if(b=q('[data-hopen]'))V.open(b.dataset.hopen);
  else if(b=q('[data-hmake]')){if(b.dataset.hmake==='card'){inside(SITE[V.pk].in.card);return}const s=b.closest('tr').dataset.slug,x=DATA[V.pk].items.find(i=>i.slug===s);b.disabled=true;V.make({url:SITE[V.pk].post(s),title:x.title,ar:b.dataset.hmake==='reel'?'9:16':'16:9'})}
  else if(b=q('[data-htab]')){u.tab=b.dataset.htab;u.n=8;table();h.querySelector(`[data-htab="${u.tab}"]`).focus()}
  else if(q('[data-hmore]')){u.n+=20;table()}
  else if(q('[data-hre]')){load(V.pk);table()}
});
document.addEventListener('change',e=>{if(V&&e.target.matches('#hubSrc [data-hno]')){const u=UI[V.pk];u.no=e.target.checked;u.n=8;table();document.querySelector('#hubSrc [data-hno]').focus()}});
document.addEventListener('input',e=>{if(V&&e.target.matches('#hubMu textarea'))(UI[V.pk]=UI[V.pk]||{tab:SITE[V.pk].tabs[0][0],no:false,n:8}).q=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='hubMu'||!V)return;e.preventDefault();const t=e.target.querySelector('textarea'),q=t.value.trim();if(!q){t.focus();return}inside(SITE[V.pk].in.muse,q)});
/* ---------- 허브 안에서 글쓰기 · 카드뉴스: 사이트의 관리자 화면을 안에 띄워요
   허브 로그인 표를 폼으로 건네면 그 사이트 서버가 확인하고 열어 줘요. 처음 한 번은 그 사이트 관리자 로그인과 이어요 (zr:link) ---------- */
let ins=null; /* {S,page,q,el,frame,docs,t} · q: 뮤즈에 넘기는 맥락 */
function inside(page,q=''){
  const S=SITE[V.pk].in;
  if(ins&&ins.S!==S){ins.el.remove();ins=null}
  if(!ins){
    const el=document.createElement('section');el.id='hubIn';el.setAttribute('aria-label',S.name+' 글쓰기');
    el.innerHTML=`<div class="hibar"><button type="button" class="btn" data-hi="close">← ${S.name}</button><nav>${S.pages.length>1?S.pages.map(([k,n])=>`<button type="button" class="btn" data-hi="${k}">${n}</button>`).join(''):''}</nav><span role="status"></span></div><div class="hilink" hidden><p>처음 한 번만 ${S.name} 관리자 계정과 연결해요</p><button type="button" class="btn pri" data-hi="link">${S.name}과 연결</button><p role="alert"></p></div><iframe name="hubInF" title="${S.name} 관리자 화면" allow="clipboard-write"></iframe>`;
    document.body.appendChild(el);ins={S,page:'',el,docs:new Map(),t:0};
    el.addEventListener('click',e=>{const b=e.target.closest('[data-hi]');if(!b)return;const k=b.dataset.hi;if(k==='close')shut();else if(k==='link'){if(!window.open(S.link,'hubLink','width=480,height=600'))el.querySelector('[role=alert]').textContent='새 창이 막혔어요. 주소창 오른쪽에서 팝업을 허용해 주세요.'}else go(k)});
  }
  ins.el.hidden=false;document.documentElement.classList.add('hubin');
  /* 같은 맥락을 다시 누르면 모아 둔 결과를 그대로 보여 줘요 */
  if(ins.page!==page||!ins.ok||(q&&q!==ins.q)){if(q){ins.q=q;ins.run=true}go(page)}
}
function go(page,code){
  const ses=window.GDS&&GDS.session(),S=ins.S;
  if(!ses){shut();GDS.relogin('아이디로 로그인해 주세요');return}
  ins.page=page;ins.ok=true;ins.el.querySelector('.hilink').hidden=true;ins.el.querySelector('iframe').hidden=false;
  ins.el.querySelectorAll('nav [data-hi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hi===page));
  const f=document.createElement('form');f.method='POST';f.action=S.enter;f.target='hubInF';f.hidden=true;
  for(const [k,v] of Object.entries({session:ses,next:S.pages.find(p=>p[0]===page)[2]+(page===S.muse&&ins.q?`?${ins.run?'go=1&':''}q=${encodeURIComponent(ins.q)}`:''),code:code||''})){const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)}
  ins.run=false;document.body.appendChild(f);f.submit();f.remove();
}
function shut(){ins.el.hidden=true;document.documentElement.classList.remove('hubin');docs();if(V){const d=DATA[V.pk];if(d)d.at=0;load(V.pk)}}
addEventListener('message',e=>{
  if(!ins||e.origin!==ins.S.origin||!e.data)return;const d=e.data,mine=e.source===ins.el.querySelector('iframe').contentWindow;
  if(d.type==='zr:code'&&typeof d.code==='string')go(ins.page,d.code);
  if(!mine)return;
  if(d.type==='zr:link'){ins.ok=false;ins.el.querySelector('iframe').hidden=true;ins.el.querySelector('.hilink').hidden=false}
  if(d.type==='hub:login'){ins.ok=false;shut();GDS.relogin('다시 로그인해 주세요')}
  if(d.type==='hub:error')ins.ok=false;
  /* 렌토: 화면 안에서 넘어간 곳을 따라가요. 쓰던 글·단락·검토 화면은 새 글로 쳐서, 「블로그 글」을 다시 눌러도 그대로 나와요 */
  if(d.type==='hub:page'){const p=ins.S.pages.find(x=>x[2]===d.path);ins.page=p?p[0]:ins.S.blog;ins.el.querySelectorAll('nav [data-hi]').forEach(b=>b.setAttribute('aria-pressed',!!p&&b.dataset.hi===p[0]))}
  if(d.type==='hub:doc'&&/^[a-z]+-\d+$/.test(d.key)){ins.docs.set(d.key,{title:String(d.title).slice(0,150),md:String(d.md).slice(0,200000)});clearTimeout(ins.t);ins.t=setTimeout(docs,15e3)}
});
/* 원고 사본을 드라이브에: 고치기를 멈추고 15초 뒤나 화면을 닫을 때 */
let docP=null;
function docs(){
  if(docP||!ins||!ins.docs.size)return;clearTimeout(ins.t);const me=ins,s=me.el.querySelector('.hibar [role=status]');
  docP=(async()=>{for(const [k,o] of [...me.docs]){me.docs.delete(k);try{await GDS.doc(k,o.title,o.md,me.S.doc);s.textContent='드라이브에 사본 저장됨'}catch(e){if(!me.docs.has(k))me.docs.set(k,o);s.textContent='드라이브 사본을 저장하지 못했어요';return}}})().finally(()=>{docP=null});
}
const st=document.createElement('style');st.textContent=`.hbk{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}.hbk>*{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);font:inherit;text-decoration:none;text-align:left;cursor:pointer}.hbk>*:hover{border-color:var(--ac)}.hbk b{font-size:17px}
.hbk>*:focus-visible,.hbok:focus-visible,.hbing:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.hbmu{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch}.hbmu textarea{flex:1 1 320px;min-width:0;font-size:16px;line-height:1.6}
#hubIn{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:var(--panel);color:var(--ink)}#hubIn[hidden],#hubIn [hidden]{display:none!important}.hubin body{overflow:hidden}.hibar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--line)}.hibar nav{display:flex;flex-wrap:wrap;gap:8px}.hibar .btn[aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.hibar span{margin-left:auto;font-size:14px;color:var(--mute)}#hubIn iframe{flex:1;width:100%;min-height:0;border:0;background:#fff}.hilink{margin:auto;text-align:center;font-size:17px}.hilink .btn{min-height:50px;font-size:16px}
.hbtop{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.hbtop .btn[aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.hbtop label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 6px;font-size:15px;cursor:pointer}.hbtop input{width:18px;height:18px}
.hbtw{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px}.hbt{width:100%;min-width:760px;border-collapse:collapse;table-layout:fixed}.hbt th,.hbt td{padding:12px 10px;border-top:1px solid var(--line);text-align:center;font-size:15px}.hbt thead th{border-top:0;font-size:14px;color:var(--mute)}.hbt th:first-child{width:42%;padding-left:20px;text-align:left}.hbt tbody th{line-height:1.45;word-break:keep-all}
.hbt a.btn{color:var(--ink);text-decoration:none;display:inline-flex;align-items:center}.hbok,.hbing{display:inline-flex;align-items:center;min-height:40px;border:0;background:none;padding:0 6px;font:inherit;font-weight:700;text-decoration:none;color:light-dark(#15713f,#5fd38d)}a.hbok:hover,button.hbok:hover,.hbing:hover{text-decoration:underline}button.hbok,.hbing{cursor:pointer}.hbing{color:light-dark(#9a5200,#fbbf24)}.hbmore{margin:12px auto 0;display:block}`;
document.head.appendChild(st);
window.HUB={box,src};
})();
