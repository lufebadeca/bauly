import React from "react";
import { categories as allCategories } from "@/utils/categories/categories";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";

type LanguageKey = "es" | "en";

interface CategoriesCardsProps {}

export const CategoriesCards: React.FC<CategoriesCardsProps> = () => {
  const languageContext = useLanguage
    ? useLanguage()
    : { language: "es" as LanguageKey };
  const language = languageContext.language as LanguageKey;
  const t = translationsLandingNew[language];
  return (
    <section className="w-full py-12 bg-gradient-to-t from-[#ED1C24]/60 via-black/90 to-pink-900/60 flex flex-col items-center">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-10">
        {t["stores.what"]} <span className="text-pink-400">Bauly</span>
      </h2>
      <div className="flex flex-wrap gap-8 justify-center">
        {allCategories.map((cat) => (
          <div
            key={cat.name}
            className={`relative flex flex-col items-center rounded-2xl min-w-[180px] max-w-[220px] p-0 shadow-xl overflow-hidden border-2 border-[#ED1C24]/40 bg-gradient-to-br ${cat.gradient} hover:scale-105 hover:shadow-[#ED1C24]/40 transition-all duration-300 group`}
          >
            <div className="w-full h-32 overflow-hidden">
              <img
                src={cat.image}
                alt={cat.title[language]}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300 opacity-90"
                loading="lazy"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-4 w-full bg-black/70">
              <span className="text-lg md:text-xl font-bold text-white text-center drop-shadow mb-2">
                {cat.title[language]}
              </span>
              <span className="text-xs text-white/70 text-center">
                {cat.description}
              </span>
            </div>
            <div className="absolute top-2 right-2 bg-white/10 rounded-full px-3 py-1 text-xs text-white border border-white/20 backdrop-blur-sm">
              {cat.clase[language]}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
