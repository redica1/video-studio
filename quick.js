/* 링크로 바로 열기: index.html?drive=<드라이브 파일 ID>
   - 내 드라이브에 있는 프로젝트(.json)를 새 프로젝트로 열고, 큰 버튼 하나로 목소리까지 만들어요.
   - 만들던 다른 영상은 먼저 저장하고 그대로 둬요. 같은 링크를 다시 열면 새로 만들지 않고 이어서 열어요.
   - 파일 ID를 쉼표로 이으면(?drive=ID1,ID2) 버튼 한 번으로 여러 편을 차례로 만들어요. 한 편이 안 되면 건너뛰고 다음 편으로 가요.
   - 다 만들면 내레이션 WAV를 드라이브 「동영상프로젝트/03_음성·음악」에 저장해요. */
(()=>{
const $=id=>document.getElementById(id);
let X=null; /* index.html이 넘겨주는 함수들 */
const OUTDIR='03_음성·음악';
const need=()=>X.P().scenes.filter(s=>X.narNorm(s)&&!X.ttsOk(s)).length;
let dlg=null,busy=false,Q=[]; /* Q: 이 링크로 연 영상 id들 */
/* 드라이브에 저장한 목소리 표시: 장면 목소리가 바뀌면 달라져서 다시 저장해요 */
const sig=p=>{let h=5381;for(const c of p.scenes.map(s=>s.tts?s.tts.k:'').join('|'))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const proj=id=>X.P().id===id?X.P():X.lsGet()[id];
const isDone=id=>{const p=proj(id);return !!p&&p.qkSaved===sig(p)&&(id===X.P().id?!need():p.scenes.every(s=>s.tts||!String(s.narration||'').trim()))};
function ui(){
  if(dlg)return;
  const st=document.createElement('style');
  st.textContent=`dialog#qkDlg{border:0;border-radius:18px;background:var(--panel,#fff);color:var(--ink,#111);width:min(460px,92vw);padding:30px 28px;text-align:center}
dialog#qkDlg::backdrop{background:rgba(0,0,0,.6)}#qkDlg h2{margin:0;font-size:21px;line-height:1.4;word-break:keep-all}#qkDlg p{margin:8px 0 0;font-size:14px;color:var(--mute,#666);word-break:keep-all}
#qkGo{display:block;width:100%;margin:22px 0 0;padding:17px;font-size:19px;font-weight:700;justify-content:center}#qkMsg{min-height:20px}#qkMsg.er{color:#dc2626}#qkX{margin-top:14px}
#qkList{list-style:none;margin:16px 0 0;padding:0;text-align:left;font-size:14px;max-height:38vh;overflow:auto}#qkList li{display:flex;gap:10px;justify-content:space-between;padding:8px 2px;border-top:1px solid rgba(128,128,128,.25);word-break:keep-all}#qkList span{flex:none;color:var(--mute,#666)}`;
  document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='qkDlg';dlg.setAttribute('aria-labelledby','qkT');
  dlg.innerHTML='<h2 id="qkT"></h2><p id="qkSub"></p><ul id="qkList" hidden></ul><button class="btn pri" id="qkGo" type="button"></button><p id="qkMsg" role="status"></p><button class="btn sm ghost" id="qkX" type="button">편집 화면 보기</button>';
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  $('qkX').onclick=()=>dlg.close();$('qkGo').onclick=go;
  /* 창을 닫으면 주소에서 링크 표시를 빼서, 새로고침해도 다시 뜨지 않게 해요 */
  dlg.addEventListener('close',()=>history.replaceState(history.state,'',location.pathname+location.hash));
}
function draw(msg,er){
  const n=need(),v=VOICES_NAME(X.AUD().voice),many=Q.length>1,left=Q.filter(id=>!isDone(id)).length,done=!left;
  $('qkT').textContent=many?`영상 ${Q.length}편 목소리 넣기`:X.P().title||'제목 없음';
  $('qkSub').textContent=many?(done?'모두 끝났어요':`${left}편 남았어요. 한 번 누르면 차례로 만들어요.`):`장면 ${X.P().scenes.length}개 · 목소리 ${v}`;
  const ul=$('qkList');ul.hidden=!many;ul.textContent='';
  if(many)for(const id of Q){const li=document.createElement('li'),t=document.createElement('b'),st=document.createElement('span');
    t.textContent=proj(id)?.title||'제목 없음';st.textContent=isDone(id)?'완성 ✓':busy&&id===X.P().id?'만드는 중':'기다리는 중';li.append(t,st);ul.append(li)}
  const b=$('qkGo');b.disabled=busy||done;b.textContent=busy?'만드는 중…':done?'목소리 완성 ✓':many||n?'목소리 넣기':'목소리 저장하기';
  $('qkX').hidden=busy;const m=$('qkMsg');m.className=er?'er':'';m.textContent=msg||(done?'드라이브에 저장했어요. 이제 이 창을 닫아도 돼요.':'');
}
const VOICES_NAME=v=>{const o=[...$('pvVSel').options].find(x=>x.value===v);return o?o.textContent.trim():v};
async function go(){
  if(busy)return;
  if(!X.gGet().key){X.openAiDlg();draw('AI 설정에 제미나이 API 키를 넣고 저장한 뒤 다시 눌러 주세요.',1);return}
  busy=true;draw();
  const tick=setInterval(()=>{if(X.note()[0]&&X.busy())$('qkMsg').textContent=X.note()[0]+' · '+Math.round((Date.now()-X.note()[1])/1000)+'초'},500);
  const bad=[];let stop='';
  try{
    for(const id of Q){
      if(isDone(id)&&id!==X.P().id)continue;
      try{
        if(!await X.switchTo(id))throw {message:'영상을 열지 못했어요.'};
        if(isDone(id))continue;
        /* 콘티를 확정하지 않은 영상은 목소리를 만들지 않아요 */
        if(!X.contiOk(X.P()))throw {message:'아직 콘티를 확정하지 않았어요. 「편집 화면 보기」를 눌러 확인하고 확정해 주세요.'};
        draw();await one(id);
      }catch(e){
        const m=e&&e.message||'만들지 못했어요. 다시 눌러 주세요.';bad.push([id,m]);
        if(/한도를 다|API 키|다른 영상으로|로그인/.test(m)||e&&e.auth){stop=m;break} /* 다음 편도 똑같이 막히는 문제 */
      }
    }
  }finally{
    clearInterval(tick);busy=false;
    draw(!bad.length?'':Q.length<2||stop?bad[bad.length-1][1]:`${bad.length}편을 다 만들지 못했어요. 다시 누르면 남은 것만 이어서 만들어요. (${proj(bad[0][0])?.title||''}: ${bad[0][1]})`,bad.length);
  }
}
async function one(pid){
  if(need())await X.makeAllVoices();
  if(X.P().id!==pid)throw {message:'다른 영상으로 바뀌어서 멈췄어요. 링크를 다시 열어 주세요.'};
  const n=need();if(n)throw {message:(X.note()[0]||'목소리를 다 만들지 못했어요.')+` 남은 장면 ${n}개. 다시 누르면 이어서 만들어요.`};
  $('qkMsg').textContent='드라이브에 저장하는 중…';
  await X.saveNow();
  const {buf,miss}=await X.renderTrack('nar');if(miss)throw {message:`목소리 ${miss}개를 읽지 못했어요. 새로고침한 뒤 다시 눌러 주세요.`};
  await GDS.save(`${X.safeName()} - 내레이션.wav`,X.wav(buf),OUTDIR);
  X.P().qkSaved=sig(X.P());X.touch();await X.saveNow();GDS.sync();
}
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
async function load(fid){
  const id='g'+fid,o=X.lsGet();if(o[id])return id;
  /* 남이 만든 파일은 열지 않아요 */
  const f=await GDS.json(`files/${fid}?fields=ownedByMe,size,trashed&supportsAllDrives=true`);
  if(!f.ownedByMe||f.trashed||+f.size>5e6)throw {message:'내 드라이브에 있는 영상 파일이 아니에요'};
  const p=await GDS.json(`files/${fid}?alt=media&supportsAllDrives=true`);
  if(!p||!Array.isArray(p.scenes)||!p.scenes.length)throw {message:'영상 파일을 읽을 수 없어요'};
  p.id=id;p.updatedAt=Date.now();delete p.qkSaved;p.flow=p.flow||{};p.scenes.forEach(s=>{if(!s.id)s.id=X.uid()});
  const cur=X.lsGet();cur[id]=p;X.lsSet(cur);return id;
}
window.quickOpen=async(q,ctx)=>{
  X=ctx;Q=[];
  const fids=[...new Set(String(q).split(',').map(x=>x.trim()).filter(Boolean))];
  if(!fids.length||fids.length>20||fids.some(f=>!/^[\w-]{20,80}$/.test(f))){X.toast('링크가 맞지 않아요');return}
  let err='',miss=0;
  for(const f of fids)try{Q.push(await load(f))}catch(e){miss++;err=e&&e.message||'영상을 열지 못했어요'}
  if(!Q.length){X.toast(err);return}
  try{
    if(!await X.switchTo(Q.find(id=>!isDone(id))||Q[0]))return;
    X.touch();X.setStep(5);ui();draw(miss?`${miss}편은 열지 못했어요: ${err}`:'',miss);dlg.showModal();$('qkGo').focus();
  }catch(e){X.toast(e&&e.message||'영상을 열지 못했어요')}
};
})();
