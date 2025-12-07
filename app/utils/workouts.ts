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
export function extractExercises(transcription: string) {
  if (!transcription) return [];

  // Clean Google STT noise
  let text = transcription
    .toLowerCase()
    .replace(/\*/g, " ")
    .replace(/utes/gi, "minutes")
    .replace(/\si did|\si do|\sthen|\sand|\sfor|\sat/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  return [parseExerciseString(text)];
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
};

function replaceNumberWords(str: string) {
  return str.replace(
    /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi,
    (match) => NUMBER_WORDS[match.toLowerCase()].toString()
  );
}

// parses
export function parseExerciseString(str: string) {
  str = replaceNumberWords(str); 
  str = str.trim();

  const setsMatch = str.match(/(\d+)\s*sets?/i);
  const repsMatch = str.match(/(\d+)\s*reps?/i);
  const weightMatch = str.match(/(\d+)\s*(kg|kilograms?|lbs?|pounds?)/i);
  const durationMatch = str.match(/(\d+)\s*(min|mins|minutes|sec|secs|seconds|hr|hrs|hour|hours)/i);

  let weight = weightMatch ? parseInt(weightMatch[1]) : null;
  let unit = weightMatch ? (weightMatch[2].toLowerCase().startsWith("kg") ? "kg" : "lbs") : null;

  let duration = durationMatch ? parseInt(durationMatch[1]) : null;
  let durationUnit = durationMatch
    ? durationMatch[2].toLowerCase().startsWith("min")
      ? "minutes"
      : durationMatch[2].toLowerCase().startsWith("sec")
      ? "seconds"
      : "hours"
    : null;

  let name = str
    .replace(setsMatch?.[0] ?? "", "")
    .replace(repsMatch?.[0] ?? "", "")
    .replace(weightMatch?.[0] ?? "", "")
    .replace(durationMatch?.[0] ?? "", "")
    .replace(/\b(for|and|then|at|minutes?|mins?|sec|secs?|seconds?|utes|of|the|at|,|.|;|:)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  // Capitalize name
  name = name
    .split(" ")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    raw: str,
    name,
    sets: setsMatch ? parseInt(setsMatch[1]) : null,
    reps: repsMatch ? parseInt(repsMatch[1]) : null,
    weight,
    unit,
    duration,
    durationUnit,
    perHand: /each hand/i.test(str)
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

  w.exercises = w.exercises.map((ex:any) => ({
    raw: ex.raw,
    name: ex.name,
    sets: ex.sets,
    reps: ex.reps,
    weight: ex.weight,
    unit: ex.unit,
    duration: ex.duration,
    durationUnit: ex.durationUnit,
    perHand: ex.perHand,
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
