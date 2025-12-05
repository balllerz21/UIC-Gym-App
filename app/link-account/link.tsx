'use client';

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmailAuthProvider, linkWithCredential, onAuthStateChanged } from "firebase/auth";
import { auth } from "@/firebase/firebase";

export default function LinkAccount() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get("email")!;

  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [user, setUser] = useState<null | any>(undefined); 

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u); 
    });
    return () => unsub();
  }, []);

  async function handleLink() {
    try {
      if (!auth.currentUser) {
        setErrorMsg("You must sign in with Google first.");
        return;
      }

      const cred = EmailAuthProvider.credential(email, password);
      await linkWithCredential(auth.currentUser, cred);

      router.push("/dashboard");
    } catch (err: any) {
      if (err.code === "auth/wrong-password") {
        setErrorMsg("Incorrect password.");
      } else if (err.code === "auth/credential-already-in-use") {
        setErrorMsg("This email is already linked.");
      } else {
        setErrorMsg("Could not link accounts.");
      }
    }
  }

  if (user === undefined) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-red-600">
        You must sign in with Google first before linking your account.
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md p-6 bg-white shadow-lg rounded-lg">
        <h1 className="text-xl font-semibold mb-4">Link Your Account</h1>
        <p className="text-gray-600 mb-4">
          Enter the password for <strong>{email}</strong> to link your Google login and email/password login into one account.
        </p>

        <input
          type="password"
          placeholder="Enter password"
          className="border p-2 w-full rounded-md mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {errorMsg && <p className="text-red-600 text-sm mb-4">{errorMsg}</p>}

        <button
          onClick={handleLink}
          className="w-full bg-red-600 text-white p-2 rounded-md"
        >
          Link Accounts
        </button>
      </div>
    </div>
  );
}
