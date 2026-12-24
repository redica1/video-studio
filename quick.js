/* 링크로 바로 열기: index.html?drive=<드라이브 파일 ID>
   - 내 드라이브에 있는 프로젝트(.json)를 새 프로젝트로 열고, 큰 버튼 하나로 목소리까지 만들어요.
   - 만들던 다른 영상은 먼저 저장하고 그대로 둬요. 같은 링크를 다시 열면 새로 만들지 않고 이어서 열어요.
   - 다 만들면 내레이션 WAV를 드라이브 「동영상프로젝트/03_음성·음악」에 저장해요. */
(()=>{
const $=id=>document.getElementById(id);
let X=null; /* index.html이 넘겨주는 함수들 */
const OUTDIR='03_음성·음악';
const need=()=>X.P().scenes.filter(s=>X.narNorm(s)&&!X.ttsOk(s)).length;
let dlg=null,busy=false,savedFor='';
function ui(){
  if(dlg)return;
  const st=document.createElement('style');
  st.textContent=`dialog#qkDlg{border:0;border-radius:18px;background:var(--panel,#fff);color:var(--ink,#111);width:min(460px,92vw);padding:30px 28px;text-align:center}
dialog#qkDlg::backdrop{background:rgba(0,0,0,.6)}#qkDlg h2{margin:0;font-size:21px;line-height:1.4;word-break:keep-all}#qkDlg p{margin:8px 0 0;font-size:14px;color:var(--mute,#666);word-break:keep-all}
#qkGo{display:block;width:100%;margin:22px 0 0;padding:17px;font-size:19px;font-weight:700;justify-content:center}#qkMsg{min-height:20px}#qkMsg.er{color:#dc2626}#qkX{margin-top:14px}`;
  document.head.appendChild(st);
  dlg=document.createElement('dialog');dlg.id='qkDlg';dlg.setAttribute('aria-labelledby','qkT');
  dlg.innerHTML='<h2 id="qkT"></h2><p id="qkSub"></p><button class="btn pri" id="qkGo" type="button"></button><p id="qkMsg" role="status"></p><button class="btn sm ghost" id="qkX" type="button">편집 화면 보기</button>';
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  $('qkX').onclick=()=>dlg.close();$('qkGo').onclick=go;
  /* 창을 닫으면 주소에서 링크 표시를 빼서, 새로고침해도 다시 뜨지 않게 해요 */
  dlg.addEventListener('close',()=>history.replaceState(history.state,'',location.pathname+location.hash));
}
function draw(msg,er){
  const n=need(),v=VOICES_NAME(X.AUD().voice),done=!n&&savedFor===X.P().id;
  $('qkT').textContent=X.P().title||'제목 없음';
  $('qkSub').textContent=`장면 ${X.P().scenes.length}개 · 목소리 ${v}`;
  const b=$('qkGo');b.disabled=busy||done;b.textContent=busy?'만드는 중…':done?'목소리 완성 ✓':n?'목소리 넣기':'목소리 저장하기';
  $('qkX').hidden=busy;const m=$('qkMsg');m.className=er?'er':'';m.textContent=msg||(done?'드라이브에 저장했어요. 이제 이 창을 닫아도 돼요.':'');
}
const VOICES_NAME=v=>{const o=[...$('pvVSel').options].find(x=>x.value===v);return o?o.textContent.trim():v};
async function go(){
  if(busy)return;
  if(!X.gGet().key){X.openAiDlg();draw('AI 설정에 제미나이 API 키를 넣고 저장한 뒤 다시 눌러 주세요.',1);return}
  const pid=X.P().id;busy=true;draw();
  const tick=setInterval(()=>{if(X.note()[0]&&X.busy())$('qkMsg').textContent=X.note()[0]+' · '+Math.round((Date.now()-X.note()[1])/1000)+'초'},500);
  let msg='',er=0;
  try{
    if(need())await X.makeAllVoices();
    if(X.P().id!==pid)throw {message:'다른 영상으로 바뀌어서 멈췄어요. 링크를 다시 열어 주세요.'};
    const n=need();if(n)throw {message:(X.note()[0]||'목소리를 다 만들지 못했어요.')+` 남은 장면 ${n}개. 다시 누르면 이어서 만들어요.`};
    clearInterval(tick);$('qkMsg').textContent='드라이브에 저장하는 중…';
    await X.saveNow();
    const {buf,miss}=await X.renderTrack('nar');if(miss)throw {message:`목소리 ${miss}개를 읽지 못했어요. 새로고침한 뒤 다시 눌러 주세요.`};
    await GDS.save(`${X.safeName()} - 내레이션.wav`,X.wav(buf),OUTDIR);
    GDS.sync();savedFor=pid;
  }catch(e){msg=e&&e.message||'만들지 못했어요. 다시 눌러 주세요.';er=1}
  finally{clearInterval(tick);busy=false;draw(msg,er)}
}
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
window.quickOpen=async(fid,ctx)=>{
  X=ctx;
  if(!/^[\w-]{20,80}$/.test(fid)){X.toast('링크가 맞지 않아요');return}
  try{
    const id='g'+fid,o=X.lsGet();
    if(!o[id]){
      /* 남이 만든 파일은 열지 않아요 */
      const f=await GDS.json(`files/${fid}?fields=ownedByMe,size,trashed&supportsAllDrives=true`);
      if(!f.ownedByMe||f.trashed||+f.size>5e6)throw {message:'내 드라이브에 있는 영상 파일이 아니에요'};
      const p=await GDS.json(`files/${fid}?alt=media&supportsAllDrives=true`);
      if(!p||!Array.isArray(p.scenes)||!p.scenes.length)throw {message:'영상 파일을 읽을 수 없어요'};
      p.id=id;p.updatedAt=Date.now();p.scenes.forEach(s=>{if(!s.id)s.id=X.uid()});o[id]=p;X.lsSet(o);
    }
    if(!await X.switchTo(id))return;
    X.touch();X.setStep(1);ui();draw();dlg.showModal();$('qkGo').focus();
  }catch(e){X.toast(e&&e.message||'영상을 열지 못했어요')}
};
})();
