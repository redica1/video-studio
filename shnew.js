/* 숏츠를 어떤 방식으로 만들지 고르는 창. 글자·사진 숏츠는 이 화면에서, AI 영상 숏츠(건축 · 타임랩스 · 명화)는 쇼츠 스튜디오(shorts.html)에서 만들어요.
   3D 숏츠(d3)는 글자 · 사진 숏츠와 같은 화면에서 쓰고, 그림과 영상만 d3.js 가 만들어요. 새 대본(p.m3)으로 시작하거나 만들어 둔 숏츠를 복사해서 바꿔요
   o: {pk, url, title, plain()} · 글에서 시작했으면 url 과 title 을 함께 넘겨요 */
(()=>{
let X=null,dlg=null,O=null;
const KIND=[['plain','글자 · 사진 숏츠','장면마다 글자와 사진, 목소리를 넣어요'],['d3','3D 숏츠','변하는 모습을 그림으로 먼저 보고 3D 영상으로 이어 만들어요'],['arch','건축 숏츠 · 구조 해부','건물을 잘라 속을 보여 주고 붉은 치수선으로 짚어요'],['build','건축 숏츠 · 지어지는 타임랩스','같은 자리에서 빈 곳이 하나씩 완성돼요'],['art','명화 속으로','그림 속 장면이 움직이고 카메라가 들어가요']];
async function newD3(){const o=O,was=X.cur();dlg.close();await (o.url?o.plain():X.blank3(o.pk));if(X.cur()!==was)X.mark3()}
function d3View(l){dlg.innerHTML=`<h2 id="shnT">3D 숏츠</h2><p>새로 쓰거나, 만들어 둔 숏츠를 3D로 바꿔요. 바꿀 때 원본은 그대로 둬요.</p><div class="shn"><button type="button" data-k="d3new"><b>새 대본으로 시작</b><small>주제를 넣으면 3D로 보여 주기 좋게 대본을 써요</small></button></div><h3>만들어 둔 숏츠로 만들기</h3><div class="shn shl">${l.map(p=>`<button type="button" data-id="${X.esc(p.id)}">${X.esc(p.title||'제목 없음')}</button>`).join('')}</div><div class="row" style="justify-content:space-between"><button class="btn" type="button" data-k="back">← 다른 종류</button><button class="btn" type="button">닫기</button></div>`;dlg.scrollTop=0;dlg.querySelector('button').focus()}
async function pick(k){
  const o=O;if(k==='plain'){dlg.close();o.plain();return}
  if(k==='d3'){const l=o.url?[]:await X.shorts(o.pk);if(l.length)d3View(l);else newD3();return}
  if(k==='d3new'){newD3();return}
  if(k==='back'){view();return}
  const m=dlg.querySelector('[role=status]');dlg.querySelectorAll('button').forEach(b=>b.disabled=true);m.textContent='쇼츠 스튜디오를 여는 중…';
  try{await X.leave()}catch{}
  location.href='shorts.html'+(k==='resume'?'':'?'+new URLSearchParams({new:k,pk:o.pk||'',...(o.url?{url:o.url,title:o.title||''}:{})}))}
window.SHNEW={init:x=>{X=x},open(o,k){
  O=o;
  if(!dlg){
    document.head.insertAdjacentHTML('beforeend','<style>dialog#shnDlg{border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);width:min(560px,94vw);max-height:92vh;padding:20px}dialog#shnDlg::backdrop{background:rgba(0,0,0,.5)}#shnDlg h2{margin:0 0 4px;font-size:20px}#shnDlg p{margin:0 0 12px;font-size:15px;color:var(--mute);word-break:keep-all}#shnDlg p:empty{display:none}.shn{display:grid;gap:8px;margin:12px 0}.shn button{padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.shn button:hover{border-color:var(--ac)}.shn button:focus-visible{outline:3px solid var(--ink);outline-offset:2px}.shn b{display:block;font-size:17px}.shl{max-height:260px;overflow:auto;gap:6px}.shn.shl button{padding:11px 14px;font-size:16px}#shnDlg h3{margin:16px 0 0;font-size:16px}.shn small{display:block;margin-top:2px;font-size:14px;color:var(--mute)}</style>');
    dlg=document.createElement('dialog');dlg.id='shnDlg';dlg.setAttribute('aria-labelledby','shnT');document.body.append(dlg);
    dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id){dlg.close();X.to3(b.dataset.id)}else if(b.dataset.k)pick(b.dataset.k);else dlg.close()})}
  view();dlg.showModal();if(k)pick(k)}};
function view(){const o=O;dlg.innerHTML=`<h2 id="shnT">어떤 숏츠를 만들까요?</h2><p>${X.esc(o.title||'')}</p><div class="shn">${KIND.map(([k,n,d])=>`<button type="button" data-k="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><p>글자 · 사진 숏츠 말고는 AI가 그림과 영상을 만들어서 돈이 들어요. 만들기 전에 금액을 보여 줘요.</p><p role="status"></p><div class="row" style="justify-content:space-between"><button class="btn" type="button" data-k="resume">만들던 AI 숏츠 이어서 하기</button><button class="btn" type="button">닫기</button></div>`}
})();
