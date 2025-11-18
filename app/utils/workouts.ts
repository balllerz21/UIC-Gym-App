import {
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  getDoc,
} from "firebase/firestore";
import { col, docRef, requireUid, timestamp, safeDocsMap } from "./firestore";

export async function getWorkoutById(id: string) {
  const uid = requireUid();
  if (!uid) return [];
  const ref = docRef(`users/${uid}/workouts/${id}`);
  const snap = await getDoc(ref);
  return { id: snap.id, ...snap.data() };
}

export function parseExerciseString(str: string) {
  const nameMatch = str.match(/^(.*?)(?=\s*\d)/);

  const setsMatch = str.match(/(\d+)\s*sets?/i);

  const repsMatch = str.match(/(\d+)\s*reps?/i);
  const weightRegex =
    str.match(/at\s*(\d+)\s*(kg|kilograms?|lbs?|pounds?)/i) ||
    str.match(/(\d+)\s*(kg|kilograms?|lbs?|pounds?)/i);

  let weight = null;
  let unit = null;

  if (weightRegex) {
    weight = parseInt(weightRegex[1]);
    const raw = weightRegex[2].toLowerCase();

    if (raw.startsWith("kg") || raw.startsWith("kilo")) {
      unit = "kg";
    } else {
      unit = "lbs";
    }
  }

  const perHand = /each hand/i.test(str);

  return {
    raw: str,
    name: nameMatch ? nameMatch[1].trim() : str,
    sets: setsMatch ? parseInt(setsMatch[1]) : null,
    reps: repsMatch ? parseInt(repsMatch[1]) : null,
    weight,
    unit,
    perHand,
  };
}


function workoutsCol(uid: string) {
  return col(`users/${uid}/workouts`);
}

export async function fetchWorkouts() {
  const uid = requireUid();
  if (!uid) return [];
  const q = query(workoutsCol(uid), orderBy("date", "desc"));
  const snap = await getDocs(q);
  return safeDocsMap(snap);
}

export async function addWorkout(w: Record<string, any>) {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");
  if (!w.date) throw new Error("Workout must include a date");
  if (!w.duration) throw new Error("Workout must include duration");
  if (!w.exercises || w.exercises.length === 0)
    throw new Error("Workout must include at least one exercise");

    w.exercises = w.exercises.map((ex: { name: any; sets: any; reps: any; weight: any; perHand: any; }) => ({
    name: ex.name,
    sets: ex.sets,
    reps: ex.reps,
    weight: ex.weight ?? "N/A",
    perHand: ex.perHand ?? false,
  }));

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
