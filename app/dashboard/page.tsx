// 'use client';

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
// import { Mic, MessageSquare, Calendar, Flame, Activity, ChevronDown } from "lucide-react";
// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import ProfileDropdown from "@/components/ProfileDropdown";
// import { onAuthChanged } from "@/app/utils/auth";
// import type { User as FirebaseUser } from "firebase/auth";

// export default function DashboardPage() {
//   const [weeklyOpen, setWeeklyOpen] = useState(false);
//   const router = useRouter();

//   // Protect route - redirect to login if not authenticated
//   useEffect(() => {
//     const unsubscribe = onAuthChanged((user: FirebaseUser | null) => {
//       if (!user) {
//         router.replace('/');
//       }
//     });

//     return () => unsubscribe();
//   }, [router]);

//   const handleNavigate = (page: string) => {
//     router.push(`/${page}`);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
//         <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
//               <Activity className="w-6 h-6 text-white" />
//             </div>
//             <h1 style={{ color: '#D50032' }}>UIC Gym Tracker</h1>
//           </div>
//           <ProfileDropdown />
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="max-w-7xl mx-auto px-8 py-8">
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
//           {/* Action Buttons */}
//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: '#D50032' }}
//             onClick={() => handleNavigate('log-workout')}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
//                 <Mic className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: '#D50032' }}>Speech-to-Text Workout Log</h3>
//               <p className="text-gray-600">Record your workouts with voice commands</p>
//             </div>
//           </Card>

//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: '#0033A0' }}
//             onClick={() => handleNavigate('ai-recommendations')}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
//                 <MessageSquare className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: '#0033A0' }}>AI Workout Assistant</h3>
//               <p className="text-gray-600">Get personalized training advice</p>
//             </div>
//           </Card>

//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: '#D50032' }}
//             onClick={() => handleNavigate('calendar')}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
//                 <Calendar className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: '#D50032' }}>Calendar & Events</h3>
//               <p className="text-gray-600">Schedule and track your training</p>
//             </div>
//           </Card>
//         </div>

//         {/* Stats & Info Panel */}
//         <Card className="p-6 shadow-md">
//           <h2 className="mb-6" style={{ color: '#D50032' }}>Stats & Progress</h2>
          
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//             {/* Streak Counter */}
//             <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg">
//               <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
//                 <Flame className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">Current Streak</p>
//                 <p className="text-2xl" style={{ color: '#D50032' }}>7 Days</p>
//               </div>
//             </div>

//             {/* Workouts This Week */}
//             <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
//               <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
//                 <Activity className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">This Week</p>
//                 <p className="text-2xl" style={{ color: '#0033A0' }}>4 Workouts</p>
//               </div>
//             </div>

//             {/* Total Logged */}
//             <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg">
//               <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
//                 <Activity className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">Total Logged</p>
//                 <p className="text-2xl text-gray-700">127 Workouts</p>
//               </div>
//             </div>
//           </div>

//           <Separator className="my-6" />

//           {/* Recent Workout Summary */}
//           <div className="mb-6">
//             <h3 className="mb-3" style={{ color: '#0033A0' }}>Recent Workout</h3>
//             <div className="bg-white border rounded-lg p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <p className="text-gray-900">Upper Body - Push Day</p>
//                 <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>Completed</Badge>
//               </div>
//               <p className="text-gray-600 text-sm mb-2">November 13, 2025 • 65 minutes</p>
//               <div className="space-y-1 text-sm text-gray-700">
//                 <p>• Bench Press: 4 sets × 8 reps @ 185 lbs</p>
//                 <p>• Incline Dumbbell Press: 3 sets × 10 reps @ 65 lbs</p>
//                 <p>• Shoulder Press: 3 sets × 12 reps @ 95 lbs</p>
//               </div>
//             </div>
//           </div>

//           <Separator className="my-6" />

//           {/* Reminders */}
//           <div className="mb-6">
//             <h3 className="mb-3" style={{ color: '#0033A0' }}>Reminders</h3>
//             <div className="space-y-2">
//               <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
//                 <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
//                 <p className="text-gray-700">Leg day scheduled for tomorrow at 6:00 AM</p>
//               </div>
//               <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
//                 <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#0033A0' }}></div>
//                 <p className="text-gray-700">Don't forget post-workout protein shake</p>
//               </div>
//             </div>
//           </div>

//           <Separator className="my-6" />

//           {/* Weekly Summary */}
//           <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
//             <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg transition-colors">
//               <h3 style={{ color: '#0033A0' }}>Weekly Summary</h3>
//               <ChevronDown className={`w-5 h-5 transition-transform ${weeklyOpen ? 'rotate-180' : ''}`} style={{ color: '#0033A0' }} />
//             </CollapsibleTrigger>
//             <CollapsibleContent className="pt-4">
//               <div className="space-y-3">
//                 <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                   <span className="text-gray-700">Monday - Push Day</span>
//                   <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>60 min</Badge>
//                 </div>
//                 <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                   <span className="text-gray-700">Wednesday - Pull Day</span>
//                   <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>55 min</Badge>
//                 </div>
//                 <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                   <span className="text-gray-700">Thursday - Legs</span>
//                   <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>70 min</Badge>
//                 </div>
//                 <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                   <span className="text-gray-700">Saturday - Upper Body</span>
//                   <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>65 min</Badge>
//                 </div>
//               </div>
//             </CollapsibleContent>
//           </Collapsible>
//         </Card>
//       </main>
//     </div>
//   );
// }
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Mic, MessageSquare, Calendar, Flame, Activity, ChevronDown, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { fetchWorkouts } from "@/app/utils/workouts";

type NormalizedWorkout = {
  id?: string;
  workoutDate: Date;
  duration?: number | string;
  exercises?: Array<{
    name?: string;
    sets?: number | string;
    reps?: number | string;
    weight?: number | string;
  }>;
  name?: string;
  title?: string;
  workoutType?: string;
  [key: string]: any;
};

type WeeklySummaryItem = {
  id: string;
  label: string;
  name: string;
  durationLabel: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [workoutStats, setWorkoutStats] = useState({
    totalWorkouts: 0,
    workoutsThisWeek: 0,
    currentStreak: 0,
  });
  const [recentWorkout, setRecentWorkout] = useState<NormalizedWorkout | null>(null);
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummaryItem[]>([]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const router = useRouter();

  const normalizeDate = (value: any): Date | null => {
    if (!value) return null;
    try {
      if (value.toDate) {
        const date = value.toDate();
        return isNaN(date.getTime()) ? null : date;
      }
      if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
      }
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date;
    } catch {
      return null;
    }
  };

  const formatWorkoutName = (workout: NormalizedWorkout | null) => {
    if (!workout) return "Workout";
    const baseName =
      workout.name ||
      workout.title ||
      workout.workoutType ||
      (workout.exercises && workout.exercises[0]?.name);
    if (!baseName) return "Workout";
    return baseName.charAt(0).toUpperCase() + baseName.slice(1);
  };

  const formatDuration = (duration?: number | string) => {
    if (duration === undefined || duration === null || duration === "") return "--";
    if (typeof duration === "number") return `${duration} min`;
    return duration;
  };

  const formatDateLabel = (date?: Date) => {
    if (!date) return "";
    return date.toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  // ⭐ SINGLE EFFECT → handles auth + loads stats only AFTER uid exists
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthChanged(async (user: FirebaseUser | null) => {
      if (!user) {
        router.replace("/");
        return;
      }

      setLoadingDashboard(true);

      try {
        const workouts = await fetchWorkouts();
        if (!isMounted) return;

        const normalized = (workouts as any[])
          .map((workout) => {
            const workoutDate = normalizeDate(workout?.date);
            if (!workoutDate) return null;
            return { ...workout, workoutDate } as NormalizedWorkout;
          })
          .filter((workout): workout is NormalizedWorkout => Boolean(workout))
          .sort((a, b) => b.workoutDate.getTime() - a.workoutDate.getTime());

        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const workoutsThisWeek = normalized.filter(
          (workout) => workout.workoutDate >= startOfWeek
        ).length;

        let streak = 0;
        if (normalized.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          let checkDate = new Date(today);

          for (const workout of normalized) {
            const workoutDate = new Date(workout.workoutDate);
            workoutDate.setHours(0, 0, 0, 0);

            if (workoutDate.getTime() === checkDate.getTime()) {
              streak++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (workoutDate.getTime() < checkDate.getTime()) {
              break;
            }
          }
        }

        setWorkoutStats({
          totalWorkouts: normalized.length,
          workoutsThisWeek,
          currentStreak: streak,
        });

        setRecentWorkout(normalized[0] || null);

        const summary = normalized.slice(0, 4).map((workout, index) => ({
          id: workout.id || `workout-${index}`,
          label: workout.workoutDate.toLocaleDateString(undefined, { weekday: "long" }),
          name: formatWorkoutName(workout),
          durationLabel: formatDuration(workout.duration),
        }));

        setWeeklySummary(summary);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
        if (isMounted) {
          setWorkoutStats({
            totalWorkouts: 0,
            workoutsThisWeek: 0,
            currentStreak: 0,
          });
          setRecentWorkout(null);
          setWeeklySummary([]);
        }
      } finally {
        if (isMounted) {
          setLoadingDashboard(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [router]);

  const handleNavigate = (page: string) => router.push(`/${page}`);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header
        className="bg-white border-b-2 shadow-sm"
        style={{ borderBottomColor: "#D50032" }}
      >
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#D50032" }}
            >
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: "#D50032" }}>UIC Gym Tracker</h1>
          </div>

          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Quick Action Buttons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#D50032" }}
            onClick={() => handleNavigate("log-workout")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Mic className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#D50032" }}>Speech-to-Text Workout Log</h3>
              <p className="text-gray-600">
                Record your workouts with voice commands
              </p>
            </div>
          </Card>

          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#0033A0" }}
            onClick={() => handleNavigate("ai-recommendations")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#0033A0" }}
              >
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#0033A0" }}>AI Workout Assistant</h3>
              <p className="text-gray-600">Get personalized training advice</p>
            </div>
          </Card>

          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#D50032" }}
            onClick={() => handleNavigate("calendar")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#D50032" }}>Calendar & Events</h3>
              <p className="text-gray-600">
                Schedule and track your training
              </p>
            </div>
          </Card>
        </div>

        {/* Stats Panel */}
        <Card className="p-6 shadow-md">
          <h2 className="mb-6" style={{ color: "#D50032" }}>
            Stats & Progress
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Streak Counter */}
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Current Streak</p>
                <p className="text-2xl" style={{ color: '#D50032' }}>
                  {loadingDashboard
                    ? "--"
                    : `${workoutStats.currentStreak} ${workoutStats.currentStreak === 1 ? "Day" : "Days"}`}
                </p>
              </div>
            </div>

            {/* Workouts This Week */}
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">This Week</p>
                <p className="text-2xl" style={{ color: '#0033A0' }}>
                  {loadingDashboard ? "--" : `${workoutStats.workoutsThisWeek} Workouts`}
                </p>
              </div>
            </div>

            {/* Total Logged */}
            <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Total Logged</p>
                <p className="text-2xl text-gray-700">
                  {loadingDashboard ? "--" : `${workoutStats.totalWorkouts} Workouts`}
                </p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Recent Workout */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: '#0033A0' }}>Recent Workout</h3>
            <div className="bg-white border rounded-lg p-4">
              {loadingDashboard ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p>Loading recent workout...</p>
                </div>
              ) : recentWorkout ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-900">{formatWorkoutName(recentWorkout)}</p>
                    <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>Logged</Badge>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">
                    {formatDateLabel(recentWorkout.workoutDate)} • {formatDuration(recentWorkout.duration)}
                  </p>
                  <div className="space-y-1 text-sm text-gray-700">
                    {recentWorkout.exercises?.slice(0, 3).map((exercise, idx) => (
                      <p key={idx}>
                        • {exercise.name || "Exercise"}{" "}
                        {exercise.sets ? `${exercise.sets} sets` : ""}{" "}
                        {exercise.reps ? `× ${exercise.reps} reps` : ""}{" "}
                        {exercise.weight ? `@ ${exercise.weight}` : ""}
                      </p>
                    ))}
                    {recentWorkout.exercises && recentWorkout.exercises.length === 0 && (
                      <p className="text-gray-500">No exercises logged for this workout.</p>
                    )}
                    {recentWorkout.exercises && recentWorkout.exercises.length > 3 && (
                      <p className="text-xs text-gray-500">
                        +{recentWorkout.exercises.length - 3} more exercises
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-sm">
                  Log your first workout to see a summary here.
                </p>
              )}
            </div>
          </div>

                <p className="text-gray-600 text-sm mb-2">
                  {formatDate(stats.recent.date)} • {stats.recent.duration} min
                </p>

                <div className="space-y-1 text-sm text-gray-700">
                  {stats.recent.exercises?.map((ex: any, idx: number) => (
                    <p key={idx}>
                      • {ex.name}: {ex.sets}×{ex.reps}
                      {ex.weight != "N/A" ? ` @ ${ex.weight}` : ""}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-600">No workouts logged yet.</p>
            )}
          </div>

          <Separator className="my-6" />

          {/* Weekly Summary */}
          <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <h3 className="text-lg font-medium" style={{ color: "#0033A0" }}>
                Weekly Summary
              </h3>
              <ChevronDown
                className={`w-5 h-5 transition-transform ${
                  weeklyOpen ? "rotate-180" : ""
                }`}
                style={{ color: "#0033A0" }}
              />
            </CollapsibleTrigger>

            <CollapsibleContent className="pt-4">
              {loadingDashboard ? (
                <div className="flex items-center gap-2 text-gray-500 p-3">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p>Loading weekly summary...</p>
                </div>
              ) : weeklySummary.length > 0 ? (
                <div className="space-y-3">
                  {weeklySummary.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">{item.label} - {item.name}</span>
                      <Badge variant="outline" style={{ borderColor: '#D50032', color: '#D50032' }}>
                        {item.durationLabel}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm p-3">
                  No workouts logged yet this week. Start logging to build your summary!
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </Card>
      </main>
    </div>
  );
}
