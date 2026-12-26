import {
  collection,
  runTransaction,
  doc,
  updateDoc,
  query,
  orderBy,
  where,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";
import { db } from "./firebase";
import { STATUSES } from "../constants/statuses";

const COMPLAINTS_COL = "complaints";

export function subscribeComplaints(onData, filters = {}) {
  const constraints = [orderBy("createdAt", "desc")];

  if (filters.status && filters.status !== "all") {
    constraints.push(where("status", "==", filters.status));
  }
  if (filters.wardId && filters.wardId !== "all") {
    constraints.push(where("wardId", "==", filters.wardId));
  }
  if (filters.reporterUid) {
    constraints.push(where("reporterUid", "==", filters.reporterUid));
  }

  const q = query(collection(db, COMPLAINTS_COL), ...constraints);

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    onData(items);
  });
}

export async function createComplaint(payload,id,refNumber) {
  const docRef = doc(db,COMPLAINTS_COL,id);
  await runTransaction(db,async tx=>{
    const existing=await tx.get(docRef);
    if(existing.exists()){
      if(existing.data().refNumber!==refNumber)throw Error("Report conflict");
      return;
    }
    tx.set(docRef,{
    refNumber,
    title: payload.title,
    description: payload.description,
    categoryId: payload.categoryId,
    wardId: payload.wardId,
    locationLabel: payload.locationLabel || "",
    lat: payload.lat ?? null,
    lng: payload.lng ?? null,
    photoUrl: payload.photoUrl || "",
    afterPhotoUrl: "",
    status: STATUSES.PENDING,
    priority: payload.priority || "medium",
    assignedDept: payload.assignedDept || "",
    assignedWorkerId: "",
    targetDate: "",
    reporterUid: payload.reporterUid || "anonymous",
    isDemo: Boolean(payload.isDemo),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    timeline: [
      {
        status: STATUSES.PENDING,
        note: "Complaint submitted by citizen",
        at: new Date().toISOString(),
      },
    ],
  });
  });
  return { id: docRef.id, refNumber };
}

export async function updateComplaintStatus(id, updates, timelineEntry) {
  const ref = doc(db, COMPLAINTS_COL, id);
  await updateDoc(ref, {
    ...updates,
    updatedAt: serverTimestamp(),
    ...(timelineEntry
      ? {
          lastNote: timelineEntry.note,
          timeline: arrayUnion(timelineEntry),
        }
      : {}),
  });
}