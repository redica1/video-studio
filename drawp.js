/* 그리는 과정 영상: 원본 그림의 선과 색만 써서 밑그림 → 채색 → 완성으로 그려 나가요. AI를 안 써서 0원이고, 마지막 화면은 원본 그대로예요.
   실제 화가가 그린 순서가 아니라 완성된 그림으로 되짚어 만든 재현이에요
   DRAWP.make(bitmap, 초, 진행(0~1)) → mp4 Blob · DRAWP.painter(bitmap) → {w,h,at(ctx,0~1)} (at 은 앞에서 뒤로만 불러요) */
(()=>{
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=new OffscreenCanvas(w,h);return [c,c.getContext('2d')]};
function painter(bm){
  const k=Math.min(1,1280/Math.max(bm.width,bm.height)),w=Math.max(2,Math.round(bm.width*k/2)*2),h=Math.max(2,Math.round(bm.height*k/2)*2),R=rng(7),D=Math.max(w,h);
  const [src,sx]=cv(w,h);sx.imageSmoothingQuality='high';sx.drawImage(bm,0,0,w,h);
  /* 작은 판: 색과 결 방향 */
  const q=Math.min(1,360/D),sw=Math.max(8,Math.round(w*q)),sh=Math.max(8,Math.round(h*q)),small=b=>{const [c,g]=cv(sw,sh);g.imageSmoothingQuality='high';if(b){const [c2,g2]=cv(Math.max(2,Math.round(sw/b)),Math.max(2,Math.round(sh/b)));g2.imageSmoothingQuality='high';g2.drawImage(src,0,0,c2.width,c2.height);g.drawImage(c2,0,0,sw,sh)}else g.drawImage(src,0,0,sw,sh);return g.getImageData(0,0,sw,sh).data};
  const px=[small(10),small(5),small(2),small(0)],lum=(d,i)=>d[i]*.3+d[i+1]*.59+d[i+2]*.11,gx=new Float32Array(sw*sh),gy=new Float32Array(sw*sh);
  for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const i=y*sw+x,d=px[2];gx[i]=lum(d,(i+1)*4)-lum(d,(i-1)*4);gy[i]=lum(d,(i+sw)*4)-lum(d,(i-sw)*4)}
  const ix=(x,y)=>cl(Math.round(y*q),0,sh-1)*sw+cl(Math.round(x*q),0,sw-1);
  const dir=(x,y,f)=>{const i=ix(x,y),a=gx[i],b=gy[i];return Math.hypot(a,b)>5?Math.atan2(a,-b):f};
  /* 밑그림 선: 밝기가 바뀌는 곳 */
  const [line,lx]=cv(w,h);{const f=sx.getImageData(0,0,w,h).data,G=new Float32Array(w*h),B=new Float32Array(w*h);for(let i=0;i<w*h;i++)G[i]=lum(f,i*4);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;B[i]=(G[i]*4+(G[i-1]+G[i+1]+G[i-w]+G[i+w])*2+G[i-w-1]+G[i-w+1]+G[i+w-1]+G[i+w+1])/16}
    const M=new Float32Array(w*h);let s=0,n=0;for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x,a=B[i+1]-B[i-1]+(B[i+1-w]-B[i-1-w]+B[i+1+w]-B[i-1+w])/2,b=B[i+w]-B[i-w]+(B[i+w-1]-B[i-w-1]+B[i+w+1]-B[i-w+1])/2;M[i]=Math.hypot(a,b);s+=M[i];n++}
    const av=s/(n||1),o=lx.createImageData(w,h);for(let i=0;i<w*h;i++){o.data[i*4]=58;o.data[i*4+1]=52;o.data[i*4+2]=48;o.data[i*4+3]=cl((M[i]-av*1.15)/(av*3+14))*205}lx.putImageData(o,0,0)}
  const [paper,pg]=cv(w,h);pg.fillStyle='#f5f0e4';pg.fillRect(0,0,w,h);for(let i=0;i<w*h/900;i++){pg.fillStyle=`rgba(120,105,80,${R()*.05})`;pg.fillRect(R()*w,R()*h,1+R()*3,1)}
  /* 붓질 목록: 큰 붓 → 작은 붓. 같은 층 안에서는 한쪽에서 다른 쪽으로 */
  const nz=(x,y)=>Math.sin(x/D*9+1.3)*.5+Math.sin(y/D*11+x/D*5)*.5,ord=(x,y)=>y/h*.55+x/w*.3+nz(x,y)*.22+R()*.12;
  const walk=(x,y,r,len,f)=>{const p=[[x,y]];let a=dir(x,y,f);for(let i=0;i<5;i++){x+=Math.cos(a)*len/5;y+=Math.sin(a)*len/5;p.push([x,y]);const b=dir(x,y,a);let t=b-a;t=Math.atan2(Math.sin(t),Math.cos(t));if(Math.abs(t)>1.6)t=0;a+=t*.6}return p};
  const layer=(r,d,L)=>{const a=[],st=r*1.25;for(let y=0;y<h+st;y+=st)for(let x=0;x<w+st;x+=st){const X=x+(R()-.5)*st,Y=y+(R()-.5)*st,i=ix(X,Y)*4;a.push({o:ord(X,Y),r:r*(.8+R()*.5),c:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,p:walk(X,Y,r,r*L*(.7+R()*.6),.5+nz(X,Y))})}return a.sort((m,n)=>m.o-n.o)};
  const Ls=[[layer(D/22,px[0],4.5),.2,.45],[layer(D/36,px[1],4.5),.36,.62],[layer(D/64,px[2],4.5),.52,.78],[layer(D/120,px[3],4.5),.66,.9]];
  const sk=layer(D/22,px[2],5),fin=layer(D/14,px[2],3);
  const [pt,ptx]=cv(w,h),[m1,mx1]=cv(w,h),[m2,mx2]=cv(w,h),[tmp,tx]=cv(w,h),n=new Map();
  const stroke=(g,s,c,wd)=>{g.strokeStyle=c;g.lineWidth=wd;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...s.p[0]);for(let i=1;i<s.p.length;i++)g.lineTo(...s.p[i]);g.stroke()};
  /* 붓털 결: 나란한 가는 선 여러 개, 밝기만 조금씩 다르게 */
  const bristle=(g,s)=>{const m=Math.max(1,Math.min(11,Math.round(s.r/3.2)));if(m<3){stroke(g,s,s.c,s.r);return}
    const c=s.c.match(/\d+/g).map(Number),a=s.p,nn=a.map((p,i)=>{const u=a[Math.max(0,i-1)],v=a[Math.min(a.length-1,i+1)],L=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return [-(v[1]-u[1])/L,(v[0]-u[0])/L]});
    g.lineCap='round';g.lineJoin='round';g.lineWidth=s.r/m*1.9;
    for(let j=0;j<m;j++){const o=((j+.5)/m-.5)*s.r,f=1+(R()-.5)*.16,t0=R()*.22,t1=1-R()*.22,at=t=>{const x=t*(a.length-1),i=Math.min(a.length-2,Math.floor(x)),e=x-i;return [a[i][0]+(a[i+1][0]-a[i][0])*e+nn[i][0]*o,a[i][1]+(a[i+1][1]-a[i][1])*e+nn[i][1]*o]};
      g.strokeStyle=`rgb(${c.map(v=>Math.round(cl(v*f,0,255)))})`;g.beginPath();g.moveTo(...at(t0));for(let k=1;k<=5;k++)g.lineTo(...at(t0+(t1-t0)*k/5));g.stroke()}};
  const upto=(l,p,fn)=>{const a=n.get(l)||0,b=Math.round(l.length*cl(p));for(let i=a;i<b;i++)fn(l[i]);if(b>a)n.set(l,b)};
  const masked=(g,im,m,a=1)=>{tx.globalCompositeOperation='copy';tx.drawImage(m,0,0);tx.globalCompositeOperation='source-in';tx.drawImage(im,0,0);tx.globalCompositeOperation='source-over';g.globalAlpha=a;g.drawImage(tmp,0,0);g.globalAlpha=1};
  mx1.filter=`blur(${D/160}px)`;mx2.filter=`blur(${D/90}px)`;
  return {w,h,at(g,t){
    if(t>=.97){g.drawImage(src,0,0);return}
    g.drawImage(paper,0,0);
    upto(sk,t/.26,s=>stroke(mx1,s,'#fff',s.r*1.9));const full=sm((t-.24)/.06);if(full<1)masked(g,line,m1);if(full)g.globalAlpha=full,g.drawImage(line,0,0),g.globalAlpha=1;
    for(const [l,a,b] of Ls)upto(l,(t-a)/(b-a),s=>{ptx.globalAlpha=.93;bristle(ptx,s)});
    g.drawImage(pt,0,0);
    upto(fin,(t-.76)/.16,s=>stroke(mx2,s,'#fff',s.r*2));if(t>.76)masked(g,src,m2);
    const e=sm((t-.9)/.07);if(e){g.globalAlpha=e;g.drawImage(src,0,0);g.globalAlpha=1}}}}
async function make(bm,sec,onP){
  if(!window.VideoEncoder||!window.OffscreenCanvas)throw {message:'이 브라우저에서는 영상을 만들 수 없어요. 크롬에서 열어 주세요'};
  if(!window.Mp4Muxer)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='mp4-muxer.js';s.onload=ok;s.onerror=()=>no({message:'영상 만들기 도구를 불러오지 못했어요'});document.head.append(s)});
  const P=painter(bm),FPS=30,N=Math.round(sec*FPS),[c,g]=cv(P.w,P.h);let vc=null,err=null;
  for(const codec of ['avc1.640028','avc1.4d0028','avc1.42e028']){const x={codec,width:P.w,height:P.h,bitrate:9e6,framerate:FPS,latencyMode:'quality'};if((await VideoEncoder.isConfigSupported(x)).supported){vc=x;break}}
  if(!vc)throw {message:'이 컴퓨터에서 영상 파일을 만들 수 없어요'};
  const mx=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:P.w,height:P.h,frameRate:FPS},fastStart:'in-memory',firstTimestampBehavior:'offset'}),ve=new VideoEncoder({output:(a,b)=>mx.addVideoChunk(a,b),error:e=>err=e}),ch=new MessageChannel(),rest=()=>new Promise(r=>{ch.port1.onmessage=r;ch.port2.postMessage(0)});
  try{ve.configure(vc);for(let f=0;f<N;f++){P.at(g,f/(N-1));const v=new VideoFrame(c,{timestamp:Math.round(f/FPS*1e6),duration:Math.round(1e6/FPS)});ve.encode(v,{keyFrame:f%30===0||f===N-1});v.close();if(err)throw err;do await rest();while(ve.encodeQueueSize>6);onP&&f%6===0&&onP(f/N)}
    await ve.flush();if(err)throw err;mx.finalize();return new Blob([mx.target.buffer],{type:'video/mp4'})}
  catch(e){throw {message:e&&e.message||'영상을 만들지 못했어요'}}finally{try{ve.close()}catch{}ch.port1.close()}}
window.DRAWP={make,painter};
})();
