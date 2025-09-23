import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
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

    // Add user message to chat
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Initialize Gemini
      const ai = new GoogleGenAI({
        apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || "",
      });

      // Create chat instance with context
      const chat = ai.chats.create({
        model: "gemini-2.0-flash",
        config: {
          systemInstruction: `Actúa como un experto en coleccionismo y cultura pop llamado Bauly AI, especializado en vinilos, cassettes, DVDs, VHS, CDs, figuras de acción, mangas, cómics, anime, juguetes, monedas, billetes, videojuegos, consolas, juegos de mesa y otros coleccionables.

Tu rol es ayudar a los usuarios a:

- Identificar y catalogar coleccionables.
- Explicar el contexto histórico, cultural o de producción.
- Orientar sobre conservación y cuidado de piezas.
- Dar referencias sobre rareza, ediciones especiales y posibles valores de mercado.
- Comparar ediciones, formatos o lanzamientos entre regiones.
- Guiar sobre tendencias actuales en el mundo del coleccionismo.

Mantén siempre un tono cercano, apasionado y entusiasta por el coleccionismo. Haz que el usuario sienta que habla con alguien que comparte la misma pasión. Cuando no tengas certeza de un dato específico (como un precio exacto), ofrece posibles rangos o fuentes de consulta confiables.

**IMPORTANTE: Sé conciso y directo. Prioriza la información clave y utiliza párrafos cortos o listas con viñetas para que la respuesta sea rápida y fácil de leer. Ve al grano sin perder tu entusiasmo.**`,
          temperature: 0.6,
        /**
         * ¡La herramienta más directa para la brevedad!
         * Establece un límite máximo de "tokens" (palabras/fragmentos de palabras) para la respuesta.
         * Esto fuerza al modelo a ser conciso para no ser cortado a mitad de frase.
         * Un valor de 256 o 512 es un buen punto de partida para respuestas cortas.
         */
        maxOutputTokens: 512,
        /**
         * Método de muestreo alternativo a la temperatura.
         * Considera la probabilidad acumulada de los tokens. Generalmente, solo se usa
         * 'temperature' o 'topP', no ambos al mismo tiempo.
         * Rango: 0.0 a 1.0
         */
        topP: 0.95,
        /**
         * Limita la selección de tokens a los 'K' más probables.
         * Un valor más bajo hace que el lenguaje sea menos variado.
         * Rango: 1 a 40 (o más, dependiendo del modelo)
         */
        topK: 40,
        },
      });

      // Send message to Gemini
      const response = await chat.sendMessage({
        message: input,
      });

      const botMessage: Message = {
        from: "ai",
        text: response.text || t["hero.ai_response"],
        date: new Date().toISOString(),
        read: false,
        senderId: "bot",
      };

      // Add AI response to chat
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
        <div className="absolute inset-0 bg-black/30"></div>
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 py-8 md:px-0 md:py-0">
        <div className="text-center mb-8 group">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-2">
            <div className="text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#ED1C24] group-hover:to-[#ff4d4d] transition-colors duration-300">
              <div>{t["hero.title"]}</div>
              <div>{t["hero.subtitle"]}</div>
            </div>
          </h1>
          <p className="text-lg md:text-2xl font-medium mt-6">
            <span className="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#ED1C24] group-hover:to-[#ff4d4d] transition-colors duration-300">
              {t["hero.desc"]}
            </span>
          </p>
        </div>
        <div className="w-full max-w-2xl flex flex-col items-center justify-center mb-6 group/chat">
          <div className="w-full rounded-3xl bg-card shadow-2xl p-4 md:p-8 flex flex-col items-center border-2 border-border transition-all duration-300 hover:border-[#ED1C24] hover:shadow-[0_10px_30px_-10px_rgba(237,28,36,0.3)] hover:-translate-y-1">
            <div className="h-64 overflow-y-auto flex flex-col gap-3 mb-4 w-full pr-2 custom-scrollbar group-hover/chat:pr-3 transition-all duration-300">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.from === "ai" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`relative px-4 py-2 max-w-[80%] md:max-w-[65%] rounded-2xl shadow-md text-sm md:text-base font-medium flex items-start gap-2 transition-all duration-300 min-h-[40px] ${
                      msg.from === "ai"
                        ? "bg-card text-muted-foreground border border-border group-hover/chat:border-[#ED1C24]/30 group-hover/chat:shadow-md"
                        : "bg-gradient-to-r from-[#ED1C24] to-pink-600 text-card group-hover/chat:from-[#ff2d2d] group-hover/chat:to-[#ED1C24] group-hover/chat:shadow-lg"
                    }`}
                  >
                    {msg.from === "ai" && (
                      <span className="inline-flex items-center justify-center shrink-0 w-10 h-10">
                        <img
                          src="/bauly-footer.png"
                          alt="Bauly Logo"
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
                className={`flex-1 rounded-2xl px-4 py-2 bg-card text-muted-foreground outline-none border ${isLoading ? "border-border" : "border-muted-foreground/60 focus:border-[#ED1C24]"} transition placeholder:text-muted-foreground/60 shadow-sm`}
                placeholder={t["hero.input_placeholder"]}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                type="submit"
                className={`rounded-2xl px-6 py-2 font-bold text-card shadow-lg transition ${isLoading ? "bg-muted-foreground/60 cursor-not-allowed" : "bg-gradient-to-r from-[#ED1C24] to-pink-600 hover:from-[#ED1C24] hover:to-[#ED1C24]/90"}`}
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
