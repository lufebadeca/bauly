'use client'

import { useEffect, useState } from 'react';
import {createClient } from '@/utils/supabase/client';
import { ItemType } from '@/types/types';

const useFetchItems = (searchTerm: string, filters: any) => {
    const supabase = createClient();
    const [items, setItems] = useState<ItemType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
          setLoading(true);
          try {
            const supabase = createClient();
    
            // Obtener el usuario actual
            const {
              data: { user },
            } = await supabase.auth.getUser();
    
            let vinylsQuery = supabase
              .from("vinilos")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let cardsQuery = supabase
              .from("cartas")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let booksQuery = supabase
              .from("libros")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let mangasQuery = supabase
              .from("mangas")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let otrosQuery = supabase
              .from("otros")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let comicsQuery = supabase
              .from("comics")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let scaleModelsQuery = supabase
              .from("scale_models")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let actionFiguresQuery = supabase
              .from("action_figures")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let videoGamesQuery = supabase
              .from("video_games")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let toysQuery = supabase
              .from("toys")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let dvdQuery = supabase
              .from("dvds")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let cassettesQuery = supabase
              .from("cassettes")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            let vhsQuery = supabase
              .from("vhs")
              .select(`*,usuarios:user_id (nombre, apellido)`)
              .order("fecha_agregacion", { ascending: false });
    
            // Excluir los items del usuario actual si está autenticado
            if (user) {
              vinylsQuery = vinylsQuery.neq("user_id", user.id);
              cardsQuery = cardsQuery.neq("user_id", user.id);
              booksQuery = booksQuery.neq("user_id", user.id);
              mangasQuery = mangasQuery.neq("user_id", user.id);
              otrosQuery = otrosQuery.neq("user_id", user.id);
              comicsQuery = comicsQuery.neq("user_id", user.id);
              scaleModelsQuery = scaleModelsQuery.neq("user_id", user.id);
              actionFiguresQuery = actionFiguresQuery.neq("user_id", user.id);
              videoGamesQuery = videoGamesQuery.neq("user_id", user.id);
              toysQuery = toysQuery.neq("user_id", user.id);
              dvdQuery = dvdQuery.neq("user_id", user.id);
              cassettesQuery = cassettesQuery.neq("user_id", user.id);
              vhsQuery = vhsQuery.neq("user_id", user.id);
            }
    
            // Aplicar filtro de tipo
            if (filters.tipo !== "todos") {
              if (filters.tipo !== "otros") {
                otrosQuery = otrosQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "vinyls") {
                vinylsQuery = vinylsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "cards") {
                cardsQuery = cardsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "books") {
                booksQuery = booksQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "mangas") {
                mangasQuery = mangasQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "comics") {
                comicsQuery = comicsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "scale_models") {
                scaleModelsQuery = scaleModelsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "video_games") {
                videoGamesQuery = videoGamesQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "toys") {
                toysQuery = toysQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "action_figures") {
                actionFiguresQuery = actionFiguresQuery.eq("id", "no-results");
              }
            }
    
            // Aplicar búsqueda
            if (searchTerm) {
              otrosQuery = otrosQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              vinylsQuery = vinylsQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              cardsQuery = cardsQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              booksQuery = booksQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              mangasQuery = mangasQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
            }
    
            // Aplicar filtro de rango de precios
            if (filters.precioRango && filters.precioRango !== "todos") {
              const [min, max] = filters.precioRango.split("-").map(Number);
    
              const applyPriceFilter = (query: any) => {
                let filteredQuery = query;
                if (!isNaN(min))
                  filteredQuery = filteredQuery.gte("precio_estimado", min);
                if (!isNaN(max))
                  filteredQuery = filteredQuery.lte("precio_estimado", max);
                return filteredQuery;
              };
    
              otrosQuery = applyPriceFilter(otrosQuery);
              vinylsQuery = applyPriceFilter(vinylsQuery);
              cardsQuery = applyPriceFilter(cardsQuery);
              booksQuery = applyPriceFilter(booksQuery);
              mangasQuery = applyPriceFilter(mangasQuery);
            }
    
            // Aplicar otros filtros
            if (filters.marca) {
              otrosQuery = otrosQuery.ilike("marca", `%${filters.marca}%`);
            }
            if (filters.material) {
              otrosQuery = otrosQuery.ilike("material", `%${filters.material}%`);
            }
            if (filters.franquicia) {
              otrosQuery = otrosQuery.ilike(
                "franquicia",
                `%${filters.franquicia}%`
              );
            }
    
            console.log("Vinyls query:", vinylsQuery);
            console.log("Cards query:", cardsQuery);
            console.log("Books query:", booksQuery);
            console.log("Mangas query:", mangasQuery);
            console.log("Otros query:", otrosQuery);
    
            // Ejecutar consultas
            const [
              otrosResult,
              vinylsResult,
              cardsResult,
              booksResult,
              mangasResult,
            ] = await Promise.all([
              otrosQuery,
              vinylsQuery,
              cardsQuery,
              booksQuery,
              mangasQuery,
            ]);
    
            console.log("Otros results:", otrosResult.data?.length);
            console.log("Vinyl results:", vinylsResult.data?.length);
            console.log("Cards results:", cardsResult.data?.length);
            console.log("Books results:", booksResult.data?.length);
            console.log("Mangas results:", mangasResult.data?.length);
    
            // Procesar resultados
            const vinilos = (vinylsResult.data || []).map((v) => ({
              ...v,
              tipo: "vinyls" as const,
            }));
    
            const cartas = (cardsResult.data || []).map((c) => ({
              ...c,
              tipo: "cards" as const,
              subtipo: c.tipo,
            }));
    
            const libros = (booksResult.data || []).map((l) => ({
              ...l,
              tipo: "books" as const,
            }));
    
            const mangas = (mangasResult.data || []).map((m) => ({
              ...m,
              tipo: "mangas" as const,
            }));
    
            const otros = (otrosResult.data || []).map((o) => ({
              ...o,
              tipo: "otros" as const,
            }));
    
            // Combinar resultados
            const allItems = [
              ...vinilos,
              ...cartas,
              ...libros,
              ...mangas,
              ...otros,
            ];
    
            // Ordenar por fecha de creación (más reciente primero)
            const sortedItems = allItems.sort((a, b) => {
              const dateA = new Date(a.fecha_agregacion || 0).getTime();
              const dateB = new Date(b.fecha_agregacion || 0).getTime();
              return dateB - dateA; // Para orden descendente (más reciente primero)
            });
    
            setItems(sortedItems);
          } catch (error) {
            console.error("Error al cargar los datos:", error);
          } finally {
            setLoading(false);
          }
        };
    
        fetchData();
      }, [searchTerm, filters]);
      
    return { items, loading, error };
}

export default useFetchItems;
