import React, { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";

interface Message {
  from: "user" | "ai";
  text: string;
  date?: string;
  read?: boolean;
  senderId?: string;
}

interface HeroChatProps {}

export const HeroChat: React.FC<HeroChatProps> = () => {
  const { language } = useLanguage();
  const t = translationsLandingNew[language];
  const [messages, setMessages] = useState<Message[]>([
    { from: "ai", text: t["hero.welcome"] },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep the welcome message in sync with the active language, but only when
  // the user hasn't started chatting yet (preserve in-progress conversations).
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].from === "ai") {
        return [
          { from: "ai", text: translationsLandingNew[language]["hero.welcome"] },
        ];
      }
      return prev;
    });
  }, [language]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (!messagesEndRef.current) return;

    const chatContainer = messagesEndRef.current.parentElement;
    if (!chatContainer) return;

    // Scroll the chat container to the bottom
    chatContainer.scrollTo({
      top: chatContainer.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      from: "user",
      text: input,
      date: new Date().toISOString(),
      read: false,
      senderId: "user",
    };

    // Capture the conversation including the new turn so we can send it to
    // the server in a single request (route is stateless).
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversation.map((m) => ({ from: m.from, text: m.text })),
          language,
        }),
      });

      if (!res.ok) {
        throw new Error(`API error ${res.status}`);
      }

      const data = (await res.json()) as { text?: string };
      if (!data.text) {
        throw new Error("Empty response from API");
      }

      const botMessage: Message = {
        from: "ai",
        text: data.text,
        date: new Date().toISOString(),
        read: false,
        senderId: "bot",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error al procesar el mensaje:", error);
      const errorMessage: Message = {
        from: "ai",
        text: "⚠️ " + t["hero.error_message"],
        date: new Date().toISOString(),
        read: false,
        senderId: "bot",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <section
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
      style={{ minHeight: "100dvh" }}
    >
      <div className="absolute inset-0 z-0">
        <img
          src="/hero-bg.jpg"
          alt="Fondo de hero con elementos de colección"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-bauly-vinyl/40" />
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 py-8 md:px-0 md:py-0">
        <div className="text-center mb-8 group">
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-2">
            <div className="text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] group-hover:text-gradient-bauly transition-colors duration-300">
              <div>{t["hero.title"]}</div>
              <div>{t["hero.subtitle"]}</div>
            </div>
          </h1>
          <p className="text-lg md:text-2xl font-medium mt-6">
            <span className="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] group-hover:text-gradient-bauly transition-colors duration-300">
              {t["hero.desc"]}
            </span>
          </p>
        </div>
        <div className="w-full max-w-2xl flex flex-col items-center justify-center mb-6 group/chat">
          <div className="w-full rounded-3xl bg-card shadow-2xl p-4 md:p-8 flex flex-col items-center border-2 border-border transition-all duration-300 hover:border-primary hover:shadow-halo hover:-translate-y-1">
            <div className="h-64 overflow-y-auto flex flex-col gap-3 mb-4 w-full pr-2 custom-scrollbar group-hover/chat:pr-3 transition-all duration-300">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.from === "ai" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`relative px-4 py-2 max-w-[80%] md:max-w-[65%] rounded-2xl shadow-md text-sm md:text-base font-medium flex items-start gap-2 transition-all duration-300 min-h-[40px] ${
                      msg.from === "ai"
                        ? "bg-card text-muted-foreground border border-border group-hover/chat:border-primary/30 group-hover/chat:shadow-md"
                        : "bg-gradient-bauly text-white group-hover/chat:shadow-lg group-hover/chat:brightness-105"
                    }`}
                  >
                    {msg.from === "ai" && (
                      <span className="inline-flex items-center justify-center shrink-0 w-10 h-10">
                        <img
                          src="/newbrand/file_0000000058bc720e9974dec0262b85fa.png"
                          alt="bauly"
                          className="w-8 h-8 object-contain"
                        />
                      </span>
                    )}
                    <span className="whitespace-pre-wrap break-words">
                      {msg.text}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
              {isLoading && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-2xl bg-card border border-border flex items-center gap-2">
                    <div className="flex space-x-1">
                      <div
                        className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={handleSend} className="flex w-full gap-2 mt-auto">
              <input
                className={`flex-1 rounded-2xl px-4 py-2 bg-card text-muted-foreground outline-none border ${isLoading ? "border-border" : "border-muted-foreground/60 focus:border-primary"} transition placeholder:text-muted-foreground/60 shadow-sm`}
                placeholder={t["hero.input_placeholder"]}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                type="submit"
                className={`rounded-2xl px-6 py-2 font-bold text-white shadow-lg transition ${isLoading ? "bg-muted-foreground/60 cursor-not-allowed" : "bg-gradient-bauly hover:shadow-halo hover:brightness-105"}`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-card border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg
                    width="22"
                    height="22"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="inline-block align-middle"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14M12 5l7 7-7 7"
                    />
                  </svg>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
