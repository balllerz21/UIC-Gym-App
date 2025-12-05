// import { db } from "@/firebase/firebase";
// import { doc, getDoc, setDoc } from "firebase/firestore";

// export async function saveUserProfile(uid: string, email: string) {
//   const ref = doc(db, "users", uid);
//   await setDoc(
//     ref,
//     {
//       email,
//       createdAt: new Date(),
//     },
//     { merge: true }
//   );
// }

// export async function getUserProfile(uid: string) {
//   const ref = doc(db, "users", uid);
//   const snap = await getDoc(ref);
//   return snap.exists() ? snap.data() : null;
// }

// export async function saveUserSettings(uid: string, settings: {
//   notifications?: {
//     email?: boolean;
//     workoutReminders?: boolean;
//     achievements?: boolean;
//   };
//   updatedAt?: Date;
// }) {
//   const ref = doc(db, "users", uid);
//   await setDoc(
//     ref,
//     {
//       settings: {
//         notifications: settings.notifications || {},
//         updatedAt: new Date(),
//       },
//     },
//     { merge: true }
//   );
// }

// export async function getUserSettings(uid: string) {
//   const ref = doc(db, "users", uid);
//   const snap = await getDoc(ref);
//   const data = snap.exists() ? snap.data() : null;
//   return data?.settings?.notifications || null;
// }
import { db } from "@/firebase/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

// Save basic profile
export async function saveUserProfile(uid: string, email: string) {
  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    {
      email,
      createdAt: new Date(),
    },
    { merge: true }
  );
}

// Get basic profile
export async function getUserProfile(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

// Save settings (name + notifications)
export async function saveUserSettings(uid: string, settings: {
  name?: string;
  notifications?: {
    email?: boolean;
    workoutReminders?: boolean;
    achievements?: boolean;
  };
}) {
  const ref = doc(db, "users", uid);

  await setDoc(
    ref,
    {
      settings: {
        name: settings.name ?? null,
        notifications: settings.notifications ?? {},
        updatedAt: new Date(),
      },
    },
    { merge: true }
  );
}

// Get *all* settings, not just notifications
export async function getUserSettings(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) return null;

  return snap.data().settings || null;
}
