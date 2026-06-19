"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Menu,
  User,
  Heart,
  LogOut,
  Globe,
  HelpCircle,
  Layers,
} from "lucide-react";
import { Badge } from "./badge";
import { Button } from "./button";
import { hasEnvVars } from "@/utils/supabase/check-env-vars";
import { signOutAction } from "@/app/actions";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { trackMarketplaceClick, trackCartClick } from "@/utils/analytics";
import Image from "next/image";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNonEmptyCollections } from "@/hooks/useNonEmptyCollections";
import { categories } from "@/utils/categories/categories"; // Make sure to import your categories

interface Profile {
  email: string;
  nombre: string;
}

export default function NavbarFinal({ user }: { user: any }) {
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const { language } = useLanguage();
  const t = translations[language];
  const [largestCollection, setLargestCollection] = useState("vinilos"); // Default fallback

  useEffect(() => {
    const fetchLargestCollection = async () => {
      const { largestCollection: largest } = await useNonEmptyCollections(
        user?.id,
        categories
      );
      if (largest) {
        setLargestCollection(largest);
      }
    };

    fetchLargestCollection();
  }, [user?.id]);

  // Fetch user profile
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) {
        console.log("No hay usuario autenticado");
        return;
      }

      console.log("Auth user:", user);

      const { data: profileData, error: profileError } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(() => ({
        email: profileData.email,
        nombre: profileData.nombre,
      }));
      console.log("Profile:", profile);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAction();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleMarketplaceClick = async () => {
    if (user?.id) {
      await trackMarketplaceClick(user.id);
    }
  };

  const handleCartClick = async () => {
    if (user?.id) {
      await trackCartClick(user.id);
    }
  };

  const LanguageDropdown = () => {
    const { setLanguage } = useLanguage();

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 "
          >
            <Globe className="h-4 w-4" />
            {language === "es" ? "ES" : "EN"}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setLanguage("es")}>
            Español
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setLanguage("en")}>
            English
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const UserMenu = () => (
    <div className="flex items-center gap-4">
      <LanguageDropdown />

      <Button asChild size="sm" variant="outline">
        <Link href="/explore">{t.explore}</Link>
      </Button>

      <Button asChild size="sm" variant="outline">
        <Link href="/auctions">{t.auctions}</Link>
      </Button>

      {/* <Button asChild size="sm" variant="outline">
        <Link href="/marketplace" onClick={handleMarketplaceClick}>
          Marketplace
        </Link>
      </Button> */}

      <Button asChild size="sm" variant="outline">
        <Link href="/protected/loadPicture/4">{t.scan}</Link>
      </Button>

      {/* User Profile Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <User className="h-4 w-4" />
            {profile?.nombre}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link
              href={`/profile/${user.id}`}
              className="flex items-center gap-2 "
            >
              <User className="h-4 w-4" />
              {t.profile}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/favorites" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              {t.favorites}
            </Link>
          </DropdownMenuItem>
          {/* <DropdownMenuItem asChild>
            <Link href="/settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configuración ??
            </Link>
          </DropdownMenuItem> */}
          <DropdownMenuItem asChild>
            <Link
              href={`/collection/${user.id}/${largestCollection}`}
              className="flex items-center gap-2"
            >
              <Layers className="h-4 w-4" />
              {t.collections}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/faqs" className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              {t.faq || "FAQ"}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <form action={signOutAction} className="w-full">
              <button
                type="submit"
                className="flex items-center gap-2 w-full text-left"
              >
                <LogOut className="h-4 w-4" />
                {t.signOut}
              </button>
            </form>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  const AuthButtons = () => (
    <div className="flex items-center gap-4">
      <LanguageDropdown />

      <Button asChild size="sm" variant="outline">
        <Link href="/explore">{t.explore}</Link>
      </Button>

      <Button asChild size="sm" variant="outline">
        <Link href="/auctions">{t.auctions}</Link>
      </Button>

      {/* <Button asChild size="sm" variant="outline">
        <Link href="/marketplace" onClick={handleMarketplaceClick}>
          Marketplace
        </Link>
      </Button> */}

      <Button asChild size="sm" variant="outline">
        <Link href="/sign-in">{t.signIn}</Link>
      </Button>

      <Button asChild size="sm" variant="gradient">
        <Link href="/sign-up">{t.signUp}</Link>
      </Button>
    </div>
  );

  // Mobile-specific components with vertical layout
  const MobileUserMenu = () => (
    <div className="flex flex-col gap-3">
      <div className="pb-2">
        <LanguageDropdown />
      </div>

      <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/explore">{t.explore}</Link>
      </Button>

      <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/auctions">{t.auctions}</Link>
      </Button>

      {/* <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/marketplace" onClick={handleMarketplaceClick}>
          Marketplace
        </Link>
      </Button> */}

      <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/protected/loadPicture/4">{t.scan}</Link>
      </Button>

      <div className="border-t pt-3 mt-2">
        <div className="flex items-center gap-2 mb-3 px-2">
          <User className="h-4 w-4" />
          <span className="font-medium">{profile?.nombre}</span>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setIsOpen(false)}
          >
            <Link
              href={`/profile/${user.id}`}
              className="flex items-center gap-2"
            >
              <User className="h-4 w-4" />
              {t.profile}
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setIsOpen(false)}
          >
            <Link href="/favorites" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              {t.favorites}
            </Link>
          </Button>

          {/* <Button
            asChild
            size="sm"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setIsOpen(false)}
          >
            <Link href="/settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              {t.settings}
            </Link>
          </Button> */}

          <form action={signOutAction} className="w-full">
            <Button
              type="submit"
              size="sm"
              variant="ghost"
              className="w-full justify-start flex items-center gap-2"
              onClick={() => setIsOpen(false)}
            >
              <LogOut className="h-4 w-4" />
              {t.signOut}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );

  const MobileAuthButtons = () => (
    <div className="flex flex-col gap-3">
      <div className="pb-2">
        <LanguageDropdown />
      </div>

      <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/explore">{t.explore}</Link>
      </Button>

      <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/auctions">{t.auctions}</Link>
      </Button>

      {/* <Button
        asChild
        size="sm"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setIsOpen(false)}
      >
        <Link href="/marketplace" onClick={handleMarketplaceClick}>
          Marketplace
        </Link>
      </Button> */}

      <div className="border-t pt-3 mt-2">
        <div className="flex flex-col gap-2">
          <Button
            asChild
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => setIsOpen(false)}
          >
            <Link href="/sign-in">{t.signIn}</Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant="gradient"
            className="w-full"
            onClick={() => setIsOpen(false)}
          >
            <Link href="/sign-up">{t.signUp}</Link>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16 md:h-20">
        <div className="flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            {/* <PackageOpen className="h-8 w-8 text-primary" /> */}
            <Image
              src="/bauly2.png"
              alt="Logo"
              width={180}
              height={60}
              className="rounded-full hover:scale-110 transition-all duration-300"
            />
            {/* <span className="text-xl font-bold">bauly</span> */}
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {!hasEnvVars ? (
            <div className="flex gap-4 items-center">
              <Badge
                variant="outline"
                className="font-normal pointer-events-none"
              >
                Please update .env.local file with anon key and url
              </Badge>
              <div className="flex gap-2">
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  disabled
                  className="opacity-75 cursor-none pointer-events-none"
                >
                  <Link href="/sign-in">{t.signIn}</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="default"
                  disabled
                  className="opacity-75 cursor-none pointer-events-none"
                >
                  <Link href="/sign-up">{t.signUp}</Link>
                </Button>
              </div>
            </div>
          ) : user ? (
            <UserMenu />
          ) : (
            <AuthButtons />
          )}
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[60%] sm:w-[385px]">
              <SheetTitle className="font-display text-left">Menu</SheetTitle>
              <nav className="flex flex-col gap-4 mt-4">
                {!hasEnvVars ? (
                  <div className="flex flex-col gap-4">
                    <Badge
                      variant="outline"
                      className="font-normal pointer-events-none"
                    >
                      Please update .env.local file with anon key and url
                    </Badge>
                    <div className="flex flex-col gap-2">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        disabled
                        className="opacity-75 cursor-none pointer-events-none"
                      >
                        <Link href="/sign-in">{t.signIn}</Link>
                      </Button>
                      <Button
                        asChild
                        size="sm"
                        variant="default"
                        disabled
                        className="opacity-75 cursor-none pointer-events-none"
                      >
                        <Link href="/sign-up">{t.signUp}</Link>
                      </Button>
                    </div>
                  </div>
                ) : user ? (
                  <MobileUserMenu />
                ) : (
                  <MobileAuthButtons />
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
