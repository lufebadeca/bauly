"use client";

import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { getOtherParticipant, getUserChats } from "@/lib/firebase/chatService";
import { UserProfile, AuthProfile } from "@/types/types"; // Importamos el tipo
import Chat from "@/components/chat";
import { createDirectChat } from "@/lib/firebase/chatService";

// Definimos el tipo para un chat
interface Chat {
  id: string;
  otherParticipant: {
    id: string;
    name: string;
    avatar: string;
  } | null;
}

interface ChatUser {
  id: string;
  displayName: string;
  photoURL?: string;
  conversationId: string;
}

// Actualizamos el tipo del contexto
type ChatContextType = {
  openChat: (user: ChatUser) => Promise<void>;
  chats: Chat[];
  loadChats: () => Promise<void>;
  currentUser: ChatUser | null;
  currentChatId: string | null;
  setCurrentChatId: (id: string | null) => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ 
  children,
  currentUser
}: { 
  children: React.ReactNode;
  currentUser: ChatUser | null;
}) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const chatRef = useRef<{ openChat: (user: ChatUser) => void } | null>(null);

  const loadChats = useCallback(async () => {
    if (!currentUser?.id) return;
    
    try {
      const userChats = await getUserChats(currentUser.id);
      console.log("los chats que tengo son: ", userChats);
      console.log("mi id es: ", currentUser.id);
      const formattedChats = userChats.map(chat => {
        const otherParticipant = getOtherParticipant(chat, currentUser.id);
        
        return {
          id: chat.id,
          otherParticipant: otherParticipant ? {
            id: otherParticipant.id,
            name: otherParticipant.user.displayName,
            avatar: otherParticipant.user.photoURL || ''
          } : null
        };
      });

      setChats(formattedChats);
    } catch (error) {
      console.error('Error loading chats:', error);
    }
  }, [currentUser?.id]);

  const openChat = useCallback(async (user: ChatUser) => {
    if (!currentUser) {
      console.error("Usuario no autenticado");
      return;
    }

    // 1. Buscar si ya existe un chat con este usuario
    const existingChat = chats.find(chat => 
      chat.otherParticipant?.id === user.id
    );
    
    console.log("Chat existente encontrado:", existingChat);
    console.log("Lista completa de chats:", chats);

    if (existingChat) {
      // 2. Si existe, actualizar el usuario con el conversationId correcto
      const updatedUser = {
        ...user,
        conversationId: existingChat.id
      };
      
      console.log("Actualizando usuario con conversationId correcto:", {
        userId: updatedUser.id,
        conversationId: updatedUser.conversationId,
        displayName: updatedUser.displayName
      });
      
      setCurrentChatId(existingChat.id);
      chatRef.current?.openChat(updatedUser);
    } else {
      try {
        // 3. Si no existe, crear uno nuevo
        const chatId = await createDirectChat(
          currentUser.id,
          {
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL
          },
          user.id,
          {
            displayName: user.displayName,
            photoURL: user.photoURL
          }
        );
        
        // Actualizar la lista de chats
        await loadChats();
        
        // Crear un nuevo objeto de usuario con el conversationId correcto
        const updatedUser = {
          ...user,
          conversationId: chatId
        };
        
        console.log("Nuevo chat creado con ID:", chatId);
        
        // Establecer el nuevo chat como activo
        setCurrentChatId(chatId);
        chatRef.current?.openChat(updatedUser);
      } catch (error) {
        console.error("Error al crear el chat:", error);
      }
    }
  }, [currentUser, chats, loadChats]);

  // Cargar chats cuando el usuario cambie
  useEffect(() => {
    loadChats();
  }, [loadChats]);

  return (
    <ChatContext.Provider value={{ 
      openChat, 
      chats, 
      loadChats, 
      currentUser,
      currentChatId,
      setCurrentChatId
    }}>
      {children}
      <Chat ref={chatRef} />
    </ChatContext.Provider>
  );
}

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export { ChatContext };