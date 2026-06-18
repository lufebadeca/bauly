"use client";
import { translations } from "@/lib/translations";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { useLanguage } from "@/context/languageContext";

export const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <footer className="w-full bg-card border-t py-10 px-6 text-center text-sm text-gray-600 dark:text-gray-400">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-4">
        <div className="w-24 h-auto mb-2">
          <img
            src="/newbrand/file_0000000058bc720e9974dec0262b85fa.png"
            alt="bauly"
            className="w-full h-auto hover:scale-110 transition-all duration-300"
          />
        </div>

        <p className="max-w-xl">{t.footer2}</p>

        <p className="text-xs text-gray-500 dark:text-gray-400">{t.footer3}</p>

        <div className="flex items-center gap-2 mt-2">
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  );
};
