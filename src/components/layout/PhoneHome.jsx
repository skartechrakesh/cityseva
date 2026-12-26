import {Link} from "react-router-dom";
import {Construction,Trash2,Lightbulb,Waves,Droplets,MapPin,ChevronRight,Search,Plus,MapPinned,ClipboardList} from "lucide-react";
import {useLanguage} from "../../context/LanguageContext";
const symbols=[Construction,Trash2,Lightbulb,Waves,Droplets,MapPin];
const recent={en:"Latest reports",te:"తాజా ఫిర్యాదులు",hi:"हाल की शिकायतें"};

function Skyline(){
 return <svg className="sky" viewBox="0 0 190 170" aria-hidden="true">
  <circle cx="122" cy="74" r="53" fill="#ffd880"/>
  <path d="M63 32q7 -3 11 3q3 -6 10 -6M142 17q6 -2 9 3q4 -5 10 -4" stroke="#ffefbc" fill="none" strokeWidth="2"/>
  <path fill="#63a98f" d="M0 141L34 97 57 115 101 76 130 101 190 58V170H0Z"/>
  <path fill="#a1cbb2" d="M40 140V83H62V140M152 143V65H181V143"/>
  <path stroke="#407f69" strokeWidth="5" strokeDasharray="5 5" d="M47 89V133M56 89V133M160 72V133M171 72V133"/>
  <path fill="#ffeac1" d="M74 144V82H142V144H125V114A17 17 0 0 0 91 114V144Z"/>
  <path fill="#ce9855" d="M67 83L108 60L149 83V88H67ZM72 132H90V144H72ZM126 132H144V144H126Z"/>
  <path stroke="#ffe4a5" d="M108 65V41" strokeWidth="2"/><path fill="#ffb858" d="M109 42h17l-6 5 6 5h-17Z"/>
  <path d="M0 147Q75 132 190 143V170H0Z" fill="#26745c"/>
  <path d="M105 140Q176 155 55 170H133Q186 154 115 140" fill="#b4dcb2"/>
  {[32,63,153,182].map((x,i)=><g key={x}><rect x={x-11} y={103-i*3} width="22" height="38" rx="11" fill={i%2?"#8bb865":"#b8d982"}/><path d={`M${x} 125v24`} stroke="#204e42" strokeWidth="3"/></g>)}
 </svg>
}
export default function PhoneHome({stats,items,categories,counts,loading,status,submit,value,setValue}){
 const {lang,t}=useLanguage();
 return <div className="phone-home">
  <div className="banner"><Skyline/><h1>{t("heroTitle1")}<br/>{t("heroTitle2")}</h1>
   <Link to="/citizen"><Plus size={19}/>{t("reportIssue")}</Link>
  </div>
  <div aria-busy={loading} className="counts">{Object.entries(stats).map(([k,n])=><div key={k}><b>{loading?"…":n}</b>{t(k==="total"?"totalIssues":k)}</div>)}</div>
  <div className="line"><h2>{t("exploreCategory")}</h2><Link to="/map"><MapPinned size={17}/>{t("map")}</Link></div>
  <div className="tiles">{categories.map(({id,tint,labelKey},i)=>{
    const Icon=symbols[i];
    if (id==="others") return <Link key={id} to="/map"><span style={{background:tint}}><Icon size={23}/></span>{t("map")}<small>GPS</small></Link>;
    return <Link key={id} to={"/citizen?category="+id}><span style={{background:tint}}><Icon size={23}/></span>{t(labelKey)}<small>{loading?"…":counts[id]||0} {t("reports")}</small></Link>
  })}</div>
  <h2>{t("trackComplaint")}</h2>
  <form onSubmit={submit}><Search size={19}/><input aria-label={t("trackComplaint")} placeholder={t("trackPlaceholder")} value={value} onChange={e=>setValue(e.target.value)}/><button aria-label={t("search")}><ChevronRight/></button></form>
  <h2>{recent[lang]}</h2>
  <div className="feed">{items.slice(0,3).map(item=><Link key={item.id} to={"/track?ref="+encodeURIComponent(item.refNumber)}><ClipboardList size={21}/><div>{item.title}<small>{item.refNumber} · {status(item.status)}</small></div><ChevronRight size={19}/></Link>)}
  {!items.length && <p>{t(loading?"loadingReports":"noReportsYet")}</p>}</div>
  <details><summary>{t("howItWorks")}</summary>{[1,2,3,4,5].map(n=><p key={n}><strong>{n}. {t("step"+n+"Title")}</strong> · {t("step"+n+"Desc")}</p>)}</details>
 </div>
}
