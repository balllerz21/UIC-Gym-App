'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Mic, MessageSquare, Calendar, Flame, Activity, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";

export default function DashboardPage() {
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const router = useRouter();

  // Protect route - redirect to login if not authenticated
  useEffect(() => {
    const unsubscribe = onAuthChanged((user: FirebaseUser | null) => {
      if (!user) {
        router.replace('/');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleNavigate = (page: string) => {
    router.push(`/${page}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: '#D50032' }}>UIC Gym Tracker</h1>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Action Buttons */}
          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: '#D50032' }}
            onClick={() => handleNavigate('log-workout')}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <Mic className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: '#D50032' }}>Speech-to-Text Workout Log</h3>
              <p className="text-gray-600">Record your workouts with voice commands</p>
            </div>
          </Card>

          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: '#0033A0' }}
            onClick={() => handleNavigate('ai-recommendations')}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: '#0033A0' }}>AI Workout Assistant</h3>
              <p className="text-gray-600">Get personalized training advice</p>
            </div>
          </Card>

          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: '#D50032' }}
            onClick={() => handleNavigate('calendar')}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: '#D50032' }}>Calendar & Events</h3>
              <p className="text-gray-600">Schedule and track your training</p>
            </div>
          </Card>
        </div>

        {/* Stats & Info Panel */}
        <Card className="p-6 shadow-md">
          <h2 className="mb-6" style={{ color: '#D50032' }}>Stats & Progress</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Streak Counter */}
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Current Streak</p>
                <p className="text-2xl" style={{ color: '#D50032' }}>7 Days</p>
              </div>
            </div>

            {/* Workouts This Week */}
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">This Week</p>
                <p className="text-2xl" style={{ color: '#0033A0' }}>4 Workouts</p>
              </div>
            </div>

            {/* Total Logged */}
            <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Total Logged</p>
                <p className="text-2xl text-gray-700">127 Workouts</p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Recent Workout Summary */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: '#0033A0' }}>Recent Workout</h3>
            <div className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-900">Upper Body - Push Day</p>
                <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>Completed</Badge>
              </div>
              <p className="text-gray-600 text-sm mb-2">November 13, 2025 • 65 minutes</p>
              <div className="space-y-1 text-sm text-gray-700">
                <p>• Bench Press: 4 sets × 8 reps @ 185 lbs</p>
                <p>• Incline Dumbbell Press: 3 sets × 10 reps @ 65 lbs</p>
                <p>• Shoulder Press: 3 sets × 12 reps @ 95 lbs</p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Reminders */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: '#0033A0' }}>Reminders</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <p className="text-gray-700">Leg day scheduled for tomorrow at 6:00 AM</p>
              </div>
              <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#0033A0' }}></div>
                <p className="text-gray-700">Don't forget post-workout protein shake</p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Weekly Summary */}
          <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <h3 style={{ color: '#0033A0' }}>Weekly Summary</h3>
              <ChevronDown className={`w-5 h-5 transition-transform ${weeklyOpen ? 'rotate-180' : ''}`} style={{ color: '#0033A0' }} />
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Monday - Push Day</span>
                  <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>60 min</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Wednesday - Pull Day</span>
                  <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>55 min</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Thursday - Legs</span>
                  <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>70 min</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Saturday - Upper Body</span>
                  <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>65 min</Badge>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </Card>
      </main>
    </div>
  );
}
