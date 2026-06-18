// components/ItemsGrid.tsx
'use client';

import { ItemType } from "@/types/types";
import Image from "next/image";
import Link from "next/link";
import { Button } from "./ui/button";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

type ItemsGridProps = {
  items: ItemType[];
  userId: string;
};

export function ItemsGrid({ items, userId }: ItemsGridProps) {
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get('q') || '';
  const typeFilter = searchParams.get('type') || 'todos';
  const priceRange = searchParams.get('priceRange') || 'todos';

  // Filtrar los items según los parámetros
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Filtrar por término de búsqueda
      const matchesSearch = searchTerm === '' || 
        item.titulo?.toLowerCase().includes(searchTerm.toLowerCase());
  
      // Filtrar por tipo
      const matchesType = typeFilter === 'todos' || 
        item.tipo?.toLowerCase() === typeFilter.toLowerCase();
  
      // Filtrar por rango de precios
      let matchesPrice = true;
      if (priceRange !== 'todos' && item.precio_estimado) {
        const [min, max] = priceRange === '100000+' 
          ? [100000, Infinity] 
          : priceRange.split('-').map(Number);
        
        matchesPrice = item.precio_estimado >= min && 
          (priceRange === '100000+' || item.precio_estimado <= max);
      }
  
      return matchesSearch && matchesType && matchesPrice;
    });
  }, [items, searchTerm, typeFilter, priceRange]);

  if (filteredItems.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="font-display text-lg font-semibold">No se encontraron productos</h3>
        <p className="text-muted-foreground mt-2">
          Intenta con otros términos de búsqueda o ajusta los filtros.
        </p>
      </div>
    );
  }

  return (
    <div>
    
    {filteredItems.length === 0 ? (
      <div className="text-center py-12">
        <h3 className="font-display text-lg font-semibold">No se encontraron productos</h3>
        <p className="text-muted-foreground mt-2">
          Intenta con otros términos de búsqueda o ajusta los filtros.
        </p>
      </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={`${item.tipo}-${item.id}`}
            className="border bg-card rounded-lg overflow-hidden hover:shadow-halo hover:border-primary transition-all flex flex-col h-full"
          >
            <div className={`${["vinyl", "card"].includes(item.tipo) ? "aspect-square" : "aspect-[2/3]"} bg-muted relative`}>
              {item.imagen_url && (
                <Image
                  src={getImageUrl(item.imagen_url)}
                  alt={item.titulo}
                  fill
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
                          <span>Imagen no disponible</span>
                        </div>
                      `;
                    }
                  }}
                />
              )}
            </div>
            <div className="p-4 flex flex-col flex-grow">
              <h3 className="font-display font-semibold line-clamp-1">{item.titulo}</h3>
              <p className="text-muted-foreground text-sm line-clamp-2">
                {getItemSubtitle(item)}
              </p>
              {item.precio_estimado && (
                <p className="mt-2 font-display font-semibold">
                  ${item.precio_estimado.toLocaleString()}
                </p>
              )}
              <Link 
                href={`/collection/${userId}/${getCollectionType(item.tipo)}/${item.id}`}
                className="mt-4"
              >
                <Button variant="outline" className="w-full">
                  Ver detalles
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

// Helper functions (mantener las funciones existentes)
function getCollectionType(type: string): string {
  const types: Record<string, string> = {
    vinyl: 'vinilos',
    card: 'cartas',
    libro: 'libros',
    manga: 'mangas',
    otro: 'otros'
  };
  return types[type] || 'otros';
}

function getItemSubtitle(item: ItemType): string {
  if ('autor' in item && item.autor) return item.autor;
  if ('marca' in item && item.marca) return item.marca;
  if ('editorial' in item && item.editorial) return item.editorial;
  return 'Sin detalles adicionales';
}

function getImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/collection-pics/${url}`;
}