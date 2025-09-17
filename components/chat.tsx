"use client";

import { useState, useRef, useEffect } from "react";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations-chat";

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
};

type User = {
  id: number;
  name: string;
  avatar: string;
};

export default function Chat() {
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
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showUserList, setShowUserList] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { language } = useLanguage();
  const t = translations[language];

  const users = [
    { id: 1, name: "Soporte Bauly", avatar: "B" },
    { id: 2, name: "Ventas", avatar: "V" },
    { id: 3, name: "Soporte Técnico", avatar: "S" },
  ];

  const handleChatButtonClick = () => {
    setShowUserList(!showUserList);
    if (isOpen) {
      setIsOpen(false);
    }
  };

  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
    setShowUserList(false);
    setIsOpen(true);
  };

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
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Aquí iría la lógica para enviar el mensaje al backend
      // Por ahora, simulamos una respuesta después de 1 segundo
      setTimeout(() => {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `Recibí tu mensaje: "${inputValue}". Esta es una respuesta simulada.`,
          isUser: false,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMessage]);
        setIsLoading(false);
      }, 1000);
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
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleUserSelect(user)}
                className="w-full text-left p-3 hover:bg-muted-foreground/20 flex items-center space-x-3"
              >
                <div className="w-8 h-8 rounded-full bg-primary text-card flex items-center justify-center">
                  {user.avatar}
                </div>
                <span>{user.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {isOpen && selectedUser && (
        <div className="fixed bottom-4 right-4 left-4 top-auto h-[70vh] sm:absolute sm:bottom-full sm:right-0 sm:left-auto sm:top-auto sm:mb-4 bg-card rounded-lg shadow-xl overflow-hidden flex flex-col border-primary border-2 w-auto sm:w-80 sm:h-[500px] md:w-[400px]">
          <div className="bg-primary text-card p-4 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-card text-primary flex items-center justify-center font-bold">
                {selectedUser.avatar}
              </div>
              <h3 className="font-semibold">{selectedUser.name}</h3>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                setShowUserList(false);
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
      )}
    </div>
  );
}

export { Chat };
