import React, { useState } from "react";
import { useLanguage } from "@/context/languageContext";

const categories = [
  { key: "vinyls", label: { es: "Vinilos", en: "Vinyls" }, image: "/cat-vinyls.jpg" },
  { key: "cassettes", label: { es: "Cassettes", en: "Cassettes" }, image: "/cat-cassettes.jpg" },
  { key: "vhs", label: { es: "VHS", en: "VHS" }, image: "/cat-vhs.jpg" },
  { key: "dvd", label: { es: "DVD", en: "DVD" }, image: "/cat-dvd.jpg" },
  { key: "cards", label: { es: "Cards", en: "Cards" }, image: "/cat-cards.jpg" },
  { key: "manga", label: { es: "Manga", en: "Manga" }, image: "/cat-manga.jpg" },
  { key: "comics", label: { es: "Cómics", en: "Comics" }, image: "/cat-comics.jpg" },
  { key: "figures", label: { es: "Figuras de acción", en: "Action Figures" }, image: "/cat-figures.jpg" },
  { key: "toys", label: { es: "Juguetes", en: "Toys" }, image: "/cat-toys.jpg" },
  { key: "others", label: { es: "Otros coleccionables", en: "Other Collectibles" }, image: "/cat-others.jpg" },
];

export const CategoriesCarousel: React.FC = () => {
  const { language } = useLanguage ? useLanguage() : { language: "es" };
  const [active, setActive] = useState(4); // centro inicial

  const handleLeft = () => setActive((prev) => (prev > 0 ? prev - 1 : prev));
  const handleRight = () => setActive((prev) => (prev < categories.length - 1 ? prev + 1 : prev));

  return (
    <section className="w-full py-12 bg-gradient-to-t from-[#ED1C24]/60 via-black/90 to-pink-900/60 flex flex-col items-center">
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-10">
        Lo que guarda <span className="text-[#ED1C24]">Bauly</span>
      </h2>
      <div className="w-full max-w-6xl relative flex items-center">
        {/* Flecha izquierda */}
        <button
          onClick={handleLeft}
          className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-[#ED1C24]/80 text-white shadow-lg absolute left-0 z-10 hover:bg-[#ED1C24] transition"
          aria-label="Anterior"
          style={{ top: "50%", transform: "translateY(-50%)" }}
          disabled={active === 0}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        {/* Carrusel */}
        <div className="flex w-full items-center justify-center gap-0 md:gap-6 overflow-visible relative">
          {categories.map((cat, idx) => {
            const offset = idx - active;
            // coverflow effect
            const scale = offset === 0 ? 1 : 0.75;
            const blur = Math.abs(offset) === 2 ? "blur-sm" : Math.abs(offset) > 2 ? "blur-md opacity-0 pointer-events-none" : "";
            const z = 10 - Math.abs(offset);
            return (
              <div
                key={cat.key}
                className={`transition-all duration-500 flex-shrink-0 rounded-3xl shadow-2xl border-2 border-[#ED1C24] bg-black/70 backdrop-blur-lg overflow-hidden cursor-pointer ${blur}`}
                style={{
                  width: offset === 0 ? 270 : 180,
                  height: offset === 0 ? 340 : 220,
                  transform: `scale(${scale}) translateY(${offset === 0 ? "0" : "40px"})`,
                  zIndex: z,
                  marginLeft: offset < 0 ? 0 : -40,
                  marginRight: offset > 0 ? 0 : -40,
                  boxShadow: offset === 0 ? "0 8px 32px 0 #ED1C2455" : "0 2px 8px 0 #0006",
                  opacity: Math.abs(offset) > 2 ? 0 : 1,
                }}
                onClick={() => setActive(idx)}
              >
                <div className="w-full h-44 md:h-52 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.label[language]}
                    className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-col items-center justify-center p-4">
                  <span className="text-lg md:text-2xl font-bold text-white text-center drop-shadow mb-1">
                    {cat.label[language]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {/* Flecha derecha */}
        <button
          onClick={handleRight}
          className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-[#ED1C24]/80 text-white shadow-lg absolute right-0 z-10 hover:bg-[#ED1C24] transition"
          aria-label="Siguiente"
          style={{ top: "50%", transform: "translateY(-50%)" }}
          disabled={active === categories.length - 1}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>
      {/* Indicadores para mobile */}
      <div className="flex md:hidden justify-center gap-2 mt-6">
        {categories.map((_, idx) => (
          <button
            key={idx}
            className={`w-3 h-3 rounded-full ${idx === active ? "bg-[#ED1C24]" : "bg-white/30"}`}
            onClick={() => setActive(idx)}
          />
        ))}
      </div>
    </section>
  );
};
