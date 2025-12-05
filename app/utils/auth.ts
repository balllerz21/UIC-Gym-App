import { auth } from "@/firebase/firebase";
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

export function onAuthChanged(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle() {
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

    // UIC only
    const allowed =
      email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

    if (!allowed) {
      await auth.signOut();
      return { ok: false, message: "Only UIC emails are allowed." };
    }

    const methods = await fetchSignInMethodsForEmail(auth, email);
    const needsLink = methods.includes("password");

    return {
      ok: true,
      needsLink,
      email,
      user: result.user
    };

  } catch (err: any) {
    // Convert Firebase errors silently
    let msg = "Google login failed.";

    if (err?.code === "auth/popup-closed-by-user") {
      msg = "The Google sign-in popup was closed.";
    }
    if (err?.code === "auth/cancelled-popup-request") {
      msg = "Another login attempt is already in progress.";
    }

    return { ok: false, message: msg || ""};
  }
}



// ------------------------------------------------------
// EMAIL + PASSWORD SIGN-UP
// ------------------------------------------------------
export async function signUp(email: string, password: string) {
  const allowed =
    email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

  if (!allowed) {
    throw new Error("You must use a UIC email address to register.");
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ------------------------------------------------------
// EMAIL + PASSWORD LOGIN
// ------------------------------------------------------
export async function signIn(email: string, password: string) {
  const allowed =
    email.endsWith("@uic.edu") || email.endsWith("@uicmail.uic.edu");

  if (!allowed) {
    throw new Error("You must log in with a UIC email.");
  }

  const methods = await fetchSignInMethodsForEmail(auth, email);

  // Account exists but only has Google provider
  if (methods.length > 0 && !methods.includes("password")) {
    return {
      googleOnly: true,
      email,
      user: null
    };
  }

  const cred = await signInWithEmailAndPassword(auth, email, password);

  return {
    googleOnly: false,
    email,
    user: cred.user
  };
}

// ------------------------------------------------------
// LINK GOOGLE ACCOUNT TO EXISTING PASSWORD ACCOUNT
// ------------------------------------------------------
export async function linkGoogleToPasswordAccount(
  email: string,
  password: string
) {
  if (!auth.currentUser) {
    throw new Error("Not signed in with Google.");
  }

  const credential = EmailAuthProvider.credential(email, password);

  return await linkWithCredential(auth.currentUser, credential);
}

// ------------------------------------------------------
// SIGN OUT
// ------------------------------------------------------
export async function signOut() {
  if (!auth.currentUser) return;

  await fbSignOut(auth);

  // Clear any leftover state
  auth.updateCurrentUser(null);
}

// ------------------------------------------------------
// RETURN CURRENT UID OR NULL
// ------------------------------------------------------
export function requireUid(): string | null {
  return auth.currentUser?.uid ?? null;
}
