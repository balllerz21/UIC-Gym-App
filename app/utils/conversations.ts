import {
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { col, docRef, requireUid, timestamp, safeDocsMap } from "./firestore";

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date | any; // Can be Date object or Firestore timestamp
}

export interface Conversation {
  id: string;
  messages: ConversationMessage[];
  createdAt: any;
  updatedAt: any;
}

function conversationsCol(uid: string) {
  return col(`users/${uid}/conversations`);
}

// Get or create the current conversation for the user
export async function getCurrentConversation(): Promise<Conversation | null> {
  const uid = requireUid();
  if (!uid) return null;

  try {
    // Try to get the most recent conversation
    // First try with orderBy (requires index)
    let snap;
    try {
      const q = query(conversationsCol(uid), orderBy("updatedAt", "desc"), limit(1));
      snap = await getDocs(q);
    } catch (orderByError: any) {
      // If orderBy fails (missing index), try without it
      console.log("orderBy query failed, trying without orderBy:", orderByError.message);
      const q = query(conversationsCol(uid), limit(1));
      snap = await getDocs(q);
    }
    
    if (!snap.empty) {
      const doc = snap.docs[0];
      const data = doc.data();
      
      // Clean up messages - remove any with invalid timestamps or missing content
      const cleanedMessages = (data.messages || []).filter((msg: any) => {
        // Remove messages with serverTimestamp() objects (they cause errors)
        if (msg.timestamp && typeof msg.timestamp === 'object' && msg.timestamp.toDate === undefined && !(msg.timestamp instanceof Date)) {
          // This is likely a serverTimestamp placeholder, remove it
          return false;
        }
        // Keep messages with valid content
        return msg && msg.content && msg.role;
      }).map((msg: any) => ({
        role: msg.role,
        content: msg.content,
        // Remove timestamp from message objects to avoid issues
      }));
      
      // If we have valid messages, return the conversation
      if (cleanedMessages.length > 0) {
        return {
          id: doc.id,
          messages: cleanedMessages,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        } as Conversation;
      } else {
        // If no valid messages, delete this conversation and create a new one
        console.log("Conversation has no valid messages, creating new one");
        try {
          await deleteDoc(docRef(`users/${uid}/conversations/${doc.id}`));
        } catch (deleteError) {
          console.error("Error deleting invalid conversation:", deleteError);
        }
        return await createNewConversation();
      }
    }

    // Create a new conversation if none exists
    return await createNewConversation();
  } catch (error: any) {
    console.error("Error getting current conversation:", error);
    // If it's a permissions error, log it but still try to create a new conversation
    if (error.code === 'permission-denied') {
      console.error("Permission denied - check Firestore security rules");
    }
    // If there's an error (like invalid data or permissions), create a new conversation
    return await createNewConversation();
  }
}

// Create a new conversation
export async function createNewConversation(): Promise<Conversation | null> {
  const uid = requireUid();
  if (!uid) return null;

  try {
    const newConv = {
      messages: [
        {
          role: 'assistant' as const,
          content: "Hi! I'm your AI workout assistant. Ask me about workouts, form tips, or anything else!",
          // Don't use timestamp() inside arrays - Firestore doesn't support it
        }
      ],
      createdAt: timestamp(),
      updatedAt: timestamp(),
    };

    const docRef = await addDoc(conversationsCol(uid), newConv);
    return {
      id: docRef.id,
      ...newConv,
    } as Conversation;
  } catch (error) {
    console.error("Error creating conversation:", error);
    return null;
  }
}

// Add a message to the current conversation
export async function addMessageToConversation(
  conversationId: string,
  message: ConversationMessage
): Promise<void> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");

  try {
    const convRef = docRef(`users/${uid}/conversations/${conversationId}`);
    const convSnap = await getDoc(convRef);
    
    if (!convSnap.exists()) {
      throw new Error("Conversation not found");
    }

    const currentMessages = convSnap.data()?.messages || [];
    const updatedMessages = [
      ...currentMessages,
      {
        role: message.role,
        content: message.content,
        // Don't use timestamp() inside arrays - use regular Date instead
        timestamp: new Date(),
      }
    ];

    await updateDoc(convRef, {
      messages: updatedMessages,
      updatedAt: timestamp(),
    });
  } catch (error) {
    console.error("Error adding message to conversation:", error);
    throw error;
  }
}

// Update the last message in a conversation (for streaming)
export async function updateLastMessage(
  conversationId: string,
  content: string
): Promise<void> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");

  try {
    const convRef = docRef(`users/${uid}/conversations/${conversationId}`);
    const convSnap = await getDoc(convRef);
    
    if (!convSnap.exists()) {
      throw new Error("Conversation not found");
    }

    const currentMessages = convSnap.data()?.messages || [];
    if (currentMessages.length === 0) {
      throw new Error("No messages to update");
    }

    // Update the last message
    const updatedMessages = [...currentMessages];
    updatedMessages[updatedMessages.length - 1] = {
      ...updatedMessages[updatedMessages.length - 1],
      content: content,
    };

    await updateDoc(convRef, {
      messages: updatedMessages,
      updatedAt: timestamp(),
    });
  } catch (error) {
    console.error("Error updating last message:", error);
    throw error;
  }
}

// Get all conversations for a user
export async function getAllConversations(): Promise<Conversation[]> {
  const uid = requireUid();
  if (!uid) return [];

  try {
    const q = query(conversationsCol(uid), orderBy("updatedAt", "desc"));
    const snap = await getDocs(q);
    return safeDocsMap(snap) as Conversation[];
  } catch (error) {
    console.error("Error getting conversations:", error);
    return [];
  }
}

// Delete a conversation
export async function deleteConversation(conversationId: string): Promise<void> {
  const uid = requireUid();
  if (!uid) throw new Error("User not logged in");

  try {
    await deleteDoc(docRef(`users/${uid}/conversations/${conversationId}`));
  } catch (error) {
    console.error("Error deleting conversation:", error);
    throw error;
  }
}

