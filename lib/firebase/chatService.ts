// En chatService.ts
import { db } from "./client";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  updateDoc,
  onSnapshot,
  writeBatch,
  runTransaction,
  DocumentData,
  QueryDocumentSnapshot,
  SnapshotOptions,
  Timestamp,
  addDoc
} from "firebase/firestore";
import { Chat, Message } from "./types";
import { User } from "next-auth";
import { getUserProfile } from "./profileService";
export interface ChatUser {
  id: string;
  nombre: string;
  avatar: string;
}

interface ParticipantId {
  displayName: string;
  lastRead: string;
  photoURL: string;
}

interface ChatDocument {
  id: string;
  participantsId: {
    [userId: string]: ParticipantId;
  };
  type: string;
  createdAt: string;
  updatedAt: string;
}

// Helper para convertir fechas
const messageConverter = {
  toFirestore(message: Omit<Message, 'id'>): DocumentData {
    return {
      ...message,
      createdAt: Timestamp.fromDate(new Date(message.createdAt)),
      updatedAt: message.updatedAt ? Timestamp.fromDate(new Date(message.updatedAt)) : null,
    };
  },
  fromFirestore(
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions
  ): Message {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      text: data.text,
      senderId: data.senderId,
      createdAt: data.createdAt?.toDate().toISOString(),
      updatedAt: data.updatedAt?.toDate().toISOString(),
      read: data.read,
    } as Message;
  },
};

// Obtener o crear un chat 1:1
export async function getOrCreateDirectChat(
  currentUserId: string,
  otherUserId: string,
  currentUserData: { displayName: string; photoURL?: string },
  otherUserData: { displayName: string; photoURL?: string }
): Promise<string> {
  // Crear IDs ordenados para asegurar unicidad
  const chatId = [currentUserId, otherUserId].sort().join('_');
  const chatRef = doc(db, "chats", chatId);
  
  const chatDoc = await getDoc(chatRef);
  
  if (chatDoc.exists()) {
    return chatId;
  }

  // Crear nuevo chat
  const now = new Date().toISOString();
  const newChat: Omit<Chat, 'id'> = {
    participants: {
      [currentUserId]: {
        displayName: currentUserData.displayName,
        photoURL: currentUserData.photoURL,
        lastRead: now,
      },
      [otherUserId]: {
        displayName: otherUserData.displayName,
        photoURL: otherUserData.photoURL,
        lastRead: now,
      },
    },
    createdAt: now,
    updatedAt: now,
    type: "direct",
  };

  await setDoc(chatRef, newChat);
  return chatId;
}

// Enviar un mensaje
export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string,
  participants: { [key: string]: { displayName: string; photoURL?: string; lastRead: string } }
): Promise<void> {
  const messagesRef = collection(db, `chats/${chatId}/messages`).withConverter(messageConverter);
  const chatRef = doc(db, 'chats', chatId);
  const now = new Date().toISOString();
  
  // Crear el mensaje
  const newMessage: Omit<Message, 'id'> = {
    text,
    senderId,
    createdAt: now,
    updatedAt: now,
    read: false,
  };

  // Usar una transacción para asegurar consistencia
  await runTransaction(db, async (transaction) => {
    // Verificar si el chat existe
    const chatDoc = await transaction.get(chatRef);
    
    if (!chatDoc.exists()) {
      // Crear el chat si no existe
      const newChat: Omit<Chat, 'id'> = {
        participants: Object.fromEntries(
          Object.entries(participants).map(([userId, userData]) => [
            userId,
            {
              ...userData,
              lastRead: userData.lastRead || new Date().toISOString()
            }
          ])
        ),
        createdAt: now,
        updatedAt: now,
        type: "direct",
        lastMessage: {
          text: text.length > 50 ? text.substring(0, 47) + '...' : text,
          createdAt: now,
          senderId: senderId,
        }
      };
      
      transaction.set(chatRef, newChat);
    } else {
      // Actualizar solo la última actividad del chat
      transaction.update(chatRef, {
        updatedAt: now,
        lastMessage: {
          text: text.length > 50 ? text.substring(0, 47) + '...' : text,
          sentAt: now,
          sentBy: senderId,
        }
      });
    }
    
    // Añadir el mensaje a la subcolección
    const messageRef = doc(messagesRef);
    transaction.set(messageRef, newMessage);
  });
}

// Suscribirse a los mensajes de un chat
export function subscribeToMessages(
  chatId: string,
  callback: (messages: Message[]) => void
): () => void {
  const messagesRef = collection(db, `chats/${chatId}/messages`).withConverter(messageConverter);
  const q = query(messagesRef, orderBy('createdAt', 'asc'));
  
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const messages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(messages);
  });
  
  return unsubscribe;
}

// Marcar mensajes como leídos
export async function markMessagesAsRead(
  chatId: string,          // ID de la conversación
  userId: string,          // ID del usuario que está leyendo
  messageIds: string[]     // Array de IDs de mensajes a marcar como leídos
): Promise<void> {
  console.log('Iniciando markMessagesAsRead', { chatId, userId, messageIds });
  
  if (messageIds.length === 0) {
    console.log('No hay mensajes para marcar como leídos');
    return;
  }
  
  try {
    const batch = writeBatch(db);
    console.log(`Marcando ${messageIds.length} mensajes como leídos...`);
    
    messageIds.forEach(messageId => {
      const messageRef = doc(db, `chats/${chatId}/messages/${messageId}`);
      batch.update(messageRef, { read: true });
      console.log(`Mensaje ${messageId} marcado como leído`);
    });
    
    console.log('Ejecutando batch de actualizaciones...');
    await batch.commit();
    console.log('Mensajes marcados como leídos exitosamente');
  } catch (error) {
    console.error('Error al marcar mensajes como leídos:', error);
    throw error; // Relanzar el error para manejarlo en el componente
  }
}

// Obtener el historial de mensajes
export async function getChatMessages(
  chatId: string,
  limitCount: number = 50
): Promise<Message[]> {
  const messagesRef = collection(db, `chats/${chatId}/messages`).withConverter(messageConverter);
  const q = query(
    messagesRef,
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

// En lib/firebase/chatService.ts
export async function fetchUserChats(userId: string): Promise<ChatUser[]> {
  const userChats: ChatUser[] = [];
  
  try {
    const q = query(
      collection(db, 'chats'),
      where(`participantsId.${userId}`, '!=', null)
    );

    const querySnapshot = await getDocs(q);

    for (const doc of querySnapshot.docs) {
      const chatData = doc.data();
      // Find the other participant's ID
      const participantIds = Object.keys(chatData.participantsId || {});
      const otherUserId = participantIds.find(id => id !== userId);
      
      if (otherUserId) {
        // Get the other user's data
        const otherUserData = chatData.participantsId[otherUserId];
        userChats.push({
          id: otherUserId,
          nombre: otherUserData.displayName || 'Usuario desconocido',
          avatar: otherUserData.photoURL || ''
        });
      }
    }
    return userChats;
  } catch (error) {
    console.error('Error al cargar los chats:', error);
    return [];
  }
}

// En lib/firebase/profileService.ts
export async function getUserProfileChats(userId: string) {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

export function getOtherParticipant(chat: ChatDocument, currentUserId: string): { id: string; user: ParticipantId } | null {
  // Encontrar el ID del otro participante
  const otherParticipantId = Object.keys(chat.participantsId).find(
    participantId => participantId !== currentUserId
  );

  if (!otherParticipantId) return null;

  return {
    id: otherParticipantId,
    user: chat.participantsId[otherParticipantId]
  };
}

export async function getUserChats(userId: string) {
  try {
    const q = query(
      collection(db, 'ListChats'),
      where(`participantsId.${userId}`, '!=', null)
    );

    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ChatDocument[];
  } catch (error) {
    console.error('Error al obtener los chats:', error);
    return [];
  }
}

export async function createDirectChat(
  currentUserId: string,
  currentUserData: { displayName: string; photoURL?: string },
  otherUserId: string,
  otherUserData: { displayName: string; photoURL?: string }
): Promise<string> {
  const chatRef = collection(db, 'ListChats');
  
  const newChat = {
    type: 'direct',
    participantsId: {
      [currentUserId]: {
        displayName: currentUserData.displayName,
        photoURL: currentUserData.photoURL,
        lastRead: new Date().toISOString()
      },
      [otherUserId]: {
        displayName: otherUserData.displayName,
        photoURL: otherUserData.photoURL || '',
        lastRead: new Date(0).toISOString() // Fecha muy antigua para indicar no leído
      }
    },
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(chatRef, newChat);
    const conversationId = docRef.id;
    return conversationId;
  } catch (error) {
    console.error('Error al crear el chat:', error);
    throw error;
  }
}