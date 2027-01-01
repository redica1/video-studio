/* 그리는 과정 영상: 원본 그림의 선과 색만 써서 밑그림 → 바탕 → 결을 따라 두툼한 붓질 → 잔 붓질 → 완성으로 그려 나가요. AI를 안 써서 0원이고, 마지막 화면은 원본 그대로예요.
   실제 화가가 그린 순서가 아니라 완성된 그림으로 되짚어 만든 재현이에요
   DRAWP.make(bitmap, 초, 진행(0~1), 시작, 끝, {ord,pts}) → mp4 Blob. ord: all 전체 함께 · mass 넓은 바탕부터 · lr · rl · tb · bt · subj 중요한 곳(pts [[x,y]…] 0~1)을 마지막에. 시작·끝은 0(빈 종이)~1(완성). 같은 그림이면 어디서 끊어도 앞 영상의 끝과 다음 영상의 시작이 똑같아요 · DRAWP.painter(bitmap) → {w,h,at(ctx,0~1)} (at 은 앞에서 뒤로만 불러요) */
(()=>{
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=new OffscreenCanvas(w,h);return [c,c.getContext('2d')]};
function painter(bm,opt={}){
  const k=Math.min(1,1440/Math.max(bm.width,bm.height)),w=Math.max(2,Math.round(bm.width*k/2)*2),h=Math.max(2,Math.round(bm.height*k/2)*2),R=rng(7),D=Math.max(w,h);
  const [src,sx]=cv(w,h);sx.imageSmoothingQuality='high';sx.drawImage(bm,0,0,w,h);
  /* 작은 판(긴 변 640): 층마다 흐린 정도가 다른 색 */
  const q=Math.min(1,640/D),sw=Math.max(8,Math.round(w*q)),sh=Math.max(8,Math.round(h*q)),N=sw*sh;
  const board=b=>{const [c,g]=cv(sw,sh);if(b)g.filter=`blur(${b}px)`;g.imageSmoothingQuality='high';g.drawImage(src,-b*2,-b*2,sw+b*4,sh+b*4);return g.getImageData(0,0,sw,sh).data};
  const px=[board(11),board(6),board(3),board(1.4),board(0)],lum=(d,i)=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;
  const gray=d=>{const g=new Float32Array(N);for(let i=0;i<N;i++)g[i]=lum(d,i*4);return g};
  const sob=g=>{const a=new Float32Array(N),b=new Float32Array(N);for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const i=y*sw+x;a[i]=(g[i+1]-g[i-1])*2+g[i+1-sw]-g[i-1-sw]+g[i+1+sw]-g[i-1+sw];b[i]=(g[i+sw]-g[i-sw])*2+g[i+sw-1]-g[i-sw-1]+g[i+sw+1]-g[i-sw+1]}return [a,b]};
  const box=(a,r)=>{const t=new Float32Array(N),o=new Float32Array(N);for(let y=0;y<sh;y++){let s=0,n=0;for(let x=-r;x<sw;x++){if(x+r<sw){s+=a[y*sw+x+r];n++}if(x-r-1>=0){s-=a[y*sw+x-r-1];n--}if(x>=0)t[y*sw+x]=s/n}}
    for(let x=0;x<sw;x++){let s=0,n=0;for(let y=-r;y<sh;y++){if(y+r<sh){s+=t[(y+r)*sw+x];n++}if(y-r-1>=0){s-=t[(y-r-1)*sw+x];n--}if(y>=0)o[y*sw+x]=s/n}}return o};
  /* 결 방향: 둘레의 밝기 변화를 모아 그림이 흐르는 쪽을 찾아요 (고흐의 소용돌이 · 밀밭 결) */
  const flow=(d,r)=>{const [a,b]=sob(gray(d)),xx=new Float32Array(N),yy=new Float32Array(N),xy=new Float32Array(N);for(let i=0;i<N;i++){xx[i]=a[i]*a[i];yy[i]=b[i]*b[i];xy[i]=a[i]*b[i]}const X=box(box(xx,r),r),Y=box(box(yy,r),r),Z=box(box(xy,r),r),o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=.5*Math.atan2(2*Z[i],X[i]-Y[i])+Math.PI/2;return o};
  const big=flow(px[3],9),fine=flow(px[4],4),ix=(x,y)=>cl(Math.round(y*q),0,sh-1)*sw+cl(Math.round(x*q),0,sw-1);
  /* 덩어리: 비슷한 색끼리 묶어 넓은 바탕부터 그려요 */
  const K=6,cen=[],lab=new Uint8Array(N);for(let c=0;c<K;c++){const i=Math.floor((c+.5)/K*sh)*sw+Math.floor(R()*sw);cen.push([...px[0].slice(i*4,i*4+3)])}
  for(let t=0;t<7;t++){const S=cen.map(()=>[0,0,0,0]);for(let i=0;i<N;i+=t<6?7:1){let b=0,m=1e9;for(let c=0;c<K;c++){const e=cen[c],v=(px[0][i*4]-e[0])**2+(px[0][i*4+1]-e[1])**2+(px[0][i*4+2]-e[2])**2;if(v<m){m=v;b=c}}lab[i]=b;const z=S[b];z[0]+=px[0][i*4];z[1]+=px[0][i*4+1];z[2]+=px[0][i*4+2];z[3]++}if(t<6)S.forEach((z,c)=>{if(z[3])cen[c]=[z[0]/z[3],z[1]/z[3],z[2]/z[3]]})}
  const cnt=new Array(K).fill(0);for(let i=0;i<N;i++)cnt[lab[i]]++;const rank=[];cnt.map((n,c)=>[n,c]).sort((a,b)=>b[0]-a[0]).forEach((x,r)=>rank[x[1]]=r/K);
  /* 그리는 순서: 자리마다 0~1. 넓이로 고르게 펴서 어느 순서든 같은 빠르기로 나아가요 */
  const ord=opt.ord||'mass',pts=(opt.pts&&opt.pts.length?opt.pts:[[.5,.5]]),pos=new Float32Array(N);{const dg=Math.hypot(sw,sh),pc=pts.map(p=>{const i=cl(Math.round(p[1]*sh),0,sh-1)*sw+cl(Math.round(p[0]*sw),0,sw-1);return [p[0]*sw,p[1]*sh,px[1][i*4],px[1][i*4+1],px[1][i*4+2]]});
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const i=y*sw+x,X=x/sw,Y=y/sh,wob=(Math.sin(X*7+1.3)+Math.sin(Y*9+X*4))*.025;let v;
      if(ord==='lr')v=X+wob;else if(ord==='rl')v=1-X+wob;else if(ord==='tb')v=Y+wob;else if(ord==='bt')v=1-Y+wob;
      else if(ord==='subj'){let near=9,hit=-1,hc=0;pc.forEach((p,j)=>{const c=Math.hypot(x-p[0],y-p[1])/dg+Math.hypot(px[1][i*4]-p[2],px[1][i*4+1]-p[3],px[1][i*4+2]-p[4])/441*.55;near=Math.min(near,c);if(c<.17&&j>hit){hit=j;hc=c}});v=hit>=0?2+hit+(1-hc/.17)*.9:1-Math.min(1,near)+wob}
      else v=rank[lab[i]]*4+X*.35+Y*.5+wob;pos[i]=v}
    const so=Float32Array.from(pos).sort();for(let i=0;i<N;i++){let a=0,b=N;while(a<b){const m=(a+b)>>1;if(so[m]<pos[i])a=m+1;else b=m}pos[i]=a/N}}
  /* 밑그림: 큰 윤곽은 진하게, 잔 윤곽은 옅게 */
  const [line,lx]=cv(w,h);{const edge=(d,keep,al)=>{const [a,b]=sob(gray(d)),m=new Float32Array(N),o=lx.createImageData(sw,sh);for(let i=0;i<N;i++)m[i]=Math.hypot(a[i],b[i]);
      const so=Float32Array.from(m).sort(),T=Math.max(10,so[Math.floor(N*keep)]),top=so[Math.floor(N*.995)]||1;
      for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const i=y*sw+x,v=m[i];if(v<T)continue;const u=a[i]/v,e=b[i]/v,dx=Math.round(u),dy=Math.round(e);if(m[i+dy*sw+dx]>v||m[i-dy*sw-dx]>v)continue;o.data.set([56,50,46,al*(.55+.45*cl((v-T)/(top-T)))],i*4)}
      const [c,g]=cv(sw,sh);g.putImageData(o,0,0);return c};
    lx.imageSmoothingQuality='high';lx.drawImage(edge(px[3],.8,120),0,0,w,h);lx.drawImage(edge(px[2],.86,255),0,0,w,h);lx.drawImage(edge(px[2],.9,200),.7,.5,w,h)}
  const [paper,pg]=cv(w,h);pg.fillStyle='#efe6d2';pg.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){pg.fillStyle=`rgba(110,90,60,${.02+R()*.03})`;pg.fillRect(0,y,w,1)}for(let x=0;x<w;x+=3){pg.fillStyle=`rgba(110,90,60,${.02+R()*.03})`;pg.fillRect(x,0,1,h)}
  /* 붓질 하나: 결을 따라가다가 색이 달라지는 경계에서 멈춰요 → 윤곽이 살아요 */
  const nz=(x,y)=>Math.sin(x/D*7+1.3)*.5+Math.sin(y/D*9+x/D*4)*.5;
  const trace=(x,y,r,L,d,F,i0)=>{const c=[d[i0*4],d[i0*4+1],d[i0*4+2]],p=[[x,y]],st=r*.8;let a=F[i0]+(R()-.5)*.22;if(R()<.5)a+=Math.PI;const n=Math.round(L*(.7+R()*.6)/.8);
    for(let i=0;i<n;i++){x+=Math.cos(a)*st;y+=Math.sin(a)*st;if(x<-r||y<-r||x>w+r||y>h+r)break;const j=ix(x,y);if(i>1&&Math.abs(d[j*4]-c[0])+Math.abs(d[j*4+1]-c[1])+Math.abs(d[j*4+2]-c[2])>58)break;p.push([x,y]);let t=F[j]-a;t=Math.atan2(Math.sin(t),Math.cos(t));if(t>Math.PI/2)t-=Math.PI;if(t<-Math.PI/2)t+=Math.PI;a+=t*.75}
    if(p.length<2)p.push([p[0][0]+Math.cos(a)*r*.5,p[0][1]+Math.sin(a)*r*.5]);return {p,c}};
  const layer=(r,lv,L,F,wr,all)=>{const a=[],st=r*1.15,d=px[lv],e=px[Math.max(0,lv-2)];for(let y=0;y<h+st;y+=st)for(let x=0;x<w+st;x+=st){const X=x+(R()-.5)*st*1.2,Y=y+(R()-.5)*st*1.2,i=ix(X,Y);
      if(!all&&Math.abs(d[i*4]-e[i*4])+Math.abs(d[i*4+1]-e[i*4+1])+Math.abs(d[i*4+2]-e[i*4+2])<16&&R()>.3)continue;
      const t=trace(X,Y,r,L,d,F,i);a.push({u:pos[i],o:ord==='all'?rank[lab[i]]*wr+(Y/h*.5+X/w*.35)*(1.1-wr)+nz(X,Y)*.1+R()*.07:pos[i]+R()*.03,r:r*(.75+R()*.5),sd:R()*1e9|0,...t})}return a.sort((m,n)=>m.o-n.o)};
  const Ls=[[layer(D/30,0,7,big,.85,1),.13,.33],[layer(D/48,1,8,big,.7,1),.27,.5],[layer(D/84,2,9,big,.55),.42,.68],[layer(D/140,3,10,fine,.45),.57,.82],[layer(D/230,4,10,fine,.35),.7,.93]];
  const sk=layer(D/26,2,7,big,.2,1),fin=layer(D/50,2,7,big,.3,1);
  /* 한 부분씩: 자리의 차례(u)에 맞춰 바탕 → 잔 붓질 → 완성이 잇달아 지나가요 */
  let seq=null;if(ord!=='all'){seq=[];const SP=.26,at=(u,k)=>.13+.8*(u*(1-SP)+SP*k);Ls.forEach(([l],i)=>l.forEach(s=>seq.push([at(s.u,(i+R()*.9)/5.4),s,0])));fin.forEach(s=>seq.push([at(s.u,1)+R()*.012,s,1]));seq.sort((a,b)=>a[0]-b[0])}
  let si=0;const [pt,ptx]=cv(w,h),[m1,mx1]=cv(w,h),[m2,mx2]=cv(w,h),[tmp,tx]=cv(w,h),n=new Map();
  const mask=(g,s,wd)=>{g.strokeStyle='#fff';g.lineWidth=wd;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...s.p[0]);for(let i=1;i<s.p.length;i++)g.lineTo(...s.p[i]);g.stroke()};
  /* 두툼한 물감: 나란한 붓털 선 + 빛 받는 쪽은 밝게, 반대쪽은 어둡게 */
  const paint=(g,s)=>{const R=rng(s.sd),a=s.p,nn=a.map((p,i)=>{const u=a[Math.max(0,i-1)],v=a[Math.min(a.length-1,i+1)],L=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return [-(v[1]-u[1])/L,(v[0]-u[0])/L]}),m=Math.max(1,Math.min(14,Math.round(s.r/2.6)));
    const ln=(o,c,wd,t0,t1)=>{g.strokeStyle=c;g.lineWidth=wd;g.beginPath();const e=a.length-1;for(let k=0,n=Math.max(2,Math.min(9,a.length+1));k<=n;k++){const x=(t0+(t1-t0)*k/n)*e,i=Math.min(e-1,Math.floor(x)),f=x-i,X=a[i][0]+(a[i+1][0]-a[i][0])*f+nn[i][0]*o,Y=a[i][1]+(a[i+1][1]-a[i][1])*f+nn[i][1]*o;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()};
    g.lineCap=g.lineJoin='round';const col=f=>`rgb(${s.c.map(v=>Math.round(cl(v*f,0,255)))})`,mid=nn[nn.length>>1],lit=(mid[0]*-.6+mid[1]*-.8)>0?1:-1;
    if(m>2)ln(-lit*s.r*.5,`rgba(20,16,12,.20)`,Math.max(1,s.r*.13),.03,.97);
    for(let j=0;j<m;j++)ln(((j+.5)/m-.5)*s.r,col(1+(R()-.5)*.2),Math.max(1.1,s.r/m*1.7),m>2?R()*.16:0,m>2?1-R()*.16:1);
    if(m>1)ln(lit*s.r*.36,`rgba(255,250,235,.17)`,Math.max(.8,s.r*.1),.08,.88)};
  const upto=(l,p,fn)=>{const a=n.get(l)||0,b=Math.round(l.length*cl(p));for(let i=a;i<b;i++)fn(l[i]);if(b>a)n.set(l,b)};
  const masked=(g,im,m)=>{tx.globalCompositeOperation='copy';tx.drawImage(m,0,0);tx.globalCompositeOperation='source-in';tx.drawImage(im,0,0);tx.globalCompositeOperation='source-over';g.drawImage(tmp,0,0)};
  mx1.filter=`blur(${D/200}px)`;mx2.filter=`blur(${D/240}px)`;
  let tick=0;return {w,h,at(g,t){
    if(t>=.985){g.drawImage(src,0,0);return}
    g.drawImage(paper,0,0);
    /* 1/900 칸씩 나아가서, 빠르게 건너뛰어도 붓질이 쌓이는 순서가 같아요 */
    for(const to=Math.floor(t*900);tick<=to;tick++){const t=tick/900;upto(sk,t/.15,s=>mask(mx1,s,s.r*1.7));if(seq){while(si<seq.length&&seq[si][0]<=t){const x=seq[si++];x[2]?mask(mx2,x[1],x[1].r*1.8):paint(ptx,x[1])}continue}
      for(const [l,a,b] of Ls)upto(l,(t-a)/(b-a),s=>paint(ptx,s));if(t>.86)upto(fin,(t-.86)/.1,s=>mask(mx2,s,s.r*1.8))}
    if(seq||t<.55){if(t<.16)masked(g,line,m1);else g.drawImage(line,0,0)}
    g.drawImage(pt,0,0);
    if(seq||t>.86)masked(g,src,m2);
    const e=sm((t-.94)/.045);if(e){g.globalAlpha=e;g.drawImage(src,0,0);g.globalAlpha=1}}}}
async function make(bm,sec,onP,from=0,to=1,opt={}){
  if(!window.VideoEncoder||!window.OffscreenCanvas)throw {message:'이 브라우저에서는 영상을 만들 수 없어요. 크롬에서 열어 주세요'};
  if(!window.Mp4Muxer)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='mp4-muxer.js';s.onload=ok;s.onerror=()=>no({message:'영상 만들기 도구를 불러오지 못했어요'});document.head.append(s)});
  const P=painter(bm,opt),FPS=30,N=Math.round(sec*FPS),[c,g]=cv(P.w,P.h);let vc=null,err=null;
  for(const codec of ['avc1.640028','avc1.4d0028','avc1.42e028']){const x={codec,width:P.w,height:P.h,bitrate:9e6,framerate:FPS,latencyMode:'quality'};if((await VideoEncoder.isConfigSupported(x)).supported){vc=x;break}}
  if(!vc)throw {message:'이 컴퓨터에서 영상 파일을 만들 수 없어요'};
  const mx=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:P.w,height:P.h,frameRate:FPS},fastStart:'in-memory',firstTimestampBehavior:'offset'}),ve=new VideoEncoder({output:(a,b)=>mx.addVideoChunk(a,b),error:e=>err=e}),ch=new MessageChannel(),rest=()=>new Promise(r=>{ch.port1.onmessage=r;ch.port2.postMessage(0)});
  try{ve.configure(vc);for(let f=0;f<N;f++){P.at(g,from+(to-from)*f/(N-1));const v=new VideoFrame(c,{timestamp:Math.round(f/FPS*1e6),duration:Math.round(1e6/FPS)});ve.encode(v,{keyFrame:f%30===0||f===N-1});v.close();if(err)throw err;do await rest();while(ve.encodeQueueSize>6);onP&&f%6===0&&onP(f/N)}
    await ve.flush();if(err)throw err;mx.finalize();return new Blob([mx.target.buffer],{type:'video/mp4'})}
  catch(e){throw {message:e&&e.message||'영상을 만들지 못했어요'}}finally{try{ve.close()}catch{}ch.port1.close()}}
window.DRAWP={make,painter};
})();
