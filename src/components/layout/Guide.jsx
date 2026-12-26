import { useState, useEffect, useRef } from "react";
import { ArrowRight, ChevronDown, X, MessagesSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

const prompts = {
 en: ["How do I report an issue?", "Where is my complaint?", "How do I share a location?", "Who can see my details?", "What happens after I report?"],
 hi: ["शिकायत कैसे करें?", "शिकायत की स्थिति कैसे देखें?", "स्थान कैसे साझा करें?", "मेरी जानकारी कौन देख सकता है?", "शिकायत के बाद क्या होता है?"],
 te: ["ఫిర్యాదు ఎలా చేయాలి?", "నా ఫిర్యాదు స్థితి ఏమిటి?", "స్థలాన్ని ఎలా పంచుకోవాలి?", "నా వివరాలు ఎవరు చూడగలరు?", "ఫిర్యాదు తర్వాత ఏం జరుగుతుంది?"]
};
const gps = {
 en: "Tap the map or use your location. Check the pin, then choose Report at this pin.",
 hi: "मानचित्र पर टैप करें या अपना स्थान चुनें। पिन जाँचें और वहाँ रिपोर्ट करें।",
 te: "మ్యాప్‌పై నొక్కండి లేదా మీ స్థానాన్ని ఎంచుకోండి. పిన్ సరిచూసి అక్కడ ఫిర్యాదు చేయండి."
};
export default function Guide({close}) {
 const {lang,t}=useLanguage();
 const dialog=useRef(null);
 const [open,setOpen]=useState(0);
 useEffect(()=>{
   const sheet=dialog.current;
   sheet.showModal();
   const old=document.body.style.overflow;
   document.body.style.overflow="hidden";
   return ()=>{sheet.close();document.body.style.overflow=old};
 },[]);
 const answers=[
  [t("reportCardHint")+" "+t("reportSubtitle"),"/citizen","reportIssue"],
  [t("trackSubtitle"),"/track","myIssues"],
  [gps[lang],"/map","map"],
  [t("privAnonText")+" "+t("privLocText"),"/privacy","privacy"],
  [[1,2,3,4,5].map(n=>t("step"+n+"Desc")).join(" "),"/track","trackComplaint"]
 ];
 return <dialog ref={dialog} className="guide-overlay" onCancel={close} aria-label={t("askCitySeva")}>
  <button className="guide-backdrop" aria-label="Close" onClick={close} tabIndex={-1}/>
  <section className="guide">
   <div><MessagesSquare/>{t("askCitySeva")}<button aria-label="Close" onClick={close}><X/></button></div>
   {prompts[lang].map((q,i)=><div key={q}>
    <button aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>{q}<ChevronDown size={18}/></button>
    {open===i && <article>{answers[i][0]}<Link onClick={close} to={answers[i][1]}>{t(answers[i][2])}<ArrowRight size={18}/></Link></article>}
   </div>)}
  </section>
 </dialog>
}

