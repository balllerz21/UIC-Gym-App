"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";

import { signIn, signInWithGoogle } from "@/app/utils/auth";

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn(email, password);

      if (result.googleOnly) {
        setError("This account uses Google Sign-In. Please log in with Google.");
        return;
      }

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }


  async function handleGoogleLogin() {
    setError("");
    setLoading(true);

    const res = await signInWithGoogle(); // SILENT version

    if (!res.ok) {
      setError(res.message ?? "Google login failed.");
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
            style={{ backgroundColor: '#D50032' }}
          >
            <Dumbbell className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-center" style={{ color: "#D50032" }}>
            UIC Gym Tracker
          </h1>
          <p className="text-gray-600 text-center mt-2">
            Track your fitness journey
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="Please sign in with your UIC email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Please enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          {/* LOGIN BUTTON */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 text-white"
            style={{ backgroundColor: "#D50032" }}
          >
            {loading ? "Logging in…" : "Log In"}
          </Button>

          {/* CREATE ACCOUNT */}
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/create-account")}
            className="w-full h-11"
            style={{ borderColor: "#0033A0", color: "#0033A0" }}
          >
            Create Account
          </Button>

          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-gray-300" />
            <span className="mx-2 text-gray-500 text-sm">OR</span>
            <div className="flex-grow border-t border-gray-300" />
          </div>

          {/* GOOGLE BUTTON */}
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
            Sign in with UIC Google
          </Button>
        </form>
      </Card>
    </div>
  );
}
