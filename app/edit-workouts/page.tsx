"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity } from "lucide-react";
import { fetchWorkouts } from "@/app/utils/workouts";
import { waitForAuthReady } from "@/app/utils/auth"; 

function formatWorkoutDate(value: any): string {
  if (!value) return "No date";
  if (typeof value.toDate === "function") {
    return value.toDate().toLocaleDateString();
  }
  if (value instanceof Date) {
    return value.toLocaleDateString();
  }
  if (typeof value === "string") {
    return new Date(value).toLocaleDateString();
  }

  return "Invalid date";
}

export default function EditWorkoutsPage() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [error, setError] = useState("");
  
  useEffect(() => {
    async function load() {
      const user = await waitForAuthReady();
      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }
      const logs = await fetchWorkouts();
      setWorkouts(logs);
      setLoading(false);
    }
    load();
  }, []);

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

                <div className="flex flex-col">
                  <p className="font-semibold text-gray-800 text-lg">
                    {w.rawText || "Untitled Workout"}
                  </p>

                  {/* FIXED DATE LINE */}
                  <p className="text-sm text-gray-600 mt-1">
                    {formatWorkoutDate(w.date)}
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
