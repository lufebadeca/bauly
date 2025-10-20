'use client'

import { useEffect, useState } from 'react';
import {createClient } from '@/utils/supabase/client';
import { ItemType } from '@/types/types';

const useFetchItems = (searchTerm: string, filters: any) => {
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
              if (filters.tipo !== "vinilos") {
                vinylsQuery = vinylsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "cartas") {
                cardsQuery = cardsQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "libros") {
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
              if (filters.tipo !== "dvd") {
                dvdQuery = dvdQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "cassettes") {
                cassettesQuery = cassettesQuery.eq("id", "no-results");
              }
              if (filters.tipo !== "vhs") {
                vhsQuery = vhsQuery.eq("id", "no-results");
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
              comicsQuery = comicsQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              dvdQuery = dvdQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              cassettesQuery = cassettesQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              vhsQuery = vhsQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              toysQuery = toysQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              actionFiguresQuery = actionFiguresQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              scaleModelsQuery = scaleModelsQuery.or(
                `titulo.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%,marca.ilike.%${searchTerm}%`
              );
              videoGamesQuery = videoGamesQuery.or(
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
              comicsQuery = applyPriceFilter(comicsQuery);
              dvdQuery = applyPriceFilter(dvdQuery);
              cassettesQuery = applyPriceFilter(cassettesQuery);
              vhsQuery = applyPriceFilter(vhsQuery);
              toysQuery = applyPriceFilter(toysQuery);
              actionFiguresQuery = applyPriceFilter(actionFiguresQuery);
              scaleModelsQuery = applyPriceFilter(scaleModelsQuery);
              videoGamesQuery = applyPriceFilter(videoGamesQuery);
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
    
            // Ejecutar consultas
            const [
              otrosResult,
              vinylsResult,
              cardsResult,
              booksResult,
              mangasResult,
              comicsResult,
              dvdResult,
              cassettesResult,
              vhsResult,
              toysResult,
              actionFiguresResult,
              scaleModelsResult,
              videoGamesResult,
            ] = await Promise.all([
              otrosQuery,
              vinylsQuery,
              cardsQuery,
              booksQuery,
              mangasQuery,
              comicsQuery,
              dvdQuery,
              cassettesQuery,
              vhsQuery,
              toysQuery,
              actionFiguresQuery,
              scaleModelsQuery,
              videoGamesQuery,
            ]);
    
            console.log("Otros results:", otrosResult.data?.length);
            console.log("Vinyl results:", vinylsResult.data?.length);
            console.log("Cards results:", cardsResult.data?.length);
            console.log("Books results:", booksResult.data?.length);
            console.log("Mangas results:", mangasResult.data?.length);
            console.log("Comics results:", comicsResult.data?.length);
            console.log("DVD results:", dvdResult.data?.length);
            console.log("Cassettes results:", cassettesResult.data?.length);
            console.log("VHS results:", vhsResult.data?.length);
            console.log("Toys results:", toysResult.data?.length);
            console.log("Action Figures results:", actionFiguresResult.data?.length);
            console.log("Scale Models results:", scaleModelsResult.data?.length);
            console.log("Video Games results:", videoGamesResult.data?.length);
    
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

            const comics = (comicsResult.data || []).map((c) => ({
              ...c,
              tipo: "comics" as const,
            }));

            const dvd = (dvdResult.data || []).map((d) => ({
              ...d,
              tipo: "dvd" as const,
            }));

            const cassettes = (cassettesResult.data || []).map((c) => ({
              ...c,
              tipo: "cassettes" as const,
            }));

            const vhs = (vhsResult.data || []).map((v) => ({
              ...v,
              tipo: "vhs" as const,
            }));

            const toys = (toysResult.data || []).map((t) => ({
              ...t,
              tipo: "toys" as const,
            }));

            const actionFigures = (actionFiguresResult.data || []).map((a) => ({
              ...a,
              tipo: "action_figures" as const,
            }));

            const scaleModels = (scaleModelsResult.data || []).map((s) => ({
              ...s,
              tipo: "scale_models" as const,
            }));

            const videoGames = (videoGamesResult.data || []).map((v) => ({
              ...v,
              tipo: "video_games" as const,
            }));
    
            // Combinar resultados
            const allItems = [
              ...vinilos,
              ...cartas,
              ...libros,
              ...mangas,
              ...otros,
              ...comics,
              ...dvd,
              ...cassettes,
              ...vhs,
              ...toys,
              ...actionFigures,
              ...scaleModels,
              ...videoGames,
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
            setError("Error al cargar los datos");
          } finally {
            setLoading(false);
          }
        };
    
        fetchData();
      }, [searchTerm, filters]);
      
    return { items, loading, error };
}

export default useFetchItems;
