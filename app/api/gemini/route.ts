import { NextResponse } from "next/server"; // allows creation of HTTP responses as JSON objects back to the frontend
import { GoogleGenAI } from "@google/genai/node";

export const dynamic = "force-dynamic"; // tells next.js that this route should always run dynamically 

// initilaizes the gemini client
function getGeminiClient() {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GOOGLE_GEMINI_API_KEY environment variable is not set");
  }
  
  return new GoogleGenAI({ apiKey }); // returns and creates a new gemini client instance which is used to create chat sessions
}

// Helper function to analyze and format workout data for Gemini
function formatWorkoutDataForAI(workouts: any[]) {
  if (!workouts || workouts.length === 0) {
    return "No workout history available.";
  }

  // Analyze workout patterns
  const exerciseFrequency: Record<string, number> = {};
  const exerciseDetails: Record<string, any[]> = {};
  const recentWorkouts = workouts.slice(0, 20); // Last 20 workouts
  const dates = recentWorkouts.map(w => w.date?.toDate?.() || w.date).filter(Boolean);
  const workoutCount = recentWorkouts.length;
  
  // Count exercise frequency and collect details
  recentWorkouts.forEach((workout: any) => {
    workout.exercises?.forEach((ex: any) => {
      const exName = ex.name?.toLowerCase() || "";
      exerciseFrequency[exName] = (exerciseFrequency[exName] || 0) + 1;
      
      if (!exerciseDetails[exName]) {
        exerciseDetails[exName] = [];
      }
      exerciseDetails[exName].push({
        sets: ex.sets,
        reps: ex.reps,
        weight: ex.weight,
        unit: ex.unit,
        date: workout.date?.toDate?.() || workout.date,
      });
    });
  });

  // Find most common exercises
  const topExercises = Object.entries(exerciseFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([name]) => name);

  // Calculate workout frequency (workouts per week)
  let workoutsPerWeek = 0;
  if (dates.length > 1) {
    const firstDate = new Date(Math.min(...dates.map(d => new Date(d).getTime())));
    const lastDate = new Date(Math.max(...dates.map(d => new Date(d).getTime())));
    const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);
    workoutsPerWeek = daysDiff > 0 ? (workoutCount / daysDiff) * 7 : 0;
  }

  // Build formatted string
  let summary = `WORKOUT HISTORY SUMMARY:\n`;
  summary += `- Total recent workouts: ${workoutCount}\n`;
  summary += `- Average workouts per week: ${workoutsPerWeek.toFixed(1)}\n\n`;
  
  summary += `MOST FREQUENT EXERCISES:\n`;
  topExercises.forEach((exName, idx) => {
    const count = exerciseFrequency[exName];
    const details = exerciseDetails[exName];
    const latest = details[details.length - 1];
    summary += `${idx + 1}. ${exName} (performed ${count} times)\n`;
    if (latest) {
      summary += `   Latest: ${latest.sets || 'N/A'} sets x ${latest.reps || 'N/A'} reps`;
      if (latest.weight && latest.weight !== 'N/A') {
        summary += ` at ${latest.weight}${latest.unit || 'lbs'}`;
      }
      summary += `\n`;
    }
  });

  summary += `\nRECENT WORKOUT DETAILS (last 5 workouts):\n`;
  recentWorkouts.slice(0, 5).forEach((workout: any, idx: number) => {
    const date = workout.date?.toDate?.() || workout.date;
    summary += `\nWorkout ${idx + 1} (${date ? new Date(date).toLocaleDateString() : 'Unknown date'}):\n`;
    workout.exercises?.forEach((ex: any) => {
      summary += `  - ${ex.name}: ${ex.sets || 'N/A'} sets x ${ex.reps || 'N/A'} reps`;
      if (ex.weight && ex.weight !== 'N/A') {
        summary += ` at ${ex.weight}${ex.unit || 'lbs'}`;
      }
      summary += `\n`;
    });
  });

  return summary;
}

// Helper function to format goals data for Gemini
function formatGoalsDataForAI(goals: any[]) {
  if (!goals || goals.length === 0) {
    return "No goals set yet.";
  }

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);
  
  let summary = `USER'S FITNESS GOALS:\n`;
  summary += `- Total goals: ${goals.length} (${activeGoals.length} active, ${completedGoals.length} completed)\n\n`;
  
  if (activeGoals.length > 0) {
    summary += `ACTIVE GOALS:\n`;
    activeGoals.forEach((goal, idx) => {
      summary += `${idx + 1}. ${goal.title}\n`;
      if (goal.description) {
        summary += `   Description: ${goal.description}\n`;
      }
      if (goal.dueDate) {
        const dueDate = goal.dueDate?.toDate?.() || new Date(goal.dueDate);
        summary += `   Due date: ${dueDate.toLocaleDateString()}\n`;
      }
      summary += `\n`;
    });
  }
  
  if (completedGoals.length > 0 && completedGoals.length <= 5) {
    summary += `RECENTLY COMPLETED GOALS:\n`;
    completedGoals.slice(0, 5).forEach((goal, idx) => {
      summary += `${idx + 1}. ${goal.title} ✓\n`;
    });
    summary += `\n`;
  }

  return summary;
}

// defines the POST endpoint handler for this API route
export async function POST(req: Request) {
  try {
    const { message, conversationHistory = [], userId, workouts = [], goals = [] } = await req.json(); // extracts the message, conversation history, user ID, workouts, and goals

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required and must be a string" },
        { status: 400 }
      );
    }

    // Use workouts and goals passed from client (since server-side Firestore access requires Admin SDK)
    let workoutContext = "";
    let goalsContext = "";
    console.log("Received userId:", userId);
    console.log("Received workouts array length:", workouts?.length || 0);
    console.log("Received goals array length:", goals?.length || 0);
    
    if (workouts && Array.isArray(workouts) && workouts.length > 0) {
      try {
        console.log(`Processing ${workouts.length} workouts from client`);
        console.log("Sample workout:", workouts[0]);
        
        workoutContext = formatWorkoutDataForAI(workouts);
        console.log("Workout context length:", workoutContext.length);
        console.log("Workout context preview:", workoutContext.substring(0, 200));
      } catch (workoutError) {
        console.error("Error processing workouts:", workoutError);
        workoutContext = "Unable to process workout history at this time.";
      }
    } else {
      console.log("No workouts provided or workouts array is empty");
      workoutContext = "No workout history available.";
    }

    if (goals && Array.isArray(goals) && goals.length > 0) {
      try {
        console.log(`Processing ${goals.length} goals from client`);
        goalsContext = formatGoalsDataForAI(goals);
        console.log("Goals context length:", goalsContext.length);
      } catch (goalsError) {
        console.error("Error processing goals:", goalsError);
        goalsContext = "Unable to process goals at this time.";
      }
    } else {
      console.log("No goals provided or goals array is empty");
      goalsContext = "No goals set yet.";
    }

    const genAI = getGeminiClient(); // creates the gemini client instance from the helper function

    // Build enhanced system instruction with user's workout data and goals
    const systemInstructionText = `You are a helpful AI workout and fitness assistant. You can help users with:
- Workout recommendations and training plans
- Exercise form tips and technique advice
- Fitness goal setting
- Answering general fitness questions

Be friendly, encouraging, and provide practical, actionable advice. Keep responses concise but informative.

${workoutContext && workoutContext !== "No workout history available." && workoutContext !== "Unable to fetch workout history at this time." ? `\nUSER'S WORKOUT HISTORY:\n${workoutContext}\n\nWhen making recommendations, analyze the user's workout history above. Look for:
- Exercise patterns and frequency
- Areas they focus on vs. areas they might be neglecting
- Progression trends (are they increasing weight/reps over time?)
- Workout consistency
- Potential imbalances or areas for improvement

Use this data to provide personalized, specific recommendations. For example, if they're asking about arm development but their history shows they only do bicep curls once a week, suggest increasing frequency and adding variety.

IMPORTANT: You DO have access to the user's workout history shown above. Reference specific exercises, frequencies, and patterns from their history when making recommendations.` : workoutContext === "No workout history available." ? `\nNote: The user does not have any logged workouts yet. Encourage them to start logging their workouts for personalized recommendations.` : ''}

${goalsContext && goalsContext !== "No goals set yet." && goalsContext !== "Unable to process goals at this time." ? `\n${goalsContext}\n\nWhen the user asks about their goals, you have access to the goals listed above. You can:
- Reference specific goals they've set
- Help them track progress toward their goals
- Suggest workouts or exercises that align with their goals
- Provide motivation and encouragement based on their active goals
- Help them understand if their current workout routine supports their goals

IMPORTANT: You DO have access to the user's goals shown above. When they ask about their goals, reference the specific goals they've set, including titles, descriptions, and due dates if applicable.` : goalsContext === "No goals set yet." ? `\nNote: The user has not set any fitness goals yet. You can help them set goals if they ask.` : ''}`;

    console.log("System instruction includes workout data:", workoutContext && workoutContext !== "No workout history available." && workoutContext !== "Unable to fetch workout history at this time.");
    console.log("System instruction length:", systemInstructionText.length);

    // Build conversation history for context (convert to Gemini format)
    const history = conversationHistory
      .slice(-20) // Keep last 20 messages for better context
      .map((msg: { role: string; content: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

    // creates a chat session with system instruction and conversation history
    const chat = genAI.chats.create({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: {
          parts: [{ 
            text: systemInstructionText
          }]
        },
      },
      history: history.length > 0 ? history : undefined, // Pass history if available
    });
    
    // Use streaming for real-time response
    const stream = await chat.sendMessageStream({
      message: message,
    });

    // Create a ReadableStream to send chunks to the frontend
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          let accumulatedText = "";
          
          // Iterate over the stream chunks
          for await (const chunk of stream) {
            const chunkText = chunk.text || "";
            if (chunkText) {
              accumulatedText += chunkText;
              // Send each chunk as it arrives
              const data = JSON.stringify({ 
                text: chunkText, 
                done: false 
              });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
          
          // Send final message when done
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        }
      }
    });

    // Return streaming response with Server-Sent Events format
    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    
    if (error.message?.includes("GOOGLE_GEMINI_API_KEY")) {
      return NextResponse.json(
        { error: "API key not configured. Please set GOOGLE_GEMINI_API_KEY in your environment variables." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: error.message || "Failed to get response from AI",
        success: false 
      },
      { status: 500 }
    );
  }
}

