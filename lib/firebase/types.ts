// lib/firebase/types.ts
export interface UserProfile {
    id: string;           // Mismo ID que en Supabase
    displayName: string;
    photoURL?: string;
    lastSeen?: string;    // ISO string
  }
  
  export interface Message {
    id: string;           // ID generado por Firestore
    text: string;
    senderId: string;     // ID del usuario en Supabase
    createdAt: string;    // ISO string
    updatedAt?: string;   // ISO string (para ediciones)
    read: boolean;
  }
  
  export interface Chat {
    id: string;           // ID generado por Firestore
    participants: {
      [userId: string]: {  // ID del usuario en Supabase
        displayName: string;
        photoURL?: string;
        lastRead: string;  // ISO string
      };
    };
    lastMessage?: {       // Hacerlo opcional para nuevos chats
      text: string;
      createdAt: string;
      senderId: string;
    };
    createdAt: string;    // ISO string
    updatedAt: string;    // ISO string
    type?: "direct" | "group" | "ai"; // Tipos más específicos
  }