"use client";
import React from "react";
import { useLanguage } from "@/context/languageContext";
import { translationsLandingNew } from "@/lib/translations-landing-new";

interface Store {
  name: string;
  description: string;
  category: string;
  location: string;
  image: string;
  link?: string;
}

const stores: Store[] = [
  {
    name: "VinylShop",
    description:
      "Especialistas en vinilos y tornamesas vintage y modernos. Encuentra ediciones únicas y accesorios.",
    category: "Vinilos",
    location: "CDMX, México",
    image: "/store-vinyl.jpg",
  },
  {
    name: "ComicWorld",
    description:
      "Cómics originales, rarezas y colecciones completas. Para fans de Marvel, DC y más.",
    category: "Cómics",
    location: "Buenos Aires, Argentina",
    image: "/store-comics.jpg",
  },
  {
    name: "MangaStore",
    description:
      "Manga japonés, figuras y cultura pop asiática. Importaciones y novedades semanales.",
    category: "Manga",
    location: "Lima, Perú",
    image: "/store-manga.jpg",
  },
  {
    name: "ToyPlanet",
    description:
      "Juguetes y figuras vintage, LEGO, Funko y más. Encuentra piezas únicas para tu colección.",
    category: "Juguetes",
    location: "Santiago, Chile",
    image: "/store-toys.jpg",
  },
];

export const StoresCards: React.FC = () => {
  const { language } = useLanguage();
  const t = translationsLandingNew[language];
  return (
    <section className="w-full py-12 bg-card flex flex-col items-center border-t border-border">
      <h2 className="text-h2 text-foreground mb-10">{t["stores.title"]}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 w-full max-w-7xl px-4">
        {stores.map((store, idx) => (
          <div
            key={idx}
            className="flex flex-col bg-card border-2 border-border rounded-2xl shadow-lg hover:scale-[1.03] hover:shadow-halo hover:border-primary transition-all overflow-hidden group min-h-[400px]"
          >
            <div className="h-40 w-full overflow-hidden">
              <img
                src={store.image}
                alt={store.name}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div className="flex-1 flex flex-col px-5 py-4">
              <span className="font-display text-xl font-semibold text-foreground mb-1">
                {store.name}
              </span>
              <span className="text-sm text-muted-foreground mb-2">
                {store.description}
              </span>
              <div className="flex flex-row items-center gap-2 mt-auto mb-2">
                <span className="px-2 py-1 rounded bg-primary text-xs text-primary-foreground font-semibold group-hover:bg-primary/90 transition-colors">
                  {store.category}
                </span>
                <span className="text-xs text-muted-foreground">
                  {store.location}
                </span>
              </div>
              <button
                className="mt-2 px-4 py-2 rounded-full bg-gradient-bauly text-white font-bold shadow-md hover:shadow-halo hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                disabled
              >
                {t["stores.soon"]}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
