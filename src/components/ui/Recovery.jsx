import {useState} from "react";
import {sendPasswordResetEmail} from "firebase/auth";
import {auth} from "../../services/firebase";
import {useLanguage} from "../../context/LanguageContext";

export default function Recovery({email}) {
 const {t}=useLanguage();
 const [note,setNote]=useState("");
 const [busy,setBusy]=useState(false);
 async function reset(e){
   const field=e.currentTarget.form.querySelector('input[type=email]');
   if(!field.reportValidity() || !email.trim()){setNote("enterEmail");return}
   setBusy(true);
   try{
     await sendPasswordResetEmail(auth,email.trim());
     setNote("sentReset");
   }catch(err){
     setNote(err.code==="auth/user-not-found"?"sentReset":"retryReset");
   }finally{setBusy(false)}
 }
 return <div className="recover">
   <button type="button" disabled={busy} onClick={reset}>{busy?"…":t("forgot")}</button>
   {note && <p role="status">{t(note)}</p>}
 </div>
}
