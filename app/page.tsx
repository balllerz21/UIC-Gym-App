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


