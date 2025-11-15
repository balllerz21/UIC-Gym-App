// 'use client';

// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card } from "@/components/ui/card";
// import { Dumbbell } from "lucide-react";
// import { useRouter } from "next/navigation";

// import { signIn } from "@/app/utils/auth";

// export default function Home() {
//   const router = useRouter();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError("");

//     try {
//       setLoading(true);
//       await signIn(email, password);
//       router.push("/dashboard");
//     } catch (e: any) {
//       setError(e.message || "Failed to log in");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
//       <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
//         <div className="flex flex-col items-center mb-8">
//           <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
//             style={{ backgroundColor: '#D50032' }}>
//             <Dumbbell className="w-8 h-8 text-white" />
//           </div>
//           <h1 className="text-center" style={{ color: '#D50032' }}>
//             UIC Gym Tracker
//           </h1>
//           <p className="text-gray-600 text-center mt-2">
//             Track your fitness journey
//           </p>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div className="space-y-2">
//             <Label>Email</Label>
//             <Input
//               type="email"
//               placeholder="student@uic.edu"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="h-11"
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label>Password</Label>
//             <Input
//               type="password"
//               placeholder="••••••••"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="h-11"
//               required
//             />
//           </div>

//           {error && (
//             <p className="text-red-600 text-sm">{error}</p>
//           )}

//           <Button
//             type="submit"
//             className="w-full h-11 text-white"
//             disabled={loading}
//             style={{ backgroundColor: '#D50032' }}
//           >
//             {loading ? "Logging in..." : "Log In"}
//           </Button>

//           <Button
//             type="button"
//             variant="outline"
//             onClick={() => router.push("/create-account")}
//             className="w-full h-11"
//             style={{ borderColor: '#0033A0', color: '#0033A0' }}
//           >
//             Create Account
//           </Button>
//         </form>
//       </Card>
//     </div>
//   );
// }
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";
import { useRouter } from "next/navigation";

import { signIn } from "@/app/utils/auth";

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
  
    try {
      await signIn(email, password);   
      router.push("/dashboard");
    } catch (err) {
      setError("Sorry, we couldn't log you in.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: '#D50032' }}>
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-center" style={{ color: '#D50032' }}>
            UIC Gym Tracker
          </h1>
          <p className="text-gray-600 text-center mt-2">
            Track your fitness journey
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="student@uic.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11"
              required
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full h-11 text-white"
            disabled={loading}
            style={{ backgroundColor: '#D50032' }}
          >
            {loading ? "Logging in..." : "Log In"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/create-account")}
            className="w-full h-11"
            style={{ borderColor: '#0033A0', color: '#0033A0' }}
          >
            Create Account
          </Button>
        </form>
      </Card>
    </div>
  );
}
