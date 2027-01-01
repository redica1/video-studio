/* 굿즈 제작 도면: 업체에 그대로 건넬 A4 한 장 (PDF · PNG). 글자 · 치수선 · 축척은 코드로 그려서 정확해요
   입체 물건: 앞 · 옆 · 뒤 · 위 그림(흰 바탕)에서 물건만 잘라 높이(mm)에 맞춰 같은 축척으로 놓고, 폭과 두께를 재요
   찍는 물건: 인쇄 크기 · 재단선 · 여백선 안에 원본 그림을 놓아요 (AI 안 씀)
   GPLAN.cut(blob) → {c,w,h} · GPLAN.solid(o) · GPLAN.print(o) → {cv,info} · GPLAN.pdf(cv) → Blob */
(()=>{
const MM=300/25.4,AW=297,AH=210,F="Pretendard,'Noto Sans KR',sans-serif",INK='#1c1f24',MUTE='#5f6670';
const r1=x=>Math.round(x*10)/10,day=()=>{const d=new Date();return `${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.`};
/* 단색(자홍) 바탕에서 물건만: 모서리 색과 이어진 바탕을 지우고 윤곽선을 둘러요. 흰 물건도 윤곽과 치수가 살아요 */
async function cut(b){const m=await createImageBitmap(b),c=document.createElement('canvas');c.width=m.width;c.height=m.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);const W=c.width,H=c.height,im=g.getImageData(0,0,W,H),d=im.data,q=[0,0,0];
  for(const [x,y] of [[2,2],[W-3,2],[2,H-3],[W-3,H-3]]){const i=(y*W+x)*4;q[0]+=d[i]/4;q[1]+=d[i+1]/4;q[2]+=d[i+2]/4}
  const T=q[0]-q[1]>90&&q[2]-q[1]>90?150:42;
  /* 가장자리에서 이어진 바탕만 지워요. 물건 안의 흰색은 남아요 */
  const bg=new Uint8Array(W*H),st=[],ok=i=>Math.abs(d[i*4]-q[0])+Math.abs(d[i*4+1]-q[1])+Math.abs(d[i*4+2]-q[2])<T,add=i=>{if(!bg[i]&&ok(i)){bg[i]=1;st.push(i)}};
  for(let x=0;x<W;x++){add(x);add((H-1)*W+x)}for(let y=0;y<H;y++){add(y*W);add(y*W+W-1)}
  while(st.length){const i=st.pop(),x=i%W;if(x)add(i-1);if(x<W-1)add(i+1);if(i>=W)add(i-W);if(i<W*(H-1))add(i+W)}
  /* 경계에 번진 바탕색 2점을 더 깎아요 */
  if(T>100)for(let r=0;r<2;r++){const e=[];for(let i=W;i<W*(H-1);i++)if(!bg[i]&&(bg[i-1]||bg[i+1]||bg[i-W]||bg[i+W]))e.push(i);for(const i of e)bg[i]=1}
  const cx=new Uint32Array(W),cy=new Uint32Array(H);let n=0;for(let i=0;i<W*H;i++){if(bg[i]){d[i*4+3]=0;continue}cx[i%W]++;cy[i/W|0]++;n++}
  const lim=(a,t)=>{let s=0,e=a.length-1;while(s<e&&a[s]<t)s++;while(e>s&&a[e]<t)e--;return [s,e]},[x0,x1]=lim(cx,H*.006),[y0,y1]=lim(cy,W*.006);
  if(n<W*H*.01||x1-x0<8||y1-y0<8)throw {message:'그림에서 물건을 찾지 못했어요. 그 모습만 다시 그려 주세요'};
  g.putImageData(im,0,0);const o=document.createElement('canvas'),k=document.createElement('canvas'),h=k.getContext('2d'),p=6;o.width=k.width=x1-x0+1+p*2;o.height=k.height=y1-y0+1+p*2;h.drawImage(c,p-x0,p-y0);h.globalCompositeOperation='source-in';h.fillStyle=INK;h.fillRect(0,0,k.width,k.height);
  const z=o.getContext('2d');for(let i=0;i<16;i++)z.drawImage(k,Math.cos(i*Math.PI/8)*2.2,Math.sin(i*Math.PI/8)*2.2);z.drawImage(c,p-x0,p-y0);const e=T>100?2:0;return {c:o,w:x1-x0+1+e*2,h:y1-y0+1+e*2,p:p-e}}
/* 대표 색 5가지 (업체 색 맞춤 참고) */
function colors(c){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');g.drawImage(c,0,0,64,64);const d=g.getImageData(0,0,64,64).data,m=new Map();for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const q=[d[i]>>5,d[i+1]>>5,d[i+2]>>5].join(),v=m.get(q)||[0,0,0,0];v[0]+=d[i];v[1]+=d[i+1];v[2]+=d[i+2];v[3]++;m.set(q,v)}
  const l=[...m.values()].sort((a,b)=>b[3]-a[3]).map(v=>v.slice(0,3).map(x=>Math.round(x/v[3]))),o=[];for(const c of l){if(o.every(p=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])>52))o.push(c);if(o.length>4)break}return o.map(c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase())}
function sheet(){const cv=document.createElement('canvas');cv.width=Math.round(AW*MM);cv.height=Math.round(AH*MM);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.scale(MM,MM);g.imageSmoothingQuality='high';g.lineWidth=.35;g.strokeStyle=INK;g.strokeRect(8,8,AW-16,AH-16);return [cv,g]}
const tx=(g,s,x,y,z=3.4,o={})=>{g.font=`${o.b?700:400} ${z}px ${F}`;g.fillStyle=o.c||INK;g.textAlign=o.a||'left';g.textBaseline=o.v||'middle';g.fillText(s,x,y,o.w)};
function line(g,a,b,c,d,o={}){g.save();g.lineWidth=o.w||.2;g.strokeStyle=o.c||INK;g.setLineDash(o.d||[]);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.restore()}
const tip=(g,x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=INK;g.beginPath();g.moveTo(0,0);g.lineTo(-2.2,.7);g.lineTo(-2.2,-.7);g.fill();g.restore()};
const dimH=(g,x0,x1,y,from,s)=>{line(g,x0,from,x0,y+1.5,{w:.12});line(g,x1,from,x1,y+1.5,{w:.12});line(g,x0,y,x1,y);tip(g,x0,y,Math.PI);tip(g,x1,y,0);tx(g,s,(x0+x1)/2,y+3.2,3.3,{a:'center',b:1})};
const dimV=(g,y0,y1,x,from,s)=>{line(g,from,y0,x-1.5,y0,{w:.12});line(g,from,y1,x-1.5,y1,{w:.12});line(g,x,y0,x,y1);tip(g,x,y0,-Math.PI/2);tip(g,x,y1,Math.PI/2);g.save();g.translate(x-2.6,(y0+y1)/2);g.rotate(-Math.PI/2);tx(g,s,0,0,3.3,{a:'center',b:1});g.restore()};
/* 아래 표 */
function foot(g,o,rows){const y=AH-38,h=30;g.lineWidth=.35;g.strokeStyle=INK;g.strokeRect(8,y,AW-16,h);line(g,112,y,112,y+h);line(g,200,y,200,y+h);tx(g,o.name,13,y+8,6,{b:1,w:94});tx(g,`${o.prod} 제작 도면`,13,y+16,3.8,{c:MUTE});tx(g,day(),13,y+23.5,3.4,{c:MUTE});
  rows.forEach(([k,v],i)=>{const yy=y+6+i*6.2;tx(g,k,117,yy,3.4,{c:MUTE});tx(g,v,139,yy,3.7,{b:1,w:58})});
  const ws=String(o.memo||'').split(/\s+/),l=[''];g.font=`400 3.4px ${F}`;for(const w of ws){const t=(l[l.length-1]+' '+w).trim();if(g.measureText(t).width>80)l.push(w);else l[l.length-1]=t}tx(g,'메모',205,y+6,3.4,{c:MUTE});l.slice(0,4).forEach((t,i)=>tx(g,t,205,y+11.6+i*4.8,3.4,{w:80}))}
const SC=[5,4,3,2,1.5,1,.75,.5,.4,.3,.25,.2,.1],scTx=s=>s===1?'1 : 1 (실제 크기)':s>1?`${s} : 1 (크게 그림)`:`1 : ${r1(1/s)} (작게 그림)`;
/* o: {name,prod,h,mat,memo,v:{f,s,b,t}(cut 결과),photo(bitmap)} */
function solid(o){
  const [cv,g]=sheet(),H=o.h,W=H*o.v.f.w/o.v.f.h,D=H*o.v.s.w/o.v.s.h,T=W*o.v.t.h/o.v.t.w,gap=16,top=26,ah=AH-38-top-22;
  const s=SC.find(k=>(W*3+D)*k+gap*3+22<=AW-28&&Math.max(H,T)*k<=ah)||Math.min((AW-28-gap*3-22)/(W*3+D),ah/Math.max(H,T));
  const tot=(W*3+D)*s+gap*3;let x=(AW-tot)/2+6;const base=top+(ah+Math.max(H,T)*s)/2;
  const put=(v,w,h,n)=>{{const a=w*s/v.w,b=h*s/v.h;g.drawImage(v.c,x-v.p*a,base-h*s-v.p*b,v.c.width*a,v.c.height*b)}tx(g,n,x+w*s/2,base-Math.max(H,T)*s-7,4.2,{a:'center',b:1});const a=x;x+=w*s+gap;return a};
  const xf=put(o.v.f,W,H,'앞');dimV(g,base-H*s,base,xf-7,xf-1,`${r1(H)}`);dimH(g,xf,xf+W*s,base+7,base+1,`${r1(W)}`);
  const xs=put(o.v.s,D,H,'옆');dimH(g,xs,xs+D*s,base+7,base+1,`${r1(D)}`);put(o.v.b,W,H*1,'뒤');put(o.v.t,W,T,'위');
  tx(g,'단위 mm',AW-13,14,3.4,{a:'right',c:MUTE});tx(g,'AI가 그린 그림에서 잰 치수예요. 제작 전에 업체와 확인해 주세요.',13,14,3.4,{c:MUTE});
  const cl=colors(o.v.f.c);tx(g,'참고 색',13,AH-43,3.4,{c:MUTE});cl.forEach((c,i)=>{g.fillStyle=c;g.fillRect(28+i*27,AH-45.4,5,5);g.lineWidth=.1;g.strokeRect(28+i*27,AH-45.4,5,5);tx(g,c,34.5+i*27,AH-43,3.2)});
  foot(g,o,[['크기',`폭 ${r1(W)} × 높이 ${r1(H)} × 두께 ${r1(D)} mm`],['재질',o.mat||'업체와 상의'],['축척',scTx(Math.round(s*100)/100)],['보는 면','앞 · 옆 · 뒤 · 위']]);
  return {cv,info:{w:r1(W),h:r1(H),d:r1(D)}}}
/* 찍는 물건. o: {name,prod,w,h,mat,memo,im(bitmap),fit:'in'|'full'} */
function print(o){
  const [cv,g]=sheet(),B=3,top=22,ah=AH-38-top-16,s=SC.find(k=>(o.w+B*2)*k<=AW-70&&(o.h+B*2)*k<=ah)||Math.min((AW-70)/(o.w+B*2),ah/(o.h+B*2)),w=o.w*s,h=o.h*s,b=B*s,x=(AW-w)/2,y=top+(ah-h)/2,full=o.fit==='full',bw=full?w+b*2:w-b*2,bh=full?h+b*2:h-b*2,k=(full?Math.max:Math.min)(bw/o.im.width,bh/o.im.height),iw=o.im.width*k,ih=o.im.height*k;
  g.save();g.beginPath();g.rect(full?x-b:x+b,full?y-b:y+b,bw,bh);g.clip();g.drawImage(o.im,x+w/2-iw/2,y+h/2-ih/2,iw,ih);g.restore();
  const rc=(p,c,d)=>{g.save();g.lineWidth=.25;g.strokeStyle=c;g.setLineDash(d);g.strokeRect(x-p,y-p,w+p*2,h+p*2);g.restore()};rc(b,'#d92d20',[1.6,1]);rc(0,INK,[]);rc(-b,'#1d6fe0',[1.6,1]);
  dimH(g,x,x+w,y+h+b+6,y+h+b+1,`${r1(o.w)}`);dimV(g,y,y+h,x-b-6,x-b-1,`${r1(o.h)}`);
  tx(g,'단위 mm',AW-13,14,3.4,{a:'right',c:MUTE});let lx=13;for(const [c,d,t] of [['#d92d20',[1.6,1],'여유선 (+3)'],[INK,[],'재단선'],['#1d6fe0',[1.6,1],'안전선 (-3) 중요한 그림은 이 안에']]){line(g,lx,14,lx+9,14,{c,d,w:.4});tx(g,t,lx+11,14,3.4);g.font=`400 3.4px ${F}`;lx+=g.measureText(t).width+19}
  const dpi=Math.round(o.im.width/(iw/s)*25.4);
  foot(g,o,[['인쇄 크기',`가로 ${r1(o.w)} × 세로 ${r1(o.h)} mm`],['재질',o.mat||'업체와 상의'],['축척',scTx(Math.round(s*100)/100)],['그림 해상도',`${dpi} dpi${dpi<200?' (큰 원본 필요)':''}`]]);
  return {cv,info:{dpi}}}
/* A4 가로 한 쪽짜리 PDF. 도면을 그림으로 넣어서 어디서 열어도 같아요 */
async function pdf(cv){const j=new Uint8Array(await (await new Promise(r=>cv.toBlob(r,'image/jpeg',.93))).arrayBuffer()),e=new TextEncoder(),out=[],off=[];let n=0;const w=x=>{const b=typeof x==='string'?e.encode(x):x;out.push(b);n+=b.length},ob=(i,s)=>{off[i]=n;w(`${i} 0 obj\n${s}\nendobj\n`)},PW=(AW/25.4*72).toFixed(2),PH=(AH/25.4*72).toFixed(2),c=`q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`;
  w('%PDF-1.4\n');ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');ob(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  off[4]=n;w(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);w(j);w('\nendstream\nendobj\n');ob(5,`<</Length ${c.length}>>\nstream\n${c}\nendstream`);
  const x=n;w(`xref\n0 6\n0000000000 65535 f \n${[1,2,3,4,5].map(i=>String(off[i]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
window.GPLAN={cut,solid,print,pdf};
})();
