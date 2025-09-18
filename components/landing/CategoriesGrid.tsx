import React from "react";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";

type LanguageKey = "es" | "en";

interface CategoryItem {
  key: string;
  label: Record<LanguageKey, string>;
  desc: Record<LanguageKey, string>;
  image: string;
}

const categories = [
  {
    key: "vinyls",
    label: { es: "Vinilos", en: "Vinyls" },
    desc: {
      es: "Discos clásicos y modernos.",
      en: "Classic and modern records.",
    },
    image: "/cat-vinyls.jpg",
  },
  {
    key: "cassettes",
    label: { es: "Cassettes", en: "Cassettes" },
    desc: {
      es: "Cintas magnéticas y rarezas.",
      en: "Magnetic tapes and rarities.",
    },
    image: "/cat-cassettes.jpg",
  },
  {
    key: "vhs",
    label: { es: "VHS", en: "VHS" },
    desc: {
      es: "Películas y recuerdos en video.",
      en: "Movies and video memories.",
    },
    image: "/cat-vhs.jpg",
  },
  {
    key: "dvd",
    label: { es: "DVD", en: "DVD" },
    desc: {
      es: "Colecciones de películas y series.",
      en: "Movie and series collections.",
    },
    image: "/cat-dvd.jpg",
  },
  {
    key: "videojuegos",
    label: { es: "Videojuegos", en: "Video Games" },
    desc: {
      es: "Juegos clásicos y modernos para todas las consolas.",
      en: "Classic and modern games for all consoles.",
    },
    image: "/cat-games.jpg",
  },
  {
    key: "libros",
    label: { es: "Libros", en: "Books" },
    desc: {
      es: "Ediciones especiales y primeras ediciones.",
      en: "Special editions and first prints.",
    },
    image: "/cat-books.jpg",
  },
  {
    key: "cards",
    label: { es: "Cards", en: "Cards" },
    desc: {
      es: "Trading cards, TCG y más.",
      en: "Trading cards, TCG and more.",
    },
    image: "/cat-cards.jpg",
  },
  {
    key: "manga",
    label: { es: "Manga", en: "Manga" },
    desc: {
      es: "Cómics japoneses y colecciones.",
      en: "Japanese comics and collections.",
    },
    image: "/cat-manga.jpg",
  },
  {
    key: "comics",
    label: { es: "Cómics", en: "Comics" },
    desc: {
      es: "Superhéroes y novelas gráficas.",
      en: "Superheroes and graphic novels.",
    },
    image: "/cat-comics.jpg",
  },
  {
    key: "figures",
    label: { es: "Figuras de acción", en: "Action Figures" },
    desc: {
      es: "Figuras coleccionables y juguetes.",
      en: "Collectible figures and toys.",
    },
    image: "/cat-figures.jpg",
  },
  {
    key: "toys",
    label: { es: "Juguetes", en: "Toys" },
    desc: {
      es: "Juguetes vintage y actuales.",
      en: "Vintage and modern toys.",
    },
    image: "/cat-toys.jpg",
  },
  {
    key: "others",
    label: { es: "Otros coleccionables", en: "Other Collectibles" },
    desc: {
      es: "Todo lo que imaginas coleccionar.",
      en: "Everything you can imagine collecting.",
    },
    image: "/cat-others.jpg",
  },
];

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
            key={cat.key}
            className="flex flex-col bg-card border-2 border-border rounded-2xl shadow-lg overflow-hidden group hover:scale-[1.03] hover:shadow-2xl hover:border-[#ED1C24] transition-all duration-300 hover:bg-red-50/50"
          >
            <div className="w-full h-40 overflow-hidden">
              <img
                src={cat.image}
                alt={cat.label[language]}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-5 bg-card">
              <span className="text-xl font-bold text-foreground/80 text-center mb-2">
                {cat.label[language]}
              </span>
              <span className="text-sm text-muted-foreground/80 text-center mb-4">
                {cat.desc[language]}
              </span>
              <button className="mt-auto px-6 py-2 rounded-full bg-gradient-to-r from-[#ED1C24] to-[#d4181e] text-card font-bold shadow-md hover:shadow-xl hover:shadow-red-200 hover:-translate-y-0.5 transition-all duration-300">
                {language === "es" ? "Explorar" : "Explore"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
