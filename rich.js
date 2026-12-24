/* 「입체 모션」 꾸미기: 같은 템플릿 글을 카드·색면·말에 맞춘 움직임으로 그려요.
   화면은 시간 t 로만 정해져서 미리보기와 내보내기가 같아요. 요소에는 data-d 를 쓰지 않아 기본 움직임과 겹치지 않아요. */
(()=>{
const cl=x=>x<0?0:x>1?1:x,out=x=>1-(1-cl(x))**4,io=x=>{x=cl(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2};
const spr=x=>{x=cl(x);return x===0?0:x===1?1:1-Math.exp(-6.5*x)*Math.cos(9.5*x)};
const pr=(t,d,l=.7)=>cl((t-d)/l),mix=(a,b,k)=>a+(b-a)*k;
const YE='#ffc93c';
let C={};
const esc=v=>C.esc(v),lines=v=>C.lines(v);
const bare=v=>String(v||'').replace(/[{}]/g,'');
const mk=v=>esc(v).replace(/\{([^}]*)\}/g,'<em><i class="mk"></i><span>$1</span></em>').replace(/\n/g,'<br>');
const chars=v=>{let on=false,h='';for(const c of String(v||'')){if(c==='{'){on=true;continue}if(c==='}'){on=false;continue}h+=c==='\n'?'<br>':c===' '?' ':`<b class="ch${on?' on':''}">${esc(c)}</b>`}return h};
/* 내레이션에서 그 말이 나오는 시각 찾기 */
function cue(s,txt,from=0){
  const sb=C.subs(s);if(!sb.length)return null;
  let all='';const at=[];for(const c of sb){const x=c.text.replace(/\s/g,'');[...x].forEach((ch,i)=>{at.push(c.s+(c.e-c.s)*i/Math.max(1,x.length))});all+=x}
  const f=at.findIndex(v=>v>=from),st=f<0?all.length:f;
  const nz=x=>x.replace(/[\s.,!?“”"'‘’]/g,'');const whole=nz(bare(txt));const cand=[whole,...bare(txt).split(/\s+/).map(nz).filter(w=>w.length>1).sort((a,b)=>b.length-a.length)];
  /* 문장부호를 건너뛰며 비교 */
  const keep=[...all].map((c,i)=>[c,i]).filter(([c])=>!/[.,!?“”"'‘’]/.test(c)),flat=keep.map(x=>x[0]).join('');const st2=keep.findIndex(x=>x[1]>=st);
  if(st2<0)return null;
  for(const w of cand){if(!w)continue;const k=flat.indexOf(w,st2);if(k>=0)return at[keep[k][1]]}
  return null;
}
function cues(s,arr,first,dur){let last=-1;const n=arr.length,sp=Math.max(.45,(dur-first-1.6)/Math.max(1,n));
  return arr.map((x,i)=>{let c=cue(s,x,last+.01);if(c==null)c=Math.max(last+.45,first+i*sp);c=Math.min(Math.max(c-.12,first,last+.3),Math.max(first,dur-.9));last=c;return c})}
/* 화면을 가로질러 다니는 큰 원: 장면이 바뀔 때 다음 자리로 이어서 움직여요 */
const HERO={search:[1650,1010,430],strike:[180,120,400],review:[330,1290,640],check:[1780,160,430],chat:[1560,400,470],title:[1640,960,470],iconrow:[1800,-10,380],focus:[960,370,300],flow:[150,960,420],compare:[960,1160,520],timeline:[1700,120,400],question:[960,1130,700]};
const heroOf=s=>!s?null:(s.style||{}).bg==='accent'?[960,540,1250]:HERO[s.tpl]||[1700,140,400];
const B={
 search(s,f){const it=lines(f.items).slice(0,4);while(it.length<4)it.push('-');
  return `<div class="r-se" data-r="bar"><small>${esc(f.site)}</small><div class="r-bar">${C.ic('search')}<span data-r="q"></span><i data-r="car"></i></div></div><div class="r-rows" data-r="rows">${it.map((x,i)=>{const me=/\{/.test(x);return `<div class="r-row${me?' me':''}" data-r="row"><b>${i+1}</b>${x==='-'?`<p><u style="width:${[62,48,70,55][i]}%"></u><u style="width:${[38,30,44,34][i]}%"></u></p>`:`<p class="tx">${esc(bare(x))}</p>`}</div>`}).join('')}</div>`},
 strike(s,f){return `<div class="r-bf" data-r="bf"><span>${chars(f.before)}</span><i data-r="ln"></i></div><div class="r-af" data-r="af">${mk(f.after)}</div>${f.sub?`<div class="r-sub" data-r="sub">${esc(f.sub)}</div>`:''}`},
 review(s,f){const it=lines(f.items).slice(0,4);return `<div class="r-ttl side" data-r="ttl">${mk(f.title)}</div><div class="r-rv">${[0,1,2].map(()=>'<div class="r-gh" data-r="gh"><i></i><u></u><u></u></div>').join('')}${it.map((x,i)=>`<div class="r-rc" data-r="rc"><div class="r-av a${i%3}">${C.ic('user')}</div><div><div class="r-st">${'<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7-6.3-3.4-6.3 3.4 1.3-7L1.8 9.2l7.1-.9z"/></svg>'.repeat(5)}</div><p>${esc(bare(x))}</p></div></div>`).join('')}</div>`},
 check(s,f){const it=lines(f.items).slice(0,5);return `<div class="r-ttl" data-r="ttl">${mk(f.title)}</div><div class="r-ck n${it.length}">${it.map(x=>{const k=x.indexOf(':');return `<div class="r-cc" data-r="cc"><span class="bx">${C.ic('check')}</span><p>${k>0?`<b>${esc(x.slice(0,k))}</b><small>${esc(x.slice(k+1).trim())}</small>`:`<b>${esc(x)}</b>`}</p></div>`}).join('')}</div>`},
 chat(s,f){const it=lines(f.items).slice(0,4).map(l=>{const m=l.match(/^([^:：]{1,10})[:：]\s*(.*)$/);return{me:!!m&&/^(나|me|저|내)$/i.test(m[1].trim()),t:m?m[2]:l}});
  const tags=[];it.forEach(x=>{if(!x.me)for(const m of x.t.matchAll(/\{([^}]*)\}/g))tags.push(m[1])});
  return `<div class="r-win${tags.length?'':' mid'}" data-r="win"><div class="r-wh"><i></i><i></i><i></i><b>${esc(f.title)}</b></div><div class="r-ms">${it.map(x=>`<div class="r-m${x.me?' me':''}" data-r="m">${x.me?'':`<span class="dots" data-r="dots"><i></i><i></i><i></i></span>`}<span data-r="mt">${x.t.split(/(\{[^}]*\})/).filter(Boolean).map(seg=>/^\{/.test(seg)?`<em class="w"><i class="mk"></i><span>${esc(bare(seg))}</span></em>`:seg.split(/(\s+)/).map(w=>/^\s*$/.test(w)?w:`<span class="w">${esc(w)}</span>`).join('')).join('')}</span></div>`).join('')}</div></div>${tags.length?`<div class="r-tags">${tags.map(x=>`<div data-r="tag" data-t="${esc(x)}"><span>${C.ic('check')}</span>${esc(x)}</div>`).join('')}</div>`:''}`},
 title(s,f){const w=esc(bare(f.headline).replace(/\n/g,' ')),row=Array(8).fill(w).join('<s></s>');
  return `${(s.style||{}).bg==='accent'?`<div class="r-mq">${[0,1,2,3,4].map(()=>`<div data-r="mq">${row}</div>`).join('')}</div>`:''}<div class="r-hd">${f.kicker?`<div class="r-kk" data-r="kk">${esc(f.kicker)}</div>`:''}<h1 data-r="h1">${chars(f.headline)}</h1><i class="r-ul" data-r="ul"></i>${f.sub?`<div class="r-sub" data-r="sub">${esc(f.sub)}</div>`:''}</div>`},
 iconrow(s,f){const it=lines(f.items).slice(0,5).map(C.icItem),n=it.length;return `<div class="r-ttl" data-r="ttl">${mk(f.title)}</div><div class="r-ir">${it.map(x=>`<div class="r-ic" data-r="ic" style="width:${Math.min(430,Math.floor((1560-(n-1)*44)/n))}px"><span>${C.ic(x.ic)}</span><b>${esc(x.lb)}</b></div>`).join('')}</div>`},
 focus(s,f){return `<div class="r-fo"><div class="r-ring" data-r="ring"></div><div class="r-ring b" data-r="ring"></div>${[0,1,2,3,4,5].map(()=>'<i class="r-pt" data-r="pt"></i>').join('')}<div class="r-fi" data-r="fi">${C.ic(f.icon)}</div></div><div class="r-fh" data-r="h1">${chars(f.headline)}</div>`}
};
const q=(el,n)=>[...el.querySelectorAll(`[data-r="${n}"]`)];
const S=(el,o,tf)=>{if(el){el.style.opacity=o;el.style.transform=tf||''}};
const draw=(el,k)=>el.querySelectorAll('[pathLength]').forEach(p=>{p.style.strokeDasharray='1 1';p.style.strokeDashoffset=(1-k).toFixed(4)});
const mark=(el,k)=>el.querySelectorAll('.mk').forEach(m=>m.style.transform=`scaleX(${k})`);
const ttl=(L,t)=>{const e=q(L,'ttl')[0];if(e){S(e,cl(pr(t,.15,.25)),`translateY(${(1-out(pr(t,.15,.7)))*90}px)`);mark(e,io(pr(t,.65,.5)))}};
const type=(L,t,d,step=.05)=>{L.querySelectorAll('.ch').forEach((c,i)=>{const k=pr(t,d+i*step,.75);c.style.opacity=cl(k*5);c.style.transform=`translateY(${(1-spr(k))*150}px) rotate(${(1-spr(k))*(i%2?14:-14)}deg)`})};
const A={
 search(L,s,f,t,dur){const bar=q(L,'bar')[0],k=out(pr(t,.1,.9));S(bar,cl(k*3),`perspective(1600px) translateY(${(1-k)*260}px) rotateX(${(1-k)*50}deg)`);
  const tx=bare(f.query),n=Math.round(tx.length*pr(t,.6,Math.min(1.2,tx.length*.1)));q(L,'q')[0].textContent=tx.slice(0,n);q(L,'car')[0].style.opacity=n<tx.length||Math.floor(t*2.4)%2?1:0;
  const rows=q(L,'row'),t0=1.5,me=rows.findIndex(r=>r.classList.contains('me')),H=134;
  /* 내 항목이 위아래로 오르내려요 */
  const seq=[me,1,2,0,1].map(x=>Math.max(0,x));let pos=me;for(let i=1;i<seq.length;i++){const a=t0+.7+(i-1)*Math.max(.55,(dur-t0-1.2)/4);pos=mix(pos,seq[i],io(pr(t,a,.42)))}
  rows.forEach((r,i)=>{const a=pr(t,t0-.35+i*.1,.7);let y=i;if(me>=0){if(i===me)y=pos;else{const o=i<me?i:i-1;y=o+cl(o+1-pos)}}
   S(r,cl(a*3),`translate(${i===me?0:0}px,${y*H+(1-out(a))*260}px) scale(${i===me?1.05:1})`);r.style.zIndex=i===me?5:1;const b=r.firstElementChild;b.textContent=i===me?'?':Math.round(y)+1})},
 strike(L,s,f,t,dur){const c=Math.min(dur-1.6,Math.max(1.6,(cue(s,(f.after.match(/\{([^}]*)\}/)||[])[1]||f.after)||dur*.45)-.1)),b=q(L,'bf')[0],a=q(L,'af')[0];
  const k=spr(pr(t,.15,1)),fall=io(pr(t,c-.1,.6)),w=cue(s,f.before),wl=String(f.before).split(/\s+/).pop(),we=w==null?null:cue(s,wl,w),ls=Math.max(1.2,Math.min(c-.75,we==null?c-.75:we+.75)),lk=io(pr(t,ls,.45));type(L,t,w==null?.35:Math.max(.35,Math.min(w-.1,1.4)),.09);
  S(b,cl(pr(t,.15,.2)),`translateY(${mix(0,-245,fall)}px) scale(${(.5+.5*k)*mix(1,.62,fall)}) rotate(${mix(0,-4,lk)}deg)`);b.style.filter=`saturate(${1-fall*.8})`;q(L,'ln')[0].style.transform=`scaleX(${lk}) rotate(-2deg)`;
  const z=pr(t,c,.8);S(a,cl(z*6),`translateY(${mix(0,70,1)}px) scale(${1+(1-spr(z))*.7})`);mark(a,io(pr(t,c+.45,.5)));S(q(L,'sub')[0],pr(t,c+.7,.4),'')},
 review(L,s,f,t,dur){ttl(L,t);const it=lines(f.items),cs=cues(s,it,.7,dur-.8),rc=q(L,'rc'),n=rc.length;
  rc.forEach((r,i)=>{const k=pr(t,cs[i],.9),e=spr(k),act=t>=cs[i]&&(i===n-1||t<cs[i+1]),z=act?1.04:1;S(r,cl(k*5),`translate(${(i%2?46:-26)+(1-e)*520}px,${i*212}px) rotate(${[-2.2,1.6,-1.2,1.8][i]+(1-e)*12}deg) scale(${z})`);r.style.zIndex=10+i;
   r.querySelectorAll('.r-st svg').forEach((v,j)=>{const m=spr(pr(t,cs[i]+.3+j*.09,.55));v.style.transform=`scale(${m}) rotate(${(1-m)*-90}deg)`})});
  q(L,'gh').forEach((g,i)=>{const k=pr(t,cs[n-1]+.9+i*.32,.8);S(g,cl(k*4),`translate(${[120,-90,70][i]}px,${[560,-120,300][i]+(1-out(k))*-500}px) rotate(${[5,-6,8][i]}deg)`)})},
 check(L,s,f,t,dur){ttl(L,t);const it=lines(f.items),cs=cues(s,it.map(x=>x.split(':').pop()),.8,dur);q(L,'cc').forEach((c,i)=>{const k=pr(t,cs[i],.8),e=spr(k),act=t>=cs[i]&&(i===cs.length-1||t<cs[i+1]);c.classList.toggle('act',act);
   S(c,cl(k*4),`perspective(1400px) translateY(${(1-e)*140}px) rotateX(${(1-out(k))*-60}deg) scale(${act?1.04:1})`);draw(c.querySelector('.bx'),io(pr(t,cs[i]+.3,.4)));c.querySelector('.bx').style.transform=`scale(${.4+.6*spr(pr(t,cs[i]+.2,.7))})`})},
 chat(L,s,f,t,dur){const w=q(L,'win')[0],k=out(pr(t,.1,1));S(w,cl(k*3),`perspective(2200px) translateY(${(1-k)*300}px) rotateY(${mix(26,9-6*cl(t/dur),k)}deg) rotateX(${mix(18,3,k)}deg)`);
  const ms=q(L,'m'),n=ms.length,tags=q(L,'tag'),first=tags.length?cue(s,tags[0].dataset.t):null;
  const rep=Math.max(2.2,(first!=null?first:dur*.45)-.35);
  ms.forEach((m,i)=>{const me=m.classList.contains('me'),st=i===0?.8:i===n-1?rep:mix(.8,rep,i/(n-1)),wt=me?st:Math.max(st-1.3,1.6),a=pr(t,wt,.6);S(m,cl(a*4),`translateY(${(1-spr(a))*70}px) scale(${.8+.2*spr(a)})`);m.style.transformOrigin=me?'100% 100%':'0 100%';
   const d=m.querySelector('.dots');if(d){const on=t<st;d.style.display=on?'':'none';m.querySelector('[data-r=mt]').style.display=on?'none':'';d.querySelectorAll('i').forEach((x,j)=>x.style.transform=`translateY(${-Math.max(0,Math.sin(t*8-j*.8))*12}px)`)}
   if(!me){let last=st;m.querySelectorAll('.w').forEach((x,j)=>{let c=cue(s,x.textContent,Math.max(0,last-.05));if(c==null||c<last||c>last+3)c=last+.1;last=c;const p=pr(t,c-.1,.35);x.style.opacity=cl(p*2);x.style.transform=`translateY(${(1-out(p))*24}px)`;mark(x,io(pr(t,c+.1,.4)))})}});
  let l2=rep;tags.forEach((g,i)=>{let c=cue(s,g.dataset.t,l2);if(c==null)c=l2+.6;l2=c+.05;const p=pr(t,c+.2,.9),e=spr(p);S(g,cl(p*5),`translate(${(1-e)*-420}px,${(1-e)*60}px) scale(${.5+.5*e}) rotate(${[-3,2,-2][i%3]}deg)`);draw(g,io(pr(t,c+.55,.35)))})},
 title(L,s,f,t,dur){q(L,'mq').forEach((m,i)=>{m.style.transform=`translateX(${(i%2?-1500:-300)+(i%2?1:-1)*t*95}px)`;m.style.opacity=pr(t,.35,.6)*.16});
  const k=q(L,'kk')[0];if(k)S(k,cl(pr(t,.35,.2)),`translateY(${(1-spr(pr(t,.35,.8)))*70}px)`);type(L,t,.6);const n=L.querySelectorAll('.ch').length;q(L,'ul')[0].style.transform=`scaleX(${io(pr(t,.9+n*.05,.6))})`;S(q(L,'sub')[0],pr(t,1.4,.4),`translateY(${(1-out(pr(t,1.4,.6)))*40}px)`)},
 iconrow(L,s,f,t,dur){ttl(L,t);const it=lines(f.items).map(x=>C.icItem(x).lb),cs=cues(s,it,.7,dur);q(L,'ic').forEach((c,i)=>{const a=pr(t,.35+i*.12,.9),e=spr(a),on=t>=cs[i],act=on&&(i===cs.length-1||t<cs[i+1]),u=spr(pr(t,cs[i],.7)),dn=i<cs.length-1?io(pr(t,cs[i+1],.4)):0,up=u*(1-dn);
   c.classList.toggle('act',act);S(c,cl(a*4),`perspective(1500px) translateY(${(1-e)*420-up*46}px) rotateY(${(1-out(a))*70}deg) scale(${1+up*.07})`);const sp=c.querySelector('span');draw(sp,on?io(pr(t,cs[i],.7)):io(pr(t,.6+i*.12,.6)));sp.style.transform=`scale(${1+.12*Math.sin(cl((t-cs[i])/.5)*Math.PI)})`})},
 focus(L,s,f,t){const k=spr(pr(t,.15,1));S(q(L,'fi')[0],cl(pr(t,.15,.15)),`scale(${k}) rotate(${(1-k)*-40}deg)`);draw(q(L,'fi')[0],io(pr(t,.3,.9)));q(L,'ring').forEach((r,i)=>{const a=out(pr(t,.3+i*.15,.9));S(r,a,`scale(${.4+.6*a}) rotate(${(i?-1:1)*t*22}deg)`)});
  q(L,'pt').forEach((p,i)=>{const a=out(pr(t,.45+i*.04,.7)),g=i/6*Math.PI*2+t*.38,R=255*a+(i%2)*46;S(p,a,`translate(${Math.cos(g)*R}px,${Math.sin(g)*R}px) scale(${.7+(i%3)*.3})`)});type(L,t,.55)}
};
const css=`
.stage.rich{--ink:#0a1a3c;--ye:${YE};--sfg:var(--ink);background:linear-gradient(150deg,#f6f9ff,color-mix(in srgb,var(--acp) 15%,#fff));color:var(--ink)}
.stage.rich .layer{display:block;padding:0;text-align:left}.stage.rich .layer>*,.stage.rich [data-r=box]>*{position:absolute}
.r-hero{position:absolute;left:0;top:0;width:200px;height:200px;margin:-100px;border-radius:50%;background:var(--acp)}
.r-hero.h2{background:none;border:3px solid color-mix(in srgb,var(--acp) 38%,transparent)}
.r-dots{position:absolute;inset:0;background-image:radial-gradient(color-mix(in srgb,var(--acp) 28%,transparent) 3px,transparent 3.5px);background-size:54px 54px;-webkit-mask-image:linear-gradient(120deg,#000,transparent 42%,transparent 70%,#000);mask-image:linear-gradient(120deg,#000,transparent 42%,transparent 70%,#000);opacity:.55}
.rich em{font-style:normal;position:relative;display:inline-block;white-space:nowrap}.rich em>span{position:relative}.rich .mk{position:absolute;left:-.08em;right:-.08em;bottom:.04em;height:.42em;background:var(--ye);transform-origin:0 50%;border-radius:.06em}
.r-ttl{left:0;right:0;top:84px;text-align:center;font-weight:800;font-size:92px;letter-spacing:-.035em;line-height:1.2;will-change:transform}.r-ttl.side{left:130px;right:auto;top:270px;width:640px;text-align:left;font-size:112px}
.r-se{left:280px;top:86px;width:1360px}.r-se small{display:block;font-size:40px;font-weight:800;color:var(--acp);margin:0 0 16px 20px}.r-bar{display:flex;align-items:center;gap:30px;height:142px;border-radius:71px;background:#fff;border:7px solid var(--acp);padding:0 48px;box-shadow:0 26px 60px rgba(16,42,110,.2);font-size:66px;font-weight:700;letter-spacing:-.02em}.r-bar{white-space:nowrap}.r-bar svg{width:66px!important;height:66px!important;color:var(--acp);flex:none}.r-bar i{width:5px;height:70px;background:var(--acp);margin-left:-22px}
.r-rows{left:360px;top:340px;width:1200px}.r-row{position:absolute;left:0;top:0;width:100%;height:114px;border-radius:26px;background:#fff;box-shadow:0 12px 30px rgba(16,42,110,.12);display:flex;align-items:center;gap:36px;padding:0 44px}.r-row b{font-size:56px;font-weight:800;width:56px;text-align:center;color:#8c9ab8}.r-row p{flex:1;margin:0;display:grid;gap:14px}.r-row u{display:block;height:18px;border-radius:9px;background:#dbe4f5}.r-row.me{background:var(--ink);color:#fff;box-shadow:0 24px 50px rgba(10,26,60,.4)}.r-row.me b{color:var(--ye)}.r-row .tx{font-size:56px;font-weight:800;letter-spacing:-.02em}
.r-bf,.r-af{left:0;right:0;margin:auto;width:max-content;text-align:center;font-weight:800;letter-spacing:-.035em;white-space:nowrap}.r-bf{top:330px;font-size:112px;background:#fff;border-radius:44px;padding:52px 90px;box-shadow:0 30px 70px rgba(16,42,110,.2);color:#56637f}.r-bf i{position:absolute;left:50px;right:50px;top:50%;height:18px;margin-top:-9px;border-radius:9px;background:#ff4d4d;transform-origin:0 50%}.r-af{top:350px;font-size:158px;line-height:1.2}.r-sub{left:0;right:0;text-align:center;font-size:50px;font-weight:600;top:700px}
.r-rv{left:900px;top:120px;width:880px}.r-rc,.r-gh{position:absolute;left:0;top:0;width:850px;height:190px;border-radius:34px;background:#fff;box-shadow:0 26px 60px rgba(16,42,110,.22);display:flex;align-items:center;gap:36px;padding:0 44px}.r-rc p{margin:14px 0 0;font-size:56px;font-weight:800;letter-spacing:-.035em;white-space:nowrap}.r-gh{background:color-mix(in srgb,#fff 62%,var(--acp) 14%);box-shadow:0 10px 30px rgba(16,42,110,.12);z-index:1;display:block;padding:44px 44px 0 200px}.r-gh i{position:absolute;left:48px;top:40px;width:110px;height:110px;border-radius:50%;background:#c4d4f3}.r-gh u{display:block;height:22px;border-radius:11px;background:#c4d4f3;margin:12px 0 26px;width:70%}
.r-av{width:112px;height:112px;border-radius:50%;display:grid;place-items:center;flex:none;color:#fff;background:var(--acp)}.r-av.a1{background:var(--ink)}.r-av.a2{background:#ff7a59}.r-av svg{width:62px;height:62px}.r-st{display:flex;gap:8px}.r-st svg{width:46px;height:46px;fill:var(--ye)}
.r-ck{left:260px;right:260px;top:270px;display:grid;gap:26px}.r-ck.n4{grid-template-columns:1fr 1fr;left:170px;right:170px;gap:36px;top:290px}.r-cc{display:flex;align-items:center;gap:36px;background:#fff;border-radius:34px;padding:30px 44px;box-shadow:0 18px 46px rgba(16,42,110,.15)}.r-ck.n4 .r-cc{padding:48px 44px}.r-cc p{margin:0}.r-cc b{display:block;font-size:62px;font-weight:800;letter-spacing:-.035em}.r-cc small{font-size:42px;font-weight:600;color:#56637f}.r-cc .bx{width:96px;height:96px;border-radius:28px;background:var(--acp);color:#fff;display:grid;place-items:center;flex:none}.r-cc .bx svg{width:64px;height:64px;stroke-width:3.4}.r-cc.act{background:var(--ink);color:#fff}.r-cc.act small{color:#c4d0ea}.r-cc.act .bx{background:var(--ye);color:var(--ink)}
.r-win{left:130px;top:120px;width:1060px;height:690px;border-radius:44px;background:#fff;box-shadow:0 50px 110px rgba(10,26,60,.32);overflow:hidden;transform-origin:50% 60%}.r-win.mid{left:430px}.r-wh{height:104px;background:var(--ink);color:#fff;display:flex;align-items:center;gap:14px;padding:0 38px}.r-wh i{width:22px;height:22px;border-radius:50%;background:#ff6b5e}.r-wh i:nth-child(2){background:var(--ye)}.r-wh i:nth-child(3){background:#41c98a}.r-wh b{font-size:40px;font-weight:700;margin-left:20px}.r-ms{padding:46px;display:flex;flex-direction:column;gap:36px}.r-m{align-self:flex-start;max-width:900px;background:#e9f0ff;border-radius:38px 38px 38px 10px;padding:34px 44px;font-size:62px;font-weight:700;line-height:1.42;letter-spacing:-.03em;word-break:keep-all}.r-m.me{align-self:flex-end;background:var(--acp);color:#fff;border-radius:38px 38px 10px 38px}.r-m .w{display:inline-block}.dots{display:flex;gap:16px;padding:22px 6px}.dots i{width:22px;height:22px;border-radius:50%;background:var(--acp)}
.r-tags{left:1240px;top:170px;width:600px;display:grid;gap:44px}.r-tags div{display:flex;align-items:center;gap:24px;width:max-content;background:#fff;color:var(--ink);border-radius:34px;padding:34px 44px 34px 34px;font-size:60px;font-weight:800;letter-spacing:-.035em;box-shadow:0 26px 60px rgba(10,26,60,.35)}.r-tags div:nth-child(2){margin-left:50px}.r-tags span{width:78px;height:78px;border-radius:50%;background:var(--ye);display:grid;place-items:center}.r-tags svg{width:50px;height:50px;stroke-width:3.4}
.r-mq{inset:0;overflow:hidden}.r-mq div{white-space:nowrap;font-size:210px;line-height:1.03;font-weight:800;letter-spacing:-.04em;color:#fff}.r-mq s{display:inline-block;width:90px}
.r-hd{left:0;right:0;top:0;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.r-kk{font-size:50px;font-weight:800;background:#fff;color:var(--ink);border-radius:50px;padding:18px 44px;margin-bottom:36px;box-shadow:0 14px 34px rgba(10,26,60,.2)}.r-hd h1{margin:0;font-size:190px;font-weight:800;letter-spacing:-.045em;line-height:1.16}.r-hd .r-sub{position:static;margin-top:36px}.r-ul{width:620px;height:20px;border-radius:10px;background:var(--ye);margin-top:22px;transform-origin:0 50%}
.rich .ch{display:inline-block;font-weight:inherit}.rich h1 .on{color:var(--acp)}.rich.ac .layer,.rich.ac h1{color:#fff}.rich.ac h1 .on{color:var(--ye)}.rich.ac .r-ul{background:#fff}
.r-ir{left:0;right:0;top:300px;display:flex;justify-content:center;gap:44px}.r-ic{height:470px;border-radius:48px;background:#fff;box-shadow:0 24px 60px rgba(16,42,110,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px}.r-ic span{width:210px;height:210px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--acp) 12%,#fff);color:var(--acp)}.r-ic svg{width:120px;height:120px}.r-ic b{font-size:66px;font-weight:800;letter-spacing:-.035em}.r-ic.act{background:var(--ink);color:#fff;box-shadow:0 44px 90px rgba(10,26,60,.42)}.r-ic.act span{background:var(--ye);color:var(--ink)}
.r-fo{left:960px;top:370px}.r-fi{position:absolute;left:-150px;top:-150px;width:300px;height:300px;border-radius:50%;background:#fff;color:var(--ink);display:grid;place-items:center;box-shadow:0 30px 70px rgba(10,26,60,.35)}.r-fi svg{width:170px;height:170px}.r-ring{position:absolute;left:-215px;top:-215px;width:430px;height:430px;border-radius:50%;border:5px dashed rgba(255,255,255,.65)}.r-ring.b{left:-275px;top:-275px;width:550px;height:550px;border:4px solid transparent;border-top-color:var(--ye);border-bottom-color:var(--ye)}.r-pt{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:var(--ye)}.r-fh{left:0;right:0;top:752px;text-align:center;font-size:112px;font-weight:800;letter-spacing:-.04em;line-height:1.15}.rich .r-fh .on{color:var(--acp)}
.stage.rich .sub{z-index:6}
`;
let put=false;
window.RICH={
 has:k=>!!B[k],
 setup(c){C=c;if(!put){put=true;const e=document.createElement('style');e.textContent=css;document.head.appendChild(e)}},
 build(s){return `<div class="r-dots"></div><div class="r-hero" data-r="hero"></div><div class="r-hero h2" data-r="hero2"></div>${`<div data-r="box" style="inset:0">${B[s.tpl](s,s.f)}</div>`}`},
 anim(st,s,t,dur,prev){const L=st.querySelector('.layer');st.classList.toggle('ac',(s.style||{}).bg==='accent');
  const a=heroOf(prev)||[960,1500,60],b=heroOf(s),k=io(pr(t,0,.85)),w=Math.sin(t*.8)*14;const x=mix(a[0],b[0],k),y=mix(a[1],b[1],k)+w,r=mix(a[2],b[2],k);
  const h=q(L,'hero')[0],h2=q(L,'hero2')[0];h.style.transform=`translate(${x}px,${y}px) scale(${r/100})`;
  h2.style.width=h2.style.height=(r*2+110)+'px';h2.style.margin=(-r-55)+'px';h2.style.transform=`translate(${x+Math.cos(t*.6)*16}px,${y}px)`;
  const box=q(L,'box')[0],o=io(pr(t,dur-.32,.32));box.style.opacity=1-o;box.style.transform=o?`translateY(${-o*110}px) scale(${1-.06*o})`:'';
  box.querySelectorAll('.r-ttl,.r-se>small').forEach(()=>{});A[s.tpl](L,s,s.f,t,dur)}
};
})();
