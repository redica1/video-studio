/* 컨텐츠 허브 첫 화면: 무엇을 만들지 고르기 + 소재(글)마다 블로그·카드뉴스·유튜브·릴스를 만들었는지
   - 글 목록은 각 사이트의 읽기 전용 주소에서 받아요. 이미 공개된 글의 제목·주소만 와요.
     지오래빗: zeorabbit.com/api/hub/posts (유튜브·인스타에 올라갔는지도) · 렌토: lentoart.com/api/hub/posts
   - 「만드는 중」은 이 허브의 영상 가운데 그 글 주소로 만든 것을 찾아요 (wiz.url)
   - 이 파일은 공개돼요. 열쇠·비밀번호를 넣지 마세요. */
(()=>{
const Z='https://zeorabbit.com',L='https://www.lentoart.com';
const SITE={
  geo_mkt:{api:Z+'/api/hub/posts',post:s=>`${Z}/guide/${s}/`,re:/zeorabbit\.com\/guide\/([a-z0-9-]+)/,tabs:[['guide','플레이스 노트'],['news','플레이스 뉴스']],blog:'https://app.pagescms.org/',card:Z+'/admin/instagram/',cardOf:()=>Z+'/admin/instagram/'},
  rento:{api:L+'/api/hub/posts',post:s=>`${L}/posts/${s}`,re:/lentoart\.com\/posts\/([a-z0-9-]+)/,tabs:[['','렌토 글']],blog:L+'/studio/write',card:L+'/studio',cardOf:s=>`${L}/studio/${s}`,muse:L+'/studio/muse'}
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
  return {blog:{k:'done',url:SITE[V.pk].post(x.slug)},card:card?{k:'done',url:card==='#'?'':card}:{k:'none',out:SITE[V.pk].cardOf(x.slug)},yt:vid(x.yt&&`https://youtu.be/${x.yt}`,yv),reel:vid(x.reel||(ig('reel')!=='#'&&ig('reel')),rv)};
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
  el.innerHTML=`<section><h2>무엇을 만들까요?</h2><div class="hbk">${KINDS.map(([k,n,p])=>k==='blog'||k==='card'?`<a href="${S[k]}" target="_blank" rel="noopener">${ic(p)}<b>${n} ↗</b></a>`:`<button type="button" data-hnew="${k}">${ic(p)}<b>${n}</b></button>`).join('')}</div></section>
  ${S.muse?`<section><h2>렌토 뮤즈로 소재 찾기</h2><form class="hbmu" id="hubMu"><textarea rows="2" aria-label="찾고 싶은 맥락" placeholder="찾고 싶은 맥락 (예: 붓꽃을 그린 화가와 그 꽃을 쓴 향수 이야기)">${esc((UI[v.pk]||{}).q||'')}</textarea><button class="btn pri">재료 모으기 ↗</button></form></section>`:''}
  <section><h2>소재</h2><div id="hubT"></div></section>`;
  table();load(v.pk);
}
/* 이 영상의 바탕이 된 글 주소 (유튜브 설명에 넣으면 지오래빗 글에 저절로 붙어요) */
const src=p=>{const w=p&&p.wiz||{},m=String(w.src==='link'&&w.url||'').match(SITE.geo_mkt.re);return m?SITE.geo_mkt.post(m[1]):''};
document.addEventListener('click',e=>{
  const h=e.target.closest('#hubBox');if(!h||!V)return;const u=UI[V.pk]||{},q=s=>e.target.closest(s);let b;
  if(b=q('[data-hnew]'))V.blank(b.dataset.hnew==='reel'?'9:16':'16:9');
  else if(b=q('[data-hopen]'))V.open(b.dataset.hopen);
  else if(b=q('[data-hmake]')){const s=b.closest('tr').dataset.slug,x=DATA[V.pk].items.find(i=>i.slug===s);b.disabled=true;V.make({url:SITE[V.pk].post(s),title:x.title,ar:b.dataset.hmake==='reel'?'9:16':'16:9'})}
  else if(b=q('[data-htab]')){u.tab=b.dataset.htab;u.n=8;table();h.querySelector(`[data-htab="${u.tab}"]`).focus()}
  else if(q('[data-hmore]')){u.n+=20;table()}
  else if(q('[data-hre]')){load(V.pk);table()}
});
document.addEventListener('change',e=>{if(V&&e.target.matches('#hubBox [data-hno]')){const u=UI[V.pk];u.no=e.target.checked;u.n=8;table();document.querySelector('#hubBox [data-hno]').focus()}});
document.addEventListener('input',e=>{if(V&&e.target.matches('#hubMu textarea'))(UI[V.pk]=UI[V.pk]||{tab:SITE[V.pk].tabs[0][0],no:false,n:8}).q=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='hubMu'||!V)return;e.preventDefault();const t=e.target.querySelector('textarea'),q=t.value.trim();if(!q){t.focus();return}window.open(SITE[V.pk].muse+'?q='+encodeURIComponent(q),'_blank','noopener')});
const st=document.createElement('style');st.textContent=`.hbk{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}.hbk>*{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:18px;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);font:inherit;text-decoration:none;text-align:left;cursor:pointer}.hbk>*:hover{border-color:var(--ac)}.hbk b{font-size:17px}
.hbk>*:focus-visible,.hbok:focus-visible,.hbing:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.hbmu{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch}.hbmu textarea{flex:1 1 320px;min-width:0;font-size:16px;line-height:1.6}
.hbtop{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.hbtop .btn[aria-pressed=true]{border-color:var(--ac);background:var(--acs);color:var(--ac)}.hbtop label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 6px;font-size:15px;cursor:pointer}.hbtop input{width:18px;height:18px}
.hbtw{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px}.hbt{width:100%;min-width:760px;border-collapse:collapse;table-layout:fixed}.hbt th,.hbt td{padding:12px 10px;border-top:1px solid var(--line);text-align:center;font-size:15px}.hbt thead th{border-top:0;font-size:14px;color:var(--mute)}.hbt th:first-child{width:42%;padding-left:20px;text-align:left}.hbt tbody th{line-height:1.45;word-break:keep-all}
.hbt a.btn{color:var(--ink);text-decoration:none;display:inline-flex;align-items:center}.hbok,.hbing{display:inline-flex;align-items:center;min-height:40px;border:0;background:none;padding:0 6px;font:inherit;font-weight:700;text-decoration:none;color:light-dark(#15713f,#5fd38d)}a.hbok:hover,button.hbok:hover,.hbing:hover{text-decoration:underline}button.hbok,.hbing{cursor:pointer}.hbing{color:light-dark(#9a5200,#fbbf24)}.hbmore{margin:12px auto 0;display:block}`;
document.head.appendChild(st);
window.HUB={box,src};
})();
