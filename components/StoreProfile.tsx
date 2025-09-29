// components/StoreProfile.tsx
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Facebook, Instagram, Share2, Youtube, Chrome } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ItemType } from '@/types/types';
import { ItemsGrid } from './ItemsGrid';
import { ItemFilters, PriceRange, FilterItemType } from './ItemFilter';
import { profile } from 'console';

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
    const [storeItems, setStoreItems] = useState<ItemType[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
      search: '',
      type: 'todos' as FilterItemType,
      priceRange: 'todos' as PriceRange,
    });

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
    
        console.log('Usuario autenticado:', user.id);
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
    
        console.log('Valoración creada exitosamente:', createdReview);
        return createdReview;
    
      } catch (error) {
        console.error('Error al crear valoración:', error);
        return null;
      }
    };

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

  return (
    <div className="min-h-screen bg-card">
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
            <div className="flex-1 text-center md:text-left">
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
              <div className="flex flex-col md:flex-row justify-center md:justify-start gap-6 mb-6">
                <div className="text-center">
                  <div className="font-semibold text-lg">{storeItems.length}</div>
                  <div className="text-muted-foreground text-sm">Productos</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-lg">0</div>
                  <div className="text-muted-foreground text-sm">Valoraciones</div>
                </div>
              </div>

              <div className="flex-col md:flex-row bg-primary/10 p-4 rounded-lg">
                <p className="text-muted-foreground text-lg">Donde nos encuentras: {storeProfile?.ubicacion_texto}</p>
                <p className="text-muted-foreground text-lg">Envios: {storeProfile?.domicilios}</p>
                {/* Botones de acción */}
                <div className="flex gap-4 m-2">
                  <h3>Redes:</h3>
                  <div className="flex gap-2">
                    <div className="flex flex-col  justify-center items-center gap-2 border-2 border-primary rounded-lg hover:bg-primary hover:text-primary-foreground">
                      <Link href={`${storeProfile?.instagram_url}`} className="flex flex-col  justify-center items-center gap-2">
                        <Instagram className="h-8 w-8" />
                      </Link>
                    </div>
                    <div className="flex flex-col  justify-center items-center gap-2 border-2 border-primary rounded-lg hover:bg-primary hover:text-primary-foreground">
                      <Link href={`${storeProfile?.facebook_url}`} className="flex flex-col  justify-center items-center gap-2">
                        <Facebook className="h-8 w-8" />
                      </Link>
                    </div>
                    <div className="flex flex-col  justify-center items-center gap-2 border-2 border-primary rounded-lg hover:bg-primary hover:text-primary-foreground">
                      <Link href={`${storeProfile?.youtube_url}`} className="flex flex-col  justify-center items-center gap-2">
                        <Youtube className="h-8 w-8 " /> 
                      </Link>
                    </div>
                    <div className="flex flex-col  justify-center items-center gap-2 border-2 border-primary rounded-lg hover:bg-primary hover:text-primary-foreground">
                      <Link href={`${storeProfile?.website_url}`} className="flex flex-col  justify-center items-center gap-2">
                        <Chrome className="h-8 w-8 " /> 
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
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