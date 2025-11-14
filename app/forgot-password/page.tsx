'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dumbbell, ArrowLeft, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const emailId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement password reset logic
    alert('Password reset link has been sent to your email!');
    router.push('/');
  };

  const handleBackToLogin = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-blue-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-2 border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#D50032' }}>
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-center" style={{ color: '#D50032' }}>Forgot Password?</h1>
          <p className="text-gray-600 text-center mt-2">
            Enter your email address and we'll send you a link to reset your password.
          </p>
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

          <Button
            type="submit"
            className="w-full h-11 rounded-lg text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
            style={{ backgroundColor: '#D50032' }}
          >
            <Mail className="w-4 h-4" />
            Send Reset Link
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleBackToLogin}
            className="w-full h-11 rounded-lg transition-all hover:bg-gray-50 flex items-center justify-center gap-2"
            style={{ borderColor: '#0033A0', color: '#0033A0' }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Remember your password?{' '}
            <button
              type="button"
              onClick={handleBackToLogin}
              className="hover:underline font-medium"
              style={{ color: '#0033A0' }}
            >
              Sign in
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
}

