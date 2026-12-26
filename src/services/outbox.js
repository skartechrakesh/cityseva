import { createComplaint } from "./complaints";

let database;
function store(mode, action) {
  database ??= new Promise((resolve,reject)=>{
    const open=indexedDB.open("cityseva-outbox",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("reports",{keyPath:"id"});
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
  });
  return database.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction("reports",mode);
    const request=action(tx.objectStore("reports"));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  }));
}
export const listPending=()=>store("readonly",s=>s.getAll());
const changed=()=>window.dispatchEvent(new Event("outbox"));
const refsKey="cityseva_tracked_refs_v1";
export function remember(ref){
  const refs=JSON.parse(localStorage.getItem(refsKey)||"[]");
  localStorage.setItem(refsKey,JSON.stringify([ref,...refs.filter(r=>r!==ref)].slice(0,12)));
  window.dispatchEvent(new Event("tracking"));
}
let sending=false;
let inFlight=null;
export async function removePending(id){
  if(inFlight===id)return;
  await store("readwrite",s=>s.delete(id));
  changed();
}
export async function enqueue(payload){
  const id=crypto.randomUUID();
  const refNumber="CS-"+id.slice(0,10).replace("-","").toUpperCase();
  const report={id,refNumber,payload,created:Date.now()};
  await store("readwrite",s=>s.put(report));
  changed();
  void flush();
  return {id,refNumber};
}
export async function flush(){
  if(sending || !navigator.onLine)return;
  sending=true;
  try{
    for(const item of await listPending()){
      if(!navigator.onLine)break;
      try{
        if(!await store("readonly",s=>s.get(item.id)))continue;
        inFlight=item.id;
        await createComplaint(item.payload,item.id,item.refNumber);
        remember(item.refNumber);
        await store("readwrite",s=>s.delete(item.id));
      }catch{
        if(await store("readonly",s=>s.get(item.id)))
          await store("readwrite",s=>s.put({...item,failed:true}));
      }
      inFlight=null;
      changed();
    }
  }finally{sending=false;inFlight=null}
}
window.addEventListener("online",flush);
window.addEventListener("pageshow",flush);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void flush()});
setInterval(()=>{if(!document.hidden)void flush()},60000);
void flush();

