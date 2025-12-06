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

type WorkoutDoc = {
  id: string;
  date?: any;           
  [key: string]: any;    
};
export async function getWorkoutById(id: string) {
  const uid = requireUid();
  if (!uid) return [];
  const ref = docRef(`users/${uid}/workouts/${id}`);
  const snap = await getDoc(ref);
  return { id: snap.id, ...snap.data() };
}

// parses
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



function normalizeDate(d: any): Date {
  if (!d) return new Date(0);
  if (typeof d.toDate === "function") return d.toDate();
  if (d instanceof Date) return d;
  if (typeof d === "string") return new Date(d + "T00:00:00");

  return new Date(d);
}

export async function getMostRecentWorkout() {
  const uid = requireUid();
  if (!uid) return null;

  const snap = await getDocs(query(workoutsCol(uid), orderBy("date", "desc")));

  const list = safeDocsMap(snap) as WorkoutDoc[];
  if (list.length === 0) return null;

  return list[0];
}

export async function getTotalWorkouts() {
  const uid = requireUid();
  if (!uid) return 0;
  const snap = await getDocs(workoutsCol(uid));
  return snap.size;
}

export async function getWorkoutsThisWeek() {
  const uid = requireUid();
  if (!uid) return 0;
  const now = new Date();
  const cutoff = new Date();
  cutoff.setDate(now.getDate() - 7);

  const snap = await getDocs(workoutsCol(uid));
  const list = safeDocsMap(snap) as WorkoutDoc[];
  
  return list.filter(w => normalizeDate(w.date) >= cutoff).length;
}


export async function getWeeklySummary() {
  const uid = requireUid();
  if (!uid) return [];

  const now = new Date();
  const cutoff = new Date();
  cutoff.setDate(now.getDate() - 7);

  const snap = await getDocs(workoutsCol(uid));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  const filtered = list.filter(w => {
    if (!w.date) return false;

    let d = w.date;
    if (d?.toDate) d = d.toDate();
    else if (typeof d === "string") d = new Date(d);

    return d >= cutoff;
  });

  filtered.sort((a, b) => {
    const da = a.date?.toDate ? a.date.toDate() : new Date(a.date);
    const db = b.date?.toDate ? b.date.toDate() : new Date(b.date);
    return db.getTime() - da.getTime();
  });

  return filtered.map(w => {
    // parse first exercise if available
    let parsedName = "Workout";
    if (w.exercises?.length > 0) {
      const first = w.exercises[0];
      const raw = first.rawText ?? first.name ?? "";
      parsedName = parseExerciseString(raw).name;
    }

    return {
      id: w.id,
      date: w.date?.toDate ? w.date.toDate() : new Date(w.date),
      duration: w.duration ?? "--",
      name: parsedName,
      exercises: w.exercises || [],
    };
  });
}





export async function getWorkoutStreak() {
  const uid = requireUid();
  if (!uid) return 0;  

  const snap = await getDocs(query(workoutsCol(uid), orderBy("date", "desc")));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  if (list.length === 0) return 0;

  const today = new Date();
  let streak = 0;

  for (let i = 0; i < list.length; i++) {
    const wd = normalizeDate(list[i].date);
    const diff = Math.floor((today.getTime() - wd.getTime()) / (1000 * 60 * 60 * 24));

    if (diff === streak) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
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
