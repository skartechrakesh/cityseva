const {initializeApp}=require("firebase-admin/app");
const {getMessaging}=require("firebase-admin/messaging");
const {onDocumentUpdated}=require("firebase-functions/v2/firestore");
initializeApp();
exports.citysevaStatusChanged=onDocumentUpdated("complaints/{id}", async event=>{
  if(!event.data || event.data.before.get("status")===event.data.after.get("status")) return;
  const topic="issue_"+event.params.id;
  // No complaint details or personal information leave Firestore.
  await getMessaging().send({topic,data:{topic},android:{priority:"high",ttl:3600000}});
});
