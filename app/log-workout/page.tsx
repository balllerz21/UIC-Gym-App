'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Mic, Save, Activity } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogWorkoutPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const router = useRouter();

  const handleMicClick = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Simulate transcription
      setTimeout(() => {
        setTranscription("Bench press, 4 sets of 8 reps at 185 pounds. Incline dumbbell press, 3 sets of 10 reps at 65 pounds each hand.");
      }, 2000);
    }
  };

  const pastLogs = [
    {
      date: "November 13, 2025",
      type: "Upper Body - Push",
      duration: "65 min",
      exercises: ["Bench Press: 4×8 @ 185lbs", "Incline DB Press: 3×10 @ 65lbs", "Shoulder Press: 3×12 @ 95lbs"]
    },
    {
      date: "November 11, 2025",
      type: "Legs",
      duration: "70 min",
      exercises: ["Squats: 5×5 @ 225lbs", "Leg Press: 4×12 @ 315lbs", "Romanian Deadlifts: 3×10 @ 185lbs"]
    },
    {
      date: "November 10, 2025",
      type: "Pull Day",
      duration: "55 min",
      exercises: ["Deadlifts: 4×6 @ 275lbs", "Pull-ups: 4×10", "Barbell Rows: 4×8 @ 155lbs"]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: '#D50032' }} />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
              <Mic className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: '#D50032' }}>Speech-to-Text Workout Log</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-8 py-8">
        <Card className="p-8 mb-8 shadow-md">
          <h2 className="mb-6 text-center" style={{ color: '#0033A0' }}>Record Your Workout</h2>
          
          {/* Microphone Button */}
          <div className="flex flex-col items-center mb-8">
            <button
              onClick={handleMicClick}
              type="button"
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${
                isRecording ? 'animate-pulse' : ''
              }`}
              style={{ 
                backgroundColor: isRecording ? '#0033A0' : '#D50032',
                boxShadow: isRecording ? '0 0 0 8px rgba(0, 51, 160, 0.2)' : '0 4px 12px rgba(213, 0, 50, 0.3)'
              }}
            >
              <Mic className="w-12 h-12 text-white" />
            </button>
            <p className="mt-4 text-gray-600">
              {isRecording ? 'Recording... Tap to stop' : 'Tap to start recording'}
            </p>
          </div>

          <Separator className="my-6" />

          {/* Live Transcription Area */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: '#0033A0' }}>Live Transcription</h3>
            <div className="min-h-32 p-4 bg-gray-50 border-2 rounded-lg" style={{ borderColor: isRecording ? '#0033A0' : '#e5e7eb' }}>
              <p className="text-gray-700">
                {transcription || (isRecording ? 'Listening...' : 'Your workout description will appear here...')}
              </p>
            </div>
          </div>

          {/* Save Button */}
          <Button
            className="w-full h-12 rounded-lg text-white transition-all hover:opacity-90"
            style={{ backgroundColor: '#D50032' }}
            disabled={!transcription}
          >
            <Save className="w-5 h-5 mr-2" />
            Save Workout Log
          </Button>
        </Card>

        {/* Past Logs */}
        <div>
          <h2 className="mb-4" style={{ color: '#D50032' }}>Past Workout Logs</h2>
          <div className="space-y-4">
            {pastLogs.map((log, index) => (
              <Card key={index} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#D50032' }}>
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 style={{ color: '#D50032' }}>{log.type}</h3>
                      <p className="text-sm text-gray-600">{log.date}</p>
                    </div>
                  </div>
                  <Badge style={{ backgroundColor: '#0033A0', color: 'white' }}>{log.duration}</Badge>
                </div>
                <div className="ml-13 space-y-1 text-gray-700">
                  {log.exercises.map((exercise, i) => (
                    <p key={i} className="text-sm">• {exercise}</p>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
