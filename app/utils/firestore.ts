import { db, getFirebaseAuth } from "@/firebase/firebase";
import {
  collection,
  doc,
  serverTimestamp,
  getDocs,
  type QuerySnapshot
} from "firebase/firestore";

export function requireUid(): string | null {
  const auth = typeof window === "undefined" ? null : getFirebaseAuth();
  return auth?.currentUser?.uid ?? null;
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

// shared functions by all other database functions
