'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, MessageSquare, Send, Activity, UtensilsCrossed, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";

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
  const router = useRouter(); // creates a router instance to allow navigation back to the previous page

  // Protect route - redirect to login if not authenticated
  useEffect(() => {
    const unsubscribe = onAuthChanged((user: FirebaseUser | null) => {
      if (!user) {
        router.replace('/');
      }
    });

    return () => unsubscribe();
  }, [router]); 

  // handles the sending of a message to gemini
  const handleSend = async () => {
    // prevents the function from running if the input is empty or the AI is already generating a response
    if (!inputValue.trim() || isLoading) return;

    const newUserMessage: Message = {
      role: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, newUserMessage]); // updates the messages state with the new user message
    const userMessage = inputValue; 
    setInputValue(""); // clears the input value to prepare for the next message
    setIsLoading(true); // sets the loading state to true to indicate that the AI is generating a response

    try {
      // prepares the conversation history (last 10 messages for context)
      const recentHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }));
      
      // makes the HTTP POST request to the API route to send the user's message to gemini
      const response = await fetch("/api/gemini", { 
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: recentHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get AI response");
      }

      const aiResponse: Message = {
        role: "assistant",
        content: data.message
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I encountered an error: ${err.message || "Please try again later."}`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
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
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: '#0033A0' }}>AI Workout Assistant</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-8 py-8 flex gap-6">
        {/* Sidebar */}
        <aside className="w-80 flex-shrink-0">
          <Card className="p-6 sticky top-8">
            <h3 className="mb-4" style={{ color: '#D50032' }}>Context Data</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5" style={{ color: '#0033A0' }} />
                  <h4 style={{ color: '#0033A0' }}>Workout Log Summary</h4>
                </div>
                <div className="text-sm space-y-2 text-gray-700">
                  <div className="flex justify-between"><span>Total Workouts:</span><span>127</span></div>
                  <div className="flex justify-between"><span>This Week:</span><span>4</span></div>
                  <div className="flex justify-between"><span>Current Streak:</span>
                    <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>7 days</Badge>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="text-sm space-y-1 text-gray-700">
                  <p>Recent focus:</p>
                  <p className="text-xs">• Push-Pull-Legs split</p>
                  <p className="text-xs">• Progressive overload</p>
                  <p className="text-xs">• Compound movements</p>
                </div>
              </div>

              <Separator />

              {/* Food Log */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <UtensilsCrossed className="w-5 h-5" style={{ color: '#0033A0' }} />
                  <h4 style={{ color: '#0033A0' }}>Food Log Summary</h4>
                </div>
                <div className="text-sm space-y-2 text-gray-700">
                  <div className="flex justify-between"><span>Avg Calories:</span><span>2,400</span></div>
                  <div className="flex justify-between"><span>Protein/day:</span><span>165g</span></div>
                  <div className="flex justify-between"><span>Hydration:</span>
                    <Badge variant="outline" style={{ borderColor: '#0033A0', color: '#0033A0' }}>Good</Badge>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="text-sm space-y-1 text-gray-700">
                  <p>Recent meals:</p>
                  <p className="text-xs">• Chicken & rice bowls</p>
                  <p className="text-xs">• Greek yogurt parfaits</p>
                  <p className="text-xs">• Protein shakes</p>
                </div>
              </div>
            </div>
          </Card>
        </aside>

        {/* Chat */}
        <div className="flex-1 flex flex-col">
          <Card className="flex-1 flex flex-col shadow-md">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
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
