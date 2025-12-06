import { col, docRef, safeDocsMap, timestamp, requireUid } from "@/app/utils/firestore";
import {
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";

function userEventsCol(uid: string) {
  return col(`users/${uid}/events`);
}

function schoolEventsCol() {
  return col("events");
}


export async function createUserEvent(event: Record<string, any>) {
  const uid = requireUid();
  if (!uid) return [];
  if (!event.date) throw new Error("Event must include a date");

  return await addDoc(userEventsCol(uid), {
    ...event,
    source: "user",
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
}

export async function fetchUserEvents() {
  const uid = requireUid();
  if (!uid) return [];
  const q = query(userEventsCol(uid), orderBy("date", "asc"));
  const snap = await getDocs(q);

  return safeDocsMap(snap).map((e) => ({
    ...e,
    source: "user",
  }));
}

export async function updateUserEvent(id: string, next: Record<string, any>) {
  const uid = requireUid();

  return await updateDoc(docRef(`users/${uid}/events/${id}`), {
    ...next,
    updatedAt: timestamp(),
  });
}

export async function deleteUserEvent(id: string) {
  const uid = requireUid();
  return await deleteDoc(docRef(`users/${uid}/events/${id}`));
}


export async function fetchSchoolEvents() {
  const snap = await getDocs(schoolEventsCol());
  return safeDocsMap(snap).map((e) => ({
    ...e,
    source: "school",
  }));
}


export async function fetchAllEvents() {
  const uid = requireUid();

  const [user, school] = await Promise.all([
    fetchUserEvents(),
    fetchSchoolEvents(),
  ]);

  return {
    user,
    school,
    all: [...user, ...school], 
  };
}
// rough draft of calendar - will be completely set up by final project