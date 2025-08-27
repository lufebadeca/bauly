// hooks/useNonEmptyCollections.ts
import { Category } from '@/types/types';
import { createClient } from '@/utils/supabase/client';

// Lista de tablas de categorías (ajusta según tus tablas existentes)
const CATEGORY_TABLES = ['cartas', 'vinilos', 'mangas', 'libros', 'otros'];

export async function useNonEmptyCollections(userId: string, categories: Category[]) {
    console.log('1. Iniciando hook con userId:', userId);
    
    if (!userId) {
        console.log('No hay usuario logueado');
        return { 
            collections: [], 
            largestCollection: 'vinilos' 
        };
    }

    try {
        console.log('2. Creando cliente de Supabase...');
        const supabase = createClient();
        
        // Obtenemos el conteo de ítems para cada categoría
        const categoryCounts = await Promise.all(
            CATEGORY_TABLES.map(async (table) => {
                const { count, error } = await supabase
                    .from(table)
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', userId);

                if (error) {
                    console.error(`Error contando ítems en ${table}:`, error);
                    return { name: table, count: 0 };
                }

                console.log(`Encontrados ${count} ítems en ${table}`);
                return { name: table, count: count || 0 };
            })
        );

        // Filtramos las categorías que tienen al menos 1 ítem
        const nonEmptyCategories = categoryCounts
            .filter(cat => cat.count > 0)
            .sort((a, b) => b.count - a.count);

        console.log('Categorías no vacías:', nonEmptyCategories);

        return { 
            collections: nonEmptyCategories.map(cat => cat.name),
            largestCollection: nonEmptyCategories[0]?.name || 'vinilos'
        };

    } catch (error: any) {
        console.error('Error en useNonEmptyCollections:', {
            message: error.message,
            name: error.name,
            stack: error.stack
        });
        return { 
            collections: [], 
            largestCollection: 'vinilos' 
        };
    }
}