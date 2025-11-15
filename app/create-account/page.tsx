// 'use client';

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card } from "@/components/ui/card";
// import { Dumbbell } from "lucide-react";
// import { useRouter } from "next/navigation";
// import { useId } from "react";

// export default function CreateAccountPage() {
//   const router = useRouter();
//   const emailId = useId();
//   const passwordId = useId();
//   const confirmPasswordId = useId();
//   const nameId = useId();

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     // TODO: Implement account creation logic
//     router.push('/dashboard');
//   };

//   const handleBackToLogin = () => {
//     router.push('/');
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
//       <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
//         <div className="flex flex-col items-center mb-8">
//           <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#D50032' }}>
//             <Dumbbell className="w-8 h-8 text-white" />
//           </div>
//           <h1 className="text-center" style={{ color: '#D50032' }}>Create Account</h1>
//           <p className="text-gray-600 text-center mt-2">Join UIC Gym Tracker</p>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div className="space-y-2">
//             <Label htmlFor={nameId}>Full Name</Label>
//             <Input
//               id={nameId}
//               type="text"
//               placeholder="John Doe"
//               className="h-11 rounded-lg border-gray-300"
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={emailId}>Email</Label>
//             <Input
//               id={emailId}
//               type="email"
//               placeholder="student@uic.edu"
//               className="h-11 rounded-lg border-gray-300"
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={passwordId}>Password</Label>
//             <Input
//               id={passwordId}
//               type="password"
//               placeholder="••••••••"
//               className="h-11 rounded-lg border-gray-300"
//               required
//               minLength={8}
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor={confirmPasswordId}>Confirm Password</Label>
//             <Input
//               id={confirmPasswordId}
//               type="password"
//               placeholder="••••••••"
//               className="h-11 rounded-lg border-gray-300"
//               required
//               minLength={8}
//             />
//           </div>

//           <Button
//             type="submit"
//             className="w-full h-11 rounded-lg text-white transition-all hover:opacity-90"
//             style={{ backgroundColor: '#D50032' }}
//           >
//             Create Account
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             onClick={handleBackToLogin}
//             className="w-full h-11 rounded-lg transition-all hover:bg-gray-50"
//             style={{ borderColor: '#0033A0', color: '#0033A0' }}
//           >
//             Back to Login
//           </Button>
//         </form>

//         <div className="mt-6 text-center">
//           <p className="text-sm text-gray-600">
//             By creating an account, you agree to our{' '}
//             <a href="#" className="hover:underline" style={{ color: '#0033A0' }}>
//               Terms of Service
//             </a>{' '}
//             and{' '}
//             <a href="#" className="hover:underline" style={{ color: '#0033A0' }}>
//               Privacy Policy
//             </a>
//           </p>
//         </div>
//       </Card>
//     </div>
//   );
// }
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { signUp } from "@/app/utils/auth";

export default function CreateAccountPage() {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();
  const nameId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    try {
      await signUp(email, password); 
      router.push("/dashboard");     
    } catch (err) {
      setErrorMsg("Sorry, could not create your account.");
    }
  };

  const handleBackToLogin = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: '#D50032' }}
          >
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-center" style={{ color: '#D50032' }}>Create Account</h1>
          <p className="text-gray-600 text-center mt-2">Join UIC Gym Tracker</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={nameId}>Full Name</Label>
            <Input
              id={nameId}
              type="text"
              placeholder="John Doe"
              className="h-11 rounded-lg border-gray-300"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={emailId}>Email</Label>
            <Input
              id={emailId}
              type="email"
              placeholder="student@uic.edu"
              className="h-11 rounded-lg border-gray-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={passwordId}>Password</Label>
            <Input
              id={passwordId}
              type="password"
              placeholder="••••••••"
              className="h-11 rounded-lg border-gray-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={confirmPasswordId}>Confirm Password</Label>
            <Input
              id={confirmPasswordId}
              type="password"
              placeholder="••••••••"
              className="h-11 rounded-lg border-gray-300"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {errorMsg && (
            <p className="text-red-600 text-center text-sm">{errorMsg}</p>
          )}

          <Button
            type="submit"
            className="w-full h-11 rounded-lg text-white transition-all hover:opacity-90"
            style={{ backgroundColor: '#D50032' }}
          >
            Create Account
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleBackToLogin}
            className="w-full h-11 rounded-lg transition-all hover:bg-gray-50"
            style={{ borderColor: '#0033A0', color: '#0033A0' }}
          >
            Back to Login
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            By creating an account, you agree to our{" "}
            <a href="#" className="hover:underline" style={{ color: "#0033A0" }}>
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="hover:underline" style={{ color: "#0033A0" }}>
              Privacy Policy
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
}


