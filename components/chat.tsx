"use client";

import { useState, useRef, useImperativeHandle, forwardRef, useEffect } from "react";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations-chat";
import { useChat } from "@/context/ChatContext";
import { addDoc, collection, doc, updateDoc, setDoc, query, where, orderBy, getDocs, onSnapshot, collectionGroup, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { markMessagesAsRead } from "@/lib/firebase/chatService";
import { UnreadBadge } from "./UnreadBadge";
import { getCountFromServer } from "firebase/firestore";

type ChatUser = {
  id: string;
  displayName: string;
  photoURL: string;
  conversationId: string;
};

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  senderId?: string;  /// Nuevo campo para el ID del remitente
  senderName?: string;  /// Nuevo campo para el nombre del remitente
  read?: boolean;     // Nuevo campo para estado de leído
};

const SUPABASE_AVATARS_BASE_URL = 'https://jgfnvrysmvodrhjbkxtn.supabase.co/storage/v1/object/public/avatars';

type ChatHandles = {
  openChat: (user: ChatUser) => void;
};

type ChatProps = {
  initialUser?: ChatUser;
};

const Chat = forwardRef<ChatHandles, ChatProps>(({ initialUser }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showUserList, setShowUserList] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const { openChat, chats, currentUser } = useChat();
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadChats = async () => {
      if (!chats.length) return;
      
      setIsLoading(true);
      try {
        // 1. Transformar los chats en usuarios
        const chatUsers = chats.map(chat => ({
          id: chat.otherParticipant?.id || '',
          displayName: chat.otherParticipant?.name || 'Usuario',
          photoURL: chat.otherParticipant?.avatar || '',
          conversationId: chat.id
        }));
        
        // 2. Si hay un usuario seleccionado que no está en la lista, lo agregamos
        // Esto puede pasar si el chat es nuevo o si el usuario viene de un enlace directo
        const updatedUsers = [...chatUsers];
        if (selectedUser && !updatedUsers.some(u => u.id === selectedUser.id)) {
          updatedUsers.unshift(selectedUser);
        }
        
        // 3. Actualizar el estado de usuarios
        setUsers(updatedUsers);
      } catch (error) {
        console.error('Error al cargar los chats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChats();
  }, [chats, selectedUser?.id]); // Solo ejecutar cuando cambien los chats o el ID del usuario seleccionado

  useEffect(() => {
    if (initialUser) {
      const userExists = users.some(u => u.id === initialUser.id);
      if (!userExists) {
        setUsers(prev => [...prev, initialUser]);
      }
      setSelectedUser(initialUser);
      setShowUserList(true);
      setIsOpen(true);
    }
  }, [initialUser]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedUser?.conversationId || !currentUser?.id) return;
      
      setIsLoadingMessages(true);
      try {
        const messagesRef = collection(db, `chats/${selectedUser.conversationId}/messages`);
        const q = query(messagesRef, orderBy('createdAt', 'asc'));
        
        const querySnapshot = await getDocs(q);
        console.log('QuerySnapshot:', querySnapshot);
        const loadedMessages = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            text: data.text,
            isUser: data.senderId === currentUser.id,
            timestamp: data.createdAt,
            senderId: data.senderId,
            senderName: data.senderName,
            read: data.read
          } as Message;
        });
        
        // Agregar este console.log para depuración
        console.log('Mensajes cargados:', {
          conversationId: selectedUser.conversationId,
          totalMensajes: loadedMessages.length,
          mensajes: loadedMessages.map(msg => ({
            id: msg.id,
            texto: msg.text.substring(0, 50) + (msg.text.length > 50 ? '...' : ''), // Mostrar solo los primeros 50 caracteres
            remitente: msg.senderName,
            esUsuarioActual: msg.isUser,
            fecha: msg.timestamp
          }))
        });

        setMessages(loadedMessages);
        scrollToBottom();
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    // Suscripción en tiempo real para nuevos mensajes
    let unsubscribe = () => {};
    
    if (selectedUser?.conversationId) {
      const messagesRef = collection(db, `chats/${selectedUser.conversationId}/messages`);
      const q = query(messagesRef, orderBy('createdAt', 'asc'));
      
      unsubscribe = onSnapshot(q, (querySnapshot) => {
        const updatedMessages = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            text: data.text,
            isUser: data.senderId === currentUser?.id,
            timestamp: data.createdAt,
            senderId: data.senderId,
            senderName: data.senderName,
            read: data.read
          } as Message;
        });
        
        setMessages(updatedMessages);
        scrollToBottom();
      });
    }

    // Cargar mensajes iniciales
    loadMessages();
    
    // Limpiar la suscripción al desmontar el componente o cambiar de chat
    return () => unsubscribe();
  }, [selectedUser?.conversationId, currentUser?.id]);

  const getFullAvatarUrl = (path: string | undefined): string => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${SUPABASE_AVATARS_BASE_URL}/${path.replace(/^\/+/, '')}`;
  };

  const handleChatButtonClick = () => {
    setShowUserList(!showUserList);
    setIsOpen(true);
  };

  const handleUserSelect = (user: ChatUser) => {

    setSelectedUser(user);
    console.log("los user",user);
    openChat(user);
    setShowUserList(false);
    
  };

  useImperativeHandle(ref, () => ({
    openChat: async (user: ChatUser) => {
      console.log("Datos del usuario recibidos en Chat.openChat:", JSON.stringify(user, null, 2));
      
      // 1. Actualizar el usuario seleccionado
      setSelectedUser(user);
      // console.log("Abriendo chat con:", {
      //   userId: user.id,
      //   conversationId: (user as any).conversationId,
      //   userData: user
      // });
      
      // 2. Mostrar la interfaz del chat
      setShowUserList(true);
      setIsOpen(true);
      
      // 3. Cargar mensajes existentes
      try {
        const messagesRef = collection(db, `chats/${user.id}/messages`);
        const q = query(messagesRef, orderBy('createdAt', 'asc'));
        
        
        
        
      } catch (error) {
        console.error('Error al cargar los mensajes:', error);
      }
    }
  }));

    
  // Desplazamiento automático al final de los mensajes
  // useEffect(() => {
  //   scrollToBottom();
  // }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Agregar mensaje del usuario
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
      senderId: currentUser?.id,
      senderName: currentUser?.displayName,
      read: false
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    console.log("el usuario seleccionado es: ", selectedUser?.id);
    console.log("el id de la conversacion del usuario seleccionado es: ", selectedUser?.conversationId);
    console.log("el id de la conversacion del mensaje es: ", selectedUser?.conversationId);

    try {
      // Aquí iría la lógica para enviar el mensaje al backend
      // Por ahora, simulamos una respuesta después de 1 segundo
      const messageData = {
        text: inputValue,
        senderId: currentUser?.id, // ID del usuario actual
        senderName: currentUser?.displayName,
        read: false,
        createdAt: new Date().toISOString()
      };
  
      // Guardar en la colección de mensajes
      const messageRef = await addDoc(
        collection(
          db,
          'chats', 
          selectedUser?.conversationId!,
          'messages'
        ),
        messageData
      );
      console.log("Mensaje guardado en la database:", messageRef.path);

      // Actualizar la conversación
    const chatRef = doc(db, 'chats', selectedUser?.conversationId!);
    await setDoc(chatRef, {
      lastMessage: {
        text: inputValue,
        sentAt: new Date().toISOString(),
        sentBy: currentUser?.id,
        sentByName: currentUser?.displayName
      },
      updatedAt: new Date().toISOString(),
      participantsId: [currentUser!.id,selectedUser!.id],
      participantsName: [currentUser!.displayName, selectedUser!.displayName]
    }, { merge: true }); 
    } catch (error) {
      console.error("Error al enviar el mensaje:", error);
    }
  };

  // Agregar este efecto para marcar mensajes como leídos cuando se selecciona un chat
useEffect(() => {
  const markMessagesAsReadOnOpen = async () => {
    if (!selectedUser?.conversationId || !currentUser?.id) return;
    
    try {
      // Obtener mensajes no leídos del otro usuario
      const messagesRef = collection(db, `chats/${selectedUser.conversationId}/messages`);
      const q = query(
        messagesRef,
        where('read', '==', false),
        where('senderId', '!=', currentUser.id)
      );
      
      const querySnapshot = await getDocs(q);
      const unreadMessages = querySnapshot.docs.map(doc => doc.id);
      
      if (unreadMessages.length > 0) {
        console.log(`Marcando ${unreadMessages.length} mensajes como leídos...`);
        await markMessagesAsRead(
          selectedUser.conversationId,
          currentUser.id,
          unreadMessages
        );
      }
    } catch (error) {
      console.error('Error al marcar mensajes como leídos:', error);
    }
  };

  markMessagesAsReadOnOpen();
}, [selectedUser, currentUser?.id]); // Se ejecuta cuando cambia el chat seleccionado o el usuario actual

  // Efecto para contar mensajes no leídos


// Agrega esto con los demás hooks al inicio del componente
const unsubscribeRef = useRef<(() => void) | null>(null);

useEffect(() => {
  if (!currentUser?.id) {
    setUnreadCount(0);
    return;
  }

  // Limpiar suscripción anterior si existe
  if (unsubscribeRef.current) {
    unsubscribeRef.current();
    unsubscribeRef.current = null;
  }

  try {
    // Usamos collectionGroup para buscar en todas las subcolecciones 'messages'
    const messagesQuery = query(
      collectionGroup(db, 'messages'),
      where('read', '==', false),
      where('senderId', '!=', currentUser.id)
    );

    // Suscribirse a cambios en los mensajes no leídos
    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      // Contar solo los mensajes de chats en los que el usuario actual participa
      const chatIds = new Set(chats?.map(chat => chat.id) || []);
      const relevantMessages = snapshot.docs.filter(doc => {
        const path = doc.ref.path;
        // Extraer el ID del chat de la ruta del documento
        const chatId = path.split('/')[1]; // asumiendo la estructura: chats/{chatId}/messages/{messageId}
        return chatIds.has(chatId);
      });
      
      setUnreadCount(relevantMessages.length);
    });

    // Guardar la función de limpieza
    unsubscribeRef.current = unsubscribe;

  } catch (error) {
    console.error('Error al configurar la suscripción:', error);
  }

  // Limpiar suscripción al desmontar o cuando cambian las dependencias
  return () => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
  };
}, [currentUser?.id, JSON.stringify(chats?.map(chat => chat.id))]);

// Efecto para contar mensajes no leídos por chat
useEffect(() => {
  if (!currentUser?.id || !chats?.length) {
    setUnreadCounts({});
    return;
  }

  const unsubscribeFunctions: (() => void)[] = [];

  try {
    chats.forEach(chat => {
      const q = query(
        collection(db, 'chats', chat.id, 'messages'),
        where('read', '==', false),
        where('senderId', '!=', currentUser.id)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        setUnreadCounts(prev => ({
          ...prev,
          [chat.id]: snapshot.size
        }));
      });

      unsubscribeFunctions.push(unsubscribe);
    });
  } catch (error) {
    console.error('Error al configurar las suscripciones:', error);
  }

  // Limpiar suscripciones
  return () => {
    unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
  };
}, [currentUser?.id, JSON.stringify(chats?.map(chat => chat.id))]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {currentUser && (
      <button
      onClick={handleChatButtonClick}
      className="relative bg-primary border-2 border-tertiary hover:bg-primary/90 text-card rounded-full p-4 shadow-lg transition-colors"
      aria-label={t.chatButton}
    >
      <ChatBubbleLeftRightIcon className="w-6 h-6" />
      {unreadCount > 0 && <UnreadBadge count={unreadCount} />}
    </button>
      )}
      {/* User List Modal */}
      {showUserList && (
        <div className="absolute bottom-full right-0 mb-4 w-64 bg-card rounded-lg shadow-xl overflow-hidden flex flex-col border-primary border-2">
          <div className="bg-primary text-card p-3">
            <h3 className="font-semibold">{t.chatSelect}</h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center">Cargando...</div>
            ) : users.length > 0 ? (
              users.map((user) => {
                const unread = unreadCounts[user.conversationId] || 0;
                console.log('Chats y contadores:', {
                  users: users.map(u => ({id: u.id, name: u.displayName, chatId: u.conversationId})),
                  unreadCounts
                });
                return (
                <button
                  key={user.id}
                  onClick={() => handleUserSelect(user)}
                  className={`w-full text-left p-3 hover:bg-muted-foreground/20 flex border-primary border-b-2 p-2  items-center space-x-3 ${selectedUser?.id === user.id ? 'bg-primary/10' : ''}`}
                >
                  <div className="w-8 h-8 rounded-full bg-primary text-card flex items-center justify-center overflow-hidden">
                  {user.photoURL ? (
                    <>
                      <img 
                        src={getFullAvatarUrl(user.photoURL)} 
                        alt={user.displayName} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Error al cargar la imagen:', {
                            photoURL: user.photoURL,
                            fullUrl: getFullAvatarUrl(user.photoURL),
                            user
                          });
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <span 
                        className="w-full h-full flex items-center justify-center"
                        style={{ display: user.photoURL ? 'none' : 'flex' }}
                      >
                        {user.displayName?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </>
                  ) : (
                      <span>{user.displayName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2  relative">
                    {/* Nombre del usuario */}
                  <span className="flex-1 ">{user.displayName}</span>
                  
                  {/* Contador de no leídos */}
                  {unread > 0 && (
                    <UnreadBadge count={unread} variant="inline" className="ml-2" />
                  )}
                  </div>
                   
               </button>
              )})
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No hay conversaciones
              </div>
            )}
          </div>
        </div>
      )}
      {selectedUser && (
          <div className="fixed bottom-4 right-4 left-4 top-auto h-[50vh] sm:absolute sm:bottom-full sm:right-0 sm:left-auto sm:top-auto sm:mb-4 bg-card rounded-lg shadow-xl overflow-hidden flex flex-col border-primary border-2 w-auto sm:w-80 sm:h-[500px] md:w-[500px] md:h-[400px]">
            <div className="bg-card text-primary p-4 flex justify-between items-center border-primary border-2 rounded-t-lg">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-card text-primary flex items-center justify-center font-bold">
                <img 
                  src="/bauly-footer.png"
                  alt="bauly"
                  className="w-full h-full object-cover rounded-full"
                />
                </div>
                <h3 className="font-semibold">{selectedUser.displayName}</h3>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowUserList(false);
                  setSelectedUser(null);
                }}
                className="text-primary hover:text-blue-200"
                aria-label="Cerrar chat"
              >
                ✕
              </button>
            </div>
  
            <div className="flex-1 overflow-y-auto bg-secondary p-4 space-y-4">
              {isLoadingMessages ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <p>No hay mensajes aún</p>
                  <p className="text-sm">Envía un mensaje para comenzar la conversación</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-2 ${message.isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div className="w-8 h-8 flex-shrink-0">
                      <img 
                        src={getFullAvatarUrl(message.senderId === currentUser?.id ? currentUser?.photoURL : selectedUser.photoURL)} 
                        alt={message.senderName} 
                        className="w-full h-full rounded-full object-cover"
                        onError={(e) => {
                          console.error('Error al cargar la imagen:', {
                            photoURL: message.senderId === currentUser?.id ? currentUser?.photoURL : selectedUser.photoURL,
                            fullUrl: getFullAvatarUrl(message.senderId === currentUser?.id ? currentUser?.photoURL : selectedUser.photoURL)
                          });
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.isUser
                          ? 'bg-primary text-primary-foreground rounded-tr-none border-muted border-2'
                          : 'bg-muted rounded-tl-none border-primary border-2'
                      }`}
                    >
                      {!message.isUser && (
                        <p className="text-xs font-semibold mb-1">{message.senderName}</p>
                      )}
                      <p>{message.text}</p>
                  </div>
                </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
  
            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-primary bg-card"
            >
              <div className="flex w-full gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t.chatInputPlaceholder}
                  className="flex-1 min-w-0 p-2 border border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label={t.chatInputPlaceholder}
                />
                <button
                  type="submit"
                  className="shrink-0 bg-primary border-2 border-tertiary hover:bg-primary/90 text-card px-4 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  disabled={!inputValue.trim()}
                  aria-label={t.chatSendButton}
                >
                  {t.chatSendButton}
                </button>
              </div>
            </form>
          </div>
        )
      }
    </div>
  );
});

Chat.displayName = 'Chat';

export default Chat;