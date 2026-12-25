/* 추가 장면 템플릿: 지도 · 가게 정보 · 전후 변화 · 꺾은선 그래프 · 달력 · 알림
   새 템플릿은 defs(이름·칸·AI 설명·예시)와 B(화면)에 하나씩 넣으면 돼요. 모든 영상 종류에서 AI가 골라 써요.
   요소는 data-d(나타나는 초)만 정하고 움직임은 index.html 의 anim() 이 맡아요. 시각은 내레이션에서 그 낱말을 말하는 때에 맞춰요. */
(()=>{
let C=null;
const defs={
 map:{n:'지도',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['items','장소 · 한 줄에 하나, 주인공은 {중괄호}','area']],
  ai:'map (지도, 가게 위치·동네·주변·거리·가까운 곳을 말할 때): f={"title":"14자 이내, 핵심어 {중괄호}","items":["8자 이내 장소, 주인공은 {중괄호}",...] 1~4개}',
  d:{title:'우리 {동네}에서 찾기',items:'{우리 가게}\n지하철역\n공원'},
  ic:'<path d="M3 6l12-3 14 4 12-3v17l-12 3-14-4-12 3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M22 18c-4-5-5-7-5-9a5 5 0 0 1 10 0c0 2-1 4-5 9z" fill="currentColor"/>'},
 place:{n:'가게 정보',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['name','가게 이름','text'],['items','정보 · 이름표 | 내용 (한 줄에 하나), 강조는 {중괄호}','area']],
  ai:'place (가게 정보 화면, 영업시간·메뉴·소식·사진처럼 가게 정보에 채우는 칸을 말할 때): f={"title":"14자 이내, 핵심어 {중괄호}","name":"8자 이내 가게 이름, 문장에 없으면 우리 가게","items":[{"when":"6자 이내 칸 이름","what":"14자 이내 내용, 핵심어 {중괄호}. 문장에 없으면 빈칸"},...] 2~4개}',
  d:{title:'{가게 정보}를 채워요',name:'우리 가게',items:'영업시간 | 매일 11시부터\n메뉴 | {대표 메뉴} 사진\n소식 | 이번 주 새 소식'},
  ic:'<rect x="6" y="3" width="32" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10h32" stroke="currentColor" stroke-width="2"/><path d="M11 15h7M21 15h12M11 19h7M21 19h9" stroke="currentColor" stroke-width="2"/>'},
 before:{n:'전후 변화',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['bl','앞 이름표','text'],['b','앞 모습','area'],['al','뒤 이름표','text'],['a','뒤 모습 · 강조할 말은 {중괄호}','area']],
  ai:'before (전후 변화, 한 가지가 바뀌기 전과 뒤를 화면을 넘기며 보여줄 때): f={"title":"14자 이내, 핵심어 {중괄호}","bl":"전","b":"14자 이내 앞 모습","al":"후","a":"14자 이내 뒤 모습, 핵심어 {중괄호}"}',
  d:{title:'한 줄만 {바꿨을 뿐}인데',bl:'전',b:'맛있는 커피',al:'후',a:'{비 오는 날} 생각나는 커피'},
  ic:'<rect x="3" y="4" width="38" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M22 4h16a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H22z" fill="currentColor"/><path d="M22 1v24" stroke="currentColor" stroke-width="2"/>'},
 line:{n:'꺾은선 그래프',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['unit','단위','text'],['items','값 · 이름: 숫자 (한 줄에 하나)','area']],
  ai:'line (꺾은선 그래프, 때에 따라 오르내리는 숫자가 문장에 3개 이상 있을 때만): f={"title":"14자 이내, 핵심어 {중괄호}","unit":"단위","items":[{"name":"5자 이내 때","value":숫자},...] 3~7개}',
  d:{title:'달마다 {늘어난} 방문',unit:'명',items:'1월: 120\n2월: 180\n3월: 160\n4월: 310'},
  ic:'<path d="M4 3v19h37" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 18l9-6 8 3 13-10" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="38" cy="5" r="2.5" fill="currentColor"/>'},
 cal:{n:'달력',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['month','달 (예: 7월)','text'],['items','일정 · 날짜 | 내용 (한 줄에 하나)','area']],
  ai:'cal (달력, 며칠이라는 날짜가 문장에 있을 때만): f={"title":"14자 이내, 핵심어 {중괄호}","month":"7월, 문장에 없으면 빈칸","items":[{"when":"날짜 숫자만, 예 15","what":"8자 이내 할 일"},...] 1~4개}',
  d:{title:'이번 달 {일정}',month:'7월',items:'5 | 새 소식 올리기\n15 | 메뉴 바꾸기\n25 | 사진 찍기'},
  ic:'<rect x="6" y="4" width="32" height="19" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10h32M14 1v5M30 1v5" stroke="currentColor" stroke-width="2"/><rect x="24" y="14" width="6" height="5" rx="1" fill="currentColor"/>'},
 noti:{n:'알림',fields:[['title','제목 · 강조할 말은 {중괄호}','text'],['items','알림 · 보낸 곳 | 내용 (한 줄에 하나), 강조는 {중괄호}','area']],
  ai:'noti (휴대폰 알림, 예약·문의·메시지·소식이 도착하는 대목): f={"title":"14자 이내, 핵심어 {중괄호}","items":[{"when":"6자 이내 보낸 곳이나 종류","what":"18자 이내 내용, 핵심어 {중괄호}. 문장에 있는 것만"},...] 1~4개}',
  d:{title:'{알림}이 도착했어요',items:'예약 | 오늘 저녁 두 자리\n문의 | {주차}되나요?'},
  ic:'<rect x="4" y="4" width="36" height="8" rx="4" fill="currentColor"/><rect x="4" y="15" width="36" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="2"/>'}
};
const bare=x=>String(x||'').replace(/[{}]/g,''),n2=x=>(+x).toFixed(2);
const em=x=>C.esc(x).replace(/\{([^}]*)\}/g,'<em>$1</em>');
const pair=l=>{const k=l.indexOf('|');return k>=0?{a:bare(l.slice(0,k)).trim(),b:l.slice(k+1).trim()}:{a:'',b:l}};
/* 내레이션에서 낱말을 말하는 때(초). 못 찾으면 순서대로 고르게 나눠요 */
function cues(s,words,first,dur){
  const z=x=>String(x||'').replace(/[^0-9A-Za-z가-힣]/g,''),N=z(s.narration),end=Math.max(first,dur-1.1),gap=Math.min(1.1,(end-first)/Math.max(1,words.length));
  let pos=0,last=-9;
  return words.map((w,i)=>{
    let at=-1;const c=[bare(w),...bare(w).split(/\s+/).sort((a,b)=>b.length-a.length)].map(z).filter(x=>x.length>1);
    for(const k of c){at=N.indexOf(k,pos);if(at>=0){pos=at+1;break}}
    let t=at>=0&&N.length?.3+at/N.length*(dur-.7)-.15:first+i*gap;
    t=Math.max(first,t,last+.3);last=t=Math.min(t,Math.max(end,last+.12));return t})}
const ttl=f=>f.title?`<div class="ttl tm-t" data-d="0">${C.hl(f.title)}</div>`:'';
const wrap=(f,h)=>`${ttl(f)}<div class="tm" data-sync>${h}</div>`;
const PIN='<svg viewBox="0 0 48 60"><path d="M24 59C8 38 2 31 2 22a22 22 0 0 1 44 0c0 9-6 16-22 37z" fill="currentColor"/><circle cx="24" cy="22" r="9" fill="#fff"/></svg>';
const B={
 map(s,f,dur){const it=C.lines(f.items).slice(0,4),me=Math.max(0,it.findIndex(x=>/\{/.test(x))),cs=cues(s,it,.5,dur),PO=[[270,330],[1090,300],[440,130]];let k=0;
  return wrap(f,`<div class="tm-map" data-d="0.1" data-m="up"><svg viewBox="0 0 1360 500" preserveAspectRatio="xMidYMid slice"><rect width="1360" height="500" fill="#e9eef4"/><path d="M-20 420C200 350 300 470 560 440S1000 380 1400 470V520H-20z" fill="#bfdcf5"/><rect x="905" y="40" width="230" height="130" rx="22" fill="#cfe8cf"/><g fill="#dbe2ea"><rect x="60" y="50" width="170" height="110" rx="12"/><rect x="290" y="40" width="190" height="120" rx="12"/><rect x="60" y="235" width="120" height="110" rx="12"/><rect x="330" y="240" width="150" height="110" rx="12"/><rect x="800" y="240" width="170" height="110" rx="12"/><rect x="1180" y="60" width="140" height="110" rx="12"/><rect x="1190" y="250" width="140" height="110" rx="12"/></g><g stroke="#fff" stroke-width="30" fill="none" stroke-linecap="round"><path d="M-20 200H1400M255 -20V400M740 -20V420M1155 -20V380"/><path d="M520 -20L560 200L510 420" stroke-width="20"/></g></svg>${it.map((x,i)=>{const h=i===me,p=h?[680,265]:PO[k++];return `<div class="tm-pin${h?' me':''}" style="left:${p[0]}px;top:${p[1]}px">${h?`<i data-d="${n2(cs[i]+.35)}" data-m="pop" data-len=".8"></i>`:''}<span data-d="${n2(cs[i])}" data-m="up" data-len=".5">${PIN}</span><b data-d="${n2(cs[i]+.2)}" data-m="pop">${C.esc(bare(x))}</b></div>`}).join('')}</div>`)},
 place(s,f,dur){const it=C.lines(f.items).slice(0,4).map(pair),cs=cues(s,it.map(x=>x.a||x.b),.7,dur);
  return wrap(f,`<div class="tm-card tm-pl" data-d="0.1" data-m="up"><div class="tm-plh"><span>${C.ic('store')}</span><b>${C.esc(bare(f.name)||'우리 가게')}</b></div>${it.map((x,i)=>`<div class="tm-row"><small>${C.esc(x.a)}</small><p data-d="${n2(cs[i]+.1)}" data-m="up">${x.b?em(x.b):'<u></u>'}</p><i data-d="${n2(cs[i]+.35)}" data-m="pop">${C.ic('check')}</i></div>`).join('')}</div>`)},
 before(s,f,dur){const c=cues(s,[bare(f.b),(String(f.a).match(/\{([^}]*)\}/)||[])[1]||bare(f.a)],.4,dur),w=Math.min(Math.max(1.5,c[1]-.35),Math.max(1,dur-1.6));
  return wrap(f,`<div class="tm-ba" data-d="0.1" data-m="up"><div class="tm-pn b"><small>${C.esc(f.bl||'전')}</small><p>${C.br(bare(f.b))}</p></div><div class="tm-ov" data-d="${n2(w)}" data-w="101" data-len=".9"><div class="tm-pn a"><small>${C.esc(f.al||'후')}</small><p>${em(f.a).replace(/\n/g,'<br>')}</p></div></div></div><div class="tm-was" data-d="${n2(w+.8)}" data-m="fade">${C.esc(f.bl||'전')} · ${C.esc(bare(f.b).replace(/\n/g,' '))}</div>`)},
 line(s,f,dur){const it=C.lines(f.items).slice(0,7).map(l=>{const i=l.lastIndexOf(':'),n=C.num(i>=0?l.slice(i+1):l)||{v:0,dec:0};return {n:i>=0?l.slice(0,i).trim():'',...n}}),n=it.length,W=1240,H=300,lo=Math.min(0,...it.map(x=>x.v)),hi=Math.max(...it.map(x=>x.v),lo+1);
  const X=i=>n>1?i*W/(n-1):W/2,Y=v=>H-(v-lo)/(hi-lo)*H,ln=Math.max(1,Math.min(3,dur*.45)),L=it.map((x,i)=>i?Math.hypot(X(i)-X(i-1),Y(x.v)-Y(it[i-1].v)):0),T=L.reduce((a,b)=>a+b,0)||1;let q=0;const at=L.map(x=>.5+ln*(1-Math.cbrt(1-Math.min(1,(q+=x)/T))));
  return wrap(f,`<div class="tm-card tm-lc" data-d="0.1" data-m="up"><div class="tm-ln"><svg viewBox="0 0 ${W} ${H}"><g stroke="#eef1f6" stroke-width="4">${[0,.5,1].map(k=>`<path d="M0 ${k*H}H${W}"/>`).join('')}</g><g data-d="0.5" data-draw data-len="${n2(ln)}"><path d="${it.map((x,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(x.v).toFixed(1)}`).join('')}" pathLength="1" fill="none" stroke="var(--acp)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g></svg>${it.map((x,i)=>`<div class="tm-dt${i===n-1?' z':''}" style="left:${X(i).toFixed(1)}px;top:${Y(x.v).toFixed(1)}px"><i data-d="${n2(at[i])}" data-m="pop" data-len=".4"></i><b data-d="${n2(at[i])}" data-m="pop" data-len=".4">${C.fmt(x.v,x.dec)}${C.esc(f.unit||'')}</b></div><small style="left:${X(i).toFixed(1)}px">${C.esc(x.n)}</small>`).join('')}</div></div>`)},
 cal(s,f,dur){const it=C.lines(f.items).slice(0,4).map(pair).map(x=>({d:parseInt((x.a||x.b).replace(/^.*월/,'').replace(/\D+/,''),10)||0,b:x.b,a:x.a})),mo=parseInt(f.month,10),days={2:28,4:30,6:30,9:30,11:30}[mo]||31,cs=cues(s,it.map(x=>x.d+'일'),.7,dur);
  return wrap(f,`<div class="tm-cal"><div class="tm-card tm-mo" data-d="0.1" data-m="up">${f.month?`<b>${C.esc(bare(f.month))}</b>`:''}<div>${Array.from({length:days},(_,i)=>{const k=it.findIndex(x=>x.d===i+1);return `<span>${k>=0?`<i data-d="${n2(cs[k])}" data-m="pop">${i+1}</i>`:''}${i+1}</span>`}).join('')}</div></div><div class="tm-ls">${it.map((x,i)=>`<div data-d="${n2(cs[i]+.2)}" data-m="left"><b>${x.d?x.d+'일':C.esc(x.a)}</b><p>${em(x.b)}</p></div>`).join('')}</div></div>`)},
 noti(s,f,dur){const it=C.lines(f.items).slice(0,4).map(pair),cs=cues(s,it.map(x=>x.b),.5,dur);
  return wrap(f,`<div class="tm-nt">${it.map((x,i)=>`<div class="tm-card" data-d="${n2(cs[i])}" data-m="pop"><span>${C.ic('bell')}</span><div>${x.a?`<small>${C.esc(x.a)}</small>`:''}<p>${em(x.b)}</p></div></div>`).join('')}</div>`)}
};
const css=`
.stage .tm-t{margin-bottom:54px}.stage .tm{display:flex;flex-direction:column;align-items:center}.stage .tm em{font-style:normal;color:var(--acp)}
.stage .tm-card{background:#fff;color:#111318;border-radius:36px;box-shadow:0 20px 60px rgba(0,0,0,.14);text-align:left}.stage .tm p,.stage .tm small{margin:0;word-break:keep-all}
.stage .tm-map{position:relative;width:1360px;height:500px;border-radius:40px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.14);border:10px solid #fff}.stage .tm-map>svg{position:absolute;inset:0;width:100%;height:100%}
.stage .tm-pin{position:absolute;width:0;height:0;color:#64748b}.stage .tm-pin span{position:absolute;left:-33px;top:-82px;width:66px;height:82px}.stage .tm-pin svg{width:100%;height:100%;display:block}.stage .tm-pin b{position:absolute;left:-250px;width:500px;top:8px;font-size:38px;font-weight:800;color:#1f2937;text-shadow:0 0 8px #fff,0 0 8px #fff,0 0 8px #fff}
.stage .tm-pin.me{color:var(--acp);z-index:2}.stage .tm-pin.me span{left:-68px;top:-168px;width:136px;height:168px}.stage .tm-pin.me b{font-size:58px;font-weight:900;color:#111318;top:18px}.stage .tm-pin i{position:absolute;left:-90px;top:-36px;width:180px;height:72px;border-radius:50%;background:color-mix(in srgb,var(--acp) 28%,transparent)}
.stage .tm-pl{width:1180px;padding:0 0 22px;overflow:hidden}.stage .tm-plh{display:flex;align-items:center;gap:24px;background:var(--acp);color:#fff;padding:26px 48px}.stage .tm-plh span{width:58px;height:58px}.stage .tm-plh b{font-size:52px;font-weight:900}
.stage .tm-row{display:grid;grid-template-columns:230px minmax(0,1fr) 62px;align-items:center;gap:24px;min-height:98px;margin:0 48px;border-bottom:3px solid #eef1f6}.stage .tm-row:last-child{border:0}.stage .tm-row small{font-size:40px;font-weight:700;color:#6b7280}.stage .tm-row p{font-size:48px;font-weight:800;line-height:1.2}.stage .tm-row u{display:block;height:26px;width:70%;border-radius:13px;background:#dbe2ea}.stage .tm-row i{width:58px;height:58px;padding:10px;box-sizing:border-box;border-radius:50%;background:var(--acp);color:#fff}
.stage .tm-ba{position:relative;width:1300px;height:400px;border-radius:40px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.14)}.stage .tm-pn{position:absolute;left:0;top:0;width:1300px;height:400px;box-sizing:border-box;padding:40px 70px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;text-align:center}.stage .tm-pn small{font-size:42px;font-weight:800;padding:6px 34px;border-radius:40px}.stage .tm-pn p{font-size:88px;font-weight:900;line-height:1.2;letter-spacing:-.02em}
.stage .tm-pn.b{background:#dfe3ea;color:#5b6472}.stage .tm-pn.b small{background:#fff}.stage .tm-pn.a{background:var(--acp);color:#fff}.stage .tm-pn.a small{background:rgba(255,255,255,.22)}.stage .tm-pn.a em{color:#ffe14d}.stage .tm-ov{position:absolute;left:0;top:0;bottom:0;width:0;overflow:hidden;border-right:10px solid #fff;box-sizing:border-box}.stage .tm-was{margin-top:32px;font-size:44px;font-weight:700;color:var(--smute)}
.stage .tm-lc{padding:100px 130px 88px}.stage .tm-ln{position:relative;text-align:center;width:1240px;height:300px}.stage .tm-ln svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.stage .tm-dt{position:absolute;width:0;height:0}.stage .tm-dt i{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:#fff;border:9px solid var(--acp);box-sizing:border-box}.stage .tm-dt b{position:absolute;left:-150px;width:300px;bottom:26px;font-size:42px;font-weight:800}.stage .tm-dt.z b{font-size:60px;font-weight:900;color:var(--acp)}.stage .tm-ln small{position:absolute;top:322px;width:240px;margin-left:-120px!important;font-size:38px;font-weight:700;color:#6b7280}
.stage .tm-cal{display:flex;align-items:center;justify-content:center;gap:60px}.stage .tm-mo{width:730px;padding:26px 34px;box-sizing:border-box}.stage .tm-mo>b{display:block;font-size:50px;font-weight:900;color:var(--acp);margin:0 0 10px 14px}.stage .tm-mo>div{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.stage .tm-mo span{position:relative;height:78px;display:grid;place-items:center;font-size:36px;font-weight:600;color:#6b7280}.stage .tm-mo i{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px;border-radius:50%;background:var(--acp);color:#fff;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:40px;z-index:1}
.stage .tm-ls{display:flex;flex-direction:column;gap:34px;width:620px}.stage .tm-ls>div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:22px;align-items:baseline;text-align:left}.stage .tm-ls b{font-size:58px;font-weight:900;color:var(--ac);white-space:nowrap}.stage .tm-ls p{font-size:52px;font-weight:800;line-height:1.25}
.stage .tm-ls em{color:var(--ac)}
.stage .tm-nt{display:flex;flex-direction:column;gap:16px;width:1180px}.stage .tm-nt .tm-card{display:flex;align-items:center;gap:34px;padding:12px 40px;border-radius:34px;min-height:112px;box-sizing:border-box}.stage .tm-nt span{flex:none;width:76px;height:76px;padding:16px;box-sizing:border-box;border-radius:22px;background:var(--acp);color:#fff}.stage .tm-nt small{display:block;font-size:32px;font-weight:700;color:#6b7280}.stage .tm-nt p{font-size:48px;font-weight:800;line-height:1.25}
.stage.v .tm-map{zoom:.68}.stage.v .tm-pl{zoom:.79}.stage.v .tm-ba,.stage.v .tm-was{zoom:.72}.stage.v .tm-lc{zoom:.62}.stage.v .tm-cal{flex-direction:column;gap:36px;zoom:.86}.stage.v .tm-ls{gap:22px}.stage.v .tm-nt{zoom:.79}
`;
window.TPLX={defs,has:k=>!!B[k],build:(s,f,dur)=>B[s.tpl](s,f,dur),
 setup(ctx,TPL,CATS){C=ctx;Object.assign(TPL,defs);for(const c of Object.values(CATS)){const i=c.tpls.indexOf('image');c.tpls.splice(i<0?c.tpls.length:i,0,...Object.keys(defs))}
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}};
})();
