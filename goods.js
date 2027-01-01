/* 굿즈: 사진이나 명화를 올리고 물건을 고르면 그 물건이 된 모습을 상품 사진으로 그려요 (제미나이 그림, 장마다 금액 확인)
   저장: localStorage vs.hub.goods = {프로젝트:{items:[{id,name,prod,at,src:{k},imgs:[{k}],th,credit}]}} → 드라이브 설정과 함께 동기화.
   그림 파일은 IndexedDB(lf)에 {k} 로 넣고 gdsync 가 영상 소재처럼 드라이브에 올려요. 3D 프린터용 입체 파일은 아직 없어요 */
(()=>{
const K='vs.hub.goods',WON=100,MAX=80;let X=null,dlg=null,S=null;
/* [이름, 영어 지시, 입체(1) · 그림을 찍는 물건(0)] */
const PR={
fig:['피규어','a collectible vinyl figurine standing on a small round base',1],
key:['입체 키링','a small chunky 3D keychain charm with a metal ring and short chain',1],
mag:['입체 마그넷','a thick sculpted 3D resin fridge magnet with raised relief',1],
dio:['디오라마','a miniature 3D diorama in a shallow box frame where the scene rises out in layers',1],
lamp:['무드등','a small 3D night lamp, softly glowing from inside',1],
block:['블록 장난감','a small toy model built from plain interlocking building bricks',1],
mug:['머그컵','a white ceramic mug with the artwork printed around it',0],
card:['엽서','a set of thick matte postcards with the artwork printed on the front',0],
bag:['에코백','a natural canvas tote bag with the artwork printed on it',0],
tee:['티셔츠','a neatly folded plain cotton T-shirt with the artwork printed on the chest',0],
note:['노트','a hardcover notebook with the artwork printed on the cover',0],
puz:['퍼즐','a jigsaw puzzle of the artwork, nearly finished, a few pieces beside it',0],
acr:['아크릴 스탠드','a clear acrylic standee with the artwork printed on it, in a slotted base',0],
case:['폰케이스','a slim phone case with the artwork printed on the back',0]};
const BG=[['plain','깔끔한 단색','a plain seamless light studio backdrop, soft shadow'],['desk','책상 위','a tidy wooden desk near a window, natural light, background softly blurred'],['shop','소품 가게 선반','a neat gift shop shelf, background softly blurred']];
const SHOT=['three-quarter front view, whole product visible','close-up showing material and fine detail','slightly higher angle, whole product visible'];
const ANG=[['옆모습','side view'],['뒷모습','back view'],['위에서','top-down view']];
const esc=s=>X.esc(s),$=q=>dlg.querySelector(q),won=n=>`약 ${(n*WON).toLocaleString('ko-KR')}원`,err=e=>e&&e.message||'인터넷 연결을 확인하고 다시 눌러 주세요';
const all=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{return {}}},items=pk=>(all()[pk]||{}).items||[];
function save(pk,fn){const a=all(),o=a[pk]=a[pk]||{items:[]};o.items=fn(o.items||[])||o.items;try{localStorage.setItem(K,JSON.stringify(a))}catch{throw {message:'이 브라우저에 저장할 자리가 없어요. 안 쓰는 굿즈를 지워 주세요'}}window.GDS&&GDS.poke()}
const URLS={};async function url(k){if(!URLS[k]){const r=await X.idbGet(k);if(r&&r.blob)URLS[k]=URL.createObjectURL(r.blob)}return URLS[k]||''}
const put=async b=>{const k='z'+X.uid();await X.idbPut(k,{blob:b});URLS[k]=URL.createObjectURL(b);return k};
async function thumb(b,w=220){const m=await createImageBitmap(b),s=Math.min(1,w/m.width),c=document.createElement('canvas');c.width=Math.round(m.width*s);c.height=Math.round(m.height*s);c.getContext('2d').drawImage(m,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.66)}
const day=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일`};
const NO='No people, no hands, no watermark, no extra text or logos.';
const prompt=(p,bg,shot,more)=>{const [,en,solid]=PR[p];return `A realistic product photo of ${en}. ${solid?'Turn the main subject of the attached image into this physical object: keep its recognizable shape, colors and character, simplified enough to be manufactured.':'Reproduce the attached image faithfully as the printed artwork. Do not redraw, restyle, crop its main subject or add anything to it.'} Setting: ${BG.find(b=>b[0]===bg)[2]}. Camera: ${shot}.${more?` Extra request: ${more}.`:''} ${NO}`};
/* ---------- 목록 ---------- */
const html=pk=>{const l=items(pk);return l.length?`<ul class="gzl">${l.map(x=>`<li><button type="button" data-gz="${esc(x.id)}"><img src="${esc(x.th)}" alt=""><b>${esc(x.name)}</b><small>${PR[x.prod]?PR[x.prod][0]:''} · ${day(x.at)}</small></button></li>`).join('')}</ul>`:'<p class="bdemp">아직 만든 굿즈가 없어요. 「굿즈 만들기」에서 사진이나 명화를 올려 주세요.</p>'};
/* ---------- 만들기 ---------- */
const say=(m,b)=>{S.busy=b?m:'';S.msg=b?'':m;draw()};
async function setSrc(b,o={}){say('사진을 읽는 중…',1);try{const m=await createImageBitmap(b),s=Math.min(1,1600/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*s);c.height=Math.round(m.height*s);c.getContext('2d').drawImage(m,0,0,c.width,c.height);const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));S.src={blob:j,url:URL.createObjectURL(j),name:o.name||'',credit:o.credit||''};S.wr=null;say('')}catch(e){say(e&&e.message||'사진을 읽지 못했어요. JPG나 PNG로 올려 주세요')}}
async function make(){
  const l=S.pr,n=S.n,t=l.length*n;if(!S.src||!l.length)return;
  if(!confirm(`굿즈 사진 ${t}장을 그릴까요?\n${l.map(p=>PR[p][0]).join(', ')} · 물건마다 ${n}장\n${won(t)} 들어요.`))return;
  S.busy=`그리는 중… 0/${t}`;draw();let k=0,bad='';
  const jobs=l.flatMap(p=>Array.from({length:n},(_,i)=>[p,i])),run=async()=>{for(let j;j=jobs.shift();){if(bad)return;try{const b=await X.img(prompt(j[0],S.bg,SHOT[i3(j[1])],S.more),{ar:'1:1',ref:S.src.blob});S.out.unshift({p:j[0],blob:b,url:URL.createObjectURL(b),src:S.src})}catch(e){bad=err(e)}S.busy=`그리는 중… ${++k}/${t}`;draw()}};
  await Promise.all([run(),run()]);say(bad||'마음에 드는 것을 눌러 저장해 주세요. 저장하지 않은 사진은 창을 새로 열면 사라져요')}
const i3=i=>i%SHOT.length;
async function keep(i){const o=S.out[i];if(!o||o.saved)return;const pk=S.pk;try{if(!o.src.k)o.src.k=await put(o.src.blob);const k=await put(o.blob),it={id:'z'+X.uid(),name:`${o.src.name||'새'} ${PR[o.p][0]}`.trim().slice(0,60),prod:o.p,at:Date.now(),src:{k:o.src.k},imgs:[{k}],th:await thumb(o.blob),...(o.src.credit?{credit:o.src.credit}:{})};
  if(items(pk).length>=MAX)throw {message:`굿즈는 프로젝트마다 ${MAX}개까지 저장돼요`};save(pk,l=>[it,...l]);o.saved=it.id;X.redraw();say(`저장했어요: ${it.name}`)}catch(e){say(err(e))}}
/* ---------- 굿즈 하나 ---------- */
const it=()=>items(S.pk).find(x=>x.id===S.id),upd=fn=>{save(S.pk,l=>{const x=l.find(y=>y.id===S.id);if(x)fn(x);return l});X.redraw()};
async function more(list,txt){const x=it();if(!confirm(`${txt}\n${won(list.length)} 들어요.`))return;const base=(await X.idbGet(x.imgs[S.k||0].k)||{}).blob;if(!base){say('사진을 이 컴퓨터로 아직 받지 못했어요. 잠시 뒤 다시 눌러 주세요');return}
  let n=0,bad='';for(const q of list){S.busy=`그리는 중… ${++n}/${list.length}`;draw();try{const b=await X.img(q,{ar:'1:1',ref:base}),k=await put(b);upd(y=>{y.imgs.push({k})});S.k=it().imgs.length-1}catch(e){bad=err(e);break}}say(bad||'새 사진을 더했어요')}
const pic=(k,a)=>`<img data-k="${esc(k)}"${URLS[k]?` src="${URLS[k]}"`:''} alt="${esc(a)}">`;
async function paint(){for(const i of dlg.querySelectorAll('img[data-k]:not([src])')){const u=await url(i.dataset.k);if(u)i.src=u;else i.alt='사진을 이 컴퓨터로 받는 중이에요'}}
function vM(d){const t=S.pr.length*S.n,g=(s,n)=>`<h4>${n}</h4><div class="gzc">${Object.entries(PR).filter(([,v])=>v[2]===s).map(([k,v])=>`<button type="button" data-pr="${k}" aria-pressed="${S.pr.includes(k)}"${d}>${v[0]}</button>`).join('')}</div>`;
  return `<section><h3>1. 사진이나 그림</h3>${S.src?`<div class="gzs"><img src="${S.src.url}" alt="고른 그림"><label class="btn">다른 사진으로<input type="file" accept="image/png,image/jpeg,image/webp" data-gf hidden${d}></label></div>`:`<label class="btn pri">사진 올리기<input type="file" accept="image/png,image/jpeg,image/webp" data-gf hidden${d}></label>`}
  <form class="gzf"><label>명화 찾기 <small>위키미디어</small><input type="text" data-gq value="${esc(S.q)}" placeholder="예: 별이 빛나는 밤"${d}></label><button class="btn"${d}>찾기</button></form>
  ${S.wr?S.wr.length?`<div class="gzq">${S.wr.map((p,i)=>`<button type="button" data-gw="${i}"${d}><img src="${esc(p.thumb||p.url)}" alt="" referrerpolicy="no-referrer"><span>${esc(p.title||'')}</span></button>`).join('')}</div>`:'<p class="gzn">찾은 그림이 없어요. 영어 작품명으로 찾아 보세요.</p>':''}
  <p class="gzn">팔 물건이면 쓸 수 있는 그림인지 먼저 확인해 주세요. 작가가 살아 있거나 최근 작품이면 허락이 필요해요.</p></section>
  <section><h3>2. 만들 물건 <small>여러 개 골라도 돼요</small></h3>${g(1,'입체로 만들기')}${g(0,'그림을 찍기')}</section>
  <section><h3>3. 사진</h3><div class="gzo"><label>배경<select data-gb${d}>${BG.map(b=>`<option value="${b[0]}"${S.bg===b[0]?' selected':''}>${b[1]}</option>`).join('')}</select></label><label>물건마다<select data-gc${d}>${[1,2,3].map(n=>`<option value="${n}"${S.n===n?' selected':''}>${n}장</option>`).join('')}</select></label><label class="w">더 바라는 점<input type="text" data-gm value="${esc(S.more)}" placeholder="예: 작고 통통하게, 파스텔 색으로"${d}></label></div>
  <div class="gze"><button class="btn pri" type="button" data-g="make"${S.src&&t&&!S.busy?'':' disabled'}>${t?`굿즈 사진 ${t}장 그리기 · ${won(t)}`:'굿즈 사진 그리기'}</button></div></section>
  ${S.out.length?`<section><h3>4. 나온 사진</h3><div class="gzr">${S.out.map((o,i)=>`<div><img src="${o.url}" alt="${PR[o.p][0]} 사진"><button class="btn sm${o.saved?'':' pri'}" type="button" data-gk="${i}"${o.saved||S.busy?' disabled':''}>${o.saved?'저장했어요':`${PR[o.p][0]} 저장`}</button></div>`).join('')}</div></section>`:''}`}
function vI(d){const x=it();if(!x)return '<p class="gzn">이 굿즈를 찾지 못했어요.</p>';const k=S.k=Math.min(S.k||0,x.imgs.length-1);
  return `<div class="gzv"><div class="big">${pic(x.imgs[k].k,x.name)}</div><div class="tx"><label>이름<input type="text" data-gn value="${esc(x.name)}"${d}></label><p class="gzn">${PR[x.prod]?PR[x.prod][0]:''} · ${day(x.at)}${x.credit?`<br>${esc(x.credit)}`:''}</p>
   <div class="row"><button class="btn" type="button" data-g="down"${d}>사진 받기</button></div>
   <label>바꿀 점<input type="text" data-ga value="${esc(S.ask)}" placeholder="예: 색을 더 밝게"${d}></label><div class="row"><button class="btn sm" type="button" data-g="fix"${d}>고쳐서 한 장 더 · ${won(1)}</button><button class="btn sm" type="button" data-g="ang"${d}>옆 · 뒤 · 위 모습 · ${won(3)}</button></div></div></div>
  ${x.imgs.length>1?`<div class="gzk">${x.imgs.map((m,i)=>`<button type="button" data-gi="${i}" aria-pressed="${i===k}" aria-label="사진 ${i+1}">${pic(m.k,'')}</button>`).join('')}</div>`:''}
  <p class="gzn">영상에는 장면 화면의 소재 찾기 → 「내 굿즈」에서 넣을 수 있어요. 뒷모습은 사진에 없는 부분이라 AI가 짐작해서 그려요.</p><div class="gze"><button class="btn ghost" type="button" data-g="del"${d}>이 굿즈 지우기</button></div>`}
function draw(){if(!dlg||!S)return;const d=S.busy?' disabled':'',y=dlg.scrollTop;$('#gzT').textContent=S.id?'굿즈':'굿즈 만들기';$('#gzM').textContent=S.busy||S.msg||'';$('#gzB').innerHTML=S.id?vI(d):vM(d);dlg.scrollTop=y;paint()}
function mount(){if(dlg)return;
  document.head.insertAdjacentHTML('beforeend',`<style>.gzl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}.gzl button{display:block;width:100%;padding:0 0 12px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.gzl button:hover{border-color:var(--ac)}.gzl img{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:var(--bg)}.gzl b,.gzl small{display:block;padding:0 12px;word-break:keep-all}.gzl b{margin-top:10px;font-size:16px}.gzl small{margin-top:2px;font-size:14px;color:var(--mute)}
dialog#gzDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(860px,95vw);max-height:92vh;padding:0 20px 20px}dialog#gzDlg::backdrop{background:rgba(0,0,0,.5)}.gzh{position:sticky;top:0;z-index:2;padding:18px 0 10px;background:var(--panel)}.gzh>div{display:flex;justify-content:space-between;align-items:center}#gzDlg h2{margin:0;font-size:20px}#gzM{margin:8px 0 0;font-size:15px;font-weight:700}#gzM:empty{display:none}#gzDlg section{margin-top:20px}#gzDlg h3{margin:0 0 10px;font-size:17px}#gzDlg h4{margin:12px 0 8px;font-size:15px;font-weight:400;color:var(--mute)}#gzDlg small{font-weight:400;font-size:14px;color:var(--mute);margin-left:6px}.gzn{margin:10px 0 0;font-size:15px;color:var(--mute);word-break:keep-all}#gzDlg label:not(.btn){display:block;font-size:15px;font-weight:700}#gzDlg input[type=text],#gzDlg select{display:block;width:100%;box-sizing:border-box;min-height:44px;margin-top:6px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px;font-weight:400}
.gzs{display:flex;align-items:center;gap:14px}.gzs img{width:150px;height:110px;object-fit:contain;border-radius:10px;background:var(--bg)}#gzDlg label.btn{display:inline-flex;align-items:center}.gzf{display:flex;gap:8px;align-items:flex-end;margin-top:14px}.gzf label{flex:1}.gzq{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px}.gzq button{padding:0;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--bg);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}.gzq img{display:block;width:100%;height:110px;object-fit:contain}.gzq span{display:block;padding:6px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gzc{display:flex;flex-wrap:wrap;gap:8px}.gzc button{min-height:42px;padding:0 16px;border:1px solid var(--line);border-radius:21px;background:var(--panel);color:var(--ink);font:inherit;font-size:16px;cursor:pointer}.gzc button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:700}.gzo{display:flex;flex-wrap:wrap;gap:12px}.gzo label{flex:0 1 170px}.gzo .w{flex:1 1 260px}.gze{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
.gzr{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}.gzr img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;background:var(--bg);margin-bottom:8px}.gzr .btn{width:100%}.gzv{display:flex;gap:20px;margin-top:8px}.gzv .big{flex:0 0 min(440px,55%);aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--bg);display:grid;place-items:center}.gzv .big img{width:100%;height:100%;object-fit:cover}.gzv .tx{flex:1;min-width:0}.gzv .row{margin:12px 0 16px;gap:8px;flex-wrap:wrap}.gzk{display:flex;gap:8px;margin-top:14px;overflow-x:auto;padding:3px}.gzk button{flex:none;width:84px;height:84px;padding:0;border:2px solid var(--line);border-radius:10px;overflow:hidden;background:var(--bg);cursor:pointer}.gzk button[aria-pressed=true]{border-color:var(--ac)}.gzk img{width:100%;height:100%;object-fit:cover}.gzl button:focus-visible,#gzDlg button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}@media(max-width:700px){.gzl{grid-template-columns:1fr 1fr;gap:10px}.gzv{flex-direction:column}.gzv .big{flex:none;width:100%}}</style>`);
  dlg=document.createElement('dialog');dlg.id='gzDlg';dlg.setAttribute('aria-labelledby','gzT');dlg.innerHTML='<div class="gzh"><div><h2 id="gzT"></h2><button class="btn" type="button" data-g="close">닫기</button></div><p id="gzM" role="status"></p></div><div id="gzB"></div>';document.body.append(dlg);
  dlg.addEventListener('input',e=>{const a=e.target.dataset,v=e.target.value;if(a.gq!=null)S.q=v;else if(a.gm!=null)S.more=v.trim();else if(a.ga!=null)S.ask=v});
  dlg.addEventListener('change',e=>{const t=e.target,a=t.dataset;if(a.gf!=null&&t.files[0])setSrc(t.files[0],{name:t.files[0].name.replace(/\.\w+$/,'').slice(0,30)});else if(a.gb!=null)S.bg=t.value;else if(a.gc!=null){S.n=+t.value;draw();$('[data-gc]').focus()}else if(a.gn!=null&&t.value.trim())upd(x=>{x.name=t.value.trim().slice(0,60)})});
  dlg.addEventListener('submit',async e=>{e.preventDefault();const q=S.q.trim();if(!q)return;say('명화를 찾는 중…',1);try{S.wr=(await X.wiki(q)).slice(0,12);say('')}catch(x){say(err(x))}});
  dlg.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset;
    if(a.pr){S.pr=S.pr.includes(a.pr)?S.pr.filter(x=>x!==a.pr):[...S.pr,a.pr];draw();$(`[data-pr=${a.pr}]`).focus();return}
    if(a.gw){const p=S.wr[+a.gw];say('그림을 받는 중…',1);try{await setSrc(await X.picBlob(p),{name:String(p.title||'').replace(/\.\w+$/,'').slice(0,30),credit:p.credit})}catch(x){say(err(x))}return}
    if(a.gk){keep(+a.gk);return}if(a.gi){S.k=+a.gi;draw();return}
    if(a.g==='close')dlg.close();else if(a.g==='make')make();
    else if(a.g==='down'){const x=it(),u=await url(x.imgs[S.k||0].k);if(!u){say('사진을 이 컴퓨터로 아직 받지 못했어요');return}const l=document.createElement('a');l.href=u;l.download=`${x.name.replace(/[\\/:*?"<>|&#']/g,' ').trim()} ${(S.k||0)+1}.png`;l.click()}
    else if(a.g==='fix'){const v=S.ask.trim();if(!v){$('[data-ga]').focus();say('바꿀 점을 적어 주세요');return}more([`Edit the attached product photo. Keep the same product, camera and background. Change only this: ${v}. ${NO}`],'고친 사진을 한 장 더 그릴까요? 지금 사진은 그대로 남아요.')}
    else if(a.g==='ang')more(ANG.map(q=>`The attached image is a product photo. Show exactly the same physical product from another side: ${q[1]}. Same materials, colors, scale, background and lighting. ${NO}`),'옆, 뒤, 위에서 본 모습을 그릴까요?');
    else if(a.g==='del'){const x=it();if(confirm(`이 굿즈를 지울까요?\n${x.name}\n되돌릴 수 없어요.`)){save(S.pk,l=>l.filter(y=>y.id!==x.id));X.redraw();dlg.close()}}})}
addEventListener('beforeunload',e=>{if(S&&S.busy){e.preventDefault();e.returnValue=''}});
window.GOODS={init:x=>{X=x},html,n:pk=>items(pk).length,
  make(pk){mount();if(S&&S.busy){dlg.showModal();draw();return}const o=S&&!S.id&&S.pk===pk?S:null;S={pk,id:'',src:o?o.src:null,q:'',wr:null,pr:o?o.pr:['fig'],n:o?o.n:2,bg:o?o.bg:'plain',more:o?o.more:'',out:[],ask:'',busy:'',msg:''};dlg.showModal();dlg.scrollTop=0;draw()},
  open(pk,id){mount();if(S&&S.busy){dlg.showModal();draw();return}S={pk,id,k:0,out:[],pr:[],q:'',more:'',ask:'',busy:'',msg:''};dlg.showModal();dlg.scrollTop=0;draw()},
  /* 소재 찾기의 「내 굿즈」 */
  async find(pk,q){const o=[];for(const x of items(pk).filter(y=>!q||y.name.replace(/\s/g,'').includes(q.replace(/\s/g,''))))for(const m of x.imgs){const u=await url(m.k);if(u)o.push({kind:'image',url:u,thumb:u,title:x.name,credit:x.name,from:'goods',sid:'gz'+m.k})}return o}};
})();
