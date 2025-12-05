// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card } from "@/components/ui/card";
// import { Dumbbell } from "lucide-react";

// import { signIn, signInWithGoogle, linkGoogleToPasswordAccount } from "@/app/utils/auth";

// export default function Home() {
//   const router = useRouter();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   // For linking flow
//   const [linkMode, setLinkMode] = useState(false);
//   const [linkEmail, setLinkEmail] = useState("");
//   const [googleCred, setGoogleCred] = useState<any>(null);
//   const [linkPassword, setLinkPassword] = useState("");

//   // ------------------------------------------------------
//   // EMAIL LOGIN
//   // ------------------------------------------------------
//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     try {
//       const result = await signIn(email, password);

//       if (result.googleOnly) {
//         setError("This account uses Google Sign-In. Please use the Google button.");
//         return;
//       }

//       router.push("/dashboard");

//     } catch (err: any) {
//       setError(err.message || "Login failed.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ------------------------------------------------------
//   // GOOGLE LOGIN
//   // ------------------------------------------------------
//   async function handleGoogleLogin() {
//     setError("");
//     setLoading(true);

//     const res = await signInWithGoogle();

//     if (!res.ok) {
//       setError(res.message || "UIC accounts only. Please log in with a UIC email.");
//       setLoading(false);
//       return;
//     }

//     // If Google account exists but needs linking
//     if (res.needsLink) {
//       setLinkMode(true);
//       setLinkEmail(res.email);
//       setGoogleCred(res.googleCred);
//       setLoading(false);
//       return;
//     }
//     router.push("/dashboard");
//   }

//   // ------------------------------------------------------
//   // PERFORM LINKING
//   // ------------------------------------------------------
//   async function handleLinkAccounts() {
//     setError("");
//     setLoading(true);

//     try {
//       await linkGoogleToPasswordAccount(googleCred, linkEmail, linkPassword);
//       router.push("/dashboard");

//     } catch (err: any) {
//       setError("Incorrect password. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ------------------------------------------------------
//   // UI
//   // ------------------------------------------------------
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
//       <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">

//         {/* Header */}
//         <div className="flex flex-col items-center mb-8">
//           <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
//             style={{ backgroundColor: '#D50032' }}>
//             <Dumbbell className="w-8 h-8 text-white" />
//           </div>

//           <h1 className="text-center" style={{ color: "#D50032" }}>
//             UIC Gym Tracker
//           </h1>
//         </div>

//         {/* LINK MODE UI */}
//         {linkMode ? (
//           <div className="space-y-4">
//             <p className="text-sm text-gray-700">
//               This Google account already exists.  
//               Enter your password to link your old account with Google.
//             </p>

//             <Input
//               type="password"
//               placeholder="Enter your password"
//               value={linkPassword}
//               onChange={(e) => setLinkPassword(e.target.value)}
//             />

//             {error && <p className="text-red-600 text-sm">{error}</p>}

//             <Button className="w-full" disabled={loading} onClick={handleLinkAccounts}>
//               {loading ? "Linking…" : "Link Accounts"}
//             </Button>

//             <Button
//               variant="outline"
//               className="w-full"
//               onClick={() => setLinkMode(false)}
//             >
//               Cancel
//             </Button>
//           </div>
//         ) : (
//           <>
//             {/* LOGIN FORM */}
//             <form onSubmit={handleSubmit} className="space-y-5">
//               <div className="space-y-2">
//                 <Label>Email</Label>
//                 <Input
//                   type="email"
//                   placeholder="Please sign in with your UIC email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label>Password</Label>
//                 <Input
//                   type="password"
//                   placeholder="Please enter your password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />
//               </div>

//               {error && <p className="text-red-600 text-sm">{error}</p>}

//               <Button type="submit" disabled={loading} className="w-full h-11 text-white"
//                 style={{ backgroundColor: "#D50032" }}>
//                 {loading ? "Logging in…" : "Log In"}
//               </Button>

//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => router.push("/create-account")}
//                 className="w-full h-11"
//                 style={{ borderColor: "#0033A0", color: "#0033A0" }}
//               >
//                 Create Account
//               </Button>

//               {/* Divider */}
//               <div className="flex items-center my-4">
//                 <div className="flex-grow border-t border-gray-300" />
//                 <span className="mx-2 text-gray-500 text-sm">OR</span>
//                 <div className="flex-grow border-t border-gray-300" />
//               </div>

//               <Button
//                 type="button"
//                 onClick={handleGoogleLogin}
//                 disabled={loading}
//                 className="w-full h-11 bg-white border border-gray-300 text-gray-800 flex items-center justify-center gap-3 hover:bg-gray-50"
//               >
//                 <img
//                   src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
//                   alt="Google"
//                   className="w-5 h-5"
//                 />
//                 Sign in with UIC Google
//               </Button>
//             </form>
//           </>
//         )}
//       </Card>
//     </div>
//   );
// }
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";

import { signInWithGoogle } from "@/app/utils/auth";

export default function Home() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // GOOGLE ONLY LOGIN
  async function handleGoogleLogin() {
    setError("");
    setLoading(true);

    const res = await signInWithGoogle();

    if (!res.ok) {
      setError(res.message || "Google login failed.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">

        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: "#D50032" }}
          >
            <Dumbbell className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-center text-xl font-bold" style={{ color: "#D50032" }}>
            UIC Gym Tracker
          </h1>
          <p className="text-gray-600 text-center mt-2">
            Sign in with your UIC Google account
          </p>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-600 text-center text-sm mb-4">{error}</p>
        )}

        {/* GOOGLE LOGIN BUTTON */}
        <Button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full h-11 bg-white border border-gray-300 text-gray-800 flex items-center justify-center gap-3 hover:bg-gray-50"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="w-5 h-5"
          />
          {loading ? "Signing in…" : "Sign in with UIC Google"}
        </Button>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-gray-300" />
          <span className="mx-2 text-gray-500 text-sm">OR</span>
          <div className="flex-grow border-t border-gray-300" />
        </div>

        {/* CREATE ACCOUNT BUTTON */}
        <Button
          type="button"
          variant="outline"
          className="w-full h-11"
          style={{ borderColor: "#0033A0", color: "#0033A0" }}
          onClick={() => router.push("/create-account")}
        >
          Create Account
        </Button>

      </Card>
    </div>
  );
}


