import { auth, db } from "@/firebase/firebase";
import {
  collection,
  doc,
  serverTimestamp,
  getDocs,
  type QuerySnapshot
} from "firebase/firestore";

export function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not signed in");
  return uid;
}

export function col(path: string) {
  return collection(db, path);
}

export function docRef(path: string) {
  return doc(db, path);
}

export function timestamp() {
  return serverTimestamp();
}

export function safeDocsMap(snap: QuerySnapshot) {
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}
