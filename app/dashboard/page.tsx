// 'use client';
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Mic, MessageSquare, Calendar, Flame, Activity, ChevronDown, Loader2, Target, Plus, Check, Trash2, ChevronRight, Edit2, Dumbbell } from "lucide-react";
// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import ProfileDropdown from "@/components/ProfileDropdown";
// import { onAuthChanged } from "@/app/utils/auth";
// import type { User as FirebaseUser } from "firebase/auth";
// import { fetchGoals, createGoal, updateGoal, deleteGoal, type Goal } from "@/app/utils/goals";
// import { fetchWorkouts, getWeeklySummary } from "@/app/utils/workouts";

// type NormalizedWorkout = {
//   id?: string;
//   workoutDate: Date;
//   duration?: number | string;
//   exercises?: Array<{
//     name?: string;
//     sets?: number | string;
//     reps?: number | string;
//     weight?: number | string;
//   }>;
//   name?: string;
//   title?: string;
//   workoutType?: string;
//   [key: string]: any;
// };
// export default function DashboardPage() {
//   const [weeklyOpen, setWeeklyOpen] = useState(false);
//   const [workoutStats, setWorkoutStats] = useState({
//     totalWorkouts: 0,
//     workoutsThisWeek: 0,
//     currentStreak: 0,
//   });
//   const [recentWorkout, setRecentWorkout] = useState<NormalizedWorkout | null>(
//     null
//   );
//   const [weeklySummary, setWeeklySummary] = useState<any[]>([]);
//   const [loadingDashboard, setLoadingDashboard] = useState(true);
//   const [goals, setGoals] = useState<Goal[]>([]);
//   const [loadingGoals, setLoadingGoals] = useState(true);
//   const [showGoalDialog, setShowGoalDialog] = useState(false);
//   const [newGoalTitle, setNewGoalTitle] = useState("");
//   const [newGoalDescription, setNewGoalDescription] = useState("");
//   const [newGoalDueDate, setNewGoalDueDate] = useState<Date | undefined>(undefined);
//   const [isCreatingGoal, setIsCreatingGoal] = useState(false);
//   const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
//   const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
//   const [editGoalTitle, setEditGoalTitle] = useState("");
//   const [editGoalDescription, setEditGoalDescription] = useState("");
//   const [editGoalDueDate, setEditGoalDueDate] = useState<Date | undefined>(undefined);
//   const [isUpdatingGoal, setIsUpdatingGoal] = useState(false);
//   const router = useRouter();
//   // ---------------------------
//   // FIXED normalizeDate
//   // ---------------------------
//   const normalizeDate = (value: any): Date | null => {
//     if (!value) return null;
//     if (typeof value.toDate === "function") return value.toDate();
//     if (value instanceof Date) return value;
//     if (typeof value === "string") {
//       return new Date(value + "T00:00:00");
//     }
//     const d = new Date(value);
//     return isNaN(d.getTime()) ? null : d;
//   };
//   const formatWorkoutName = (workout: NormalizedWorkout | null) => {
//     if (!workout) return "Workout";
//     const baseName =
//       workout.name ||
//       workout.title ||
//       workout.workoutType ||
//       workout.exercises?.[0]?.name;
//     if (!baseName) return "Workout";
//     return baseName.charAt(0).toUpperCase() + baseName.slice(1);
//   };
//   const formatDuration = (duration?: number | string) => {
//     if (duration == null || duration === "") return "--";
//     if (typeof duration === "number") return `${duration} min`;
//     return duration;
//   };
//   const formatDateLabel = (date?: Date) => {
//     if (!date) return "";
//     return date.toLocaleDateString(undefined, {
//       month: "long",
//       day: "numeric",
//       year: "numeric",
//     });
//   };

//   const formatDateForPicker = (date?: Date) => {
//     if (!date) return "";
//     return date.toLocaleDateString(undefined, {
//       month: "long",
//       day: "numeric",
//       year: "numeric",
//     });
//   };

//   // Protect route - redirect to login if not authenticated
//   // ------------------------------------
//   // AUTH + DASHBOARD LOAD
//   // ------------------------------------
//   useEffect(() => {
//     let isMounted = true;

//     const unsubscribe = onAuthChanged(async (user: FirebaseUser | null) => {
//       if (!user) {
//         router.replace("/");
//         return;
//       }
//       setLoadingDashboard(true);
//       try {
//         // Load workouts and goals in parallel
//         const [workouts, userGoals] = await Promise.all([
//           fetchWorkouts(),
//           fetchGoals(),
//         ]);
        
//         if (!isMounted) return;

//         // Set goals
//         setGoals(userGoals);
//         setLoadingGoals(false);

//         // Normalize workouts safely
//         const normalized = (workouts as any[])
//           .map((workout: any) => {
//             if (!workout) return null;
//             const workoutDate = normalizeDate(workout.date);
//             if (!workoutDate) return null;
//             return { ...workout, workoutDate } as NormalizedWorkout;
//           })
//           .filter(Boolean)
//           .sort((a: any, b: any) => {
//             if (!a || !b) return 0;
//             return b.workoutDate.getTime() - a.workoutDate.getTime();
//           });
//         // -------- Week calculations --------
//         const now = new Date();
//         const startOfWeek = new Date(now);
//         startOfWeek.setDate(now.getDate() - now.getDay());
//         startOfWeek.setHours(0, 0, 0, 0);
//         const workoutsThisWeek = normalized.filter(
//           (w:any) => w.workoutDate >= startOfWeek
//         ).length;
//         // -------- Streak Calculation --------
//         let streak = 0;
//         if (normalized.length > 0) {
//           const today = new Date();
//           today.setHours(0, 0, 0, 0);
//           let checkDate = new Date(today);
//           for (const workout of normalized) {
//             if (!workout) continue;
//             const wd = new Date(workout.workoutDate);
//             wd.setHours(0, 0, 0, 0);
//             if (wd.getTime() === checkDate.getTime()) {
//               streak++;
//               checkDate.setDate(checkDate.getDate() - 1);
//             } else if (wd.getTime() < checkDate.getTime()) {
//               break;
//             }
//           }
//         }
//         setWorkoutStats({
//           totalWorkouts: normalized.length,
//           workoutsThisWeek,
//           currentStreak: streak,
//         });
//         setRecentWorkout(normalized[0] || null);
//         // -------- Weekly Summary --------
//         const backendSummary = (await getWeeklySummary()) ?? [];
//         const formatted = backendSummary
//           .filter(Boolean)
//           .map((w: any) => {
//             const d = normalizeDate(w.date) ?? new Date(0);
//             return {
//               id: w.id,
//               dateObj: d,
//               label: d.toLocaleDateString(undefined, { weekday: "long" }),
//               name: w.exercises?.[0]?.name || w.name || "Workout",
//               durationLabel: formatDuration(w.duration),
//               exercises: w.exercises || [],
//             };
//           });
//         setWeeklySummary(formatted);
//       } catch (err) {
//         console.error("Dashboard load error:", err);
//         if (isMounted) {
//           setWorkoutStats({
//             totalWorkouts: 0,
//             workoutsThisWeek: 0,
//             currentStreak: 0,
//           });
//           setRecentWorkout(null);
//           setWeeklySummary([]);
//           setGoals([]);
//           setLoadingGoals(false);
//         }
//       } finally {
//         if (isMounted) setLoadingDashboard(false);
//       }
//     });
//     return () => {
//       isMounted = false;
//       unsubscribe();
//     };
//   }, [router]);
//   const handleNavigate = (page: string) => {
//     router.push(`/${page}`);
//   };

//   const handleCreateGoal = async () => {
//     if (!newGoalTitle.trim()) return;
    
//     setIsCreatingGoal(true);
//     try {
//       const goal = await createGoal(
//         newGoalTitle.trim(), 
//         newGoalDescription.trim() || undefined,
//         newGoalDueDate || undefined
//       );
//       if (goal) {
//         setGoals(prev => [goal, ...prev]);
//         setNewGoalTitle("");
//         setNewGoalDescription("");
//         setNewGoalDueDate(undefined);
//         setShowGoalDialog(false);
//       }
//     } catch (error) {
//       console.error("Error creating goal:", error);
//       alert("Failed to create goal. Please try again.");
//     } finally {
//       setIsCreatingGoal(false);
//     }
//   };
//   const handleEditGoal = (goal: Goal) => {
//     setEditingGoal(goal);
//     setEditGoalTitle(goal.title);
//     setEditGoalDescription(goal.description || "");
//     const dueDate = normalizeDate(goal.dueDate);
//     setEditGoalDueDate(dueDate || undefined);
//   };
//   const handleUpdateGoal = async () => {
//     if (!editingGoal || !editGoalTitle.trim()) return;
    
//     setIsUpdatingGoal(true);
//     try {
//       await updateGoal(editingGoal.id, {
//         title: editGoalTitle.trim(),
//         description: editGoalDescription.trim() || undefined,
//         dueDate: editGoalDueDate || null,
//       });
      
//       setGoals(prev => prev.map(goal => 
//         goal.id === editingGoal.id 
//           ? { ...goal, title: editGoalTitle.trim(), description: editGoalDescription.trim() || undefined, dueDate: editGoalDueDate || undefined }
//           : goal
//       ));
      
//       setEditingGoal(null);
//       setEditGoalTitle("");
//       setEditGoalDescription("");
//       setEditGoalDueDate(undefined);
//     } catch (error) {
//       console.error("Error updating goal:", error);
//       alert("Failed to update goal. Please try again.");
//     } finally {
//       setIsUpdatingGoal(false);
//     }
//   };
//   const getDueDateStatus = (dueDate: any) => {
//     if (!dueDate) return null;
//     const date = normalizeDate(dueDate);
//     if (!date) return null;
    
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const due = new Date(date);
//     due.setHours(0, 0, 0, 0);
    
//     const diffTime = due.getTime() - today.getTime();
//     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
//     if (diffDays < 0) return { status: 'overdue', days: Math.abs(diffDays) };
//     if (diffDays === 0) return { status: 'today', days: 0 };
//     if (diffDays <= 3) return { status: 'soon', days: diffDays };
//     return { status: 'upcoming', days: diffDays };
//   };
//   const handleToggleGoal = async (goalId: string, currentCompleted: boolean) => {
//     try {
//       await updateGoal(goalId, { completed: !currentCompleted });
//       setGoals(prev => prev.map(goal => 
//         goal.id === goalId ? { ...goal, completed: !currentCompleted } : goal
//       ));
//     } catch (error) {
//       console.error("Error updating goal:", error);
//       alert("Failed to update goal. Please try again.");
//     }
//   };
//   const handleDeleteGoal = async (goalId: string) => {
//     if (!confirm("Are you sure you want to delete this goal?")) return;
    
//     try {
//       await deleteGoal(goalId);
//       setGoals(prev => prev.filter(goal => goal.id !== goalId));
//       // Remove from expanded set if it was expanded
//       setExpandedDescriptions(prev => {
//         const newSet = new Set(prev);
//         newSet.delete(goalId);
//         return newSet;
//       });
//     } catch (error) {
//       console.error("Error deleting goal:", error);
//       alert("Failed to delete goal. Please try again.");
//     }
//   };
//   const toggleDescription = (goalId: string) => {
//     setExpandedDescriptions(prev => {
//       const newSet = new Set(prev);
//       if (newSet.has(goalId)) {
//         newSet.delete(goalId);
//       } else {
//         newSet.add(goalId);
//       }
//       return newSet;
//     });
//   };

//   // ------------------------------------
//   // UI STARTS HERE
//   // ------------------------------------
//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* HEADER */}
//       <header
//         className="bg-white border-b-2 shadow-sm"
//         style={{ borderBottomColor: "#D50032" }}
//       >
//         <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div
//               className="w-10 h-10 rounded-lg flex items-center justify-center"
//               style={{ backgroundColor: "#D50032" }}
//             >
//               <Activity className="w-6 h-6 text-white" />
//             </div>
//             <h1 style={{ color: "#D50032" }}>UIC Gym Tracker</h1>
//           </div>
//           <ProfileDropdown />
//         </div>
//       </header>
//       {/* MAIN CONTENT */}
//       <main className="max-w-7xl mx-auto px-8 py-8">
//         {/* ACTION BUTTONS */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
//           {/* VOICE LOG */}
//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: "#D50032" }}
//             onClick={() => handleNavigate("log-workout")}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div
//                 className="w-16 h-16 rounded-full flex items-center justify-center"
//                 style={{ backgroundColor: "#D50032" }}
//               >
//                 <Mic className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: "#D50032" }}>Speech-to-Text Workout Log</h3>
//               <p className="text-gray-600">
//                 Record your workouts with voice commands
//               </p>
//             </div>
//           </Card>
//           {/* AI Assistant */}
//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: "#0033A0" }}
//             onClick={() => handleNavigate("ai-recommendations")}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div
//                 className="w-16 h-16 rounded-full flex items-center justify-center"
//                 style={{ backgroundColor: "#0033A0" }}
//               >
//                 <MessageSquare className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: "#0033A0" }}>AI Workout Assistant</h3>
//               <p className="text-gray-600">Get personalized training advice</p>
//             </div>
//           </Card>
//           {/* Calendar */}
//           <Card
//             className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
//             style={{ borderColor: "#D50032" }}
//             onClick={() => handleNavigate("calendar")}
//           >
//             <div className="flex flex-col items-center text-center space-y-4">
//               <div
//                 className="w-16 h-16 rounded-full flex items-center justify-center"
//                 style={{ backgroundColor: "#D50032" }}
//               >
//                 <Calendar className="w-8 h-8 text-white" />
//               </div>
//               <h3 style={{ color: "#D50032" }}>Calendar & Events</h3>
//               <p className="text-gray-600">
//                 Schedule and track your training
//               </p>
//             </div>
//           </Card>
//         </div>
//         {/* STATS CARD */}
//         <Card className="p-6 shadow-md">
//           <h2 className="mb-6" style={{ color: "#D50032" }}>
//             Stats & Progress
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//             {/* STREAK */}
//             <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
//               <div
//                 className="w-12 h-12 rounded-full flex items-center justify-center"
//                 style={{ backgroundColor: "#D50032" }}
//               >
//                 <Flame className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">Current Streak</p>
//                 <p className="text-2xl" style={{ color: "#D50032" }}>
//                   {loadingDashboard
//                     ? "--"
//                     : `${workoutStats.currentStreak} ${
//                         workoutStats.currentStreak === 1 ? "Day" : "Days"
//                       }`}
//                 </p>
//               </div>
//             </div>

//             {/* WEEK COUNT */}
//             <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
//               <div
//                 className="w-12 h-12 rounded-full flex items-center justify-center"
//                 style={{ backgroundColor: "#0033A0" }}
//               >
//                 <Activity className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">This Week</p>
//                 <p className="text-2xl" style={{ color: "#0033A0" }}>
//                   {loadingDashboard
//                     ? "--"
//                     : `${workoutStats.workoutsThisWeek} Workouts`}
//                 </p>
//               </div>
//             </div>
//             {/* TOTAL */}
//             <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
//               <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
//                 <Activity className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <p className="text-gray-600">Total Logged</p>
//                 <p className="text-2xl text-gray-700">
//                   {loadingDashboard ? "--" : workoutStats.totalWorkouts}
//                 </p>
//               </div>
//             </div>
//           </div>
//           <Separator className="my-6" />

//           {/* RECENT WORKOUT */}
//           <div className="mb-6">
//             <h3 className="mb-3" style={{ color: "#0033A0" }}>
//               Recent Workout
//             </h3>

//             <div className="bg-white border rounded-lg p-4">
//               {loadingDashboard ? (
//                 <div className="flex items-center gap-2 text-gray-500">
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                   <p>Loading recent workout...</p>
//                 </div>
//               ) : recentWorkout ? (
//                 <>
//                   <div className="flex items-center justify-between mb-2">
//                     <p className="text-gray-900">
//                       {formatWorkoutName(recentWorkout)}
//                     </p>
//                     <Badge
//                       style={{ backgroundColor: "#D50032", color: "white" }}
//                     >
//                       Logged
//                     </Badge>
//                   </div>

//                   <p className="text-gray-600 text-sm mb-2">
//                     {formatDateLabel(recentWorkout.workoutDate)} •{" "}
//                     {formatDuration(recentWorkout.duration)}
//                   </p>

//                   <div className="space-y-1 text-sm text-gray-700">
//                     {recentWorkout.exercises?.slice(0, 3).map((exercise, idx) => (
//                       <p key={idx}>
//                         • {exercise.name || "Exercise"}{" "}
//                         {exercise.sets ? `${exercise.sets} sets` : ""}{" "}
//                         {exercise.reps ? `× ${exercise.reps}` : ""}{" "}
//                         {exercise.weight ? `@ ${exercise.weight}` : ""}
//                       </p>
//                     ))}

//                     {recentWorkout.exercises?.length === 0 && (
//                       <p className="text-gray-500">No exercises logged.</p>
//                     )}

//                     {recentWorkout.exercises &&
//                       recentWorkout.exercises.length > 3 && (
//                         <p className="text-xs text-gray-500">
//                           +{recentWorkout.exercises.length - 3} more exercises
//                         </p>
//                       )}
//                   </div>
//                 </>
//               ) : (
//                 <p className="text-gray-500 text-sm">
//                   Log your first workout to see it here.
//                 </p>
//               )}
//             </div>
//           </div>
//           <Separator className="my-6" />

//           {/* Goals */}
//           <div className="mb-6">
//             <div className="flex items-center justify-between mb-3">
//               <h3 style={{ color: '#0033A0' }}>Goals</h3>
//               <Dialog open={showGoalDialog} onOpenChange={setShowGoalDialog}>
//                 <DialogTrigger asChild>
//                   <Button 
//                     size="sm" 
//                     style={{ backgroundColor: '#0033A0', color: 'white' }}
//                     className="flex items-center gap-2"
//                   >
//                     <Plus className="w-4 h-4" />
//                     New Goal
//                   </Button>
//                 </DialogTrigger>
//                 <DialogContent className="bg-white [&>button]:hidden">
//                   <DialogHeader>
//                     <DialogTitle style={{ color: "#D50032" }}>Create New Goal</DialogTitle>
//                     <DialogDescription>
//                       Set a fitness goal to track your progress and stay motivated.
//                     </DialogDescription>
//                   </DialogHeader>
//                   <div className="space-y-4 py-4">
//                     <div className="space-y-2">
//                       <label htmlFor="goal-title" className="text-sm font-medium">
//                         Goal Title *
//                       </label>
//                       <Input
//                         id="goal-title"
//                         placeholder="e.g., Run 5K, Bench 225lbs, Lose 10lbs"
//                         value={newGoalTitle}
//                         onChange={(e) => setNewGoalTitle(e.target.value)}
//                         onKeyDown={(e) => {
//                           if (e.key === 'Enter' && !e.shiftKey) {
//                             e.preventDefault();
//                             handleCreateGoal();
//                           }
//                         }}
//                       />
//                     </div>
//                     <div className="space-y-2">
//                       <label htmlFor="goal-description" className="text-sm font-medium">
//                         Description (optional)
//                       </label>
//                       <Textarea
//                         id="goal-description"
//                         placeholder="Add more details about your goal..."
//                         value={newGoalDescription}
//                         onChange={(e) => setNewGoalDescription(e.target.value)}
//                         rows={3}
//                       />
//                     </div>
//                     <div className="space-y-2">
//                       <label htmlFor="goal-due-date" className="text-sm font-medium">
//                         Due Date (optional)
//                       </label>
//                       <input
//                         id="goal-due-date"
//                         type="date"
//                         className="w-full border rounded-md px-3 py-2 text-sm"
//                         value={newGoalDueDate ? newGoalDueDate.toISOString().split('T')[0] : ""}
//                         onChange={(e) => {
//                           if (e.target.value) {
//                             setNewGoalDueDate(new Date(e.target.value));
//                           } else {
//                             setNewGoalDueDate(undefined);
//                           }
//                         }}
//                       />
//                     </div>
//                   </div>
//                   <div className="flex gap-3 mt-4">
//                     <Button
//                       className="flex-1"
//                       style={{ backgroundColor: "#D50032", color: 'white' }}
//                       onClick={handleCreateGoal}
//                       disabled={!newGoalTitle.trim() || isCreatingGoal}
//                     >
//                       {isCreatingGoal ? (
//                         <>
//                           <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                           Creating...
//                         </>
//                       ) : (
//                         'Create Goal'
//                       )}
//                     </Button>
//                     <Button
//                       className="flex-1"
//                       style={{ backgroundColor: "#0033A0", color: 'white' }}
//                       onClick={() => {
//                         setShowGoalDialog(false);
//                         setNewGoalTitle("");
//                         setNewGoalDescription("");
//                         setNewGoalDueDate(undefined);
//                       }}
//                     >
//                       Cancel
//                     </Button>
//                   </div>
//                 </DialogContent>
//               </Dialog>
              
//               {/* Edit Goal Dialog */}
//               <Dialog open={!!editingGoal} onOpenChange={(open) => !open && setEditingGoal(null)}>
//                 <DialogContent className="bg-white [&>button]:hidden">
//                   <DialogHeader>
//                     <DialogTitle style={{ color: "#D50032" }}>Edit Goal</DialogTitle>
//                     <DialogDescription>
//                       Update your goal details.
//                     </DialogDescription>
//                   </DialogHeader>
//                   <div className="space-y-4 py-4">
//                     <div className="space-y-2">
//                       <label htmlFor="edit-goal-title" className="text-sm font-medium">
//                         Goal Title *
//                       </label>
//                       <Input
//                         id="edit-goal-title"
//                         placeholder="e.g., Run 5K, Bench 225lbs, Lose 10lbs"
//                         value={editGoalTitle}
//                         onChange={(e) => setEditGoalTitle(e.target.value)}
//                       />
//                     </div>
//                     <div className="space-y-2">
//                       <label htmlFor="edit-goal-description" className="text-sm font-medium">
//                         Description (optional)
//                       </label>
//                       <Textarea
//                         id="edit-goal-description"
//                         placeholder="Add more details about your goal..."
//                         value={editGoalDescription}
//                         onChange={(e) => setEditGoalDescription(e.target.value)}
//                         rows={3}
//                       />
//                     </div>
//             <div className="space-y-2">
//                       <label htmlFor="edit-goal-due-date" className="text-sm font-medium">
//                         Due Date (optional)
//                       </label>
//                       <input
//                         id="edit-goal-due-date"
//                         type="date"
//                         className="w-full border rounded-md px-3 py-2 text-sm"
//                         value={editGoalDueDate ? editGoalDueDate.toISOString().split('T')[0] : ""}
//                         onChange={(e) => {
//                           if (e.target.value) {
//                             setEditGoalDueDate(new Date(e.target.value));
//                           } else {
//                             setEditGoalDueDate(undefined);
//                           }
//                         }}
//                       />
//                     </div>
//                   </div>
//                   <div className="flex gap-3 mt-4">
//                     <Button
//                       className="flex-1"
//                       style={{ backgroundColor: "#D50032", color: 'white' }}
//                       onClick={handleUpdateGoal}
//                       disabled={!editGoalTitle.trim() || isUpdatingGoal}
//                     >
//                       {isUpdatingGoal ? (
//                         <>
//                           <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                           Updating...
//                         </>
//                       ) : (
//                         'Update Goal'
//                       )}
//                     </Button>
//                     <Button
//                       className="flex-1"
//                       style={{ backgroundColor: "#0033A0", color: 'white' }}
//                       onClick={() => {
//                         setEditingGoal(null);
//                         setEditGoalTitle("");
//                         setEditGoalDescription("");
//                         setEditGoalDueDate(undefined);
//                       }}
//                     >
//                       Cancel
//                     </Button>
//                   </div>
//                 </DialogContent>
//               </Dialog>
//             </div>
            
//             {loadingGoals ? (
//               <div className="flex items-center gap-2 text-gray-500 p-3">
//                 <Loader2 className="w-4 h-4 animate-spin" />
//                 <p>Loading goals...</p>
//               </div>
//             ) : goals.length === 0 ? (
//               <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
//                 <Target className="w-8 h-8 mx-auto mb-2 text-gray-400" />
//                 <p className="text-gray-600 text-sm mb-2">No goals yet</p>
//                 <p className="text-gray-500 text-xs">Create your first goal to start tracking your progress!</p>
//               </div>
//             ) : (
//               <div className="space-y-2">
//                 {goals.map((goal) => (
//                   <div
//                     key={goal.id}
//                     className={`flex items-start gap-3 p-3 border rounded-lg transition-colors ${
//                       goal.completed
//                         ? 'bg-green-50 border-green-200'
//                         : 'bg-white border-gray-200 hover:bg-gray-50'
//                     }`}
//                   >
//                     <button
//                       onClick={() => handleToggleGoal(goal.id, goal.completed)}
//                       className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
//                         goal.completed
//                           ? 'bg-green-500 border-green-500'
//                           : 'border-gray-300 hover:border-green-400'
//                       }`}
//                       aria-label={goal.completed ? 'Mark as incomplete' : 'Mark as complete'}
//                     >
//                       {goal.completed && <Check className="w-3 h-3 text-white" />}
//                     </button>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-center gap-2">
//                         <p
//                           className={`text-gray-700 flex-1 ${
//                             goal.completed ? 'line-through text-gray-500' : ''
//                           }`}
//                         >
//                           {goal.title}
//                         </p>
//                         {goal.description && (
//                           <button
//                             onClick={() => toggleDescription(goal.id)}
//                             className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 transition-colors"
//                             aria-label={expandedDescriptions.has(goal.id) ? 'Hide description' : 'Show description'}
//                           >
//                             {expandedDescriptions.has(goal.id) ? (
//                               <ChevronDown className="w-4 h-4" />
//                             ) : (
//                               <ChevronRight className="w-4 h-4" />
//                             )}
//                           </button>
//                         )}
//                       </div>
//                       {goal.description && expandedDescriptions.has(goal.id) && (
//                         <p
//                           className={`text-sm mt-2 ${
//                             goal.completed ? 'text-gray-400' : 'text-gray-600'
//                           }`}
//                         >
//                           {goal.description}
//                         </p>
//                       )}
//                       {goal.dueDate && !goal.completed && (() => {
//                         const dueStatus = getDueDateStatus(goal.dueDate);
//                         if (!dueStatus) return null;
//                         const dueDate = normalizeDate(goal.dueDate);
//                         return (
//                           <div className="mt-2 flex items-center gap-2">
//                             <Calendar className={`w-3 h-3 ${
//                               dueStatus.status === 'overdue' ? 'text-red-500' :
//                               dueStatus.status === 'today' ? 'text-orange-500' :
//                               dueStatus.status === 'soon' ? 'text-yellow-500' :
//                               'text-gray-500'
//                             }`} />
//                             <span className={`text-xs ${
//                               dueStatus.status === 'overdue' ? 'text-red-600 font-medium' :
//                               dueStatus.status === 'today' ? 'text-orange-600 font-medium' :
//                               dueStatus.status === 'soon' ? 'text-yellow-600' :
//                               'text-gray-600'
//                             }`}>
//                               {dueStatus.status === 'overdue' && `Overdue by ${dueStatus.days} day${dueStatus.days !== 1 ? 's' : ''}`}
//                               {dueStatus.status === 'today' && 'Due today'}
//                               {dueStatus.status === 'soon' && `Due in ${dueStatus.days} day${dueStatus.days !== 1 ? 's' : ''}`}
//                               {dueStatus.status === 'upcoming' && dueDate && `Due ${dueDate.toLocaleDateString()}`}
//                             </span>
//                           </div>
//                         );
//                       })()}
//                     </div>
//                     <div className="flex items-center gap-1">
//                       <button
//                         onClick={() => handleEditGoal(goal)}
//                         className="flex-shrink-0 p-1 text-gray-400 hover:text-blue-500 transition-colors"
//                         aria-label="Edit goal"
//                       >
//                         <Edit2 className="w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={() => handleDeleteGoal(goal.id)}
//                         className="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
//                         aria-label="Delete goal"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//             </div>
//             )}
//           </div>
//           <Separator className="my-6" />

//           {/* Weekly Summary */}
//           {/* WEEKLY SUMMARY */}
//           <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
//             <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg">
//               <h3 style={{ color: "#0033A0" }}>Weekly Summary</h3>
//               <ChevronDown
//                 className={`w-5 h-5 transition-transform ${
//                   weeklyOpen ? "rotate-180" : ""
//                 }`}
//               />
//             </CollapsibleTrigger>
//             <CollapsibleContent className="pt-4">
//               {loadingDashboard ? (
//                 <div className="flex items-center gap-2 text-gray-500 p-3">
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                   <p>Loading weekly summary...</p>
//                 </div>
//               ) : weeklySummary.length > 0 ? (
//                 <div className="space-y-3">
//                   {weeklySummary.map((item) => (
//                     <div
//                       key={item.id}
//                       className="p-4 bg-gray-50 rounded-lg border"
//                     >
//                       {/* LABEL */}
//                       <div className="flex items-center justify-between mb-2">
//                         <span className="font-medium text-gray-800">
//                           {item.label} — {item.name}
//                         </span>
//                         <Badge
//                           variant="outline"
//                           style={{
//                             borderColor: "#D50032",
//                             color: "#D50032",
//                           }}
//                         >
//                           {item.durationLabel}
//                         </Badge>
//                       </div>

//                       {/* EXERCISES */}
//                       <div className="space-y-1 text-sm text-gray-700">
//                         {item.exercises && item.exercises.length > 0 ? (
//                           item.exercises
//                             .slice(0, 4)
//                             .map((ex: any, idx: number) => (
//                               <p key={idx}>
//                                 • {ex.name || "Exercise"}{" "}
//                                 {ex.sets ? `${ex.sets} sets` : ""}{" "}
//                                 {ex.reps ? `× ${ex.reps}` : ""}{" "}
//                                 {ex.weight && ex.weight !== "N/A"
//                                   ? `@ ${ex.weight}`
//                                   : ""}
//                               </p>
//                             ))
//                         ) : (
//                           <p className="text-gray-500">No exercises</p>
//                         )}

//                         {item.exercises && item.exercises.length > 4 && (
//                           <p className="text-xs text-gray-500">
//                             +{item.exercises.length - 4} more…
//                           </p>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <p className="text-gray-500 text-sm p-3">
//                   No workouts logged this week.
//                 </p>
//               )}
//             </CollapsibleContent>
//           </Collapsible>
//         </Card>
//       </main>
//     </div>
//   );
// }
"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Mic,
  MessageSquare,
  Calendar,
  Flame,
  Activity,
  ChevronDown,
  Loader2,
  Target,
  Plus,
  Check,
  Trash2,
  ChevronRight,
  Edit2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";
import { onAuthChanged } from "@/app/utils/auth";
import type { User as FirebaseUser } from "firebase/auth";
import {
  fetchGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  type Goal,
} from "@/app/utils/goals";
import { fetchWorkouts, getWeeklySummary } from "@/app/utils/workouts";

type NormalizedWorkout = {
  id?: string;
  workoutDate: Date;
  duration?: number | string;
  exercises?: Array<{
    name?: string;
    sets?: number | string;
    reps?: number | string;
    weight?: number | string;
  }>;
  name?: string;
  title?: string;
  workoutType?: string;
  [key: string]: any;
};

export default function DashboardPage() {
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [workoutStats, setWorkoutStats] = useState({
    totalWorkouts: 0,
    workoutsThisWeek: 0,
    currentStreak: 0,
  });
  const [recentWorkout, setRecentWorkout] = useState<NormalizedWorkout | null>(
    null
  );
  const [weeklySummary, setWeeklySummary] = useState<any[]>([]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  const [goals, setGoals] = useState<Goal[]>([]);
  const [loadingGoals, setLoadingGoals] = useState(true);
  const [showGoalDialog, setShowGoalDialog] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDescription, setNewGoalDescription] = useState("");
  const [newGoalDueDate, setNewGoalDueDate] = useState<Date | undefined>(
    undefined
  );
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState<
    Set<string>
  >(new Set());
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editGoalTitle, setEditGoalTitle] = useState("");
  const [editGoalDescription, setEditGoalDescription] = useState("");
  const [editGoalDueDate, setEditGoalDueDate] = useState<Date | undefined>(
    undefined
  );
  const [isUpdatingGoal, setIsUpdatingGoal] = useState(false);

  const router = useRouter();

  // ---------------------------
  // DATE HELPERS
  // ---------------------------
  const normalizeDate = (value: any): Date | null => {
    if (!value) return null;
    if (typeof value.toDate === "function") return value.toDate();
    if (value instanceof Date) return value;
    if (typeof value === "string") {
      return new Date(value + "T00:00:00");
    }
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatWorkoutName = (workout: NormalizedWorkout | null) => {
    if (!workout) return "Workout";
    const baseName =
      workout.name ||
      workout.title ||
      workout.workoutType ||
      workout.exercises?.[0]?.name;
    if (!baseName) return "Workout";
    return baseName.charAt(0).toUpperCase() + baseName.slice(1);
  };

  const formatDuration = (duration?: number | string) => {
    if (duration == null || duration === "") return "--";
    if (typeof duration === "number") return `${duration} min`;
    return duration;
  };

  const formatDateLabel = (date?: Date) => {
    if (!date) return "";
    return date.toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  // ------------------------------------
  // AUTH + DASHBOARD LOAD
  // ------------------------------------
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthChanged(async (user: FirebaseUser | null) => {
      if (!user) {
        router.replace("/");
        return;
      }

      setLoadingDashboard(true);
      try {
        const [workouts, userGoals] = await Promise.all([
          fetchWorkouts(),
          fetchGoals(),
        ]);

        if (!isMounted) return;

        // GOALS
        setGoals(userGoals);
        setLoadingGoals(false);

        // NORMALIZE WORKOUTS
        const normalized = (workouts as any[])
          .map((workout: any) => {
            if (!workout) return null;
            const workoutDate = normalizeDate(workout.date);
            if (!workoutDate) return null;
            return { ...workout, workoutDate } as NormalizedWorkout;
          })
          .filter(Boolean)
          .sort((a: any, b: any) => {
            if (!a || !b) return 0;
            return b.workoutDate.getTime() - a.workoutDate.getTime();
          });

        // -------- THIS WEEK = LAST 7 DAYS --------
        const cutoff = new Date();
        cutoff.setHours(0, 0, 0, 0);
        cutoff.setDate(cutoff.getDate() - 6); // today + previous 6 days

        const workoutsThisWeek = normalized.filter(
          (w: any) => w.workoutDate >= cutoff
        ).length;

        // -------- STREAK (consecutive days up to today) --------
        let streak = 0;
        if (normalized.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          let checkDate = new Date(today);

          for (const workout of normalized) {
            if (!workout) continue;
            const wd = new Date(workout.workoutDate);
            wd.setHours(0, 0, 0, 0);

            if (wd.getTime() === checkDate.getTime()) {
              streak++;
              checkDate.setDate(checkDate.getDate() - 1);
            } else if (wd.getTime() < checkDate.getTime()) {
              break;
            }
          }
        }

        setWorkoutStats({
          totalWorkouts: normalized.length,
          workoutsThisWeek,
          currentStreak: streak,
        });

        setRecentWorkout(normalized[0] || null);

        // -------- WEEKLY SUMMARY (backend = last 7 days) --------
        const backendSummary = (await getWeeklySummary()) ?? [];
        const formatted = backendSummary
          .filter(Boolean)
          .map((w: any) => {
            const d = normalizeDate(w.date) ?? new Date(0);
            return {
              id: w.id,
              dateObj: d,
              label: d.toLocaleDateString(undefined, { weekday: "long" }),
              // keep name in case you ever want it again
              name: w.exercises?.[0]?.name || w.name || "Workout",
              durationLabel: formatDuration(w.duration),
              exercises: w.exercises || [],
            };
          });

        setWeeklySummary(formatted);
      } catch (err) {
        console.error("Dashboard load error:", err);
        if (isMounted) {
          setWorkoutStats({
            totalWorkouts: 0,
            workoutsThisWeek: 0,
            currentStreak: 0,
          });
          setRecentWorkout(null);
          setWeeklySummary([]);
          setGoals([]);
          setLoadingGoals(false);
        }
      } finally {
        if (isMounted) setLoadingDashboard(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [router]);

  // ------------------------------------
  // GOAL HANDLERS
  // ------------------------------------
  const handleNavigate = (page: string) => {
    router.push(`/${page}`);
  };

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim()) return;

    setIsCreatingGoal(true);
    try {
      const goal = await createGoal(
        newGoalTitle.trim(),
        newGoalDescription.trim() || undefined,
        newGoalDueDate || undefined
      );
      if (goal) {
        setGoals((prev) => [goal, ...prev]);
        setNewGoalTitle("");
        setNewGoalDescription("");
        setNewGoalDueDate(undefined);
        setShowGoalDialog(false);
      }
    } catch (error) {
      console.error("Error creating goal:", error);
      alert("Failed to create goal. Please try again.");
    } finally {
      setIsCreatingGoal(false);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setEditGoalTitle(goal.title);
    setEditGoalDescription(goal.description || "");
    const dueDate = normalizeDate(goal.dueDate);
    setEditGoalDueDate(dueDate || undefined);
  };

  const handleUpdateGoal = async () => {
    if (!editingGoal || !editGoalTitle.trim()) return;

    setIsUpdatingGoal(true);
    try {
      await updateGoal(editingGoal.id, {
        title: editGoalTitle.trim(),
        description: editGoalDescription.trim() || undefined,
        dueDate: editGoalDueDate || null,
      });

      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === editingGoal.id
            ? {
                ...goal,
                title: editGoalTitle.trim(),
                description:
                  editGoalDescription.trim() || undefined,
                dueDate: editGoalDueDate || undefined,
              }
            : goal
        )
      );

      setEditingGoal(null);
      setEditGoalTitle("");
      setEditGoalDescription("");
      setEditGoalDueDate(undefined);
    } catch (error) {
      console.error("Error updating goal:", error);
      alert("Failed to update goal. Please try again.");
    } finally {
      setIsUpdatingGoal(false);
    }
  };

  const getDueDateStatus = (dueDate: any) => {
    if (!dueDate) return null;
    const date = normalizeDate(dueDate);
    if (!date) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(date);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: "overdue", days: Math.abs(diffDays) };
    if (diffDays === 0) return { status: "today", days: 0 };
    if (diffDays <= 3) return { status: "soon", days: diffDays };
    return { status: "upcoming", days: diffDays };
  };

  const handleToggleGoal = async (
    goalId: string,
    currentCompleted: boolean
  ) => {
    try {
      await updateGoal(goalId, { completed: !currentCompleted });
      setGoals((prev) =>
        prev.map((goal) =>
          goal.id === goalId
            ? { ...goal, completed: !currentCompleted }
            : goal
        )
      );
    } catch (error) {
      console.error("Error updating goal:", error);
      alert("Failed to update goal. Please try again.");
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;

    try {
      await deleteGoal(goalId);
      setGoals((prev) => prev.filter((goal) => goal.id !== goalId));
      setExpandedDescriptions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(goalId);
        return newSet;
      });
    } catch (error) {
      console.error("Error deleting goal:", error);
      alert("Failed to delete goal. Please try again.");
    }
  };

  const toggleDescription = (goalId: string) => {
    setExpandedDescriptions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(goalId)) newSet.delete(goalId);
      else newSet.add(goalId);
      return newSet;
    });
  };

  // ------------------------------------
  // UI
  // ------------------------------------
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header
        className="bg-white border-b-2 shadow-sm"
        style={{ borderBottomColor: "#D50032" }}
      >
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: "#D50032" }}
            >
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 style={{ color: "#D50032" }}>UIC Gym Tracker</h1>
          </div>
          <ProfileDropdown />
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* VOICE LOG */}
          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#D50032" }}
            onClick={() => handleNavigate("log-workout")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Mic className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#D50032" }}>
                Speech-to-Text Workout Log
              </h3>
              <p className="text-gray-600">
                Record your workouts with voice commands
              </p>
            </div>
          </Card>

          {/* AI Assistant */}
          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#0033A0" }}
            onClick={() => handleNavigate("ai-recommendations")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#0033A0" }}
              >
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#0033A0" }}>AI Workout Assistant</h3>
              <p className="text-gray-600">
                Get personalized training advice
              </p>
            </div>
          </Card>

          {/* Calendar */}
          <Card
            className="p-8 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-2"
            style={{ borderColor: "#D50032" }}
            onClick={() => handleNavigate("calendar")}
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 style={{ color: "#D50032" }}>Calendar & Events</h3>
              <p className="text-gray-600">
                Schedule and track your training
              </p>
            </div>
          </Card>
        </div>

        {/* STATS CARD */}
        <Card className="p-6 shadow-md">
          <h2 className="mb-6" style={{ color: "#D50032" }}>
            Stats & Progress
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* STREAK */}
            <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#D50032" }}
              >
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Current Streak</p>
                <p className="text-2xl" style={{ color: "#D50032" }}>
                  {loadingDashboard
                    ? "--"
                    : `${workoutStats.currentStreak} ${
                        workoutStats.currentStreak === 1 ? "Day" : "Days"
                      }`}
                </p>
              </div>
            </div>

            {/* WEEK COUNT */}
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{ backgroundColor: "#0033A0" }}
              >
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">This Week</p>
                <p className="text-2xl" style={{ color: "#0033A0" }}>
                  {loadingDashboard
                    ? "--"
                    : `${workoutStats.workoutsThisWeek} Workouts`}
                </p>
              </div>
            </div>

            {/* TOTAL */}
            <div className="flex items-center gap-4 p-4 bg-gray-100 rounded-lg hover:-translate-y-1 hover:shadow-lg transition">
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-700">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-gray-600">Total Logged</p>
                <p className="text-2xl text-gray-700">
                  {loadingDashboard ? "--" : workoutStats.totalWorkouts}
                </p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* RECENT WORKOUT */}
          <div className="mb-6">
            <h3 className="mb-3" style={{ color: "#0033A0" }}>
              Recent Workout
            </h3>

            <div className="bg-white border rounded-lg p-4">
              {loadingDashboard ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p>Loading recent workout...</p>
                </div>
              ) : recentWorkout ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-900">
                      {formatWorkoutName(recentWorkout)}
                    </p>
                    <Badge
                      style={{ backgroundColor: "#D50032", color: "white" }}
                    >
                      Logged
                    </Badge>
                  </div>

                  <p className="text-gray-600 text-sm mb-2">
                    {formatDateLabel(recentWorkout.workoutDate)} •{" "}
                    {formatDuration(recentWorkout.duration)}
                  </p>

                  <div className="space-y-1 text-sm text-gray-700">
                    {recentWorkout.exercises?.slice(0, 3).map(
                      (exercise, idx) => (
                        <p key={idx}>
                          • {exercise.name || "Exercise"}{" "}
                          {exercise.sets ? `${exercise.sets} sets` : ""}{" "}
                          {exercise.reps ? `× ${exercise.reps}` : ""}{" "}
                          {exercise.weight ? `@ ${exercise.weight}` : ""}
                        </p>
                      )
                    )}

                    {recentWorkout.exercises?.length === 0 && (
                      <p className="text-gray-500">No exercises logged.</p>
                    )}

                    {recentWorkout.exercises &&
                      recentWorkout.exercises.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{recentWorkout.exercises.length - 3} more exercises
                        </p>
                      )}
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-sm">
                  Log your first workout to see it here.
                </p>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Goals */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 style={{ color: '#0033A0' }}>Goals</h3>
              <Dialog open={showGoalDialog} onOpenChange={setShowGoalDialog}>
                <DialogTrigger asChild>
                  <Button 
                    size="sm" 
                    style={{ backgroundColor: '#0033A0', color: 'white' }}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Goal
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-white [&>button]:hidden">
                  <DialogHeader>
                    <DialogTitle style={{ color: "#D50032" }}>Create New Goal</DialogTitle>
                    <DialogDescription>
                      Set a fitness goal to track your progress and stay motivated.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label htmlFor="goal-title" className="text-sm font-medium">
                        Goal Title *
                      </label>
                      <Input
                        id="goal-title"
                        placeholder="e.g., Run 5K, Bench 225lbs, Lose 10lbs"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleCreateGoal();
                          }
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="goal-description" className="text-sm font-medium">
                        Description (optional)
                      </label>
                      <Textarea
                        id="goal-description"
                        placeholder="Add more details about your goal..."
                        value={newGoalDescription}
                        onChange={(e) => setNewGoalDescription(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="goal-due-date" className="text-sm font-medium">
                        Due Date (optional)
                      </label>
                      <input
                        id="goal-due-date"
                        type="date"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={newGoalDueDate ? newGoalDueDate.toISOString().split('T')[0] : ""}
                        onChange={(e) => {
                          if (e.target.value) {
                            setNewGoalDueDate(new Date(e.target.value));
                          } else {
                            setNewGoalDueDate(undefined);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <Button
                      className="flex-1"
                      style={{ backgroundColor: "#D50032", color: 'white' }}
                      onClick={handleCreateGoal}
                      disabled={!newGoalTitle.trim() || isCreatingGoal}
                    >
                      {isCreatingGoal ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        'Create Goal'
                      )}
                    </Button>
                    <Button
                      className="flex-1"
                      style={{ backgroundColor: "#0033A0", color: 'white' }}
                      onClick={() => {
                        setShowGoalDialog(false);
                        setNewGoalTitle("");
                        setNewGoalDescription("");
                        setNewGoalDueDate(undefined);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              {/* Edit Goal Dialog */}
              <Dialog open={!!editingGoal} onOpenChange={(open) => !open && setEditingGoal(null)}>
                <DialogContent className="bg-white [&>button]:hidden">
                  <DialogHeader>
                    <DialogTitle style={{ color: "#D50032" }}>Edit Goal</DialogTitle>
                    <DialogDescription>
                      Update your goal details.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label htmlFor="edit-goal-title" className="text-sm font-medium">
                        Goal Title *
                      </label>
                      <Input
                        id="edit-goal-title"
                        placeholder="e.g., Run 5K, Bench 225lbs, Lose 10lbs"
                        value={editGoalTitle}
                        onChange={(e) => setEditGoalTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="edit-goal-description" className="text-sm font-medium">
                        Description (optional)
                      </label>
                      <Textarea
                        id="edit-goal-description"
                        placeholder="Add more details about your goal..."
                        value={editGoalDescription}
                        onChange={(e) => setEditGoalDescription(e.target.value)}
                        rows={3}
                      />
                    </div>
            <div className="space-y-2">
                      <label htmlFor="edit-goal-due-date" className="text-sm font-medium">
                        Due Date (optional)
                      </label>
                      <input
                        id="edit-goal-due-date"
                        type="date"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={editGoalDueDate ? editGoalDueDate.toISOString().split('T')[0] : ""}
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditGoalDueDate(new Date(e.target.value));
                          } else {
                            setEditGoalDueDate(undefined);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <Button
                      className="flex-1"
                      style={{ backgroundColor: "#D50032", color: 'white' }}
                      onClick={handleUpdateGoal}
                      disabled={!editGoalTitle.trim() || isUpdatingGoal}
                    >
                      {isUpdatingGoal ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        'Update Goal'
                      )}
                    </Button>
                    <Button
                      className="flex-1"
                      style={{ backgroundColor: "#0033A0", color: 'white' }}
                      onClick={() => {
                        setEditingGoal(null);
                        setEditGoalTitle("");
                        setEditGoalDescription("");
                        setEditGoalDueDate(undefined);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            {loadingGoals ? (
              <div className="flex items-center gap-2 text-gray-500 p-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                <p>Loading goals...</p>
              </div>
            ) : goals.length === 0 ? (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-gray-600 text-sm mb-2">No goals yet</p>
                <p className="text-gray-500 text-xs">Create your first goal to start tracking your progress!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {goals.map((goal) => (
                  <div
                    key={goal.id}
                    className={`flex items-start gap-3 p-3 border rounded-lg transition-colors ${
                      goal.completed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => handleToggleGoal(goal.id, goal.completed)}
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        goal.completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 hover:border-green-400'
                      }`}
                      aria-label={goal.completed ? 'Mark as incomplete' : 'Mark as complete'}
                    >
                      {goal.completed && <Check className="w-3 h-3 text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className={`text-gray-700 flex-1 ${
                            goal.completed ? 'line-through text-gray-500' : ''
                          }`}
                        >
                          {goal.title}
                        </p>
                        {goal.description && (
                          <button
                            onClick={() => toggleDescription(goal.id)}
                            className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label={expandedDescriptions.has(goal.id) ? 'Hide description' : 'Show description'}
                          >
                            {expandedDescriptions.has(goal.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                      {goal.description && expandedDescriptions.has(goal.id) && (
                        <p
                          className={`text-sm mt-2 ${
                            goal.completed ? 'text-gray-400' : 'text-gray-600'
                          }`}
                        >
                          {goal.description}
                        </p>
                      )}
                      {goal.dueDate && !goal.completed && (() => {
                        const dueStatus = getDueDateStatus(goal.dueDate);
                        if (!dueStatus) return null;
                        const dueDate = normalizeDate(goal.dueDate);
                        return (
                          <div className="mt-2 flex items-center gap-2">
                            <Calendar className={`w-3 h-3 ${
                              dueStatus.status === 'overdue' ? 'text-red-500' :
                              dueStatus.status === 'today' ? 'text-orange-500' :
                              dueStatus.status === 'soon' ? 'text-yellow-500' :
                              'text-gray-500'
                            }`} />
                            <span className={`text-xs ${
                              dueStatus.status === 'overdue' ? 'text-red-600 font-medium' :
                              dueStatus.status === 'today' ? 'text-orange-600 font-medium' :
                              dueStatus.status === 'soon' ? 'text-yellow-600' :
                              'text-gray-600'
                            }`}>
                              {dueStatus.status === 'overdue' && `Overdue by ${dueStatus.days} day${dueStatus.days !== 1 ? 's' : ''}`}
                              {dueStatus.status === 'today' && 'Due today'}
                              {dueStatus.status === 'soon' && `Due in ${dueStatus.days} day${dueStatus.days !== 1 ? 's' : ''}`}
                              {dueStatus.status === 'upcoming' && dueDate && `Due ${dueDate.toLocaleDateString()}`}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditGoal(goal)}
                        className="flex-shrink-0 p-1 text-gray-400 hover:text-blue-500 transition-colors"
                        aria-label="Edit goal"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
            )}
          </div>
          <Separator className="my-6" />

          {/* WEEKLY SUMMARY */}
          <Collapsible open={weeklyOpen} onOpenChange={setWeeklyOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg">
              <h3 style={{ color: "#0033A0" }}>Weekly Summary</h3>
              <ChevronDown
                className={`w-5 h-5 transition-transform ${
                  weeklyOpen ? "rotate-180" : ""
                }`}
              />
            </CollapsibleTrigger>

            <CollapsibleContent className="pt-4">
              {loadingDashboard ? (
                <div className="flex items-center gap-2 text-gray-500 p-3">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <p>Loading weekly summary...</p>
                </div>
              ) : weeklySummary.length > 0 ? (
                <div className="space-y-3">
                  {weeklySummary.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-4 bg-gray-50 rounded-lg border"
                    >
                      {/* LABEL: Monday — Workout 1 */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800">
                          {item.label} — Workout {index + 1}
                        </span>
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: "#D50032",
                            color: "#D50032",
                          }}
                        >
                          {item.durationLabel}
                        </Badge>
                      </div>

                      {/* EXERCISES */}
                      <div className="space-y-1 text-sm text-gray-700">
                        {item.exercises && item.exercises.length > 0 ? (
                          item.exercises.slice(0, 4).map(
                            (ex: any, idx: number) => (
                              <p key={idx}>
                                • {ex.name || "Exercise"}{" "}
                                {ex.sets ? `${ex.sets} sets` : ""}{" "}
                                {ex.reps ? `× ${ex.reps}` : ""}{" "}
                                {ex.weight && ex.weight !== "N/A"
                                  ? `@ ${ex.weight}`
                                  : ""}
                              </p>
                            )
                          )
                        ) : (
                          <p className="text-gray-500">No exercises</p>
                        )}

                        {item.exercises && item.exercises.length > 4 && (
                          <p className="text-xs text-gray-500">
                            +{item.exercises.length - 4} more…
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm p-3">
                  No workouts logged this week.
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </Card>
      </main>
    </div>
  );
}
