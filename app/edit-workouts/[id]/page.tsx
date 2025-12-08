"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
} from "@/app/utils/workouts";
import { waitForAuthReady } from "@/app/utils/auth"; 

export default function EditWorkoutPage() {
  const { id } = useParams();
  const router = useRouter();

  const [workout, setWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  // fetch workout info by id
  useEffect(() => {
    async function load() {
      const user = await waitForAuthReady();
      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }
      const w = await getWorkoutById(id as string);
      setWorkout(w);
      setLoading(false);
    }
    load();
  }, [id]);

  useEffect(() => {
    async function find() {
      if (!search.trim()) {
        setSearchResults([]);
        return;
      }

      setSearching(true);
      const res = await fetch(`/api/exercises?q=${search}`);
      const json = await res.json();
      setSearchResults(json.results?.slice(0, 12) || []);
      setSearching(false);
    }

    const timer = setTimeout(find, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // adds exercises
  function addExercise(ex: any) {
    const news = {
      name: ex.name,
      sets: 0,
      reps: 0,
      weight: 0,
      unit: "lbs",
      perHand: false,
    };

    setWorkout({
      ...workout,
      exercises: [...workout.exercises, news],
    });

    setSearch("");
    setSearchResults([]);
  }

  // update any field
  function updateField(i: number, field: string, value: any) {
    const updated = [...workout.exercises];
    updated[i][field] = value;
    setWorkout({ ...workout, exercises: updated });
  }

  // delete exercise
  function removeExercise(i: number) {
    setWorkout({
      ...workout,
      exercises: workout.exercises.filter((_: any, idx: number) => idx !== i),
    });
  }

  async function saveChanges() {
    setSaving(true);
    await updateWorkout(id as string, workout);
    setSaving(false);
    router.push("/edit-workouts");
  }

  async function deleteThisWorkout() {
    await deleteWorkout(id as string);
    router.push("/edit-workouts");
  }

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">

      {/* Title Block */}
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-bold" style={{ color: "#0033A0" }}>
          Edit Workout
        </h1>

        {/* Speech-to-text exercise string */}
        <p className="text-lg font-semibold text-gray-800">
          {workout.exercises?.[0]?.name || "Untitled Workout"}
        </p>

        {/* Date */}
        <p className="text-sm text-gray-600">
          {typeof workout.date === "string"
            ? workout.date
            : workout.date?.toDate().toLocaleDateString()}
        </p>
      </div>

      <Card className="p-6 space-y-6">
        {/* ADD EXERCISE SEARCH BAR */}
        <div className="space-y-3">
          <label className="font-semibold" style={{ color: "#D50032" }}>
            Add Exercise
          </label>

          <Input
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {searching && <p className="text-gray-500">Searching...</p>}

          {searchResults.length > 0 && (
            <div className="border rounded-lg bg-white max-h-60 overflow-y-auto shadow">
              {searchResults.map((ex: any, i: number) => (
                <div
                  key={i}
                  onClick={() => addExercise(ex)}
                  className="p-3 hover:bg-gray-100 cursor-pointer"
                >
                  {ex.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* EXERCISE LIST */}
        {workout.exercises.map((ex: any, i: number) => (
          <div key={i} className="p-4 bg-gray-50 border rounded-lg space-y-3">
            {/* Editable Exercise Name */}
            <div className="flex justify-between items-center">
              <Input
                type="text"
                value={ex.name}
                onChange={(e) => updateField(i, "name", e.target.value)}
                className="font-semibold"
              />

              <button
                onClick={() => removeExercise(i)}
                className="text-red-500 text-sm ml-2"
              >
                Remove
              </button>
            </div>

            {/* HEADERS */}
            <div className="grid grid-cols-4 gap-3 text-xs text-gray-600">
              <p>Sets</p>
              <p>Reps</p>
              <p>Weight</p>
              <p>Unit</p>
            </div>

            {/* INPUT FIELDS */}
            <div className="grid grid-cols-4 gap-3">
              <Input
                type="number"
                value={ex.sets ?? ""}
                onChange={(e) =>
                  updateField(i, "sets", Number(e.target.value) || 0)
                }
              />

              <Input
                type="number"
                value={ex.reps ?? ""}
                onChange={(e) =>
                  updateField(i, "reps", Number(e.target.value) || 0)
                }
              />

              <Input
                type="number"
                value={ex.weight ?? ""}
                onChange={(e) =>
                  updateField(i, "weight", Number(e.target.value) || 0)
                }
              />

              <select
                className="border rounded-md p-2"
                value={ex.unit}
                onChange={(e) => updateField(i, "unit", e.target.value)}
              >
                <option value="lbs">lbs</option>
                <option value="kg">kg</option>
              </select>
            </div>
          </div>
        ))}

        {/* SAVE */}
        <Button
          className="w-full h-12 text-white"
          style={{ backgroundColor: "#D50032" }}
          disabled={saving}
          onClick={saveChanges}
        >
          {saving ? "Saving..." : "Save Changes"}
        </Button>

        {/* DELETE */}
        <Button
          className="w-full h-12 text-white"
          style={{ backgroundColor: "#555" }}
          onClick={deleteThisWorkout}
        >
          Delete Workout
        </Button>

        {/* BACK */}
        <Button
          className="w-full h-12 text-white"
          style={{ backgroundColor: "#0033A0" }}
          onClick={() => router.push("/edit-workouts")}
        >
          Back
        </Button>
      </Card>
    </div>
  );
}
