import { db } from "@/firebase/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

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

export async function getUserProfile(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}
