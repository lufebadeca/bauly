"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Heart,
  Share2,
  MessageCircle,
  Grid,
  BookMarked,
  Edit,
  Forward,
} from "lucide-react";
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
import { getOrCreateDirectChat } from "@/lib/firebase/chatService";
import { useChat } from "@/context/ChatContext";

import { UserProfile, AuthProfile } from "@/types/types";
import { categories } from "@/utils/categories/categories";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Vinilo = { titulo: string; [key: string]: any };
type Carta = { titulo: string; [key: string]: any };
type Manga = { titulo: string; [key: string]: any };
type Libro = { titulo: string; [key: string]: any };
type Otro = { titulo: string; [key: string]: any };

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

  const [vinilos, setVinilos] = useState<Vinilo[]>([]);
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [libros, setLibros] = useState<Libro[]>([]);
  const [otros, setOtros] = useState<Otro[]>([]);

  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isStartingChat, setIsStartingChat] = useState(false);

  const { language } = useLanguage();
  const t = translations[language];

  const { openChat } = useChat();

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

  // Effect to fetch products data when profile.id changes (or loads)
  useEffect(() => {
    if (!profile?.id) return;
    fetchVinilos();
    fetchCartas();
    fetchMangas();
    fetchLibros();
    fetchOtros();

    setProfile(profile);
  }, [profile?.id]);

  const fetchVinilos = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("vinilos")
        .select("*")
        .eq("user_id", profile?.id); // Filtra por user_id;
      if (productsError) throw productsError;
      setVinilos(() => productsData);
      console.log("Vinilos fetched for user:", vinilos.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchCartas = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("cartas")
        .select("*")
        .eq("user_id", profile?.id); // Filtra por user_id;
      if (productsError) throw productsError;
      setCartas(() => productsData);
      console.log("Cartas fetched for user:", cartas.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchMangas = async () => {
    try {
      console.log("Fetching mangas for user:", profile?.id);
      if (!profile?.id) {
        console.warn("El perfil no está cargado todavía");
        return; // Evita ejecutar la consulta si el ID no está disponible
      }
      const { data: productsData, error: productsError } = await supabase
        .from("mangas")
        .select("*")
        .eq("user_id", profile?.id); // Filtra por user_id;
      if (productsError) throw productsError;
      setMangas(() => productsData);
      console.log("Mangas fetched for user:", mangas.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchLibros = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("libros")
        .select("*")
        .eq("user_id", profile?.id); // Filtra por user_id;
      if (productsError) throw productsError;
      setLibros(() => productsData);
      console.log("Libros fetched for user:", libros.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchOtros = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("otros")
        .select("*")
        .eq("user_id", profile?.id); // Filtra por user_id;
      if (productsError) throw productsError;
      setOtros(() => productsData);
      console.log("Otros fetched for user:", otros.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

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

  const collectionMap = {
    //array de objetos para asociar los estados de las colecciones
    vinilos: vinilos,
    libros: libros,
    mangas: mangas,
    cartas: cartas,
    otros: otros,
  };

  const itemsCount = () => {
    let count = 0;
    count += vinilos.length;
    count += libros.length;
    count += mangas.length;
    count += cartas.length;
    count += otros.length;
    return count;
  };

  const collectionsCount = () => {
    let count = 0;
    if (vinilos.length > 0) count++;
    if (libros.length > 0) count++;
    if (mangas.length > 0) count++;
    if (cartas.length > 0) count++;
    if (otros.length > 0) count++;
    return count;
  };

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
      toast.error('Debes iniciar sesión para enviar mensajes');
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
        displayName: profile.nombre || 'Usuario',
        photoURL: profile.photo_profile || undefined,
        conversationId: userId
      };
      
      console.log("Usuario con el que se inicia el chat:", JSON.stringify(chatUser, null, 2));
      
      // Usar la función openChat del contexto
      await openChat(chatUser);
      
      // Mostrar retroalimentación al usuario
      toast.success(`Chat iniciado con ${chatUser.displayName}`);
    } catch (error) {
      console.error("Error al iniciar el chat:", error);
      toast.error('Error al iniciar el chat. Por favor, inténtalo de nuevo.');
    } finally {
      setIsStartingChat(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-card">
        {/* Banner de perfil */}
        <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600 w-full overflow-hidden">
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
        </div>

        {/* Profile Header */}
        <div className="bg-card border-b relative">
          <div className="container mx-auto px-4 py-4 -mt-16 ">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Avatar */}
              <div className="relative rounded-full bg-card z-10">
                <img
                  src={
                    userProfile
                      ? userProfile?.photo_profile?.includes(
                          "googleusercontent"
                        )
                        ? userProfile?.photo_profile
                        : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${userProfile?.photo_profile}`
                      : "/default-avatar.png"
                  }
                  alt="Profile"
                  width={160}
                  height={160}
                  className="shadow-lg object-cover w-40 h-40 border-4 border-primary/90 rounded-full"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.png";
                    target.onerror = null;
                    console.error(
                      "Error al cargar la imagen de perfil:",
                      userProfile?.photo_profile
                    );
                  }}
                />
              </div>

              {/* Profile Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-bold mb-2">
                      {userProfile.nombre} {userProfile.apellido}
                    </h1>
                    <div className="flex items-center gap-2">
                      {authUser?.id === userId && (
                        <EditProfileDataModal
                          profile={userProfile}
                          type="icon"
                        />
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="circle"
                            size="icon"
                            onClick={() => shareProfile(userProfile)}
                          >
                            <Forward />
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
                  </div>
                  {authUser?.id && authUser.id !== userId && (
                    <FollowButton
                      targetUserId={userId}
                      initialIsFollowing={isFollowing}
                      className="ml-4"
                    />
                  )}
                </div>

                <p className="text-muted-foreground mb-4 max-w-2xl">
                  {userProfile.bio}
                </p>

                {/* Stats */}
                <div className="flex flex-col md:flex-row justify-center md:justify-start gap-6 mb-6">
                  <article className="flex gap-6 justify-center">
                    <div className="text-center">
                      <div className="font-semibold text-lg">
                        {collectionsCount()}
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {t.collections}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="font-semibold text-lg">
                        {itemsCount()}
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {t.items}
                      </div>
                    </div>
                  </article>

                  <article className="flex gap-6 justify-center">
                    <FollowersModal
                      userId={userId}
                      type="followers"
                      count={followStats.followersCount}
                    />
                    <FollowersModal
                      userId={userId}
                      type="following"
                      count={followStats.followingCount}
                    />
                  </article>
                </div>

                {/* Action Buttons */}
                <article className="flex flex-col md:flex-row justify-center md:justify-start gap-6 mb-6">
                  <div className="flex gap-1 md:gap-4 justify-center md:justify-start">
                    {authUser?.id === userId && (
                      <Link href="/protected/loadPicture/4">
                        <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                          {t.scan}
                        </Button>
                      </Link>
                    )}

                    {profile?.rol === "admin" && (
                      <Link href="/protected/reporte">
                        <Button className="bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white">
                          Reporte
                        </Button>
                      </Link>
                    )}
                    {authUser?.id !== userId && (
                      <div className="mt-4 md:mt-0">
                        <Button
                          onClick={handleStartConversation}
                          disabled={isStartingChat}
                          className="w-full"
                        >
                          {isStartingChat ? t.startingChat : t.startConversation}
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              </div>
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

                    return (
                      <Card
                        className="hover:shadow-lg transition-shadow group flex flex-col h-full justify-between"
                        key={category.name}
                      >
                        <Link
                          href={`/collection/${profile?.id}/${category?.name}`}
                        >
                          <CardHeader className="overflow-hidden">
                            <Image
                              src={category.image}
                              alt={category.name}
                              width={400}
                              height={300}
                              className="rounded-lg object-cover w-full h-48 transform transition-transform duration-300 group-hover:scale-105"
                            />
                          </CardHeader>

                          <CardContent className="flex-grow">
                            <CardTitle className="mb-2">
                              {category.title[language]}
                            </CardTitle>
                            <CardDescription>
                              {category.description}
                            </CardDescription>

                            <div className="flex justify-between w-full my-4">
                              <span className="text-sm text-muted-foreground">
                                {categoryItems?.length > 0
                                  ? formatPriceInCop(
                                      categoryItems.reduce(
                                        (sum, item) =>
                                          sum +
                                          (Number(item?.precio_estimado) || 0),
                                        0
                                      )
                                    )
                                  : "No price"}
                              </span>
                            </div>
                          </CardContent>
                        </Link>

                        <CardFooter className="flex justify-between flex-col">
                          <Link
                            href={`/protected/loadPicture/${category.selectIndex}`}
                          >
                            <Button className="mt-2 w-full">
                              {language === "es"
                                ? "Cargar " + category.clase.es
                                : "Upload " + category.clase.en}
                            </Button>
                          </Link>
                        </CardFooter>
                      </Card>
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
        <Button asChild size="sm" variant="default" className="w-[200px]">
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
