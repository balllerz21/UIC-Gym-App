'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, MessageSquare, Send, Activity, Loader2, Target } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthChanged } from "@/app/utils/auth";
import { auth } from "@/firebase/firebase";
import { fetchWorkouts } from "@/app/utils/workouts";
import { fetchGoals } from "@/app/utils/goals";
import { 
  getCurrentConversation, 
  addMessageToConversation, 
  updateLastMessage,
  createNewConversation,
  type Conversation 
} from "@/app/utils/conversations";
import type { User as FirebaseUser } from "firebase/auth";
import ProfileDropdown from "@/components/ProfileDropdown";

// defines the shape/structure of the message object that will be sent to the API route
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIRecommendationsPage() {
  // creates state to store the chat messages 
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or anything else!"
    }
  ]);
  const [inputValue, setInputValue] = useState(""); // creates state to store the user's input message
  const [isLoading, setIsLoading] = useState(false); // creates state to track whether the AI is currently generating a reponse
  const [userId, setUserId] = useState<string | null>(null); // stores the current user's ID
  const [conversationId, setConversationId] = useState<string | null>(null); // stores the current conversation ID
  const [isLoadingHistory, setIsLoadingHistory] = useState(true); // tracks if we're loading conversation history
  const [workoutStats, setWorkoutStats] = useState({
    totalWorkouts: 0,
    workoutsThisWeek: 0,
    currentStreak: 0,
    recentFocus: [] as string[],
  });
  const [goals, setGoals] = useState<any[]>([]);
  const router = useRouter(); // creates a router instance to allow navigation back to the previous page

  // Load conversation history when user is authenticated
  useEffect(() => {
    const unsubscribe = onAuthChanged(async (user: FirebaseUser | null) => {
      if (!user) {
        router.replace('/');
      } else {
        setUserId(user.uid); // store user ID for API calls
        
        // Load conversation history and workout stats
        try {
          setIsLoadingHistory(true);
          
          // Load conversation, workouts, and goals in parallel
          const [conversation, workouts, userGoals] = await Promise.all([
            getCurrentConversation(),
            fetchWorkouts(),
            fetchGoals(),
          ]);
          
          // Set goals
          setGoals(userGoals);
          
          // Calculate workout statistics
          if (workouts && workouts.length > 0) {
            const now = new Date();
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
            startOfWeek.setHours(0, 0, 0, 0);
            
            // Workouts this week
            const workoutsThisWeek = workouts.filter((w: any) => {
              if (!w.date) return false;
              const workoutDate = w.date?.toDate?.() || new Date(w.date);
              return workoutDate >= startOfWeek;
            }).length;
            
            // Calculate streak (consecutive days with workouts)
            let streak = 0;
            const sortedWorkouts = (workouts as any[])
              .filter((w: any) => w.date) // Filter out workouts without dates
              .sort((a: any, b: any) => {
                const dateA = a.date?.toDate?.() || new Date(a.date);
                const dateB = b.date?.toDate?.() || new Date(b.date);
                return dateB.getTime() - dateA.getTime();
              });
            
            if (sortedWorkouts.length > 0) {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              let checkDate = new Date(today);
              
              for (const workout of sortedWorkouts) {
                const workoutDate = (workout as any).date?.toDate?.() || new Date((workout as any).date);
                workoutDate.setHours(0, 0, 0, 0);
                
                if (workoutDate.getTime() === checkDate.getTime()) {
                  streak++;
                  checkDate.setDate(checkDate.getDate() - 1);
                } else if (workoutDate.getTime() < checkDate.getTime()) {
                  // Gap found, streak broken
                  break;
                }
              }
            }
            
            // Get recent focus (most common exercises from last 10 workouts)
            const exerciseFrequency: Record<string, number> = {};
            sortedWorkouts.slice(0, 10).forEach((workout: any) => {
              workout.exercises?.forEach((ex: any) => {
                const exName = ex.name?.toLowerCase() || "";
                if (exName) {
                  exerciseFrequency[exName] = (exerciseFrequency[exName] || 0) + 1;
                }
              });
            });
            
            const recentFocus = Object.entries(exerciseFrequency)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 3)
              .map(([name]) => name.charAt(0).toUpperCase() + name.slice(1));
            
            setWorkoutStats({
              totalWorkouts: workouts.length,
              workoutsThisWeek,
              currentStreak: streak,
              recentFocus,
            });
          }
          
          // Load conversation
          if (conversation && conversation.messages && conversation.messages.length > 0) {
            setConversationId(conversation.id);
            console.log("Loaded conversation with", conversation.messages.length, "messages");
            
            // Convert Firestore messages to Message format
            const loadedMessages: Message[] = conversation.messages
              .filter(msg => msg && msg.content && msg.role) // Filter out any invalid messages
              .map(msg => ({
                role: msg.role as 'user' | 'assistant',
                content: msg.content || "",
              }));
            
            console.log("Valid messages after filtering:", loadedMessages.length);
            
            if (loadedMessages.length > 0) {
              setMessages(loadedMessages);
            } else {
              console.log("No valid messages found, creating new conversation");
              // If no valid messages, create new conversation
              const newConv = await createNewConversation();
              if (newConv) {
                setConversationId(newConv.id);
                setMessages([{
                  role: 'assistant',
                  content: newConv.messages[0]?.content || "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or anything else!"
                }]);
              }
            }
          } else {
            console.log("No conversation found, creating new one");
            // Create new conversation if none exists
            const newConv = await createNewConversation();
            if (newConv) {
              setConversationId(newConv.id);
              setMessages([{
                role: 'assistant',
                content: newConv.messages[0]?.content || "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or anything else!"
              }]);
            }
          }
        } catch (error) {
          console.error("Error loading conversation:", error);
          // On error, still show welcome message
          setMessages([{
            role: 'assistant',
            content: "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or anything else!"
          }]);
        } finally {
          setIsLoadingHistory(false);
        }
      }
    });

    return () => unsubscribe();
  }, [router]); 

  // handles the sending of a message to gemini
  const handleSend = async () => {
    // prevents the function from running if the input is empty or the AI is already generating a response
    if (!inputValue.trim() || isLoading) return;
    
    // Warn if userId is not set (but still allow sending - workout data just won't be included)
    if (!userId) {
      console.warn("userId is not set - workout data will not be included in this request");
    }

    const newUserMessage: Message = {
      role: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, newUserMessage]); // updates the messages state with the new user message
    
    // Save user message to database
    if (conversationId) {
      try {
        await addMessageToConversation(conversationId, {
          role: 'user',
          content: inputValue,
        });
      } catch (error) {
        console.error("Error saving user message:", error);
      }
    }
    
    const userMessage = inputValue; 
    setInputValue(""); // clears the input value to prepare for the next message
    setIsLoading(true); // sets the loading state to true to indicate that the AI is generating a response

    try {
      // Fetch workouts and goals on client side (since server-side Firestore access requires Admin SDK)
      let workouts: any[] = [];
      let goals: any[] = [];
      if (userId) {
        try {
          [workouts, goals] = await Promise.all([
            fetchWorkouts(),
            fetchGoals(),
          ]);
          console.log("Fetched workouts on client:", workouts.length);
          console.log("Fetched goals on client:", goals.length);
        } catch (error) {
          console.error("Error fetching data on client:", error);
        }
      }
      
      // prepares the conversation history (last 10 messages for context)
      const recentHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }));
      
      // Keep loading state true to show "Thinking..." spinner
      // We'll set it to false when first chunk arrives

      // makes the HTTP POST request to the API route to send the user's message to gemini
      console.log("Sending request with userId:", userId, "and", workouts.length, "workouts", "and", goals.length, "goals");
      const response = await fetch("/api/gemini", { 
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: recentHistory,
          userId: userId, // pass user ID for reference
          workouts: workouts, // pass workouts data directly from client
          goals: goals, // pass goals data directly from client
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to get AI response");
      }

      // Check if response is streaming
      if (!response.body) {
        throw new Error("No response body");
      }

      // Create placeholder message for streaming (but don't add it yet - wait for first chunk)
      let streamingMessageAdded = false;

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        // Decode the chunk
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.text) {
                // On first chunk, add the message and hide loading spinner
                if (!streamingMessageAdded) {
                  streamingMessageAdded = true;
                  setIsLoading(false); // Hide "Thinking..." spinner
                  const streamingMessage: Message = {
                    role: "assistant",
                    content: ""
                  };
                  setMessages(prev => [...prev, streamingMessage]);
                  
                  // Create assistant message in database
                  if (conversationId) {
                    try {
                      await addMessageToConversation(conversationId, {
                        role: 'assistant',
                        content: "",
                      });
                    } catch (error) {
                      console.error("Error creating assistant message:", error);
                    }
                  }
                }
                
                accumulatedText += data.text;
                
                // Update the last message with accumulated text
                setMessages(prev => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = {
          role: "assistant",
                    content: accumulatedText
                  };
                  return newMessages;
                });
                
                // Update message in database (debounced - only every 500ms to avoid too many writes)
                if (conversationId && streamingMessageAdded) {
                  // Use a simple debounce - update every 500ms
                  if (!(window as any).lastDbUpdate) {
                    (window as any).lastDbUpdate = Date.now();
                  }
                  if (Date.now() - (window as any).lastDbUpdate > 500) {
                    (window as any).lastDbUpdate = Date.now();
                    updateLastMessage(conversationId, accumulatedText).catch(err => 
                      console.error("Error updating message:", err)
                    );
                  }
                }
              }
              
              if (data.done) {
                // Streaming complete - final update to database
                if (conversationId && accumulatedText) {
                  try {
                    await updateLastMessage(conversationId, accumulatedText);
                  } catch (error) {
                    console.error("Error saving final message:", error);
                  }
                }
        return;
              }
            } catch (e) {
              // Skip invalid JSON lines
              console.error("Error parsing stream data:", e);
            }
          }
        }
      }
    } catch (err: any) {
      // Remove the empty streaming message if there was an error
      setMessages(prev => {
        const newMessages = [...prev];
        // Remove last message if it's empty (the streaming placeholder)
        if (newMessages[newMessages.length - 1]?.content === "") {
          newMessages.pop();
        }
        // Add error message
        newMessages.push({
          role: 'assistant',
          content: `Sorry, I encountered an error: ${err.message || "Please try again later."}`
        });
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: '#D50032' }} />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: '#0033A0' }}>AI Workout Assistant</h1>
          </div>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-8 py-8 flex gap-6">
        {/* Sidebar */}
        <aside className="w-80 flex-shrink-0">
          <Card className="p-6 sticky top-8 shadow-lg border-2" style={{ borderColor: '#0033A0', backgroundColor: '#f8fafc' }}>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-5 h-5" style={{ color: '#0033A0' }} />
                  <h4 style={{ color: '#0033A0' }}>Workout Log Summary</h4>
                </div>
                <div className="text-sm space-y-2 text-gray-700">
                  <div className="flex justify-between"><span>Total Workouts:</span><span className="font-medium">{workoutStats.totalWorkouts}</span></div>
                  <div className="flex justify-between"><span>This Week:</span><span className="font-medium">{workoutStats.workoutsThisWeek}</span></div>
                  <div className="flex justify-between"><span>Current Streak:</span>
                    <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>
                      {workoutStats.currentStreak} {workoutStats.currentStreak === 1 ? 'day' : 'days'}
                    </Badge>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="text-sm space-y-1 text-gray-700">
                  <p className="font-medium">Recent focus:</p>
                  {workoutStats.recentFocus.length > 0 ? (
                    workoutStats.recentFocus.map((exercise, idx) => (
                      <p key={idx} className="text-xs">• {exercise}</p>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">No recent workouts</p>
                  )}
                </div>
              </div>
              
              <Separator />
              
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-5 h-5" style={{ color: '#D50032' }} />
                  <h4 style={{ color: '#D50032' }}>Goals</h4>
                </div>
                {goals.length === 0 ? (
                  <p className="text-sm text-gray-500">No goals set yet</p>
                ) : (
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">{goals.filter(g => !g.completed).length}</span> active, <span className="font-medium">{goals.filter(g => g.completed).length}</span> completed
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {goals.filter(g => !g.completed).slice(0, 5).map((goal) => (
                        <div key={goal.id} className="text-xs p-2 bg-white rounded border border-gray-200">
                          <p className="font-medium text-gray-800">{goal.title}</p>
                          {goal.dueDate && (
                            <p className="text-gray-500 mt-1">
                              Due: {new Date(goal.dueDate?.toDate?.() || goal.dueDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </aside>

        {/* Chat */}
        <div className="flex-1 flex flex-col">
          <Card className="flex-1 flex flex-col shadow-lg border-2" style={{ borderColor: '#D50032', backgroundColor: '#f8fafc' }}>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoadingHistory ? (
                <div className="flex justify-center items-center h-full">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#D50032' }} />
                    <p className="text-gray-500">Loading conversation...</p>
                  </div>
                </div>
              ) : (
                <>
              {messages.map((message, i) => (
                <div key={i} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-2xl rounded-lg p-4 ${message.role === "user" ? "text-white" : "bg-gray-100 text-gray-900"}`}
                    style={message.role === "user" ? { backgroundColor: "#D50032" } : {}}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-2xl rounded-lg p-4 bg-gray-100 text-gray-900">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <p className="text-sm text-gray-500">Thinking...</p>
                    </div>
                  </div>
                </div>
              )}
                </>
              )}
            </div>

            <Separator />

            {/* Input Box */}
            <div className="p-6">
              <div className="flex gap-3">
                <Input
                  placeholder="Ask about workouts, form tips, or nutrition…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                  disabled={isLoading}
                  className="flex-1 h-12 rounded-lg"
                />
                <Button
                  onClick={handleSend}
                  disabled={isLoading || !inputValue.trim()}
                  className="h-12 px-6 rounded-lg text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: "#D50032" }}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                  <Send className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
