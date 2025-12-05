import {
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { col, docRef, requireUid, timestamp, safeDocsMap } from "./firestore";

export interface Goal {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: any; // Firestore timestamp or Date
  createdAt: any;
  updatedAt: any;
  completedAt?: any;
}

function goalsCol(uid: string) {
  return col(`users/${uid}/goals`);
}

export async function fetchGoals(): Promise<Goal[]> {
  const uid = requireUid();
  if (!uid) return [];
  
  try {
    const q = query(goalsCol(uid), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return safeDocsMap(snap) as Goal[];
  } catch (error) {
    console.error("Error fetching goals:", error);
    return [];
  }
}

export async function createGoal(
  title: string, 
  description?: string, 
  dueDate?: Date | null
): Promise<Goal | null> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");
  
  try {
    const newGoal: any = {
      title,
      description: description || "",
      completed: false,
      createdAt: timestamp(),
      updatedAt: timestamp(),
    };
    
    // Add dueDate if provided
    if (dueDate) {
      newGoal.dueDate = dueDate;
    }
    
    const docRef = await addDoc(goalsCol(uid), newGoal);
    return {
      id: docRef.id,
      ...newGoal,
    } as Goal;
  } catch (error) {
    console.error("Error creating goal:", error);
    throw error;
  }
}

export async function updateGoal(id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt'>>): Promise<void> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");
  
  try {
    const goalRef = docRef(`users/${uid}/goals/${id}`);
    const updateData: any = {
      ...updates,
      updatedAt: timestamp(),
    };
    
    // Handle dueDate - if it's null/undefined, remove it; if it's a Date, keep it
    if ('dueDate' in updates) {
      if (updates.dueDate === null || updates.dueDate === undefined) {
        updateData.dueDate = null;
      } else {
        updateData.dueDate = updates.dueDate;
      }
    }
    
    // If marking as completed, set completedAt timestamp
    if (updates.completed === true && !updates.completedAt) {
      updateData.completedAt = timestamp();
    }
    
    // If marking as incomplete, clear completedAt
    if (updates.completed === false) {
      updateData.completedAt = null;
    }
    
    await updateDoc(goalRef, updateData);
  } catch (error) {
    console.error("Error updating goal:", error);
    throw error;
  }
}

export async function deleteGoal(id: string): Promise<void> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");
  
  try {
    await deleteDoc(docRef(`users/${uid}/goals/${id}`));
  } catch (error) {
    console.error("Error deleting goal:", error);
    throw error;
  }
}

export async function toggleGoalComplete(id: string, completed: boolean): Promise<void> {
  await updateGoal(id, { completed });
}

