import React, { useState } from "react";
import { TranslationFunction } from "@/types/translations";

interface HeroChatProps {
  t: TranslationFunction;
}

export const HeroChat: React.FC<HeroChatProps> = ({ t }) => {
  const [messages, setMessages] = useState([
    { from: "ai", text: t("hero.welcome") },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { from: "user", text: input }]);
    setInput("");
    // Aquí puedes conectar la IA real más adelante
    setTimeout(() => {
      setMessages((msgs) => [
        ...msgs,
        { from: "ai", text: t("hero.ai_response") },
      ]);
    }, 700);
  };

  return (
    <section
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
      style={{ minHeight: '100dvh' }}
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
              <div>{t('hero.title')}</div>
              <div>{t('hero.subtitle')}</div>
            </div>
          </h1>
          <p className="text-lg md:text-2xl font-medium mt-6">
            <span className="text-white/90 drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#ED1C24] group-hover:to-[#ff4d4d] transition-colors duration-300">
              {t('hero.desc')}
            </span>
          </p>
        </div>
        <div className="w-full max-w-2xl flex flex-col items-center justify-center mb-6 group/chat">
          <div className="w-full rounded-3xl bg-white shadow-2xl p-4 md:p-8 flex flex-col items-center border-2 border-gray-200 transition-all duration-300 hover:border-[#ED1C24] hover:shadow-[0_10px_30px_-10px_rgba(237,28,36,0.3)] hover:-translate-y-1">
            <div className="h-64 overflow-y-auto flex flex-col gap-3 mb-4 w-full pr-2 custom-scrollbar group-hover/chat:pr-3 transition-all duration-300">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.from === "ai" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`relative px-4 py-2 max-w-[80%] md:max-w-[65%] rounded-2xl shadow-md text-sm md:text-base font-medium flex items-center gap-2 transition-all duration-300
                      ${msg.from === "ai"
                        ? "bg-white text-gray-800 border border-gray-200 group-hover/chat:border-[#ED1C24]/30 group-hover/chat:shadow-md"
                        : "bg-gradient-to-r from-[#ED1C24] to-pink-600 text-white group-hover/chat:from-[#ff2d2d] group-hover/chat:to-[#ED1C24] group-hover/chat:shadow-lg"}
                    `}
                  >
                    {msg.from === "ai" && (
                      <span className="w-7 h-7 flex items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-700 shadow-md mr-2">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                      </span>
                    )}
                    <span>{msg.text}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex w-full gap-2 mt-auto">
              <input
                className={`flex-1 rounded-2xl px-4 py-2 bg-white text-gray-900 outline-none border border-gray-300 focus:border-[#ED1C24] transition placeholder:text-gray-400 shadow-sm`}
                placeholder={t("hero.input_placeholder")}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />
              <button
                className="rounded-2xl px-6 py-2 font-bold bg-gradient-to-r from-[#ED1C24] to-pink-600 text-white shadow-lg hover:from-[#ED1C24] hover:to-[#ED1C24]/90 transition"
                onClick={handleSend}
              >
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="inline-block align-middle">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
