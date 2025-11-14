'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";

export default function Home() {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push('/forgot-password');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#D50032' }}>
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-center" style={{ color: '#D50032' }}>UIC Gym Tracker</h1>
          <p className="text-gray-600 text-center mt-2">Track your fitness journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={emailId}>Email</Label>
            <Input
              id={emailId}
              type="email"
              placeholder="student@uic.edu"
              className="h-11 rounded-lg border-gray-300"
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
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full h-11 rounded-lg text-white transition-all hover:opacity-90"
            style={{ backgroundColor: '#D50032' }}
          >
            Log In
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/create-account')}
            className="w-full h-11 rounded-lg transition-all hover:bg-blue-50 hover:border-blue-600 hover:text-blue-700 hover:shadow-md transform hover:scale-[1.02]"
            style={{ borderColor: '#0033A0', color: '#0033A0' }}
          >
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm hover:underline"
            style={{ color: '#0033A0' }}
          >
            Forgot password?
          </button>
        </div>
      </Card>
    </div>
  );
}
