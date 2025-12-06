"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import { fetchWorkouts } from "@/app/utils/workouts";

export default function EditWorkoutsPage() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // fetches all workouts so that user can pick which one to edit
  useEffect(() => {
    async function load() {
      const logs = await fetchWorkouts();
      setWorkouts(logs);
      setLoading(false);
    }
    load();
  }, []);

  // Helper to preview other exercises
  function previewExerciseNames(exercises: any[] = []) {
    if (!exercises || exercises.length <= 1) return null;

    return exercises
      .slice(1) // skip main speech-to-text exercise
      .map((ex) => ex.name)
      .join(" • ");
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1
        className="text-2xl font-bold mb-6"
        style={{ color: "#D50032" }}
      >
        Edit Workout Logs
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="space-y-4 mb-10">
          {workouts.map((w: any) => (
            <Card
              key={w.id}
              className="p-4 flex justify-between items-center hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "#D50032" }}
                >
                  <Activity className="w-5 h-5 text-white" />
                </div>

                {/* ⭐ LEFT SIDE TEXT GROUP */}
                <div className="flex flex-col">
                  {/* Main STT exercise string */}
                  <p className="font-semibold text-gray-800 text-lg">
                    {w.exercises?.[0]?.name || "Untitled Workout"}
                  </p>

                  {/* Preview of other exercises */}
                  {previewExerciseNames(w.exercises) && (
                    <p className="text-sm text-gray-500 truncate max-w-xs">
                      {previewExerciseNames(w.exercises)}
                    </p>
                  )}

                  {/* Date */}
                  <p className="text-sm text-gray-600 mt-1">
                    {typeof w.date === "string"
                      ? w.date
                      : w.date?.toDate().toLocaleDateString()}
                  </p>
                </div>
              </div>

              <Button
                style={{ backgroundColor: "#0033A0", color: "white" }}
                onClick={() => router.push(`/edit-workouts/${w.id}`)}
              >
                Edit
              </Button>
            </Card>
          ))}
        </div>
      )}

      <Button
        className="w-full h-12 rounded-lg"
        style={{ backgroundColor: "#0033A0", color: "white" }}
        onClick={() => router.push("/log-workout")}
      >
        Back to Workout Log
      </Button>
    </div>
  );
}
