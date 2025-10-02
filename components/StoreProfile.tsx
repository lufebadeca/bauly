// components/StoreProfile.tsx
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Share2,
  MapPinIcon,
  User
} from 'lucide-react'
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ItemType } from '@/types/types';
import { ItemsGrid } from './ItemsGrid';
import { ItemFilters, PriceRange, FilterItemType } from './ItemFilter';
import { FaInstagram } from 'react-icons/fa';
import { FaSquareFacebook } from 'react-icons/fa6';
import { FaYoutube } from 'react-icons/fa';
import { MdOutlineWebAsset } from 'react-icons/md';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { FaTiktok } from 'react-icons/fa';
import { FollowersModal } from "@/components/ui/FollowersModal";
import { FollowButton } from "@/components/ui/FollowButton";
import { UserProfile, AuthProfile } from "@/types/types";
import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/server';


type StoreProfileProps = {
  storeData: {
    id: string;
    nombre: string;
    apellido?: string;
    photo_profile?: string;
    photo_banner?: string;
    bio?: string;
    // Agrega aquí cualquier otro campo específico para tiendas
  };
};

type StoreProfileData = {
  id: string;
  user_id: string;
  nombre: string;
  facebook_url?: string | null;
  instagram_url?: string | null;
  youtube_url?: string | null;
  website_url?: string | null;
  tiktok_url?: string | null;
  ubicacion_texto?: string | null;
  maps_url?: string | null;
  domicilios?: string | null;
  rating?: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type StoreReview = {
  id: number;
  tienda_id: string;
  user_id: string;
  rating: number;
  comentario: string | null;
  created_at: string;
  updated_at: string;
  tienda_name: string;
};

export default function StoreProfile({ storeData }: StoreProfileProps) {
    const [storeProfile, setStoreProfile] = useState<StoreProfileData | null>(null);
    const [storeReviews, setStoreReviews] = useState<StoreReview[]>([]);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [storeItems, setStoreItems] = useState<ItemType[]>([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followStats, setFollowStats] = useState({
        followersCount: 0,
        followingCount: 0,
      });
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
      search: '',
      type: 'todos' as FilterItemType,
      priceRange: 'todos' as PriceRange,
    });

    // const getProfile = async () => {
    //     let active = true;
    //     let subscription: RealtimeChannel;
    
    //     const setupURLProfile = async () => {
    //       //userId extraido de la URL
    //       const { data: profileData, error: profileError } = await supabase
    //         .from("usuarios")
    //         .select("*")
    //         .eq("id", storeData.id)
    //         .single();
    
    //       if (!active) return;
    
    //       if (profileError) {
    //         console.error("Error fetching profile:", profileError);
    //         setStoreProfile(null);
    //         return;
    //       }
    
    //       setStoreProfile({ ...profileData });
    //     };
    
    //     const setupAuthProfile = async () => {
    //       const {
    //         data: { user },
    //         error: authError,
    //       } = await supabase.auth.getUser();
    
    //       if (!active) return;
    
    //       if (authError || !user) {
    //         console.error("Error getting user:", authError);
    //         setStoreProfile(null);
    //         return;
    //       }
    
    //       if (!storeData.id) {
    //         console.error("No user ID provided");
    //         setStoreProfile(null);
    //         return;
    //       }
    
    //       setAuthUser({ ...user });
    
    //       // 👉 Aquí la suscripción
    //       subscription = supabase
    //         .channel(`public:usuarios:id=eq.${user.id}`)
    //         .on(
    //           "postgres_changes",
    //           {
    //             event: "UPDATE",
    //             schema: "public",
    //             table: "usuarios",
    //             filter: `id=eq.${user.id}`,
    //           },
    //           (payload) => {
    //             console.log("Real-time update received:", payload);
    //             setStoreProfile(payload.new as StoreProfileData);
    //           }
    //         )
    //         .subscribe((status) => {
    //           if (status === "SUBSCRIBED") {
    //             console.log("✅ Subscribed to real-time profile updates");
    //           }
    //         });
    //     };
    
    //     setupAuthProfile();
    //     console.log(" el authUser:", authUser?.id);
    
    //     setupURLProfile();
    
    //     return () => {
    //       active = false;
    //       if (subscription) {
    //         //console.log('❌ Unsubscribing from profile channel');
    //         supabase.removeChannel(subscription);
    //       }
    //     };
    //   };

    const fetchOrCreateStoreReview = async (tiendaId: string) => {
      const supabase = createClient();
      console.log('Creando nueva valoración para tienda:', tiendaId);
      
      try {
        // Obtener el usuario actual
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          console.error('Usuario no autenticado o error al obtener usuario:', userError);
          return null;
        }
    
        // Actualizamos el estado
        setCurrentUser(user);
        console.log('Usuario actualizado:', user.id); // Aquí user.id ya tiene el valor correcto

        console.log('ID de tienda recibido:', tiendaId);
        
        
    
        // Verificar que el ID de la tienda sea válido
        if (!tiendaId) {
          throw new Error('ID de tienda no válido');
        }
    
        // Crear la valoración con valores por defecto
        const newReview = {
          tienda_id: tiendaId,
          user_id: user.id,
          rating: 5,
          comentario: null,
          tienda_name: `${storeData.nombre}`.trim() || 'Tienda sin nombre'
        };
    
        console.log('Datos a insertar:', JSON.stringify(newReview, null, 2));
    
        // Primero verifiquemos si ya existe una valoración
        const { data: existingReview, error: fetchError } = await supabase
          .from('infotienda_reviews')
          .select('*')
          .eq('tienda_id', tiendaId)
          .eq('user_id', user.id)
          .single();
    
        if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 = no rows found
          console.error('Error al verificar valoración existente:', fetchError);
          throw fetchError;
        }
    
        if (existingReview) {
          console.log('Ya existe una valoración para este usuario:', existingReview);
          return existingReview;
        }
    
        // Si llegamos aquí, creamos una nueva valoración
        const { data: createdReview, error: createError, status, statusText } = await supabase
          .from('infotienda_reviews')
          .insert(newReview)
          .select()
          .single();
    
        if (createError) {
          console.error('Error detallado al crear valoración:', {
            message: createError.message,
            code: createError.code,
            details: createError.details,
            hint: createError.hint,
            status: status,
            statusText: statusText
          });
          throw createError;
        }
    
        // console.log('Valoración creada exitosamente:', createdReview);
        return createdReview;
    
      } catch (error) {
        console.error('Error al crear valoración:', error);
        return null;
      }
    };

    useEffect(() => {
      const getUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);
      };
      getUser();
    }, []);

    useEffect(() => {
      const initializeStoreData = async () => {
        const supabase = createClient();
        setLoading(true);
        
        try {
          // 1. Obtener o crear el perfil de la tienda
          const { data: existingProfile, error: fetchError } = await supabase
            .from('infotiendas')
            .select('*')
            .eq('user_id', storeData.id)
            .single();
    
          if (fetchError && fetchError.code !== 'PGRST116') {
            throw fetchError;
          }
    
          let profile = existingProfile;
    
          // Si no existe el perfil, crearlo
          if (!profile) {
            const newProfile = {
              user_id: storeData.id,
              nombre: `${storeData.nombre} ${storeData.apellido || ''}`.trim(),
              is_active: true,
              rating: 0.0
            };
    
            const { data: createdProfile, error: createError } = await supabase
              .from('infotiendas')
              .insert(newProfile)
              .select()
              .single();
    
            if (createError) throw createError;
            profile = createdProfile;
          }
    
          // Guardar el perfil en el estado
          setStoreProfile(profile);
    
          // 2. Crear valoración solo si tenemos un perfil válido
          if (profile?.id) {
            console.log('Llamando a fetchOrCreateStoreReview con ID:', profile.id);
            await fetchOrCreateStoreReview(profile.id);
          }
    
        } catch (error) {
          console.error('Error al cargar la información de la tienda:', error);
          toast.error('Error al cargar la información de la tienda');
        } finally {
          setLoading(false);
        }
      };
    
      initializeStoreData();
    }, [storeData.id]);

  const shareProfile = () => {
    if (navigator.share) {
      navigator.share({
        title: `${storeData.nombre} ${storeData.apellido || ''}`,
        text: `Mira el perfil de ${storeData.nombre} en Bauly`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('¡Enlace copiado al portapapeles!');
    }
  };

  useEffect(() => {
    const fetchStoreItems = async () => {
      const supabase = createClient();
      setLoading(true);
      
      try {
        // Obtener todos los ítems de la tienda
        const tables = ['vinilos', 'cartas', 'libros', 'mangas', 'otros'];
        const allItems: ItemType[] = [];

        for (const table of tables) {
          const { data, error } = await supabase
            .from(table)
            .select('*')
            .eq('user_id', storeData.id);

          if (!error && data) {
            // Agregar el tipo de ítem a cada elemento
            const typedItems = data.map(item => ({
              ...item,
              tipo: table.slice(0, -1) // Elimina la 's' final (vinilos -> vinilo)
            })) as ItemType[];
            
            allItems.push(...typedItems);
          }
        }

        setStoreItems(allItems);
      } catch (error) {
        console.error('Error al cargar los ítems de la tienda:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStoreItems();
  }, [storeData.id]);

  const getFollowInformation = async () => {
    try {
           
      const statsUrl = `/api/follow/stats/${storeProfile?.user_id}`;
      const statusUrl = `/api/follow/status/${storeProfile?.user_id}`;
      
  
      const [statsResponse, statusResponse] = await Promise.all([
        fetch(statsUrl),
        fetch(statusUrl)
      ]);
  
  
      if (!statsResponse.ok) throw new Error(`Error en stats: ${statsResponse.statusText}`);
      if (!statusResponse.ok) throw new Error(`Error en status: ${statusResponse.statusText}`);
  
      const stats = await statsResponse.json();
      const status = await statusResponse.json();
  
  
      setFollowStats(stats);
      setIsFollowing(status);
    } catch (error) {
    }
  };

  useEffect(() => {
    if (storeProfile?.id) {
      getFollowInformation();
    }
  }, [storeProfile?.id]);

  // console.log('Usuario autenticado:', user.id);
  return (
    <div className="min-h-screen bg-card ">
      {/* Banner de perfil */}
      <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600 w-full overflow-hidden">
        {storeData?.photo_banner ? (
          <img
            src={
              storeData.photo_banner.includes("http")
                ? storeData.photo_banner
                : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banner/${storeData.photo_banner}` 
            }
            alt="Banner de tienda"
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

      {/* Store Header */}
      <div className="bg-card border-b relative">
        <div className="container mx-auto px-4 py-4 -mt-16">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Logo de la tienda */}
            <div className="relative rounded-full bg-card z-10">
              <img
                src={
                  storeData?.photo_profile
                    ? storeData.photo_profile.includes("http")
                      ? storeData.photo_profile
                      : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${storeData.photo_profile}`
                    : "/default-avatar.png"
                }
                alt={`Logo de ${storeData.nombre}`}
                width={160}
                height={160}
                className="shadow-lg object-cover w-40 h-40 border-4 border-primary/90 rounded-full"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/default-avatar.png";
                }}
              />
            </div>

            {/* Store Info */}
            <div className="flex flex-col md:flex-row justify-between w-3/4 relative text-center md:text-left">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-bold mb-2">
                      {storeData.nombre} 
                    </h1>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={shareProfile}
                        className="rounded-full"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground mb-4 max-w-2xl">
                  {storeData.bio || 'Tienda de coleccionables'}
                </p>

                {/* Stats de la tienda */}
                <div className="flex flex-row justify-center md:justify-start gap-6 mb-6 text-center ">
                    <div className="flex flex-col items-center font-semibold text-lg">{storeItems.length}
                      <span className="text-muted-foreground text-sm">Productos</span>
                    </div>
                    <div className="flex flex-col items-center font-semibold text-lg">0
                      <span className="text-muted-foreground text-sm">Valoraciones</span>
                    </div>
                </div>
              </div>

              {/* relaciones de seguimiento */}
              <div className="flex flex-col items-center gap-2 ">
                {currentUser?.id && currentUser?.id !== storeData?.id && (
                  <FollowButton
                      targetUserId={storeData.id }
                      initialIsFollowing={isFollowing}
                      className="m-4"
                    />
                 )} 
                 <div className="flex flex-row md:flex-col lg:flex-col justify-center gap-2"> 
                  <FollowersModal
                    userId={storeProfile?.user_id || storeData.id}
                    type="followers"
                    count={followStats.followersCount}
                  />
                  <FollowersModal
                    userId={storeProfile?.user_id || storeData.id}
                    type="following"
                    count={followStats.followingCount}
                  />
                </div>
              </div>
              

              {storeProfile?.maps_url && (
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"> <FaMapMarkerAlt className="h-5 w-5 text-primary mr-2" /> Ubicación</h3>
                <div className="relative group w-10vh h-10vh rounded-xl overflow-hidden p-2 shadow-lg hover:shadow-[0_10px_25px_-5px_rgba(220,38,38,0.8)] transition-all duration-300 hover:-translate-y-1 hover:scale-110 ">
                  <iframe
                    src={storeProfile?.maps_url}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </div>
              )}

              
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="bg-red-50 rounded-lg border border-primary p-6 md:p-8">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 text-primary mr-2" />
                  <h3 className="text-xl font-semibold text-gray-800">
                    Donde nos encuentras: {storeProfile?.ubicacion_texto}
                  </h3>
                </div>
                <p className="text-lg text-gray-700">Envíos: {storeProfile?.domicilios}</p>
              </div>
              <div className="flex items-center space-x-4 mt-4 md:mt-0">
              {storeProfile?.instagram_url && (
                <Link href={`${storeProfile?.instagram_url}`} className="group flex items-center justify-center h-12 w-12 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                  <FaInstagram className="h-8 w-8"/>
                </Link>
              )}
              {storeProfile?.facebook_url && (
                <Link href={`${storeProfile?.facebook_url}`} className="group flex items-center justify-center h-12 w-12 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                  <FaSquareFacebook className="h-8 w-8"/>
                </Link>
              )}
              {storeProfile?.tiktok_url && (
                <Link href={`${storeProfile?.tiktok_url}`} className="group flex items-center justify-center h-12 w-12 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                  <FaTiktok className="h-8 w-8"/>
                </Link>
              )}
              {storeProfile?.youtube_url && (
                <Link href={`${storeProfile?.youtube_url}`} className="group flex items-center justify-center h-12 w-12 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                  <FaYoutube className="h-8 w-8"/>
                </Link>
              )}
              {storeProfile?.website_url && (
                <Link href={`${storeProfile?.website_url}`} className="group flex items-center justify-center h-12 w-12 rounded-lg border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                  <MdOutlineWebAsset className="h-8 w-8"/>
                </Link>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
      

      <div className="container mx-auto px-4 py-8 ">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Productos en venta</h2>
          <div className="text-sm text-muted-foreground">
            {storeItems.length} {storeItems.length === 1 ? 'producto' : 'productos'}
          </div>
        </div>

        <ItemFilters 
          filters={filters}
          onFilterChange={setFilters}
        />


        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-lg aspect-square" />
                <div className="h-4 bg-gray-200 rounded mt-2 w-3/4" />
                <div className="h-3 bg-gray-200 rounded mt-1 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <ItemsGrid items={storeItems} userId={storeData.id} />
        )}
      </div>
    </div>
  );
}