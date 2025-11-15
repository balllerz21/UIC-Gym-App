import {
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { col, docRef, requireUid, timestamp, safeDocsMap } from "./firestore";

function workoutsCol(uid: string) {
  return col(`users/${uid}/workouts`);
}

export async function fetchWorkouts() {
  const uid = requireUid();
  const q = query(workoutsCol(uid), orderBy("date", "desc"));
  const snap = await getDocs(q);
  return safeDocsMap(snap);
}

export async function addWorkout(w: Record<string, any>) {
  const uid = requireUid();

  if (!w.exercises) throw new Error("Workout must include exercises");
  if (!w.date) throw new Error("Workout must include a date");

  return addDoc(workoutsCol(uid), {
    ...w,
    createdAt: timestamp(),
  });
}

export async function updateWorkout(id: string, next: Record<string, any>) {
  const uid = requireUid();
  await updateDoc(docRef(`users/${uid}/workouts/${id}`), {
    ...next,
    updatedAt: timestamp(),
  });
}

export async function deleteWorkout(id: string) {
  const uid = requireUid();
  await deleteDoc(docRef(`users/${uid}/workouts/${id}`));
}
