'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, User, Mail, Calendar, Activity } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useId } from "react";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { getUserProfile } from "@/app/utils/users";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChanged(async (firebaseUser: FirebaseUser | null) => {
      if (!firebaseUser) {
        router.replace('/');
        return;
      }

      setUser(firebaseUser);
      
      try {
        const profile = await getUserProfile(firebaseUser.uid);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error loading user profile:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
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
                <User className="w-6 h-6 text-white" />
              </div>
              <h1 style={{ color: '#D50032' }}>My Profile</h1>
            </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-8">
        <Card className="p-8 shadow-md">
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#0033A0' }}>
              <User className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-semibold" style={{ color: '#D50032' }}>
              {userProfile?.fullName || user?.displayName || 'User'}
            </h2>
            <p className="text-gray-600 mt-1">{user?.email}</p>
          </div>

          <Separator className="my-6" />

          {/* Account Information */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#0033A0' }}>Account Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <Mail className="w-5 h-5" style={{ color: '#D50032' }} />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{user?.email || 'Not available'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5" style={{ color: '#D50032' }} />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Member Since</p>
                    <p className="font-medium">
                      {user?.metadata?.creationTime 
                        ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : 'Not available'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <Activity className="w-5 h-5" style={{ color: '#D50032' }} />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">User ID</p>
                    <p className="font-medium text-xs break-all">{user?.uid || 'Not available'}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: '#0033A0' }}>Actions</h3>
              <div className="flex gap-4">
                <Button
                  onClick={() => router.push('/settings')}
                  className="flex-1"
                  style={{ backgroundColor: '#0033A0', color: '#FFFFFF' }}
                >
                  Edit Settings
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push('/dashboard')}
                  className="flex-1"
                  style={{ borderColor: '#D50032', color: '#D50032' }}
                >
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}