import { Fredoka, Nunito } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { createClient } from "@/utils/supabase/server";
import NavbarFinal from "@/components/ui/NavbarFinal";
import { LanguageProvider } from "@/context/languageContext";
import { CartProvider } from "@/context/cartContext";
import { FavoritesProvider } from "@/context/favoritesContext";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { Footer } from "@/components/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatProvider } from "@/context/ChatContext";
import { Component } from "react";

// import Chat from "@/components/chat/index";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "https://bauly.vercel.app/";

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "bauly",
  description: "Descubre, guarda y comparte tu colección personalizada con IA.",
  icons: {
    icon: [
      { url: "/favicon_io/favicon.ico", sizes: "any" },
      { url: "/favicon_io/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon_io/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/favicon_io/apple-touch-icon.png", sizes: "180x180" },
    ],
    shortcut: [{ url: "/favicon_io/favicon.ico" }],
  },
  manifest: "/favicon_io/site.webmanifest",
  openGraph: {
    title: "bauly",
    description:
      "Explora y colecciona con inteligencia artificial. Comparte tus hallazgos fácilmente.",
    url: defaultUrl,
    siteName: "bauly",
    images: [
      {
        url: `https://bauly.co/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Vista previa de bauly",
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "bauly",
    description:
      "Explora y colecciona con inteligencia artificial. Comparte tus hallazgos fácilmente.",
    images: [`https://bauly.co/twitter-image.jpg`],
  },
};

const fredoka = Fredoka({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "600", "700", "800"],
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
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`} suppressHydrationWarning>
      <body className="bg-background text-foreground font-sans">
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
                      <ChatProvider currentUser={user ? {
                        id: user.id,
                        displayName: user.user_metadata.full_name || user.email?.split('@')[0] || 'User',
                        photoURL: user.user_metadata.avatar_url || undefined,
                        conversationId: user.id
                      } : null}>
                        {children}
                      </ChatProvider>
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
          
        </LanguageProvider>
      </body>
    </html>
  );
}
