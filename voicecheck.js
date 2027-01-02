/* 목소리 검사: 만든 목소리를 길이와 받아쓰기로 대본과 견줘, 두 번 읽거나 빠뜨린 장면을 찾아요 */
const VCHK=(()=>{
  const norm=t=>String(t||'').replace(/%/g,'퍼센트').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  /* 두 글에서 똑같은 토막(2글자 이상)을 긴 것부터 찾아요 */
  function blocks(a,b){const out=[],go=(a0,a1,b0,b1)=>{let bi=0,bj=0,bn=0,prev=new Int32Array(b1-b0+1);
      for(let i=a0;i<a1;i++){const c=new Int32Array(b1-b0+1);for(let j=b0;j<b1;j++)if(a[i]===b[j]){const n=c[j-b0+1]=prev[j-b0]+1;if(n>bn){bn=n;bi=i-n+1;bj=j-n+1}}prev=c}
      if(bn<2)return;go(a0,bi,b0,bj);out.push([bi,bj,bn]);go(bi+bn,a1,bj+bn,b1)};
    go(0,a.length,0,b.length);return out}
  const same=(a,b)=>a&&b?2*blocks(a,b).reduce((n,x)=>n+x[2],0)/(a.length+b.length):0;
  const cut=t=>t.length>14?t.slice(0,14)+'…':t;
  /* want: 대본, heard: 받아쓴 말, near: [[장면 번호, 문장]] 앞뒤 장면 */
  function diff(want,heard,near){const a=norm(want),b=norm(heard);if(!a)return '';if(!b)return '목소리가 비어 있어요';
    let i=0,j=0,miss='',extra='',wrong='';
    for(const [x,y,n] of [...blocks(a,b),[a.length,b.length,0]]){const g=a.slice(i,x),h=b.slice(j,y);
      if(h.length-g.length>=6&&h.length>extra.length)extra=h;
      else if(g.length-h.length>=5&&g.length>miss.length)miss=g;
      else if(Math.min(g.length,h.length)>=7&&g.length>wrong.length)wrong=h;
      i=x+n;j=y+n}
    if(extra){if(same(extra,a)>.6||a.includes(extra))return '같은 말을 두 번 읽었어요';
      const o=(near||[]).find(([,t])=>{const q=norm(t);return q&&(q.includes(extra)||same(extra,q)>.6)});
      return o?`${o[0]}번 문장이 섞여 있어요`:`대본에 없는 말이 있어요 · ${cut(extra)}`}
    if(miss)return `빠진 말이 있어요 · ${cut(miss)}`;
    return wrong?`대본과 다르게 읽었어요 · ${cut(wrong)}`:''}
  /* all: [{t,d}] 만든 목소리 모두의 보통 속도와 견줘요 */
  function pace(all){const r=all.map(x=>norm(x.t).length/x.d).sort((a,b)=>a-b),m=r.length>=5?r[r.length>>1]:0;
    return (t,d)=>{if(!m)return '';const e=norm(t).length/m;return d>e*1.45&&d-e>1.5?'말이 너무 길어요':d<e*.6&&e-d>1?'말이 너무 짧아요':''}}
  /* 16kHz WAV (base64) */
  function wav64(rec){const s=new Int16Array(rec.pcm),q=rec.rate/16000,n=Math.floor(s.length/q),u=new Uint8Array(44+n*2),v=new DataView(u.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)u[o+i]=t.charCodeAt(i)};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    for(let i=0;i<n;i++){let a=Math.floor(i*q),b=Math.max(a+1,Math.floor((i+1)*q)),t=0;for(let k=a;k<b;k++)t+=s[k];v.setInt16(44+i*2,t/(b-a),true)}
    let o='';for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(o)}
  const PROMPT='위의 한국어 녹음들을 번호마다 들리는 그대로 받아 적어. 같은 말을 두 번 하면 두 번 다 적고, 더듬거나 이상한 말도 고치지 말고 적어. 숫자는 아라비아 숫자로 적어. 말이 없으면 빈 글로 둬. 출력: {"r":[{"n":번호,"t":"받아 적은 말"}]}';
  /* items: [{n,rec}] → {번호: 받아쓴 말} */
  async function hear(items,ask){const out={};for(let i=0;i<items.length;i+=10){const g=items.slice(i,i+10),parts=g.flatMap(x=>[{text:`녹음 ${x.n}번`},{inlineData:{mimeType:'audio/wav',data:wav64(x.rec)}}]);
      const r=JSON.parse(String((await ask(PROMPT,parts)).text).replace(/^```\w*|```$/gm,'').trim());for(const x of r.r||r||[])if(g.some(y=>y.n===+x.n))out[+x.n]=String(x.t||'')}return out}
  return {diff,pace,hear,norm}})();
if(typeof module!=='undefined')module.exports=VCHK;
