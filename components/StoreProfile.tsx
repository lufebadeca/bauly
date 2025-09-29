// components/StoreProfile.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { ItemType } from '@/types/types';
import { ItemsGrid } from './ItemsGrid';
import { ItemFilters, PriceRange, FilterItemType } from './ItemFilter';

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

export default function StoreProfile({ storeData }: StoreProfileProps) {
    const [storeItems, setStoreItems] = useState<ItemType[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
      search: '',
      type: 'todos' as FilterItemType,
      priceRange: 'todos' as PriceRange,
    });
  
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
                    {storeData.nombre} {storeData.apellido}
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
                  <div className="font-semibold text-lg">0</div>
                  <div className="text-muted-foreground text-sm">Productos</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-lg">0</div>
                  <div className="text-muted-foreground text-sm">Valoraciones</div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-4">
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                  Ver catálogo
                </Button>
                <Button variant="outline">
                  Contactar
                </Button>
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