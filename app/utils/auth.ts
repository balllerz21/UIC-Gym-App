import { getAuth, type Auth } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  linkWithCredential,
  EmailAuthProvider,
  type User
} from "firebase/auth";

// new helper due to vercel errors
function getAuthOrNull() {
  return typeof window === "undefined" ? null : getFirebaseAuth();
}

function getAuthOrThrow() {
  const auth = getAuthOrNull();
  if (!auth) {
    throw new Error("Firebase Auth not available (SSR/build)");
  }
  return auth;
}

export function onAuthChanged(cb: (user: User | null) => void) {
  const auth = getAuthOrNull();
  if (!auth) return () => {}; // SSR-safe 
  return onAuthStateChanged(auth, cb);
}


export function waitForAuthReady(): Promise<User | null> {
  return new Promise(resolve => {
    const auth = getAuthOrNull();
    if (!auth) {
      resolve(null);
      return;
    }

    const unsub = onAuthStateChanged(auth, user => {
      unsub();
      resolve(user);
    });
  });
}


export async function signInWithGoogle() {
  const auth = getAuthOrThrow();

  const provider = new GoogleAuthProvider();
  provider.addScope("email");
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    const result = await signInWithPopup(auth, provider);

    const email =
      (result as any)?._tokenResponse?.email ||
      result.user?.email ||
      result.user?.providerData?.[0]?.email;

    if (!email) {
      await auth.signOut();
      return { ok: false, message: "Unable to retrieve email." };
    }

    const allowed =
      email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

    if (!allowed) {
      await auth.signOut();
      return { ok: false, message: "Only UIC emails are allowed." };
    }

    return { ok: true, email, user: result.user };
  } catch (err: any) {
    let msg = "Google login failed.";

    if (err?.code === "auth/popup-closed-by-user") {
      msg = "The Google sign-in popup was closed.";
    }
    if (err?.code === "auth/cancelled-popup-request") {
      msg = "Another login attempt is already in progress.";
    }

    return { ok: false, message: msg };
  }
}


// legacy log in options

// export async function signUp(email: string, password: string) {
//   const allowed =
//     email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

//   if (!allowed) {
//     throw new Error("You must use a UIC email address to register.");
//   }
//   const methods = await fetchSignInMethodsForEmail(auth, email);
//   if (methods.includes("google.com"))
//   {
//     throw Error("Google account exists. Please use Google sign in.")
//   }
//   if (methods.includes("password"))
//   {
//     throw Error("Account with password exists. Please log in instead.")
//   }
//   const cred = await createUserWithEmailAndPassword(auth, email, password);
//   return cred.user;
// }


// export async function signIn(email: string, password: string) {
//   const allowed =
//     email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

//   if (!allowed) {
//     throw new Error("You must log in with a UIC email.");
//   }
//   const methods = await fetchSignInMethodsForEmail(auth, email);

//   // Account exists but only has Google provider
//   if (methods.length > 0 && !methods.includes("password")) {
//     return {
//       googleOnly: true,
//       email,
//       user: null
//     };
//   }

//   const cred = await signInWithEmailAndPassword(auth, email, password);

//   return {
//     googleOnly: false,
//     email,
//     user: cred.user
//   };
// }


export async function signOut() {
  const auth = getAuthOrNull();
  if (!auth || !auth.currentUser) return;

  await fbSignOut(auth);
  auth.updateCurrentUser(null);
}



export function requireUid(): string | null {
  const auth = getAuthOrNull();
  return auth?.currentUser?.uid ?? null;
}

