/* 유튜브 검색 설정: 제목 후보 · 태그 · 챕터를 대본에서 뽑아 유튜브가 받는 모양으로 다듬어요 */
const YTSEO=(()=>{
  /* 태그는 모두 합쳐 500자까지. 띄어쓰기가 있는 태그는 따옴표 2자를 더 쳐요 */
  function tags(v,ban){const seen=new Set(),out=[];let n=0;for(let t of Array.isArray(v)?v:String(v||'').split(/[,\n]/)){t=String(t).replace(/[#<>",]/g,'').replace(/\s+/g,' ').trim();const k=t.toLowerCase();
      if(!t||t.length>60||seen.has(k)||(ban||[]).some(b=>t.includes(b)))continue;const c=t.length+(/\s/.test(t)?2:0)+(out.length?1:0);if(n+c>480)break;n+=c;seen.add(k);out.push(t)}return out}
  const mm=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  /* list: [{n:장면 번호,t:이름}], starts: 장면마다 시작 초. 유튜브 규칙: 00:00부터, 3개 이상, 하나에 10초 이상 */
  function chapters(list,starts,total,ban){const o=[];for(const c of [...(list||[])].map(c=>({n:Math.round(+c.n)||0,t:String(c.t||'').replace(/[<>\n]/g,' ').replace(/\s+/g,' ').trim()})).filter(c=>c.t&&c.n>0&&c.n<=starts.length&&!(ban||[]).some(b=>c.t.includes(b))).sort((a,b)=>a.n-b.n)){const s=o.length?Math.floor(starts[c.n-1]):0;
      if(o.length&&s-o[o.length-1].s<10||total-s<10)continue;o.push({s,t:c.t})}
    return o.length>=3?o.map(c=>`${mm(c.s)} ${c.t}`).join('\n'):''}
  return {tags,chapters}})();
if(typeof module!=='undefined')module.exports=YTSEO;
