// "use client";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card } from "@/components/ui/card";
// import { Dumbbell } from "lucide-react";

// import { useRouter } from "next/navigation";
// import { useId, useState } from "react";

// import { signUp, signInWithGoogle } from "@/app/utils/auth";
// import { auth } from "@/firebase/firebase";

// export default function CreateAccountPage() {
//   const router = useRouter();

//   const emailId = useId();
//   const passwordId = useId();a
//   const confirmPasswordId = useId();
//   const nameId = useId();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [fullName, setFullName] = useState("");
//   const [errorMsg, setErrorMsg] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setErrorMsg("");

//     if (password !== confirmPassword) {
//       setErrorMsg("Passwords do not match.");
//       return;
//     }

//     try {
//       setLoading(true);
//       await signUp(email, password);
//       router.push("/dashboard");
//     } catch (err: any) {
//       if (err.code === "auth/email-already-in-use") {
//         setErrorMsg("This email is already in use.");
//       } else if (err.code === "auth/invalid-email") {
//         setErrorMsg("Please enter a valid UIC email.");
//       } else if (err.code === "auth/weak-password") {
//         setErrorMsg("Your password must be at least 8 characters.");
//       } else {
//         setErrorMsg("Sorry, account creation failed.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };


//   const handleGoogleSignup = async () => {
//     try {
//       setErrorMsg("");
//       setLoading(true);

//       const result = await signInWithGoogle(); // popup function

//       if (!result || !result.user) {
//         setErrorMsg("Google signup failed.");
//         return;
//       }

//       const user = result.user;
//       const email =
//         result.email ||
//         user.email ||
//         user.providerData?.[0]?.email ||
//         "";

//       // Enforce UIC emails
//       if (
//         !email.endsWith("@uic.edu") &&
//         !email.endsWith("@uicmail.uic.edu")
//       ) {
//         await auth.signOut();
//         setErrorMsg("Only UIC emails allowed.");
//         return;
//       }

//       // SUCCESS → go to dashboard
//       router.push("/dashboard");
//     } catch (err) {
//       console.error(err);
//       setErrorMsg("Google signup failed.");
//     } finally {
//       setLoading(false);
//     }
//   };


//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
//       <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">

//         {/* HEADER */}
//         <div className="flex flex-col items-center mb-8">
//           <div
//             className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
//             style={{ backgroundColor: "#D50032" }}
//           >
//             <Dumbbell className="w-8 h-8 text-white" />
//           </div>

//           <h1 className="text-center text-xl font-bold" style={{ color: "#D50032" }}>
//             Create Account
//           </h1>
//           <p className="text-gray-600 text-center mt-2">Join UIC Gym Tracker</p>
//         </div>

//         {/* FORM */}
//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div className="space-y-2">
//             <Label htmlFor={nameId}>Full Name</Label>
//             <Input
//               id={nameId}
//               type="text"
//               placeholder="Your Name"
//               className="h-11"
//               value={fullName}
//               onChange={(e) => setFullName(e.target.value)}
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={emailId}>Email</Label>
//             <Input
//               id={emailId}
//               type="email"
//               placeholder="yourname@uic.edu"
//               className="h-11"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={passwordId}>Password</Label>
//             <Input
//               id={passwordId}
//               type="password"
//               placeholder="Min. 8 characters"
//               className="h-11"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//               minLength={8}
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={confirmPasswordId}>Confirm Password</Label>
//             <Input
//               id={confirmPasswordId}
//               type="password"
//               placeholder="Re-type your password"
//               className="h-11"
//               value={confirmPassword}
//               onChange={(e) => setConfirmPassword(e.target.value)}
//               required
//               minLength={8}
//             />
//           </div>

//           {errorMsg && (
//             <p className="text-red-600 text-center text-sm">{errorMsg}</p>
//           )}

//           {/* SUBMIT ACCOUNT */}
//           <Button
//             type="submit"
//             disabled={loading}
//             className="w-full h-11 text-white rounded-lg"
//             style={{ backgroundColor: "#D50032" }}
//           >
//             {loading ? "Creating..." : "Create Account"}
//           </Button>

//           {/* BACK */}
//           <Button
//             type="button"
//             variant="outline"
//             onClick={() => router.push("/")}
//             className="w-full h-11 rounded-lg"
//             style={{ borderColor: "#0033A0", color: "#0033A0" }}
//           >
//             Back to Login
//           </Button>
//         </form>

//         {/* GOOGLE SIGN UP */}
//         <div className="mt-6">
//           <div className="flex items-center my-4">
//             <div className="flex-grow border-t border-gray-300" />
//             <span className="mx-2 text-gray-500 text-sm">OR</span>
//             <div className="flex-grow border-t border-gray-300" />
//           </div>

//           <Button
//             type="button"
//             onClick={handleGoogleSignup}
//             disabled={loading}
//             className="w-full h-11 bg-white border border-gray-300 text-gray-800 flex items-center justify-center gap-3 hover:bg-gray-50"
//           >
//             <img
//               src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
//               alt="Google"
//               className="w-5 h-5"
//             />
//             Sign up with UIC Google
//           </Button>
//         </div>
//       </Card>
//     </div>
//   );
// }
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";

import { signInWithGoogle } from "@/app/utils/auth";
import { auth } from "@/firebase/firebase";
import { updateProfile } from "firebase/auth";

export default function CreateAccountPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // After Google popup:
  const [confirmMode, setConfirmMode] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [googleUser, setGoogleUser] = useState<any>(null);

  // -------------------------------
  // STEP 1 → Press Google button
  // -------------------------------
  async function handleGoogleSignup() {
    setLoading(true);
    setError("");

    const res = await signInWithGoogle();
    setLoading(false);

    if (!res.ok) {
      setError(res.message || "Google Account log in fail.");
      return;
    }

    // Move to confirmation UI
    const gUser = res.user || null;

    setGoogleUser(gUser);
    setEmail(res.email);
    setFullName(gUser!.displayName ?? "");
    setConfirmMode(true);
  }

  // -------------------------------
  // STEP 2 → Confirm + finalize
  // -------------------------------
  async function handleConfirm() {
    setLoading(true);
    setError("");
  
    try {
      const user = auth.currentUser;
  
      if (!user) {
        setError("You are not signed in. Please try again.");
        return;
      }
  
      await updateProfile(user, { displayName: fullName });
  
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Account creation failed.");
    } finally {
      setLoading(false);
    }
  }
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">

        {/* HEADER */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: "#D50032" }}
          >
            <Dumbbell className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-center text-xl font-bold" style={{ color: "#D50032" }}>
            Create Account
          </h1>
          <p className="text-gray-600 text-center mt-2">Join UIC Gym Tracker</p>
        </div>

        {/* CONFIRMATION UI */}
        {confirmMode ? (
          <div className="space-y-5">
            <div>
              <Label>UIC Email</Label>
              <Input value={email} disabled className="h-11 bg-gray-100" />
            </div>

            <div>
              <Label>Full Name</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11"
              />
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <Button
              className="w-full h-11 text-white"
              disabled={loading}
              onClick={handleConfirm}
              style={{ backgroundColor: "#D50032" }}
            >
              {loading ? "Creating…" : "Confirm & Create Account"}
            </Button>

            <Button
              variant="outline"
              className="w-full h-11"
              onClick={() => setConfirmMode(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <>
            {error && <p className="text-red-600 text-center text-sm">{error}</p>}

            {/* GOOGLE SIGN UP BUTTON */}
            <Button
              type="button"
              onClick={handleGoogleSignup}
              disabled={loading}
              className="w-full h-11 bg-white border border-gray-300 text-gray-800 flex items-center justify-center gap-3 hover:bg-gray-50"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5"
              />
              Sign up with UIC Google
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full h-11 mt-4"
              style={{ borderColor: "#0033A0", color: "#0033A0" }}
            >
              Back to Login
            </Button>
          </>
        )}

      </Card>
    </div>
  );
}
