'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Settings, Bell, Shield, Palette } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useId } from "react";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { updateProfile } from "firebase/auth";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function SettingsPage() {
  const router = useRouter();
  const nameId = useId();
  const emailId = useId();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState({
    email: true,
    workoutReminders: true,
    achievements: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthChanged((firebaseUser: FirebaseUser | null) => {
      if (!firebaseUser) {
        router.replace('/');
        return;
      }

      setUser(firebaseUser);
      setFullName(firebaseUser.displayName || "");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleSave = async () => {
    if(!user) return;

    try {
      await updateProfile(user, {
        displayName: fullName,
      });

      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Failed to save settings. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/dashboard')}
              className="hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: '#D50032' }} />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <Settings className="w-6 h-6 text-white" />
              </div>
              <h1 style={{ color: '#D50032' }}>Settings</h1>
            </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-8">
        <Card className="p-8 shadow-md">
          {/* Account Settings */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6" style={{ color: '#0033A0' }} />
              <h2 className="text-xl font-semibold" style={{ color: '#0033A0' }}>Account Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={emailId}>Email</Label>
                <Input
                  id={emailId}
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500">Email cannot be changed</p>

                <Label htmlFor={nameId}>Full Name</Label>
                <Input
                  id={nameId}
                  type="text"
                  className="h-11 rounded-lg border-gray-300"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Notification Settings */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-6 h-6" style={{ color: '#0033A0' }} />
              <h2 className="text-xl font-semibold" style={{ color: '#0033A0' }}>Notifications</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive email updates about your account</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                  className="w-5 h-5 rounded"
                  style={{ accentColor: '#D50032' }}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Workout Reminders</p>
                  <p className="text-sm text-gray-600">Get reminders for scheduled workouts</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.workoutReminders}
                  onChange={(e) => setNotifications({ ...notifications, workoutReminders: e.target.checked })}
                  className="w-5 h-5 rounded"
                  style={{ accentColor: '#D50032' }}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Achievement Notifications</p>
                  <p className="text-sm text-gray-600">Get notified when you reach milestones</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.achievements}
                  onChange={(e) => setNotifications({ ...notifications, achievements: e.target.checked })}
                  className="w-5 h-5 rounded"
                  style={{ accentColor: '#D50032' }}
                />
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Appearance Settings */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Palette className="w-6 h-6" style={{ color: '#0033A0' }} />
              <h2 className="text-xl font-semibold" style={{ color: '#0033A0' }}>Appearance</h2>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-medium mb-2">Theme</p>
                <p className="text-sm text-gray-600">Currently using UIC theme (Red & Blue)</p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-4">
            <Button
              onClick={handleSave}
              className="flex-1"
              style={{ backgroundColor: '#D50032' }}
            >
              Save Changes
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="flex-1"
              style={{ borderColor: '#0033A0', color: '#0033A0' }}
            >
              Cancel
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
