import React from "react";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";
import { categories } from "@/utils/categories/categories";
import Link from "next/link";

type LanguageKey = "es" | "en";

export const CategoriesGrid: React.FC = () => {
  const languageContext = useLanguage
    ? useLanguage()
    : { language: "es" as LanguageKey };
  const language = languageContext.language as LanguageKey;
  const t = translationsLandingNew[language];

  return (
    <section className="w-full py-12 bg-card flex flex-col items-center px-4 sm:px-6 lg:px-8 border-t border-gray-100">
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-10">
        {t["stores.what"]} <span className="text-[#ED1C24]">Bauly</span>
      </h2>
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2 md:px-0">
        {categories.map((cat) => (
          <div
            key={cat.name}
            className="flex flex-col bg-card border-2 border-border rounded-2xl shadow-lg overflow-hidden group hover:scale-[1.03] hover:shadow-2xl hover:border-[#ED1C24] transition-all duration-300 hover:bg-red-50/50"
          >
            <div className="w-full h-40 overflow-hidden">
              <img
                src={cat.image}
                alt={cat.title[language]}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-5 bg-card">
              <span className="text-xl font-bold text-foreground/80 text-center mb-2">
                {cat.title[language]}
              </span>
              <span className="text-sm text-muted-foreground/80 text-center mb-4">
                {cat.description}
              </span>
              <Link href={`/explore/${cat.name}`}>
                <button className="mt-auto px-6 py-2 rounded-full bg-gradient-to-r from-[#ED1C24] to-[#d4181e] text-card font-bold shadow-md hover:shadow-xl hover:shadow-red-200 hover:-translate-y-0.5 transition-all duration-300">
                  {language === "es" ? "Explorar" : "Explore"}
                </button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
