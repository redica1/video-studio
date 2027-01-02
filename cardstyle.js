/* 그림체 학습창: 마음에 드는 그림을 올리면 AI가 그림 느낌·색·제목 꾸밈을 정리하고, 카드뉴스 그림을 그릴 때마다 그 그림들을 참고로 같이 보내요.
   {list:[{id,name,look:그림 느낌,pal:{bg,ink,main,point},deco:'talk'|'band'|'line'|'mark',ref:{pal,deco} 참고 그림에서 읽은 색과 꾸밈(기본은 지오래빗 색과 말풍선),imgs:[data:image…]}]} · 드라이브 설정과 함께 다른 컴퓨터에도 가요 */
(()=>{
const K='vs.hub.cardstyle',MAXS=6,MAXI=4,DECO=[['talk','말풍선'],['band','비스듬한 띠'],['line','붓 밑줄'],['mark','형광펜']],PAL=[['bg','바탕'],['ink','글자'],['main','중심색'],['point','포인트']],HEX=/^#[0-9a-f]{6}$/i,DEF={bg:'#E9F8EE',ink:'#12352A',main:'#009B4D',point:'#FFD84A'};
let X=null,dlg=null,S=null,busy='',test='',done=null;
const all=()=>{try{const o=JSON.parse(localStorage.getItem(K)||'{}');return Array.isArray(o.list)?o.list:[]}catch{return []}};
const save=l=>{try{localStorage.setItem(K,JSON.stringify({list:l}))}catch{throw {message:'이 브라우저에 저장할 자리가 없어요. 안 쓰는 그림체를 지워 주세요'}}window.GDS&&GDS.poke()};
const get=id=>all().find(x=>x.id===id)||null,esc=t=>X.esc(String(t??''));
async function small(b){const m=await createImageBitmap(b),k=Math.min(1,600/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(m,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78)}
const parts=s=>s.imgs.map(u=>{const m=u.match(/^data:([^;]+);base64,(.*)$/);return {inlineData:{mimeType:m[1],data:m[2]}}});
/* 그림 지시문. 참고 그림의 글자와 배치는 따라 그리지 않게 해요 (글자는 허브가 얹어요) */
const prompt=(s,scene,o={})=>`The attached images are style references. Draw a completely NEW picture that looks like it was made by the same illustrator for the same series: match the line weight and line color, flat or textured rendering, shading, how people's faces, hair and hands are drawn, and the level of detail. Take ONLY the drawing technique from them; recolor everything with the palette below, not with their colors. Do not copy the people, poses or objects in them. Ignore every piece of text, title bar, label, button, logo and page layout in the references.\nStyle notes (Korean): ${s.look||''}\nColors: background ${s.pal.bg}, outlines and dark parts ${s.pal.ink}, main color ${s.pal.main}, small accents ${s.pal.point}. Use only these and their tints, plus natural skin.\nPeople, if any: Korean small-shop owners (apron, everyday clothes) and their customers, in shops, cafes, restaurants or guesthouses; no office workers, suits or lab coats unless the scene says so.\nScene: ${scene}\nComposition: one clear main subject, large, standing or sitting at the bottom edge of the picture${o.wide?', wide framing':''}; the background is one flat plain area of ${s.pal.bg} that reaches every edge, with a little empty space at the top. No frame, no border, no panel.\nAbsolutely no text, letters, numbers, logos, watermarks or interface words anywhere; papers and screens show only simple lines and shapes.`;
async function learn(s){
  const o=await X.ask(`첨부한 그림 ${s.imgs.length}장은 카드뉴스 디자인 참고 그림이야. 같은 느낌의 그림을 새로 그릴 수 있게 공통된 특징을 정리해 줘.\n\n- look: 그림 느낌을 한국어 4~6문장으로. 선의 굵기와 색, 칠하는 방법(평면·질감·그림자), 인물의 얼굴·머리·손·옷을 그리는 방식과 표정, 물건과 배경의 자세함, 구도. 그림에 적힌 글 내용은 쓰지 마.\n- pal: 실제로 쓰인 색을 #rrggbb 로. bg 바탕색, ink 글자와 선의 가장 진한 색, main 가장 많이 쓴 중심색(띠나 면), point 눈에 띄게 조금 쓴 포인트색.\n- deco: 제목에서 중요한 말을 꾸미는 방법. 색 띠 위에 글자면 "band", 글자 아래 붓으로 그은 밑줄이면 "line", 글자 뒤에 깔린 형광펜이면 "mark". 여러 가지면 가장 많은 것.\n- mix: 그림끼리 그림체가 뚜렷이 다르면 true.\nJSON 하나만 출력: {"look":"","pal":{"bg":"","ink":"","main":"","point":""},"deco":"band","mix":false}`,{parts:parts(s)});
  s.look=String(o.look||'').trim().slice(0,900);const f={pal:{...DEF},deco:DECO.some(d=>d[0]===o.deco)?o.deco:'band'};for(const [k] of PAL)if(o.pal&&HEX.test(o.pal[k]||''))f.pal[k]=o.pal[k].toLowerCase();s.ref=f;if(!s.look)throw {message:'그림을 읽지 못했어요. 다시 눌러 주세요'};return !!o.mix}
const say=(t,b)=>{const m=dlg.querySelector('#csM');m.textContent=t||'';m.className=b?'bad':''};
function draw(){
  const l=all(),d=busy?' disabled':'';
  dlg.innerHTML=`<div class="csh"><h2>그림체 학습</h2><button type="button" class="btn sm" data-c="close">닫기</button></div>
  <div class="cdch" role="group" aria-label="그림체">${l.map(x=>`<button type="button" class="btn sm" data-o="${x.id}" aria-pressed="${S.id===x.id}"${d}>${esc(x.name)}</button>`).join('')}<button type="button" class="btn sm" data-c="new" aria-pressed="${!S.id}"${d}>+ 새 그림체</button></div>
  <label class="f" for="csN">이름</label><input type="text" id="csN" maxlength="20" value="${esc(S.name)}" placeholder="예: 비즈 파랑">
  <label class="f">참고 그림 ${S.imgs.length}/${MAXI}</label><div class="csg">${S.imgs.map((u,i)=>`<div><img src="${u}" alt="참고 그림 ${i+1}"><button type="button" data-x="${i}" aria-label="참고 그림 ${i+1} 빼기"${d}>✕</button></div>`).join('')}${S.imgs.length<MAXI?`<label class="csa">올리기<input type="file" id="csF" accept="image/*" multiple${d}></label>`:''}</div>
  <button type="button" class="btn${S.look?'':' pri'}" data-c="learn"${!S.imgs.length||busy?' disabled':''}>${busy==='learn'?'그림을 살펴보는 중…':S.look?'다시 학습하기':'학습하기'}</button>
  ${S.look?`<label class="f" for="csL">그림 느낌</label><textarea id="csL" rows="6">${esc(S.look)}</textarea>
  <label class="f">디자인</label><div class="cdch" role="group" aria-label="디자인"><button type="button" class="btn sm" data-c="own">지오래빗</button>${S.ref?'<button type="button" class="btn sm" data-c="same">참고 그림대로</button>':''}</div>
  <label class="f">색</label><div class="cdch">${PAL.map(([k,n])=>`<label class="btn sm cdcol">${n} <input type="color" data-p="${k}" value="${S.pal[k]}"></label>`).join('')}</div>
  <label class="f">제목 꾸밈</label><div class="cdch" role="group" aria-label="제목 꾸밈">${DECO.map(([k,n])=>`<button type="button" class="btn sm" data-d="${k}" aria-pressed="${S.deco===k}">${n}</button>`).join('')}</div>
  <button type="button" class="btn" data-c="test"${d}>${busy==='test'?'그리는 중…':'한 장 그려 보기 · 약 100원'}</button>${test?`<img class="cst" src="${test}" alt="시험 그림">`:''}`:''}
  <p id="csM" role="status"></p>
  <div class="csf">${S.id?`<button type="button" class="btn danger" data-c="del"${d}>삭제</button>`:''}<button type="button" class="btn pri" data-c="save"${!S.look||busy?' disabled':''}>저장하고 쓰기</button></div>`}
const load=x=>{S=x?JSON.parse(JSON.stringify(x)):{id:'',name:'',look:'',pal:{...DEF},deco:'talk',imgs:[]};test=''};
async function add(fs){let n=0;for(const f of fs){if(S.imgs.length>=MAXI){break}if(!/^image\//.test(f.type))continue;try{S.imgs.push(await small(f));n++}catch{}}draw();if(!n)say(S.imgs.length>=MAXI?`참고 그림은 ${MAXI}장까지예요`:'이 그림은 열 수 없어요',true)}
async function run(k,fn){if(busy)return;const s=S;busy=k;draw();let t='',b=false;try{t=await fn(s)||''}catch(e){t=e&&e.message||'다시 눌러 주세요';b=true}busy='';if(S===s&&dlg.open){draw();say(t,b)}}
const DO={close(){dlg.close()},own(){S.pal={...DEF};S.deco='talk';draw()},same(){S.pal={...S.ref.pal};S.deco=S.ref.deco;draw()},new(){load(null);draw()},
 learn(){run('learn',async s=>await learn(s)?'그림체가 서로 달라요. 비슷한 것끼리 나눠서 학습하면 더 또렷해져요':'')},
 test(){run('test',async s=>{const b=await X.paint(prompt(s,'작은 가게 사장님이 계산대 앞에 앉아 휴대폰을 보며 웃고, 옆에 화분과 서류가 놓여 있는 모습'),{ar:'5:4',parts:parts(s)});test=await small(b)})},
 save(){const l=all(),s={...S,name:(S.name||'').trim()||`그림체 ${l.length+1}`},i=l.findIndex(x=>x.id===s.id);if(i<0){if(l.length>=MAXS){say(`그림체는 ${MAXS}개까지예요`,true);return}s.id='s'+Date.now().toString(36);l.push(s)}else l[i]=s;try{save(l)}catch(e){say(e.message,true);return}const f=done;dlg.close();f&&f(s)},
 del(){const l=all(),s=l.find(x=>x.id===S.id);if(!s)return;const i=l.indexOf(s);save(l.filter(x=>x!==s));load(null);draw();X.toast(`「${s.name}」 그림체를 지웠어요`,'되돌리기',()=>{const m=all();m.splice(i,0,s);save(m);if(dlg.open){load(s);draw()}})}};
function mount(){
  const st=document.createElement('style');st.textContent=`dialog#csDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(560px,94vw);max-height:92vh;padding:20px}dialog#csDlg::backdrop{background:rgba(0,0,0,.45)}.csh,.csf{display:flex;justify-content:space-between;align-items:center;gap:10px}.csh{margin-bottom:12px}.csh h2{margin:0;font-size:18px}.csf{justify-content:flex-end;margin-top:14px}
.csg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:4px 0 12px}.csg>*{position:relative;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:var(--bg)}.csg img{width:100%;height:100%;object-fit:cover;display:block}.csg button{position:absolute;right:4px;top:4px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(15,18,24,.72);color:#fff;cursor:pointer}.csa{display:grid;place-items:center;border:2px dashed var(--line);font-weight:700;cursor:pointer}.csa:hover,.csa:focus-within{border-color:var(--ac);color:var(--ac)}.csa input{position:absolute;inset:0;opacity:0;cursor:pointer}.cst{display:block;width:100%;border-radius:12px;margin-top:10px}#csDlg textarea{margin-bottom:4px}#csM{margin:10px 0 0;font-weight:700}#csM:empty{display:none}#csM.bad{color:light-dark(#b91c1c,#fca5a5)}`;document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='csDlg';dlg.setAttribute('aria-label','그림체 학습');document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.c)DO[d.c]();else if(d.o){load(get(d.o));draw()}else if(d.x!=null){S.imgs.splice(+d.x,1);draw()}else if(d.d){S.deco=d.d;draw()}});
  dlg.addEventListener('input',e=>{const t=e.target;if(t.id==='csN')S.name=t.value;else if(t.id==='csL')S.look=t.value;else if(t.dataset.p)S.pal[t.dataset.p]=t.value});
  dlg.addEventListener('change',e=>{if(e.target.id==='csF')add([...e.target.files])});
  dlg.addEventListener('paste',e=>{const f=[...(e.clipboardData||{}).files||[]];if(f.length&&!busy){e.preventDefault();add(f)}});
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()})}
window.CSTYLE={init:x=>{X=x},all,get,parts,prompt,
  open(id,fn){if(!dlg)mount();done=fn;if(dlg.open)return;load(id?get(id):null);draw();dlg.showModal()},
  /* 잘 나온 그림을 참고 그림에 더해요 */
  async add(id,b){const l=all(),s=l.find(x=>x.id===id);if(!s)throw {message:'그림체를 찾지 못했어요'};if(s.imgs.length>=MAXI)throw {message:`참고 그림이 ${MAXI}장이에요. 학습창에서 하나 빼고 더해 주세요`};s.imgs.push(await small(b));save(l)}};
})();
