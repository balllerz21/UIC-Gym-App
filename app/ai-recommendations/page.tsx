// 'use client';

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { ArrowLeft, MessageSquare, Send, Activity, UtensilsCrossed } from "lucide-react";
// import { useState } from "react";
// import { useRouter } from "next/navigation";

// interface Message {
//   role: 'user' | 'assistant';
//   content: string;
// }

// export default function AIRecommendationsPage() {
//   const [messages, setMessages] = useState<Message[]>([
//     {
//       role: 'assistant',
//       content: "Hi! I'm your AI workout assistant. I can help you with training plans, form advice, nutrition tips, and more. How can I help you today?"
//     }
//   ]);
//   const [inputValue, setInputValue] = useState("");
//   const router = useRouter();

//   const handleSend = () => {
//     if (!inputValue.trim()) return;

//     const newUserMessage: Message = {
//       role: 'user',
//       content: inputValue
//     };

//     setMessages(prev => [...prev, newUserMessage]);
//     setInputValue("");

//     // Simulate AI response
//     setTimeout(() => {
//       const aiResponse: Message = {
//         role: 'assistant',
//         content: "Based on your recent workout logs, I recommend focusing on progressive overload. Try increasing your bench press weight by 5 lbs next session, or add an extra rep to each set. Remember to maintain proper form!"
//       };
//       setMessages(prev => [...prev, aiResponse]);
//     }, 1000);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col">
//       {/* Header */}
//       <header className="bg-white border-b-2 shadow-sm" style={{ borderBottomColor: '#D50032' }}>
//         <div className="max-w-7xl mx-auto px-8 py-4 flex items-center gap-4">
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => router.back()}
//             className="hover:bg-gray-100 rounded-lg"
//           >
//             <ArrowLeft className="w-5 h-5" style={{ color: '#D50032' }} />
//           </Button>
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#0033A0' }}>
//               <MessageSquare className="w-6 h-6 text-white" />
//             </div>
//             <h1 style={{ color: '#0033A0' }}>AI Workout Assistant</h1>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <div className="flex-1 max-w-7xl w-full mx-auto px-8 py-8 flex gap-6">
//         {/* Sidebar - User Data Summary */}
//         <aside className="w-80 flex-shrink-0">
//           <Card className="p-6 sticky top-8">
//             <h3 className="mb-4" style={{ color: '#D50032' }}>Context Data</h3>
            
//             <div className="space-y-4">
//               {/* Workout Log Summary */}
//               <div>
//                 <div className="flex items-center gap-2 mb-2">
//                   <Activity className="w-5 h-5" style={{ color: '#0033A0' }} />
//                   <h4 style={{ color: '#0033A0' }}>Workout Log Summary</h4>
//                 </div>
//                 <div className="text-sm space-y-2 text-gray-700">
//                   <div className="flex justify-between">
//                     <span>Total Workouts:</span>
//                     <span>127</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>This Week:</span>
//                     <span>4</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>Current Streak:</span>
//                     <Badge style={{ backgroundColor: '#D50032', color: 'white' }}>7 days</Badge>
//                   </div>
//                 </div>
//                 <Separator className="my-3" />
//                 <div className="text-sm space-y-1 text-gray-700">
//                   <p>Recent focus:</p>
//                   <p className="text-xs">• Push-Pull-Legs split</p>
//                   <p className="text-xs">• Progressive overload</p>
//                   <p className="text-xs">• Compound movements</p>
//                 </div>
//               </div>

//               <Separator />

//               {/* Food Log Summary */}
//               <div>
//                 <div className="flex items-center gap-2 mb-2">
//                   <UtensilsCrossed className="w-5 h-5" style={{ color: '#0033A0' }} />
//                   <h4 style={{ color: '#0033A0' }}>Food Log Summary</h4>
//                 </div>
//                 <div className="text-sm space-y-2 text-gray-700">
//                   <div className="flex justify-between">
//                     <span>Avg Calories:</span>
//                     <span>2,400</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>Protein/day:</span>
//                     <span>165g</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>Hydration:</span>
//                     <Badge variant="outline" style={{ borderColor: '#0033A0', color: '#0033A0' }}>Good</Badge>
//                   </div>
//                 </div>
//                 <Separator className="my-3" />
//                 <div className="text-sm space-y-1 text-gray-700">
//                   <p>Recent meals:</p>
//                   <p className="text-xs">• Chicken & rice bowls</p>
//                   <p className="text-xs">• Greek yogurt parfaits</p>
//                   <p className="text-xs">• Protein shakes</p>
//                 </div>
//               </div>
//             </div>
//           </Card>
//         </aside>

//         {/* Chat Area */}
//         <div className="flex-1 flex flex-col">
//           <Card className="flex-1 flex flex-col shadow-md">
//             {/* Messages */}
//             <div className="flex-1 overflow-y-auto p-6 space-y-4">
//               {messages.map((message, index) => (
//                 <div
//                   key={index}
//                   className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
//                 >
//                   <div
//                     className={`max-w-2xl rounded-lg p-4 ${
//                       message.role === 'user'
//                         ? 'text-white'
//                         : 'bg-gray-100 text-gray-900'
//                     }`}
//                     style={message.role === 'user' ? { backgroundColor: '#D50032' } : {}}
//                   >
//                     <p>{message.content}</p>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <Separator />

//             {/* Input Area */}
//             <div className="p-6">
//               <div className="flex gap-3">
//                 <Input
//                   placeholder="Ask about workouts, nutrition, form tips..."
//                   value={inputValue}
//                   onChange={(e) => setInputValue(e.target.value)}
//                   onKeyPress={(e) => e.key === 'Enter' && handleSend()}
//                   className="flex-1 h-12 rounded-lg"
//                 />
//                 <Button
//                   onClick={handleSend}
//                   className="h-12 px-6 rounded-lg text-white transition-all hover:opacity-90"
//                   style={{ backgroundColor: '#D50032' }}
//                 >
//                   <Send className="w-5 h-5" />
//                 </Button>
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }

'use client';

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, MessageSquare, Send, Activity, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

async function fetchGluteExercises() {
  const res = await fetch("/api/exercises?muscle=back");

  if (!res.ok) throw new Error("Failed to fetch exercises");

  const data = await res.json();
  return data.results.slice(0, 5); 
}
export default function AIRecommendationsPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or nutrition!"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const router = useRouter();

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const newUserMessage: Message = {
      role: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, newUserMessage]);

    const text = inputValue.toLowerCase().trim();
    setInputValue("");

    try {
      // If user asks about glutes
      if (
          text.includes("back")
      ) {
        const exercises = await fetchGluteExercises();

        const formatted = exercises
          .map((ex: any) => `• ${ex.name} (${ex.bodyParts?.join(", ")})`)
          .join("\n");

        const aiResponse: Message = {
          role: "assistant",
          content: `Here are some back exercises:\n\n${formatted}`
        };

        setMessages(prev => [...prev, aiResponse]);
        return;
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Try asking me about glutes to test the ExerciseDB backend!"
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "Error getting exercises  — your backend might be down."
        }
      ]);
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
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Input Box */}
            <div className="p-6">
              <div className="flex gap-3">
                <Input
                  placeholder="Ask about workouts…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 h-12 rounded-lg"
                />
                <Button
                  onClick={handleSend}
                  className="h-12 px-6 rounded-lg text-white hover:opacity-90"
                  style={{ backgroundColor: "#D50032" }}
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
