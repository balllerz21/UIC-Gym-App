"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Mic, Save, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Guard from "@/components/Guard";
import ProfileDropdown from "@/components/ProfileDropdown";
import { waitForAuthReady } from "@/app/utils/auth"; 

import {
  fetchWorkouts,
  addWorkout,
  extractExercises,
  normalizeDate,
} from "@/app/utils/workouts";


export default function LogWorkoutPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [pastLogs, setPastLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  useEffect(() => {
    async function loadLogs() {
      try {
        const user = await waitForAuthReady();
        if (!user) {
          setError("You must be logged in.");
          setLoading(false);
          return;
        }
        const logs = await fetchWorkouts();
        setPastLogs(logs);
      } catch (e) {
        console.error("Error loading workouts:", e);
        setError("Failed to load past workouts.");
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  const handleMicClick = async () => {
    if (!navigator?.mediaDevices) {
      alert("Microphone access is not available in this browser.");
      return;
    }

    try {
      if (isRecording) {
        mediaRecorder?.stop();
        setIsRecording(false);
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        recorder.ondataavailable = (e) => chunks.push(e.data);

        recorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "audio/webm" });
          const formData = new FormData();
          formData.append("audio", blob, "recording.webm");

          const res = await fetch("/api/transcribe", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();
          setTranscription(data.text ?? "");
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
      }
    } catch (err) {
      console.error("Microphone error:", err);
      alert("Microphone error. Check permissions.");
    }
  };

  const handleSave = async () => {
    if (!transcription) return;

    setSaving(true);
    setError("");

    try {
      const cleaned = transcription
        .replace(/\*/g, " ")
        .replace(/\-/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      // FIXED FOR NEW extractExercises FORMAT
      const parsed = extractExercises(cleaned);
      const workoutDuration = parsed.duration;
      const exercises = parsed.exercises;

      const result = await addWorkout({
        date: new Date().toISOString().slice(0, 10),
        duration: workoutDuration,
        exercises,
        rawText: cleaned,
      });

      if (!result.ok) {
        setError(result.message ?? "Failed to save workout.");
        setSaving(false);
        return;
      }

      const logs = await fetchWorkouts();
      setPastLogs(logs);
      setTranscription("");
      setIsRecording(false);
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong.");
    }

    setSaving(false);
  };

  return (
    <Guard>
      <div className="min-h-screen bg-gray-50">

        {/* HEADER */}
        <header
          className="bg-white border-b-2 shadow-sm"
          style={{ borderBottomColor: "#D50032" }}
        >
          <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
            <div className="flex gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/dashboard")}
                className="hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="w-5 h-5" style={{ color: "#D50032" }} />
              </Button>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "#D50032" }}
                >
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <h1 style={{ color: "#D50032" }}>Speech-to-Text Workout Log</h1>
              </div>
            </div>

            <ProfileDropdown />
          </div>
        </header>

        {/* MAIN */}
        <main className="max-w-5xl mx-auto px-8 py-8">
          <Card className="p-8 mb-8 shadow-md">
            <h2 className="mb-6 text-center" style={{ color: "#0033A0" }}>
              Record Your Workout
            </h2>

            {/* MIC BUTTON */}
            <div className="flex flex-col items-center mb-8">
              <button
                onClick={handleMicClick}
                type="button"
                className={`w-32 h-32 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${
                  isRecording ? "animate-pulse" : ""
                }`}
                style={{
                  backgroundColor: isRecording ? "#0033A0" : "#D50032",
                  boxShadow: isRecording
                    ? "0 0 0 8px rgba(0, 51, 160, 0.2)"
                    : "0 4px 12px rgba(213, 0, 50, 0.3)",
                }}
              >
                <Mic className="w-12 h-12 text-white" />
              </button>

              <p className="mt-4 text-gray-600">
                {isRecording ? "Recording... Tap to stop" : "Tap to start recording"}
              </p>
            </div>

            <Separator className="my-6" />

            {/* TRANSCRIPTION BOX */}
            <div className="mb-6">
              <h3 className="mb-3" style={{ color: "#0033A0" }}>
                Live Transcription
              </h3>

              <div
                className="min-h-32 p-4 bg-gray-50 border-2 rounded-lg"
                style={{ borderColor: isRecording ? "#0033A0" : "#e5e7eb" }}
              >
                <p className="text-gray-700">
                  {transcription ||
                    (isRecording
                      ? "Listening..."
                      : "Your workout description will appear here...")}
                </p>
              </div>
            </div>

            {/* SAVE BUTTON */}
            <Button
              className="w-full h-12 rounded-lg text-white transition-all hover:opacity-90"
              style={{ backgroundColor: "#D50032" }}
              disabled={!transcription || saving}
              onClick={handleSave}
            >
              <Save className="w-5 h-5 mr-2" />
              {saving ? "Saving..." : "Save Workout Log"}
            </Button>

            {error && (
              <p className="mt-3 text-sm text-red-600 text-center">{error}</p>
            )}
          </Card>

          {/* EDIT LOG BUTTON */}
          <Button
            className="mb-6 w-full h-12 rounded-lg text-white hover:opacity-90"
            style={{ backgroundColor: "#D50032" }}
            onClick={() => router.push("/edit-workouts")}
          >
            Edit Workout Log
          </Button>

          {/* PAST LOGS */}
          <div>
            <h2 className="mb-4" style={{ color: "#D50032" }}>
              Past Workout Logs
            </h2>

            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : pastLogs.length === 0 ? (
              <p className="text-gray-500 italic">No past logs yet.</p>
            ) : (
              <div className="space-y-4">
                {pastLogs.map((log: any) => (
                  <Card key={log.id} className="p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: "#D50032" }}
                        >
                          <Activity className="w-5 h-5 text-white" />
                        </div>

                        <div>
                          <h3 style={{ color: "#D50032" }}>
                            {log.title || "Workout"}
                          </h3>
                          <p className="text-sm text-gray-600">
                          {(() => {
  const d = normalizeDate(log.date);
  return d ? d.toLocaleDateString() : "No date";
})()}

                          </p>
                        </div>
                      </div>

                      <Badge style={{ backgroundColor: "#0033A0", color: "white" }}>
                        {log.duration ? `${log.duration} min` : "--"}
                      </Badge>
                    </div>

                    <div className="space-y-3 text-gray-700 ml-4">
                      {log.exercises?.map((ex: any, i: number) => (
                        <div
                          key={i}
                          className="text-sm space-y-1 bg-gray-50 p-3 rounded-lg border"
                        >
                          <p><strong>Exercise:</strong> {ex.name}</p>
                          {ex.sets !== null && <p><strong>Sets:</strong> {ex.sets}</p>}
                          {ex.reps !== null && <p><strong>Reps:</strong> {ex.reps}</p>}
                          {ex.weight !== null && (
                            <p>
                              <strong>Weight:</strong> {ex.weight} {ex.unit}
                              {ex.perHand ? " (each hand)" : ""}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </Guard>
  );
}
