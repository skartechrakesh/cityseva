import {useEffect,useState} from "react";
import {CloudOff,Clock3} from "lucide-react";
import {useLanguage} from "../../context/LanguageContext";
import {listPending,flush,removePending} from "../../services/outbox";
export default function Outbox(){
 const [items,setItems]=useState([]);
 const [online,setOnline]=useState(navigator.onLine);
 const {t}=useLanguage();
 useEffect(()=>{
   const refresh=()=>{setOnline(navigator.onLine);listPending().then(setItems)};
   refresh();
   const events=["outbox","offline","online"];
   events.forEach(k=>window.addEventListener(k,refresh));
   return ()=>events.forEach(k=>window.removeEventListener(k,refresh));
 },[]);
 if(!items.length)return null;
 return <div className="outbox" role="status"><strong>{online?<Clock3/>:<CloudOff/>}{t("outbox")} · {items.length}</strong>
 {items.map(item=><div key={item.id}><b>{item.refNumber}</b> · {item.payload.title}
 <p>{t(!online?"offlineHint":item.failed?"failedSync":"syncing")}</p>
 {online && item.failed && <button onClick={()=>flush()}>{t("retry")}</button>}
 {(!online||item.failed) && <button onClick={()=>{if(confirm(t("discardPrompt")))void removePending(item.id)}}>{t("discard")}</button>}</div>)}</div>
}
