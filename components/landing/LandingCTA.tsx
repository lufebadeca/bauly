"use client";
import React from "react";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";

export const LandingCTA: React.FC = () => {
  const { language } = useLanguage();
  const t = translationsLandingNew[language];

  return (
    <section className="w-full py-16 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Imagen de fondo de coleccionismo */}
      <div className="absolute inset-0 z-0">
        <img
          src="/collectibles-bg.jpg"
          alt="Colección de objetos de colección"
          className="w-full h-full object-cover"
        />
      </div>
      {/* Partículas/destellos decorativos */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-10 left-1/4 w-32 h-32 bg-[#ED1C24]/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/3 w-40 h-40 bg-yellow-300/20 rounded-full blur-2xl animate-pulse" />
        <div className="absolute top-1/2 right-10 w-24 h-24 bg-purple-600/30 rounded-full blur-2xl animate-pulse" />
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl px-4">
        <h2 className="text-3xl md:text-5xl font-extrabold text-center mb-4 leading-tight">
          <div className="space-y-2 md:space-y-4">
            <div className="text-4xl md:text-6xl font-black">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-[#ffb3b3] to-[#ff4d4d] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                {t["cta.title"]}
              </span>
            </div>
            <div className="text-3xl md:text-5xl font-black">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-[#ffb3b3] to-[#ff4d4d] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                {t["cta.community"]}
              </span>
            </div>
            <div className="text-2xl md:text-4xl font-black">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-[#ffb3b3] to-[#ff4d4d] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                {t["cta.region"]}
              </span>
            </div>
          </div>
        </h2>
        <div className="relative mb-8 max-w-2xl mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#ED1C24] to-pink-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
          <p className="relative text-lg md:text-2xl text-white text-center font-medium px-6 py-4 bg-black/60 backdrop-blur-sm rounded-lg">
            {t["cta.description"] ||
              "Conecta, aprende y comparte con miles de coleccionistas."}
            <span className="block text-white font-bold mt-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ED1C24] to-[#ff8a8a]">
                {t["cta.highlight"] || "¡Haz historia con Bauly!"}
              </span>
            </span>
          </p>
        </div>
        <div className="mt-6">
          <a
            href="#join"
            className="relative inline-block px-10 py-4 rounded-full font-extrabold text-lg md:text-2xl shadow-lg bg-gradient-to-r from-[#ED1C24] to-pink-600 text-white hover:shadow-xl hover:scale-105 transition-all duration-200 group"
          >
            <span className="absolute -inset-1 rounded-full bg-[#ED1C24]/30 blur-md group-hover:opacity-60 transition" />
            <span className="relative z-10 flex items-center gap-2">
              <svg
                width="28"
                height="28"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                className="inline-block align-middle text-white"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 11c1.657 0 3-1.567 3-3.5S13.657 4 12 4s-3 1.567-3 3.5S10.343 11 12 11zm0 2c-2.21 0-4 1.79-4 4v1h8v-1c0-2.21-1.79-4-4-4z"
                />
              </svg>
              {t["cta.button"]}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};
