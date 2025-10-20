// useFetchUserCollections.ts
import { useEffect, useState } from 'react';
import { createClient } from "@/utils/supabase/client";
import { supabase } from '@/lib/supabase/server';

const useFetchUserCollections = (profileId: string | null) => {
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

  const [vinilos, setVinilos] = useState<any[]>([]);
  const [cartas, setCartas] = useState<any[]>([]);
  const [mangas, setMangas] = useState<any[]>([]);
  const [libros, setLibros] = useState<any[]>([]);
  const [otros, setOtros] = useState<any[]>([]);
  const [actionFigures, setActionFigures] = useState<any[]>([]);
  const [dvds, setDvds] = useState<any[]>([]);
  const [vhs, setVhs] = useState<any[]>([]);
  const [cassettes, setCassettes] = useState<any[]>([]);
  const [toys, setToys] = useState<any[]>([]);
  const [scaleModels, setScaleModels] = useState<any[]>([]);
  const [comics, setComics] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);

  // Effect to fetch products data when profile.id changes (or loads)
  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    fetchVinilos();
    fetchCartas();
    fetchMangas();
    fetchLibros();
    fetchOtros();
    fetchActionFigures();
    fetchDvds();
    fetchVhs();
    fetchCassettes();
    fetchToys();
    fetchGames();
    fetchScaleModels();
    fetchComics();

    setLoading(false);
  }, [profileId]);

  const fetchVinilos = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("vinilos")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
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
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setCartas(() => productsData);
      console.log("Cartas fetched for user:", cartas.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchMangas = async () => {
    try {
      console.log("Fetching mangas for user:", profileId);
      if (!profileId) {
        console.warn("El perfil no está cargado todavía");
        return; // Evita ejecutar la consulta si el ID no está disponible
      }
      const { data: productsData, error: productsError } = await supabase
        .from("mangas")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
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
        .eq("user_id", profileId); // Filtra por user_id;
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
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setOtros(() => productsData);
      console.log("Otros fetched for user:", otros.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchToys = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("toys")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setToys(() => productsData);
      console.log("Toys fetched for user:", toys.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchScaleModels = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("scale_models")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setScaleModels(() => productsData);
      console.log("Scale models fetched for user:", scaleModels.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchGames = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("video_games")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setGames(() => productsData);
      console.log("Video games fetched for user:", games.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchComics = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("comics")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setComics(() => productsData);
      console.log("Comics fetched for user:", comics.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchActionFigures = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("action_figures")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setActionFigures(() => productsData);
      console.log("Action figures fetched for user:", actionFigures.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchDvds = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("dvd")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setDvds(() => productsData);
      console.log("Dvds fetched for user:", dvds.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchVhs = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("vhs")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setVhs(() => productsData);
      console.log("Vhs fetched for user:", vhs.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchCassettes = async () => {
    try {
      const { data: productsData, error: productsError } = await supabase
        .from("cassettes")
        .select("*")
        .eq("user_id", profileId); // Filtra por user_id;
      if (productsError) throw productsError;
      setCassettes(() => productsData);
      console.log("Cassettes fetched for user:", cassettes.length);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const collectionMap = {
    //array de objetos para asociar los estados de las colecciones
    vinilos: vinilos,
    libros: libros,
    mangas: mangas,
    cartas: cartas,
    otros: otros,
    action_figures: actionFigures,
    dvds: dvds,
    vhs: vhs,
    cassettes: cassettes,
    toys: toys,
    scale_models: scaleModels,
    comics: comics,
  };

  const itemsCount = () => {
    let count = 0;
    count += vinilos.length;
    count += libros.length;
    count += mangas.length;
    count += cartas.length;
    count += otros.length;
    count += actionFigures.length;
    count += dvds.length;
    count += vhs.length;
    count += cassettes.length;
    count += toys.length;
    count += scaleModels.length;
    count += comics.length;
    return count;
  };

  const collectionsCount = () => {
    let count = 0;
    if (vinilos.length > 0) count++;
    if (libros.length > 0) count++;
    if (mangas.length > 0) count++;
    if (cartas.length > 0) count++;
    if (otros.length > 0) count++;
    if (actionFigures.length > 0) count++;
    if (dvds.length > 0) count++;
    if (vhs.length > 0) count++;
    if (cassettes.length > 0) count++;
    if (toys.length > 0) count++;
    if (scaleModels.length > 0) count++;
    if (comics.length > 0) count++;
    return count;
  };

  return { collectionMap, itemsCount, collectionsCount, loading, error };

};

export default useFetchUserCollections;
