"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Share2, Grid, BookMarked } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import EditProfilePicModal from "@/components/ui/editProfilePicModal";
import EditProfileDataModal from "@/components/ui/editProfileDataModal";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { RealtimeChannel } from "@supabase/supabase-js";
import { toast } from "sonner";
import { FollowersModal } from "@/components/ui/FollowersModal";
import { FollowButton } from "@/components/ui/FollowButton";
import { PremiumQuestionModal } from "./PremiumQuestionModal";
import { useChat } from "@/context/ChatContext";
import useFetchUserCollections from "@/hooks/useFetchUserCollections";

import { UserProfile, AuthProfile } from "@/types/types";
import { categories } from "@/utils/categories/categories";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface User {
  id: string;
  displayName: string;
  photoURL?: string;
}

export default function Profile({ userId }: { userId: string }) {
  const supabase = createClient();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [followStats, setFollowStats] = useState({
    followersCount: 0,
    followingCount: 0,
  });
  const [isFollowing, setIsFollowing] = useState(false);
  const [authUser, setAuthUser] = useState<AuthProfile | null>(null);

  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);

  const { language } = useLanguage();
  const t = translations[language];

  const { openChat } = useChat();

  // Mock data - replace with real data from your backend
  const userProfile: UserProfile = {
    id: profile?.id || "",
    nombre: profile?.nombre || "",
    apellido: profile?.apellido || "",
    email: profile?.email || "",
    photo_profile: profile?.photo_profile || "/default-avatar.png",
    photo_banner: profile?.photo_banner || "/default-banner.jpg",
    bio: profile?.bio || "",
    genero: profile?.genero || "",
    fecha_nacimiento: profile?.fecha_nacimiento || null,
    pais: profile?.pais || "",
    ciudad: profile?.ciudad || "",
    rol: profile?.rol || "usuario",
    fecha_creacion: profile?.fecha_creacion || "",
    fecha_actualizacion: profile?.fecha_actualizacion || "",
    followers: followStats.followersCount,
    following: followStats.followingCount,
    collections: 0,
  };


  // Effect to fetch initial user data and set up real-time subscription
  // Effect to fetch initial user data and set up real-time subscription
  useEffect(() => {
    getProfile();
    getFollowInformation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const getFollowInformation = async () => {
    try {
      const [stats, status] = await Promise.all([
        fetch(`/api/follow/stats/${userId}`).then((res) => res.json()),
        fetch(`/api/follow/status/${userId}`).then((res) => res.json()),
      ]);

      setFollowStats(stats);
      setIsFollowing(status);
    } catch (error) {
      console.error("Error fetching follow information:", error);
    }
  };

  const getProfile = async () => {
    let active = true;
    let subscription: RealtimeChannel;

    const setupURLProfile = async () => {
      //userId extraido de la URL
      const { data: profileData, error: profileError } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", userId)
        .single();

      if (!active) return;

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        setProfile(null);
        return;
      }

      setProfile({ ...profileData });
    };

    const setupAuthProfile = async () => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        console.error("Error getting user:", authError);
        setProfile(null);
        return;
      }

      if (!userId) {
        console.error("No user ID provided");
        setProfile(null);
        return;
      }

      setAuthUser({ ...user });

      // 👉 Aquí la suscripción
      subscription = supabase
        .channel(`public:usuarios:id=eq.${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "usuarios",
            filter: `id=eq.${user.id}`,
          },
          (payload) => {
            console.log("Real-time update received:", payload);
            setProfile(payload.new as UserProfile);
          }
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            console.log("✅ Subscribed to real-time profile updates");
          }
        });
    };

    setupAuthProfile();

    setupURLProfile();

    return () => {
      active = false;
      if (subscription) {
        //console.log('❌ Unsubscribing from profile channel');
        supabase.removeChannel(subscription);
      }
    };
  };

  const { collectionsCount, 
    itemsCount, 
    collectionMap, 
    loading, 
    error } = useFetchUserCollections(profile?.id || null);

  const formatPriceInCop = (price: number) => {
    if (typeof price !== "number") return "Free";
    return price.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    });
  };

  const shareProfile = async (profile: UserProfile) => {
    try {
      // Actualizar estadísticas del perfil que se está compartiendo
      const { data: estadisticaExistente } = await supabase
        .from("estadisticas_usuario")
        .select("*")
        .eq("user_id", profile.id)
        .single();

      if (estadisticaExistente) {
        // Actualizar contador existente
        await supabase
          .from("estadisticas_usuario")
          .update({
            compartir_perfil: (estadisticaExistente.compartir_perfil || 0) + 1,
          })
          .eq("id", estadisticaExistente.id);
      } else {
        // Crear nuevo registro
        await supabase.from("estadisticas_usuario").insert([
          {
            user_id: profile.id,
            compartir_perfil: 1,
          },
        ]);
      }

      // Copiar el enlace al portapapeles
      const profileUrl = `https://bauly.co/profile/${profile.id}`;
      await navigator.clipboard.writeText(profileUrl);
      console.log("Enlace del perfil copiado:", profileUrl);
      toast.success(
        t.profileCopied || "Enlace del perfil copiado al portapapeles"
      );
    } catch (error) {
      console.error("Error al compartir el perfil:", error);
    }
  };

  const handlePremiumClick = async () => {
    try {
      // Verificar si ya existe una entrada en estadísticas para este usuario
      const { data: stats, error: statsError } = await supabase
        .from("estadisticas_usuario")
        .select("*")
        .eq("user_id", userProfile.id)
        .single();

      if (statsError && statsError.code !== "PGRST116") {
        // PGRST116 = no rows returned
        console.error("Error al buscar estadísticas del usuario:", statsError);
        return; // Salir si hay un error distinto a "no encontrado"
      }

      if (stats) {
        // Actualizar contador existente
        const { error: updateError } = await supabase
          .from("estadisticas_usuario")
          .update({
            clics_boton_premium: (stats.clics_boton_premium || 0) + 1,
          })
          .eq("id", stats.id);

        if (updateError) {
          console.error("Error al actualizar estadísticas:", updateError);
          return;
        }
      } else {
        // Crear nuevo registro
        const { error: insertError } = await supabase
          .from("estadisticas_usuario")
          .insert([
            {
              user_id: userProfile.id,
              clics_boton_premium: 1,
            },
          ]);

        if (insertError) {
          console.error("Error al crear estadísticas:", insertError);
          return;
        }
      }

      console.log("Contador de clics premium actualizado");
      // Mostrar el modal después de actualizar el contador
      setIsPremiumModalOpen(true);
    } catch (error) {
      console.error("Error en handlePremiumClick:", error);
    }
  };

  const handlePremiumSubmit = async (formData: any) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from("feedback_premium_features")
        .insert([
          {
            user_id: user?.id || null,
            funcion_interes_principal: formData.features.join(", "),
            razon_interes_o_no: formData.interestReason,
            disposicion_a_pagar: formData.willingnessToPay,
            prioridad_funcion: formData.priorityFeature || null,
            sugerencias_adicionales: formData.suggestions || null,
            email_contacto: formData.email || null,
          },
        ])
        .select();

      if (error) {
        console.error("Error al guardar el feedback:", error);
        toast.error(
          language === "es"
            ? "Error al enviar el formulario. Por favor, inténtalo de nuevo."
            : "Error submitting the form. Please try again."
        );
        return;
      }

      console.log("Feedback guardado correctamente:", data);
      toast.success(
        language === "es"
          ? "¡Gracias por tu feedback! Lo tendremos en cuenta."
          : "Thank you for your feedback! We appreciate it."
      );

      // Cerrar el modal
      setIsPremiumModalOpen(false);

      // Opcional: Redirigir a la página premium después de un breve retraso
      // setTimeout(() => {
      //   router.push('/premium');
      // }, 1500);
    } catch (error) {
      console.error("Error inesperado:", error);
      toast.error(
        language === "es"
          ? "Ocurrió un error inesperado. Por favor, inténtalo más tarde."
          : "An unexpected error occurred. Please try again later."
      );
    }
  };

  const handleStartConversation = async () => {
    console.log("handleStartConversation llamado con userId:", userId);
    if (!authUser) {
      console.log("Usuario no autenticado");
      toast.error("Debes iniciar sesión para enviar mensajes");
      return;
    }

    if (!profile) {
      console.error("No se pudo cargar el perfil del usuario");
      return;
    }

    try {
      setIsStartingChat(true);

      // Crear un objeto de usuario con la información del perfil
      const chatUser = {
        id: userId,
        displayName: profile.nombre || "Usuario",
        photoURL: profile.photo_profile || undefined,
        conversationId: userId,
      };

      console.log(
        "Usuario con el que se inicia el chat:",
        JSON.stringify(chatUser, null, 2)
      );

      // Usar la función openChat del contexto
      await openChat(chatUser);

      // Mostrar retroalimentación al usuario
      toast.success(`Chat iniciado con ${chatUser.displayName}`);
    } catch (error) {
      console.error("Error al iniciar el chat:", error);
      toast.error("Error al iniciar el chat. Por favor, inténtalo de nuevo.");
    } finally {
      setIsStartingChat(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-card">
        {/* Banner de perfil */}
        <div className="relative h-56 md:h-72 bg-gradient-bauly w-full overflow-hidden">
          {profile?.photo_banner ? (
            <img
              src={
                profile.photo_banner.includes("http")
                  ? profile.photo_banner
                  : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banner/${profile.photo_banner}`
              }
              alt="Banner de perfil"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/default-banner.png";
              }}
            />
          ) : (
            <img
              src={"/default-banner.png"}
              alt="Banner por defecto"
              className="w-full h-full object-cover"
            />
          )}
          {/* Overlay para darle peso al avatar/info que cuelgan abajo */}
          <div className="absolute inset-0 bg-gradient-to-t from-bauly-vinyl/40 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Profile Header */}
        <div className="bg-card border-b">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-6 -mt-16 md:-mt-20 pb-6">
              {/* Avatar — colgando sobre el banner */}
              <div className="relative z-10 shrink-0 self-center lg:self-start">
                <img
                  src={
                    userProfile
                      ? userProfile?.photo_profile?.includes("googleusercontent")
                        ? userProfile?.photo_profile
                        : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${userProfile?.photo_profile}`
                      : "/default-avatar.png"
                  }
                  alt="Profile"
                  width={160}
                  height={160}
                  className="shadow-halo object-cover w-32 h-32 md:w-40 md:h-40 border-4 border-primary rounded-full bg-card"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.png";
                    target.onerror = null;
                  }}
                />
              </div>

              {/* Info: nombre + bio + actions */}
              <div className="flex-1 min-w-0 lg:pt-20 text-center lg:text-left">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap justify-center lg:justify-start">
                      <h1 className="font-display text-3xl md:text-4xl font-bold">
                        {userProfile.nombre} {userProfile.apellido}
                      </h1>
                      {authUser?.id === userId && (
                        <EditProfileDataModal profile={userProfile} type="icon" />
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="circle"
                            size="icon"
                            onClick={() => shareProfile(userProfile)}
                          >
                            <Share2 />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{t.shareProfile}</p>
                        </TooltipContent>
                      </Tooltip>
                      {authUser?.id === userId && (
                        <EditProfilePicModal profile={userProfile} />
                      )}
                    </div>
                    {userProfile.bio && (
                      <p className="text-muted-foreground mt-2 max-w-2xl">
                        {userProfile.bio}
                      </p>
                    )}
                  </div>

                  {authUser?.id && authUser.id !== userId && (
                    <FollowButton
                      targetUserId={userId}
                      initialIsFollowing={isFollowing}
                    />
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2 mt-4 justify-center lg:justify-start">
                  {authUser?.id === userId && (
                    <Link href="/protected/loadPicture/4">
                      <Button variant="gradient">{t.scan}</Button>
                    </Link>
                  )}
                  {profile?.rol === "admin" && (
                    <Link href="/protected/reporte">
                      <Button variant="secondary">Reporte</Button>
                    </Link>
                  )}
                  {authUser?.id && authUser.id !== userId && (
                    <Button
                      onClick={handleStartConversation}
                      disabled={isStartingChat}
                    >
                      {isStartingChat ? t.startingChat : t.startConversation}
                    </Button>
                  )}
                </div>
              </div>

              {/* Stats Card — flotante a la derecha en desktop */}
              <Card className="shrink-0 self-center lg:self-start lg:mt-20">
                <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 p-5">
                  <div className="text-center">
                    <div className="font-display font-bold text-2xl text-foreground">
                      {collectionsCount()}
                    </div>
                    <div className="text-label text-muted-foreground mt-1">
                      {t.collections}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-display font-bold text-2xl text-foreground">
                      {itemsCount()}
                    </div>
                    <div className="text-label text-muted-foreground mt-1">
                      {t.items}
                    </div>
                  </div>
                  <div className="text-center">
                    <FollowersModal
                      userId={userId}
                      type="followers"
                      count={followStats.followersCount}
                    />
                  </div>
                  <div className="text-center">
                    <FollowersModal
                      userId={userId}
                      type="following"
                      count={followStats.followingCount}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="container dark:bg-muted/70 bg-primary/5 mx-auto px-4 py-8">
          <Tabs
            defaultValue="collections"
            id="collections-section"
            className="w-full"
          >
            <TabsList className="mb-8 bg-primary text-card">
              <TabsTrigger
                value="collections"
                className="flex items-center gap-2 "
              >
                <Grid className="w-4 h-4" />
                {t.collections}
              </TabsTrigger>
              <TabsTrigger
                value="achievements"
                className="flex items-center gap-2 "
              >
                <BookMarked className="w-4 h-4" />
                {t.achievements}
              </TabsTrigger>
            </TabsList>

            {/* Collections Tab */}
            <TabsContent value="collections">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories
                  .filter((category) => {
                    const items =
                      collectionMap[
                        category.name as keyof typeof collectionMap
                      ];
                    return items && items.length > 0;
                  })
                  .map((category) => {
                    const categoryItems =
                      collectionMap[
                        category.name as keyof typeof collectionMap
                      ];

                    // Badge "NUEVO" si hay items agregados en últimos 14 días
                    const fourteenDaysAgo =
                      Date.now() - 14 * 24 * 60 * 60 * 1000;
                    const hasRecent = categoryItems?.some((item: any) => {
                      if (!item?.fecha_agregacion) return false;
                      return (
                        new Date(item.fecha_agregacion).getTime() >
                        fourteenDaysAgo
                      );
                    });

                    const totalValue = categoryItems.reduce(
                      (sum: number, item: any) =>
                        sum + (Number(item?.precio_estimado) || 0),
                      0
                    );

                    return (
                      <Link
                        key={category.name}
                        href={`/collection/${profile?.id}/${category?.name}`}
                        className="group relative aspect-[4/5] rounded-lg overflow-hidden border border-border transition-all hover:shadow-halo hover:border-primary block"
                      >
                        <Image
                          src={category.image}
                          alt={category.title[language]}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Gradient overlay para legibilidad del texto */}
                        <div className="absolute inset-0 bg-gradient-to-t from-bauly-vinyl via-bauly-vinyl/40 to-transparent" />

                        {/* Badge "NUEVO" si hay actividad reciente */}
                        {hasRecent && (
                          <div className="absolute top-3 right-3 bg-gradient-bauly text-white text-label px-2 py-1 rounded shadow-halo">
                            NUEVO
                          </div>
                        )}

                        {/* Info sobre el gradient */}
                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <h3 className="font-display font-bold text-xl text-white drop-shadow">
                            {category.title[language]}
                          </h3>
                          <div className="flex items-baseline justify-between gap-2 mt-1">
                            <span className="text-sm text-white/90">
                              {categoryItems.length}{" "}
                              {categoryItems.length === 1
                                ? language === "es"
                                  ? "ítem"
                                  : "item"
                                : language === "es"
                                  ? "ítems"
                                  : "items"}
                            </span>
                            {totalValue > 0 && (
                              <span className="text-xs text-white/70 truncate">
                                {formatPriceInCop(totalValue)}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </TabsContent>

            <TabsContent value="achievements">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="flex items-center justify-center h-40">
                  <CardContent className="flex flex-col items-center justify-center py-6">
                    <BookMarked className="w-8 h-8 mb-2 text-primary" />
                    <CardTitle className="text-lg">{t.achievements}</CardTitle>
                    <CardDescription>
                      {language === "es" ? "Próximamente" : "Coming soon"}
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {!profile && (
        <Button asChild size="sm" variant="gradient" className="w-[200px]">
          <Link href="/sign-up">{t.signUpDescription}</Link>
        </Button>
      )}
      <PremiumQuestionModal
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
        onSubmit={handlePremiumSubmit}
      />
    </>
  );
}
