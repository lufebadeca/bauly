"use client";

import { useState, useRef, useImperativeHandle, forwardRef, useEffect } from "react";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations-chat";
import { useChat } from "@/context/ChatContext";
import { addDoc, collection, doc, updateDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";


type ChatUser = {
  id: string;
  displayName: string;
  photoURL: string;
};

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  senderId?: string;  // Nuevo campo para el ID del remitente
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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "¡Hola! Soy el asistente de Bauly. ¿En qué puedo ayudarte hoy?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [showUserList, setShowUserList] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { openChat, chats } = useChat();
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const { currentUser } = useChat();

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

  const getFullAvatarUrl = (path: string | undefined): string => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${SUPABASE_AVATARS_BASE_URL}/${path.replace(/^\/+/, '')}`;
  };

  useEffect(() => {
    const loadChats = async () => {
      setIsLoading(true);
      try {
        const chatUsers = chats.map(chat => ({
          id: chat.otherParticipant?.id || '',
          displayName: chat.otherParticipant?.name || 'Usuario',
          photoURL: chat.otherParticipant?.avatar || '',
        }));
        
        if (selectedUser && !chatUsers.some(u => u.id === selectedUser.id)) {
          chatUsers.unshift(selectedUser);
        }
        
        setUsers(chatUsers);
      } catch (error) {
        console.error('Error loading chats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChats();
  }, [chats, selectedUser]);

  const handleChatButtonClick = () => {
    setShowUserList(!showUserList);
    setIsOpen(true);
  };

  const handleUserSelect = (user: ChatUser) => {
    setSelectedUser(user);
    openChat(user);
    setShowUserList(false);
  };

  useImperativeHandle(ref, () => ({
    openChat: (user: ChatUser) => {
      setSelectedUser(user);
      setShowUserList(true);
      setIsOpen(true);
      
      setUsers(prev => {
        const userExists = prev.some(u => u.id === user.id);
        if (!userExists) {
          return [user, ...prev];
        }
        return prev;
      });
    }
  }));

    
  // Desplazamiento automático al final de los mensajes
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
      senderId: selectedUser?.id, // Necesitarás obtener el ID del usuario actual
      read: false
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Aquí iría la lógica para enviar el mensaje al backend
      // Por ahora, simulamos una respuesta después de 1 segundo
      const messageData = {
        text: inputValue,
        senderId: 'current-user-id', // ID del usuario actual
        read: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
  
      // Guardar en la colección de mensajes
      const messageRef = await addDoc(
        collection(
          db, 
          `chats/${selectedUser?.id}/messages`
        ), 
        messageData
      );

      // Actualizar la conversación
    const chatRef = doc(db, 'chats', selectedUser?.id!);
    await setDoc(chatRef, {
      lastMessage: {
        text: inputValue,
        sentAt: new Date().toISOString(),
        sentBy: 'current-user-id'
      },
      updatedAt: new Date().toISOString(),
      participants: [currentUser!.id, selectedUser!.id],
      createdAt: new Date().toISOString()
    }, { merge: true }); 
    } catch (error) {
      console.error("Error al enviar el mensaje:", error);
      setIsLoading(false);
    }
  };
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={handleChatButtonClick}
        className="bg-primary border-2 border-tertiary hover:bg-primary/90 text-card rounded-full p-4 shadow-lg transition-colors"
        aria-label={t.chatButton}
      >
        <ChatBubbleLeftRightIcon className="w-6 h-6" />
      </button>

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
              users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => handleUserSelect(user)}
                  className={`w-full text-left p-3 hover:bg-muted-foreground/20 flex items-center space-x-3 ${selectedUser?.id === user.id ? 'bg-primary/10' : ''}`}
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
                  <span>{user.displayName}</span>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No hay conversaciones
              </div>
            )}
          </div>
        </div>
      )}
      {selectedUser && (
          <div className="fixed bottom-4 right-4 left-4 top-auto h-[70vh] sm:absolute sm:bottom-full sm:right-0 sm:left-auto sm:top-auto sm:mb-4 bg-card rounded-lg shadow-xl overflow-hidden flex flex-col border-primary border-2 w-auto sm:w-80 sm:h-[500px] md:w-[400px]">
            <div className="bg-primary text-card p-4 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-card text-primary flex items-center justify-center font-bold">
                  selectedUser
                </div>
                <h3 className="font-semibold">selectedUser</h3>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowUserList(false);
                  setSelectedUser(null);
                }}
                className="text-card hover:text-blue-200"
                aria-label="Cerrar chat"
              >
                ✕
              </button>
            </div>
  
            <div className="flex-1 p-4 overflow-y-auto bg-card">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 ${msg.isUser ? "text-right" : "text-left"}`}
                >
                  <div
                    className={`inline-block max-w-[80%] p-3 rounded-lg ${
                      msg.isUser
                        ? "bg-primary text-card"
                        : "bg-accent/20 text-muted-foreground"
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    <span className="text-xs opacity-70 block mt-1">
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="text-left">
                  <div className="inline-block bg-muted-foreground/20 text-muted-foreground p-3 rounded-lg">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"></div>
                      <div
                        className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"
                        style={{ animationDelay: "0.4s" }}
                      ></div>
                    </div>
                  </div>
                </div>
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
                  disabled={isLoading}
                  aria-label={t.chatInputPlaceholder}
                />
                <button
                  type="submit"
                  className="shrink-0 bg-primary border-2 border-tertiary hover:bg-primary/90 text-card px-4 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                  disabled={isLoading || !inputValue.trim()}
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