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

// defines the POST endpoint handler for this API route
export async function POST(req: Request) {
  try {
    const { message, conversationHistory = [] } = await req.json(); // extracts the message from the user as well as their conversation history from the incoming request body

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required and must be a string" },
      );
    }

    const genAI = getGeminiClient(); // creates the gemini client instance from the helper function

    // builds conversation history for context alternating between user and model chats
    // this will be adjusted to perserve full convo history in the backend database
    const history = conversationHistory
      .slice(-10)
      .map((msg: { role: string; content: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      }));

    // creates a chat session with system instruction to ensure that the AI responds to workout and fitness related requests
    const chat = genAI.chats.create({
      model: "gemini-2.0-flash-exp",
      config: {
        systemInstruction: {
          parts: [{ 
            text: `You are a helpful AI workout and fitness assistant. You can help users with:
- Workout recommendations and training plans
- Exercise form tips and technique advice
- Fitness goal setting
- Answering general fitness questions

Be friendly, encouraging, and provide practical, actionable advice. Keep responses concise but informative.`
          }]
        },
      },
    });
    
    // sends the user's message to gemini and waits for a response
    const response = await chat.sendMessage({
      message: message,
    });

    const text = response.text || ""; // extracts the text content from gemini's response
    
    // sends gemini's response back to the frontend for the user to see
    return NextResponse.json(
      { 
        message: text,
        success: true 
      },
      { status: 200 }
    );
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

