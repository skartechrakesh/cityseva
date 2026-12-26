import {useEffect,useState} from "react";
import {Moon,Sun,Monitor,Bell} from "lucide-react";
import {android,native,changeAlerts} from "../../services/alerts";
import {useLanguage} from "../../context/LanguageContext";
const media=matchMedia("(prefers-color-scheme: dark)");
function apply(){
 const mode=localStorage.getItem("theme")||"system";
 document.documentElement.dataset.theme=(mode==="system"?media.matches:mode==="dark")?"dark":"light";
}
apply();
media.addEventListener("change",apply);
export default function Preferences(){
 const {t}=useLanguage();
 const [theme,setTheme]=useState(localStorage.getItem("theme")||"system");
 const [state,setState]=useState({});
 const [note,setNote]=useState("");
 useEffect(()=>{
   if(!android)return;
   const refresh=()=>native.state().then(setState).catch(()=>setNote("alertsError"));
   refresh();document.addEventListener("visibilitychange",refresh);
   return ()=>document.removeEventListener("visibilitychange",refresh);
 },[]);
 async function toggle(){
   try{
     const next=await changeAlerts(state.enabled?"disable":"enable");
     setState(next);
     setNote(!state.enabled && !next.enabled?"alertsError":"");
   }catch{setNote("alertsError")}
 }
 return <section className="prefs">
 <b>{t("appearance")}</b>
 <div>{[["system",Monitor],["light",Sun],["dark",Moon]].map(([key,Icon])=>
 <button key={key} aria-pressed={theme===key} onClick={()=>{localStorage.setItem("theme",key);setTheme(key);apply()}}><Icon size={18}/>{t(key)}</button>)}</div>
 {android && <><button role="switch" aria-checked={!!state.enabled} onClick={toggle}><Bell size={17}/>{t("alerts")}<i/></button>
 <small>{t(note || (state.enabled?"alertsOn":"alertsOff"))}</small></>}
 </section>
}
