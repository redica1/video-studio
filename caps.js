/* 모바일 캡처에서 찍은 화면 보관함 (이 브라우저에만). mobile.html이 넣고 스튜디오 장면 목록 옆에 보여요 */
window.CAPS=(()=>{let p=null;const MAX=80,ch=window.BroadcastChannel?new BroadcastChannel('vs.caps'):null;
  const db=()=>p||(p=new Promise((ok,no)=>{const r=indexedDB.open('vs-caps',1);r.onupgradeneeded=()=>r.result.createObjectStore('c',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{p=null;no(r.error)}}));
  const run=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
  const all=async()=>{try{return (await run('readonly',s=>s.getAll())).sort((a,b)=>b.at-a.at)}catch{return []}};
  const say=()=>ch&&ch.postMessage(1);
  return {all,
    async add(blob,x){const o={...x,id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),blob};try{await run('readwrite',s=>s.put(o));for(const x of (await all()).slice(MAX))await run('readwrite',s=>s.delete(x.id));say();return o.id}catch{return null}},
    async del(id){try{await run('readwrite',s=>s.delete(id))}catch{}say()},
    on(f){if(ch)ch.onmessage=f}}})();
