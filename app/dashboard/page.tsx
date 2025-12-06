'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Mic,
  MessageSquare,
  Calendar,
  Flame,
  Activity,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { fetchWorkouts } from "@/app/utils/workouts";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { fetchWorkouts, getWeeklySummary } from "@/app/utils/workouts";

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

export default function DashboardPage() {
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [workoutStats, setWorkoutStats] = useState({
    totalWorkouts: 0,
    workoutsThisWeek: 0,
    currentStreak: 0,
  });
  const [recentWorkout, setRecentWorkout] = useState<NormalizedWorkout | null>(
    null
  );
  const [weeklySummary, setWeeklySummary] = useState<any[]>([]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const router = useRouter();

  // ---------------------------
  // FIXED normalizeDate
  // ---------------------------
  const normalizeDate = (value: any): Date | null => {
    if (!value) return null;

    if (typeof value.toDate === "function") return value.toDate();
    if (value instanceof Date) return value;

    if (typeof value === "string") {
      return new Date(value + "T00:00:00");
    }

    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatWorkoutName = (workout: NormalizedWorkout | null) => {
    if (!workout) return "Workout";
    const baseName =
      workout.name ||
      workout.title ||
      workout.workoutType ||
      workout.exercises?.[0]?.name;
    if (!baseName) return "Workout";
    return baseName.charAt(0).toUpperCase() + baseName.slice(1);
  };

  const formatDuration = (duration?: number | string) => {
    if (duration == null || duration === "") return "--";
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

  // ------------------------------------
  // AUTH + DASHBOARD LOAD
  // ------------------------------------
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

        // Normalize workouts safely
        const normalized = (workouts as any[])
          .map((workout: any) => {
            if (!workout) return null;
            const workoutDate = normalizeDate(workout.date);
            if (!workoutDate) return null;
            return { ...workout, workoutDate } as NormalizedWorkout;
          })
          .filter(Boolean)
          .sort((a: any, b: any) => {
            if (!a || !b) return 0;
            return b.workoutDate.getTime() - a.workoutDate.getTime();
          });

        // -------- Week calculations --------
        const now = new Date();
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const workoutsThisWeek = normalized.filter(
          (w:any) => w.workoutDate >= startOfWeek
        ).length;

        // -------- Streak Calculation --------
        let streak = 0;
        if (normalized.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          let checkDate = new Date(today);

          for (const workout of normalized) {
            if (!workout) continue;
            const wd = new Date(workout.workoutDate);
            wd.setHours(0, 0, 0, 0);

            if (wd.getTime() === checkDate.getTime()) {
              streak++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (wd.getTime() < checkDate.getTime()) {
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

        // -------- Weekly Summary --------
        const backendSummary = (await getWeeklySummary()) ?? [];

        const formatted = backendSummary
          .filter(Boolean)
          .map((w: any) => {
            const d = normalizeDate(w.date) ?? new Date(0);
            return {
              id: w.id,
              dateObj: d,
              label: d.toLocaleDateString(undefined, { weekday: "long" }),
              name: w.exercises?.[0]?.name || w.name || "Workout",
              durationLabel: formatDuration(w.duration),
              exercises: w.exercises || [],
            };
          });

        setWeeklySummary(formatted);
      } catch (err) {
        console.error("Dashboard load error:", err);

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
        if (isMounted) setLoadingDashboard(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [router]);

  const handleNavigate = (page: string) => {
    router.push(`/${page}`);
  };

  // ------------------------------------
  // UI STARTS HERE
  // ------------------------------------
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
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

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* VOICE LOG */}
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

          {/* AI Assistant */}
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

          {/* Calendar */}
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

        {/* STATS CARD */}
        <Card className="p-6 shadow-md">
          <h2 className="mb-6" style={{ color: "#D50032" }}>
            Stats & Progress
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* STREAK */}
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Current Streak</p>
                <p className="text-2xl" style={{ color: "#D50032" }}>
                  {loadingDashboard
                    ? "--"
                    : `${workoutStats.currentStreak} ${
                        workoutStats.currentStreak === 1 ? "Day" : "Days"
                      }`}
                </p>
              </div>
            </div>

            {/* WEEK COUNT */}
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#0033A0" }}
              >
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">This Week</p>
                <p className="text-2xl" style={{ color: "#0033A0" }}>
                  {loadingDashboard
                    ? "--"
                    : `${workoutStats.workoutsThisWeek} Workouts`}
                </p>
              </div>
            </div>

            {/* TOTAL */}
            <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Total Logged</p>
                <p className="text-2xl text-gray-700">
                  {loadingDashboard ? "--" : workoutStats.totalWorkouts}
                </p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* RECENT WORKOUT */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: "#0033A0" }}>
              Recent Workout
            </h3>

            <div className="bg-white border rounded-lg p-4">
              {loadingDashboard ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p>Loading recent workout...</p>
                </div>
              ) : recentWorkout ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-900">
                      {formatWorkoutName(recentWorkout)}
                    </p>
                    <Badge
                      style={{ backgroundColor: "#D50032", color: "white" }}
                    >
                      Logged
                    </Badge>
                  </div>

                  <p className="text-gray-600 text-sm mb-2">
                    {formatDateLabel(recentWorkout.workoutDate)} •{" "}
                    {formatDuration(recentWorkout.duration)}
                  </p>

                  <div className="space-y-1 text-sm text-gray-700">
                    {recentWorkout.exercises?.slice(0, 3).map((exercise, idx) => (
                      <p key={idx}>
                        • {exercise.name || "Exercise"}{" "}
                        {exercise.sets ? `${exercise.sets} sets` : ""}{" "}
                        {exercise.reps ? `× ${exercise.reps}` : ""}{" "}
                        {exercise.weight ? `@ ${exercise.weight}` : ""}
                      </p>
                    ))}

                    {recentWorkout.exercises?.length === 0 && (
                      <p className="text-gray-500">No exercises logged.</p>
                    )}

                    {recentWorkout.exercises &&
                      recentWorkout.exercises.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{recentWorkout.exercises.length - 3} more exercises
                        </p>
                      )}
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-sm">
                  Log your first workout to see it here.
                </p>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* WEEKLY SUMMARY */}
          <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg">
              <h3 style={{ color: "#0033A0" }}>Weekly Summary</h3>
              <ChevronDown
                className={`w-5 h-5 transition-transform ${
                  weeklyOpen ? "rotate-180" : ""
                }`}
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
                    <div
                      key={item.id}
                      className="p-4 bg-gray-50 rounded-lg border"
                    >
                      {/* LABEL */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800">
                          {item.label} — {item.name}
                        </span>
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: "#D50032",
                            color: "#D50032",
                          }}
                        >
                          {item.durationLabel}
                        </Badge>
                      </div>

                      {/* EXERCISES */}
                      <div className="space-y-1 text-sm text-gray-700">
                        {item.exercises.length > 0 ? (
                          item.exercises
                            .slice(0, 4)
                            .map((ex: any, idx: number) => (
                              <p key={idx}>
                                • {ex.name || "Exercise"}{" "}
                                {ex.sets ? `${ex.sets} sets` : ""}{" "}
                                {ex.reps ? `× ${ex.reps}` : ""}{" "}
                                {ex.weight && ex.weight !== "N/A"
                                  ? `@ ${ex.weight}`
                                  : ""}
                              </p>
                            ))
                        ) : (
                          <p className="text-gray-500">No exercises</p>
                        )}

                        {item.exercises.length > 4 && (
                          <p className="text-xs text-gray-500">
                            +{item.exercises.length - 4} more…
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm p-3">
                  No workouts logged this week.
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </Card>
      </main>
    </div>
  );
}
