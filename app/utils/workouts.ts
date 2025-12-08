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

export const normalizeDate = (value: any): Date | null => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();  
  if (value instanceof Date) return value;                      
  if (typeof value === "string") return new Date(value + "T00:00:00"); 
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};




export async function getWorkoutById(id: string) {
  const uid = requireUid();
  if (!uid) return [];
  const ref = docRef(`users/${uid}/workouts/${id}`);
  const snap = await getDoc(ref);
  return { id: snap.id, ...snap.data() };
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13,
};

function replaceNumberWords(str: string) {
  return str.replace(
    /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen)\b/gi,
    m => NUMBER_WORDS[m.toLowerCase()].toString()
  );
}

function cleanExerciseName(name: string): string {
  if (!name) return "";
  return name
    .replace(/\b(then|and|uh|of|in|at|for|the|all|all in|each hand|hand)\b/gi, "")
    .replace(/[.,;:]+/g, " ")
    .replace(/\b\d+\b/g, "")
    .replace(/\b(sets?|reps?)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w+/g, w => w[0].toUpperCase() + w.slice(1));
}

function extractWorkoutDuration(text: string) {
  const match = text.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
  if (!match) return null;

  let amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  if (unit.startsWith("h")) amount *= 60;
  return amount;
}

export function parseExerciseString(str: string) {
  str = replaceNumberWords(str).trim();

  const setsMatch = str.match(/(\d+)\s*(?:sets?|x)/i);
  const repsMatch = str.match(/(\d+)\s*(?:reps?|x)/i);
  const weightMatch = str.match(/(\d+)\s*(kg|kilograms?|lbs?|pounds?)/i);

  const weight = weightMatch ? Number(weightMatch[1]) : null;
  const unit = weightMatch
    ? weightMatch[2].startsWith("kg")
      ? "kg"
      : "lbs"
    : null;

  let name = str
    .replace(setsMatch?.[0] ?? "", "")
    .replace(repsMatch?.[0] ?? "", "")
    .replace(weightMatch?.[0] ?? "", "");

  name = cleanExerciseName(name);

  return {
    raw: str,
    name,
    sets: setsMatch ? Number(setsMatch[1]) : null,
    reps: repsMatch ? Number(repsMatch[1]) : null,
    weight,
    unit,
    perHand: /each hand/i.test(str),
  };
}

export function extractExercises(transcription: string) {
  if (!transcription) return { exercises: [], duration: null };

  let text = transcription.toLowerCase().replace(/\*/g, " ");

  text = text
    .replace(/\bi did\b|\bi do\b|\bi was doing\b/gi, " ")
    .replace(/then\b|and then\b|followed by\b|after that\b|next\b|also did\b/gi, " | ")
    .replace(/,\s*,/g, " | ")
    .replace(/\s+/g, " ")
    .trim();

  const duration = extractWorkoutDuration(text);

  text = text.replace(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/gi, "");

  const chunks = text.split("|");

  const exercises = chunks
    .map(c => c.trim())
    .filter(c => c.length > 3)
    .map(parseExerciseString);

  return { exercises, duration };
}

function workoutsCol(uid: string) {
  return col(`users/${uid}/workouts`);
}

export async function fetchWorkouts() {
  const uid = requireUid();
  if (!uid) return [];

  const snap = await getDocs(query(workoutsCol(uid), orderBy("createdAt", "desc")));
  const list = safeDocsMap(snap);

  return list.map(w => {
    const d = normalizeDate((w as any).date) ?? new Date(0);
    return {
      ...(w as any),
      date: d,
    } as WorkoutDoc;
  });
}

export async function addWorkout(w: Record<string, any>) {
  const uid = requireUid();
  if (!uid) return { ok: false, message: "User not logged in" };

  if (!w.date) return { ok: false, message: "Workout must include date. Please log workout again." };
  if (!w.duration) return { ok: false, message: "Workout must include duration. Please log workout again." };
  if (!w.exercises?.length)
    return { ok: false, message: "Error: Logging workout failed. Please log workout again." };

  try {
    const ref = await addDoc(workoutsCol(uid), {
      ...w,
      createdAt: timestamp(),
    });

    return { ok: true, id: ref.id, message: "Workout saved successfully" };
  } catch (err: any) {
    return { ok: false, message: err?.message ?? "Failed to save workout" };
  }
}

export async function getMostRecentWorkout() {
  const uid = requireUid();
  if (!uid) return null;

  const snap = await getDocs(query(workoutsCol(uid), orderBy("createdAt", "desc")));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  if (!list.length) return null;

  return {
    ...list[0],
    date: normalizeDate(list[0].date),
  };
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
  now.setHours(0, 0, 0, 0);

  const cutoff = new Date(now.getTime() - 7 * 86400000);

  const snap = await getDocs(workoutsCol(uid));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  return list.filter(w => {
    const d = normalizeDate(w.date);
    return d && d >= cutoff;
  }).length;
}


export async function getWeeklySummary() {
  const uid = requireUid();
  if (!uid) return [];

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const cutoff = new Date(now.getTime() - 7 * 86400000);

  const snap = await getDocs(workoutsCol(uid));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  const mapped = list.map(w => ({
    ...w,
    dateObj: normalizeDate(w.date),
  })) as Array<WorkoutDoc & { dateObj: Date | null }>;

  const filtered = mapped.filter(w => w.dateObj && w.dateObj >= cutoff);

  filtered.sort((a, b) => {
    const at = a.createdAt?.seconds ?? 0;
    const bt = b.createdAt?.seconds ?? 0;
    return bt - at;
  });

  return filtered.map(w => ({
    id: w.id,
    date: w.dateObj!,
    duration: w.duration ?? "--",
    name: w.exercises?.[0]?.name ?? "Workout",
    exercises: w.exercises ?? [],
  }));
}


export async function getWorkoutStreak() {
  const uid = requireUid();
  if (!uid) return 0;

  const snap = await getDocs(query(workoutsCol(uid), orderBy("date", "desc")));
  const list = safeDocsMap(snap) as WorkoutDoc[];

  if (!list.length) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;

  for (let i = 0; i < list.length; i++) {
    const wd = normalizeDate(list[i].date);
    if (!wd) continue;

    wd.setHours(0, 0, 0, 0);

    const diff = Math.floor((today.getTime() - wd.getTime()) / 86400000);

    if (diff === streak) streak++;
    else break;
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
