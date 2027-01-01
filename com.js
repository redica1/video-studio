/* 유튜브 댓글: 통계 탭에서 내 채널에 달린 댓글을 보고 답글을 달아요.
   - 읽기만 해도 구글의 댓글 권한(youtube.force-ssl)이 따로 필요해요. 「댓글 열기」를 눌렀을 때만 물어봐요 (한 번에 1시간)
   - AI는 초안만 적어 줘요. 올리는 것은 사람이 누를 때만 해요 */
(()=>{
const SC='https://www.googleapis.com/auth/youtube.force-ssl',API='https://www.googleapis.com/youtube/v3/',CID_DEF='603964053161-40bauc23v0dk5q8cbh0fvelrr82rvp05.apps.googleusercontent.com';
let X=null;const M={}; /* 프로젝트마다 따로 */
const of=k=>M[k]||(M[k]={tok:'',exp:0,ch:'',l:null,next:'',run:false,err:'',all:false,n:20,open:'',dr:{},busy:'',msg:{},pick:false});
const on=S=>!!S.tok&&Date.now()<S.exp-60e3;
const say=e=>e&&e.message||'유튜브에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요';
function login(S){return new Promise((ok,no)=>{
  if(!(window.google&&google.accounts&&google.accounts.oauth2)){no({message:'구글 로그인을 아직 불러오는 중이에요. 잠시 뒤 다시 눌러 주세요'});return}
  google.accounts.oauth2.initTokenClient({client_id:X.cid()||CID_DEF,scope:SC,include_granted_scopes:false,
    callback:r=>{if(r.error){no({message:'댓글 권한을 받지 못했어요 ('+r.error+')'});return}
      if(!google.accounts.oauth2.hasGrantedAllScopes(r,SC)){no({message:'댓글 권한 체크 칸을 켜 주세요'});return}
      S.tok=r.access_token;S.exp=Date.now()+(+r.expires_in||3600)*1000;ok()},
    error_callback:e=>no({message:e&&e.type==='popup_failed_to_open'?'로그인 창이 막혔어요. 주소창 오른쪽의 팝업 차단을 풀어 주세요':'로그인 창이 닫혔어요'})}).requestAccessToken({prompt:S.pick?'select_account':''})})}
async function call(S,path,body,method){
  let r;try{r=await fetch(API+path,{method:method||(body?'POST':'GET'),headers:{Authorization:'Bearer '+S.tok,...(body?{'Content-Type':'application/json; charset=UTF-8'}:{})},...(body?{body:JSON.stringify(body)}:{})})}
  catch{throw {net:true,message:'인터넷이 끊겼어요. 다시 눌러 주세요'}}
  const j=await r.json().catch(()=>({}));if(r.ok)return j;
  const e=j.error||{},rs=((e.errors||[])[0]||{}).reason||'';
  if(r.status===401){S.tok='';throw {message:'로그인 시간이 지났어요. 댓글을 다시 불러와 주세요'}}
  throw {message:/quota|rateLimit/i.test(rs)?'오늘 쓸 수 있는 유튜브 사용량을 다 썼어요. 내일 다시 해 주세요':rs==='commentsDisabled'?'댓글을 막아 둔 영상이에요':rs==='commentNotFound'||rs==='parentCommentNotFound'?'이미 지워진 댓글이에요':`유튜브 오류 (${r.status}) ${e.message||''}`.trim()}}
const one=c=>({id:c.id,who:c.snippet.authorDisplayName||'',by:(c.snippet.authorChannelId||{}).value||'',tx:c.snippet.textDisplay||'',at:c.snippet.publishedAt,like:+c.snippet.likeCount||0});
async function page(S,held,pt){
  const r=await call(S,`commentThreads?part=snippet,replies&maxResults=100&order=time&textFormat=plainText&allThreadsRelatedToChannelId=${S.ch}${held?'&moderationStatus=heldForReview':''}${pt?'&pageToken='+encodeURIComponent(pt):''}`),l=[];
  for(const t of r.items||[]){const s=t.snippet,o={...one(s.topLevelComment),vid:s.videoId||'',held,rs:((t.replies||{}).comments||[]).map(one)};
    /* 답글이 많으면 일부만 와요. 내가 답했는지 알려면 다 받아야 해요 */
    if(!held&&s.totalReplyCount>o.rs.length){let p='',a=[];do{const q=await call(S,`comments?part=snippet&maxResults=100&textFormat=plainText&parentId=${encodeURIComponent(o.id)}${p?'&pageToken='+encodeURIComponent(p):''}`);a.push(...(q.items||[]).map(one));p=q.nextPageToken}while(p);o.rs=a}
    o.rs.sort((a,b)=>a.at<b.at?-1:1);l.push(o)}
  return {l,next:r.nextPageToken||''}}
async function load(k){
  const S=of(k),y=X.prjYt(k);if(S.run||!y)return;S.run=true;S.err='';
  try{
    if(!on(S)){await login(S);draw();
      const me=((await call(S,'channels?part=snippet&mine=true')).items||[])[0];
      if(!me||me.id!==y.id){S.tok='';S.pick=true;throw {message:`「${me?me.snippet.title:'채널 없는 계정'}」으로 로그인했어요. 이 프로젝트의 채널인 「${y.name}」으로 다시 로그인해 주세요`}}S.pick=false}
    if(S.ch!==y.id){S.ch=y.id;S.l=null}draw();
    const [a,h]=await Promise.all([page(S),page(S,true)]),ids=new Set(h.l.map(c=>c.id));
    S.l=[...h.l,...a.l.filter(c=>!ids.has(c.id))];S.next=a.next;S.n=20;S.msg={};
  }catch(e){S.err=say(e)}
  S.run=false;draw()}
async function more(k){const S=of(k);S.n+=20;if(S.next&&shown(S).length<S.n&&on(S)&&!S.run){S.run=true;draw();try{const r=await page(S,false,S.next),ids=new Set(S.l.map(c=>c.id));S.l.push(...r.l.filter(c=>!ids.has(c.id)));S.next=r.next}catch(e){S.err=say(e)}S.run=false}draw()}
/* 마지막으로 말한 사람이 내가 아니면 답글이 필요한 댓글이에요 */
const wait=(S,c)=>!c.held&&(c.rs.length?c.rs[c.rs.length-1]:c).by!==S.ch;
const shown=S=>(S.l||[]).filter(c=>S.all||c.held||wait(S,c)||S.msg[c.id]);
const day=t=>{const d=new Date(t),n=new Date();return `${d.getFullYear()===n.getFullYear()?'':d.getFullYear()+'년 '}${d.getMonth()+1}월 ${d.getDate()}일`};
const line=(S,c,cls)=>{const e=X.esc;return `<div class="${cls}"><p class="cmw"><b>${c.by===S.ch?'내 채널':e(c.who)}</b> ${day(c.at)}${c.like?` · 좋아요 ${c.like}`:''}</p><p class="cmt">${e(c.tx)}</p></div>`};
function item(S,c){
  const e=X.esc,b=S.busy===c.id,dis=S.busy?' disabled':'',url=`https://www.youtube.com/watch?v=${encodeURIComponent(c.vid)}&lc=${encodeURIComponent(c.id)}`;
  return `<li data-cm="${e(c.id)}">${c.vid?`<p class="cmv"><a href="${e(url)}" target="_blank" rel="noopener">${e(X.vidTitle(c.vid)||'영상 보기')} ↗</a></p>`:''}${line(S,c,'')}${c.rs.map(r=>line(S,r,'cmr')).join('')}
  ${c.held?`<p class="cmn">유튜브가 확인이 필요하다고 숨겨 둔 댓글이에요. 아직 아무에게도 보이지 않아요.</p><div class="row"><button class="btn sm pri" type="button" data-cma="show"${dis}>보이게 하기</button><button class="btn sm ghost" type="button" data-cma="hide"${dis}>숨기기</button></div>`
  :S.open===c.id?`<textarea rows="3" aria-label="답글" placeholder="답글을 적어 주세요"${b?' disabled':''}>${e(S.dr[c.id]||'')}</textarea><div class="row"><button class="btn sm pri" type="button" data-cma="send"${dis}>답글 올리기</button><button class="btn sm" type="button" data-cma="ai"${dis}>AI 초안</button><button class="btn sm ghost" type="button" data-cma="close"${dis}>닫기</button></div>`
  :`<div class="row"><button class="btn sm" type="button" data-cma="open"${dis}>답글 쓰기</button>${c.by===S.ch?'':`<button class="btn sm ghost" type="button" data-cma="hide"${dis}>숨기기</button>`}</div>`}
  <p class="cmm" role="status">${e(S.msg[c.id]||'')}</p></li>`}
function html(k){
  const y=X.prjYt(k),S=of(k);if(!y)return '';
  const btn=(t,c)=>`<button class="btn${c||''}" type="button" data-cmo="load"${S.run?' disabled':''}>${t}</button>`,err=S.err?`<p class="cmm" role="alert">${X.esc(S.err)}</p>`:'';
  let b;
  if(!S.l||S.ch!==y.id)b=`<div class="cmbx"><p>${S.run?'댓글을 불러오는 중이에요…':'댓글을 보고 답글을 달려면 구글 로그인 창에서 댓글 권한을 허용해 주세요.'}</p>${btn('댓글 열기',' pri')}${err}</div>`;
  else{const w=S.l.filter(c=>wait(S,c)).length,l=shown(S),v=l.slice(0,S.n);
    b=`<div class="cmh"><div class="row">${[[0,`답글 필요 ${w}`],[1,'전체']].map(([a,n])=>`<button class="btn sm${+S.all===a?' pri':''}" type="button" data-cmo="${a?'all':'wait'}" aria-pressed="${+S.all===a}">${n}</button>`).join('')}</div>${btn(S.run?'불러오는 중…':'새로 불러오기',' sm')}</div>${err}
    ${v.length?`<ul class="cml">${v.map(c=>item(S,c)).join('')}</ul>`:`<p class="bdemp">${S.l.length?'답글이 필요한 댓글이 없어요.':'아직 달린 댓글이 없어요.'}</p>`}
    ${l.length>S.n||S.next?`<button class="btn bdmore" type="button" data-cmo="more"${S.run?' disabled':''}>더 보기</button>`:''}`}
  return `<section><h2>유튜브 댓글</h2>${b}</section>`}
function draw(foc){const b=document.getElementById('bdCom');if(!b)return;b.innerHTML=html(X.prj());if(foc){const t=b.querySelector(`[data-cm="${CSS.escape(foc)}"] textarea`);if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}}
async function act(k,id,a){
  const S=of(k),c=(S.l||[]).find(x=>x.id===id);if(!c||S.busy)return;
  if(a==='open'){S.open=id;S.msg[id]='';draw(id);return}
  if(a==='close'){S.open='';draw();return}
  const tx=(S.dr[id]||'').trim();
  if(a==='send'&&!tx){S.msg[id]='답글을 적어 주세요';draw(id);return}
  if(a==='hide'&&!confirm('이 댓글을 숨길까요?\n\n아무에게도 보이지 않게 되고, 허브에서는 되돌릴 수 없어요.'))return;
  if(a!=='ai'&&!on(S)){S.msg[id]='로그인 시간이 지났어요. 위의 「새로 불러오기」를 누르고 다시 해 주세요. 적은 글은 남아 있어요';draw();return}
  if(a==='ai'&&tx&&!confirm('적어 둔 글을 AI 초안으로 바꿀까요?'))return;
  S.busy=id;S.msg[id]={ai:'초안을 쓰는 중…',send:'올리는 중…',hide:'숨기는 중…',show:'바꾸는 중…'}[a];draw();
  try{
    if(a==='ai'){S.dr[id]=await X.reply({tx:c.tx,title:X.vidTitle(c.vid)||'',talk:c.rs.map(r=>`${r.by===S.ch?'나':'시청자'}: ${r.tx}`).join('\n'),name:(X.prjYt(k)||{}).name||'',desc:X.prjDesc(k)});S.msg[id]='초안이에요. 읽고 고친 뒤 올려 주세요'}
    else if(a==='send'){const r=await call(S,'comments?part=snippet',{snippet:{parentId:id,textOriginal:tx}});c.rs.push({id:r.id,who:'',by:S.ch,tx,at:new Date().toISOString(),like:0});delete S.dr[id];S.open='';S.msg[id]='답글을 올렸어요'}
    else{await call(S,`comments/setModerationStatus?id=${encodeURIComponent(id)}&moderationStatus=${a==='hide'?'rejected':'published'}`,null,'POST');
      if(a==='hide'){S.l=S.l.filter(x=>x!==c);X.toast('댓글을 숨겼어요')}else{c.held=false;S.msg[id]='이제 모두에게 보여요'}}
  }catch(e){S.msg[id]=a==='send'&&e&&e.net?'올리는 중에 인터넷이 끊겼어요. 「새로 불러오기」로 올라갔는지 먼저 확인해 주세요':say(e)}
  S.busy='';draw(a==='ai'||a==='send'&&S.open===id?id:'')}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#bdCom button');if(!t)return;const k=X.prj(),o=t.dataset.cmo,S=of(k);
  if(o==='load')load(k);else if(o==='more')more(k);else if(o){S.all=o==='all';S.n=20;S.msg={};draw()}else if(t.dataset.cma)act(k,t.closest('[data-cm]').dataset.cm,t.dataset.cma)});
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('#bdCom textarea'))of(X.prj()).dr[e.target.closest('[data-cm]').dataset.cm]=e.target.value});
window.addEventListener('beforeunload',e=>{if(Object.values(M).some(S=>Object.values(S.dr).some(t=>t.trim()))){e.preventDefault();e.returnValue=''}});
document.head.insertAdjacentHTML('beforeend',`<style>
.cmbx{padding:16px 20px;background:var(--panel);border:1px solid var(--line);border-radius:14px}.cmbx p{margin:0 0 12px;font-size:15px;word-break:keep-all}
.cmh{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin:0 0 12px}.cml{list-style:none;margin:0;padding:0;background:var(--panel);border:1px solid var(--line);border-radius:14px}.cml>li{padding:16px 20px}.cml>li+li{border-top:1px solid var(--line)}
.cmv{margin:0 0 8px;font-size:14px}.cmv a{color:var(--mute)}.cmw{margin:0;font-size:14px;color:var(--mute)}.cmw b{color:var(--ink);margin-right:4px}.cmt{margin:4px 0 0;font-size:16px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}.cmr{margin:12px 0 0 20px;padding-left:14px;border-left:2px solid var(--line)}
.cml .row{margin-top:12px;gap:8px}.cml textarea{display:block;width:100%;box-sizing:border-box;margin-top:12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-size:16px}.cmn{margin:10px 0 0;font-size:14px;color:var(--mute)}.cmm{margin:10px 0 0;font-size:15px}.cmm:empty{display:none}
</style>`);
window.COM={init:x=>{X=x},html};
})();
