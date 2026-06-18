// components/ItemFilter.tsx
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";

export type PriceRange = 'todos' | '0-10000' | '10000-50000' | '50000-100000' | '100000+';
export type FilterItemType = 'todos' | 'vinilo' | 'carta' | 'libro' | 'manga' | 'otro';

type ItemFiltersProps = {
  filters: {
    search: string;
    type: FilterItemType;
    priceRange: PriceRange;
  };
  onFilterChange: (filters: {
    search: string;
    type: FilterItemType;
    priceRange: PriceRange;
  }) => void;
};

export function ItemFilters({ filters, onFilterChange }: ItemFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Actualizar la URL cuando cambian los filtros
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (filters.search) params.set('q', filters.search);
    if (filters.type !== 'todos') params.set('type', filters.type);
    if (filters.priceRange !== 'todos') params.set('priceRange', filters.priceRange);
    
    router.push(`?${params.toString()}`, { scroll: false });
  }, [filters, router]);

  const handleInputChange = useCallback((key: keyof typeof filters, value: string) => {
    onFilterChange({
      ...filters,
      [key]: value
    });
  }, [filters, onFilterChange]);

  const clearFilters = useCallback(() => {
    onFilterChange({
      search: '',
      type: 'todos',
      priceRange: 'todos'
    });
  }, [onFilterChange]);

  return (
    <div className="mb-8 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar artículos..."
            className="pl-10"
            value={filters.search}
            onChange={(e) => handleInputChange('search', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Filtro de tipo */}
        <div>
          <label htmlFor="type-filter" className="block text-sm font-medium mb-1">
            Tipo
          </label>
          <select
            id="type-filter"
            className="w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            value={filters.type}
            onChange={(e) => handleInputChange('type', e.target.value as FilterItemType)}
          >
            <option value="todos">Todos los artículos</option>
            <option value="vinilo">Vinilos</option>
            <option value="carta">Cartas</option>
            <option value="libro">Libros</option>
            <option value="manga">Mangas</option>
            <option value="otro">Otros</option>
          </select>
        </div>

        {/* Filtro de rango de precios */}
        <div>
          <label htmlFor="price-range" className="block text-sm font-medium mb-1">
            Rango de precios
          </label>
          <select
            id="price-range"
            className="w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            value={filters.priceRange}
            onChange={(e) => handleInputChange('priceRange', e.target.value as PriceRange)}
          >
            <option value="todos">Todos los precios</option>
            <option value="0-10000">Menos de $10,000</option>
            <option value="10000-50000">$10,000 - $50,000</option>
            <option value="50000-100000">$50,000 - $100,000</option>
            <option value="100000+">Más de $100,000</option>
          </select>
        </div>

        <div className="flex items-end">
          <Button
            variant="outline"
            onClick={clearFilters}
            className="w-full"
            type="button"
          >
            Limpiar filtros
          </Button>
        </div>
      </div>
    </div>
  );
}