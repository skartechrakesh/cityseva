import {Capacitor,registerPlugin} from "@capacitor/core";
import {subscribeComplaints} from "./complaints";
const native=registerPlugin("CityAlerts");
export const android=Capacitor.getPlatform()==="android";
let unsubscribe;
let cached=[];
export function connectAlerts(enabled){
  unsubscribe?.();
  if(!android)return;
  if(!enabled){void native.sync({ids:[]});return}
  function refresh(){
    const refs=JSON.parse(localStorage.getItem("cityseva_tracked_refs_v1")||"[]");
    const tracked=cached.filter(c=>refs.includes(c.refNumber)).slice(0,12);
    const previous=JSON.parse(localStorage.getItem("trackedStates")||"{}");
    const state=Object.fromEntries(tracked.map(c=>[c.id,c.status]));
    localStorage.setItem("trackedStates",JSON.stringify(state));
    void native.sync({ids:Object.keys(state)});
    for(const item of tracked)if(previous[item.id] && previous[item.id]!==item.status)
      void native.local({id:item.id});
  }
  const stop=subscribeComplaints(items=>{cached=items;refresh()});
  window.addEventListener("tracking",refresh);
  unsubscribe=()=>{stop();window.removeEventListener("tracking",refresh)};
}
export async function changeAlerts(action){
  const state=await native[action]();
  connectAlerts(state.enabled);
  return state;
}
if(android)void native.state().then(({enabled})=>{if(enabled)connectAlerts(true)});
export {native};
