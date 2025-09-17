import DeployButton from "@/components/ui/deploy-button";
import { EnvVarWarning } from "@/components/ui/env-var-warning";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { hasEnvVars } from "@/utils/supabase/check-env-vars";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Link from "next/link";
import "./globals.css";
import { PackageOpen } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import NavbarFinal from "@/components/ui/NavbarFinal";
import { LanguageProvider } from "@/context/languageContext";
import { CartProvider } from "@/context/cartContext";
import { FavoritesProvider } from "@/context/favoritesContext";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { Footer } from "@/components/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import Chat from "@/components/chat";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "https://bauly.vercel.app/";

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Bauly IA",
  description: "Descubre, guarda y comparte tu colección personalizada con IA.",
  icons: {
    icon: [
      { url: "/icons/favicon.ico" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-icon-57x57.png", sizes: "57x57" },
      { url: "/icons/apple-icon-60x60.png", sizes: "60x60" },
      { url: "/icons/apple-icon-72x72.png", sizes: "72x72" },
      { url: "/icons/apple-icon-76x76.png", sizes: "76x76" },
      { url: "/icons/apple-icon-114x114.png", sizes: "114x114" },
      { url: "/icons/apple-icon-120x120.png", sizes: "120x120" },
      { url: "/icons/apple-icon-144x144.png", sizes: "144x144" },
      { url: "/icons/apple-icon-152x152.png", sizes: "152x152" },
      { url: "/icons/apple-icon-180x180.png", sizes: "180x180" },
    ],
    shortcut: [{ url: "/icons/favicon.ico" }],
  },
  manifest: "/icons/manifest.json",
  other: {
    "msapplication-config": "/icons/browserconfig.xml",
  },
  openGraph: {
    title: "Bauly IA",
    description:
      "Explora y colecciona con inteligencia artificial. Comparte tus hallazgos fácilmente.",
    url: defaultUrl,
    siteName: "Bauly IA",
    images: [
      {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Vista previa de Bauly IA",
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bauly IA",
    description:
      "Explora y colecciona con inteligencia artificial. Comparte tus hallazgos fácilmente.",
    images: [`${process.env.NEXT_PUBLIC_APP_URL}/twitter-image.png`],
  },
};

const geistSans = Geist({
  display: "swap",
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en" className={geistSans.className} suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <LanguageProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <main className="min-h-screen flex flex-col items-center bg-background dark:bg-dark-background">
              <CartProvider>
                <FavoritesProvider>
                  <header className="w-full fixed top-0 z-50 bg-background/80 backdrop-blur-sm border-b">
                    {/* Main navbar */}
                    <NavbarFinal user={user} />
                  </header>

                  <TooltipProvider>
                    {/* Main content */}
                    <div className="flex-1 w-full flex flex-col gap-20 items-center pt-20">
                      <div className="flex flex-col gap-20 max-w-5xl p-5">
                        {children}
                      </div>

                      <Footer />
                    </div>
                  </TooltipProvider>
                </FavoritesProvider>
              </CartProvider>
            </main>
          </ThemeProvider>
          <Toaster position="top-right" richColors />{" "}
          {/* 👈 necesario para mostrar los toasts */}
          <Analytics />
          <Chat />
        </LanguageProvider>
      </body>
    </html>
  );
}
