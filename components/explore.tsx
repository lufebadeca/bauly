"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ItemType } from "@/types/types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import useFetchItems from "@/hooks/useFetchItems";

export default function ExplorePage({ categoryFilter }: { categoryFilter: string }) {
  const { language } = useLanguage();
  const t = translations[language];
  const [currentPage, setCurrentPage] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [tempSearchTerm, setTempSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    tipo: categoryFilter,
    precioRango: "todos",
    genero: "",
    franquicia: "",
    editorial: "",
    formato: "",
    marca: "",
    material: "",
  });

  const { items, loading, error } = useFetchItems(searchTerm, filters);

  const getImageUrl = (
    path: string | null,
    type: "vinyls" | "cards" | "books" | "mangas" | "otros" | "vhs" | "cassettes" | "dvd" | "comics" | "toys" | "video_games" | "action_figures" | "scale_models" = "otros",
  ) => {
    console.log("getImageUrl called with:", { path, type });

    if (!path) {
      console.log("No path provided");
      return null;
    }

    // Si ya es una URL completa, la devolvemos tal cual
    if (path.startsWith("http")) {
      console.log("Already a full URL:", path);
      return path;
    }

    // Mapear el tipo a la carpeta correcta
    const folderMap = {
      vinyls: "vinyls",
      cards: "cards",
      books: "books",
      mangas: "mangas",
      otros: "others",
      vhs: "vhs",
      cassettes: "cassettes",
      dvd: "dvd",
      comics: "comics",
      toys: "toys",
      video_games: "video_games",
      action_figures: "action_figures",
      scale_models: "scale_models",
    };

    const folder = folderMap[type] || type;
    console.log("Using folder:", folder);

    // Si la ruta ya incluye el prefijo de la carpeta, la quitamos
    let filename = path;
    if (path.startsWith(`${folder}/`)) {
      filename = path.substring(folder.length + 1);
    } else if (path.startsWith("others/")) {
      // Si tiene el prefijo de other_collectibles, lo quitamos
      filename = path.substring("others/".length);
    }

    // Construimos la URL sin codificar la ruta completa
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/collection-pics/${folder}/${filename}`;
    console.log("Generated URL:", url);

    return url;
  };

  const handleSearch = async () => {
    console.log("Iniciando handleSearch");
    setSearchTerm(tempSearchTerm);
    setCurrentPage(1);

    try {
      console.log("Creando cliente Supabase");
      const supabase = createClient();

      const { data: rlsEnabled } = await supabase.rpc("is_rls_enabled");
      console.log("RLS enabled:", rlsEnabled);

      const { data: tables } = await supabase
        .from("pg_tables")
        .select("tablename")
        .in("schemaname", ["public"]);
      console.log(
        "Available tables:",
        tables?.map((t) => t.tablename)
      );

      console.log("Obteniendo usuario");
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error("Error al obtener usuario:", userError);
        return;
      }

      console.log("Usuario obtenido:", user ? "Sí" : "No");

      if (user) {
        console.log("ID de usuario:", user.id);
        // Intentar obtener el registro existente
        const { data: estadisticaExistente, error: statsError } = await supabase
          .from("estadisticas_usuario")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (statsError) {
          console.error("Error al obtener estadísticas:", statsError);
          // No retornamos aquí, continuamos para intentar crear un nuevo registro
        }

        console.log(
          "Estadística existente:",
          estadisticaExistente ? "Sí" : "No"
        );

        if (estadisticaExistente) {
          console.log("Actualizando estadística existente");
          const { error: updateError } = await supabase
            .from("estadisticas_usuario")
            .update({ busqueda: (estadisticaExistente.busqueda || 0) + 1 })
            .eq("id", estadisticaExistente.id);

          if (updateError) {
            console.error("Error al actualizar estadística:", updateError);
          } else {
            console.log("Estadística actualizada exitosamente");
          }
        } else {
          console.log("Creando nueva estadística");
          const { error: insertError } = await supabase
            .from("estadisticas_usuario")
            .insert([{ user_id: user.id, busqueda: 1 }]);

          if (insertError) {
            console.error("Error al insertar nueva estadística:", insertError);
          } else {
            console.log("Nueva estadística creada exitosamente");
          }
        }
      }
    } catch (error) {
      console.error("Error en handleSearch:", error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const rangosPrecio = [
    { valor: "todos", etiqueta: t.allPrices },
    { valor: "0-50000", etiqueta: t.priceupTo50K },
    { valor: "50000-100000", etiqueta: "$50,000 - $100,000" },
    { valor: "100000-200000", etiqueta: "$100,000 - $200,000" },
    { valor: "200000-500000", etiqueta: "$200,000 - $500,000" },
    { valor: "500000-1000000", etiqueta: "$500,000 - $1,000,000" },
    { valor: "1000000-", etiqueta: t.priceMoreThan1M },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="col-span-full text-center py-12">
            <h3 className="font-display text-lg font-semibold">Error al cargar los ítems</h3>
            <p className="text-muted-foreground mt-2">
              Hubo un error. Intenta de nuevo.
            </p>
          </div>
    );
  }

  // Obtener opciones únicas para los filtros
  const generos = Array.from(
    new Set(
      items
        .filter((item): item is Vinyl => item.tipo === "vinyls")
        .map((v) => v.genero)
    )
  );

  const franquicias = Array.from(
    new Set(
      items
        .filter((item): item is CardItem => item.tipo === "cards")
        .map((c) => c.franquicia)
    )
  );

  const rarezas = Array.from(
    new Set(
      items
        .filter((item): item is CardItem => item.tipo === "cards")
        .map((c) => c.rareza)
    )
  );

  // Helpers de presentación (locales al componente)
  const categoryLabels: Record<string, string> = {
    vinyls: t.vinyls,
    cards: t.cards,
    books: t.books,
    mangas: t.mangas,
    comics: t.comics,
    toys: t.toys,
    video_games: t.video_games,
    action_figures: t.action_figures,
    scale_models: t.scale_models,
    vhs: t.vhs,
    cassettes: t.cassettes,
    dvd: t.dvd,
    otros: t.others,
  };

  const collectionFolder: Record<string, string> = {
    vinyls: "vinilos",
    cards: "cartas",
    books: "libros",
    mangas: "mangas",
    comics: "comics",
    toys: "toys",
    video_games: "video_games",
    action_figures: "action_figures",
    scale_models: "scale_models",
    vhs: "vhs",
    cassettes: "cassettes",
    dvd: "dvd",
    otros: "otros",
  };

  const filterPills = [
    { value: "todos", label: t.allItems },
    { value: "vinilos", label: t.vinyls },
    { value: "cartas", label: t.cards },
    { value: "libros", label: t.books },
    { value: "mangas", label: t.mangas },
    { value: "comics", label: t.comics },
    { value: "toys", label: t.toys },
    { value: "video_games", label: t.video_games },
    { value: "action_figures", label: t.action_figures },
    { value: "scale_models", label: t.scale_models },
    { value: "vhs", label: t.vhs },
    { value: "cassettes", label: t.cassettes },
    { value: "dvd", label: t.dvd },
    { value: "otros", label: t.others },
  ];

  const getEyebrow = (item: any): string | null => {
    const value =
      item.autor ?? item.franquicia ?? item.marca ?? item.editorial;
    return value ? String(value).toUpperCase() : null;
  };

  const getSpecialBadge = (item: any): "RARE" | "FEATURED" | null => {
    if (item.tipo === "cards" && item.rareza) {
      const r = String(item.rareza).toLowerCase();
      if (/raro|rare|épico|epic|legend/.test(r)) return "RARE";
    }
    if (item.precio_estimado && Number(item.precio_estimado) > 500_000) {
      return "FEATURED";
    }
    return null;
  };

  const clearAll = () => {
    setTempSearchTerm("");
    setSearchTerm("");
    setFilters({
      tipo: "todos",
      precioRango: "todos",
      genero: "",
      franquicia: "",
      editorial: "",
      formato: "",
      marca: "",
      material: "",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-h1">{t.exploreTreasures}</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          {language === "es"
            ? "Descubre objetos únicos curados por la comunidad de bauly."
            : "Discover unique items curated by the bauly community."}
        </p>
      </header>

      {/* Search */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t.searchPlaceholder}
            className="pl-10"
            value={tempSearchTerm}
            onChange={(e) => setTempSearchTerm(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>
        <Button variant="default" onClick={handleSearch}>
          <Search className="h-4 w-4 mr-2" />
          {t.searchButton}
        </Button>
      </div>

      {/* Filtros: pills + dropdowns */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        {/* Pills horizontales con scroll en mobile */}
        <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:overflow-visible">
          {filterPills.map((p) => {
            const active = filters.tipo === p.value;
            return (
              <button
                key={p.value}
                onClick={() => setFilters({ ...filters, tipo: p.value })}
                className={cn(
                  "shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/70",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Dropdowns + clear a la derecha */}
        <div className="flex gap-2 items-center">
          <select
            value={filters.precioRango}
            onChange={(e) =>
              setFilters({ ...filters, precioRango: e.target.value })
            }
            className="h-10 px-3 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          >
            {rangosPrecio.map((rango) => (
              <option key={rango.valor} value={rango.valor}>
                {rango.etiqueta}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={clearAll}>
            {t.clearFilters}
          </Button>
        </div>
      </div>

      {/* Resultados */}
      {items.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="font-display text-xl font-semibold">
            {t.itemsNotFound || "No se encontraron ítems"}
          </h3>
          <p className="text-muted-foreground mt-2">
            Intenta ajustar tus criterios de búsqueda o filtros.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item: any) => {
            const special = getSpecialBadge(item);
            const eyebrow = getEyebrow(item);
            const folder = collectionFolder[item.tipo] ?? "otros";
            const href = `/collection/${item.user_id}/${folder}/${item.id}`;

            return (
              <Link
                key={`${item.tipo}-${item.id}`}
                href={href}
                className="group block"
              >
                {/* Imagen + badges */}
                <div
                  className={cn(
                    "relative aspect-square rounded-lg overflow-hidden bg-muted border transition-all",
                    special
                      ? "border-primary shadow-halo"
                      : "border-border group-hover:border-primary group-hover:shadow-halo",
                  )}
                >
                  {item.imagen_url ? (
                    <Image
                      src={getImageUrl(item.imagen_url, item.tipo) || ""}
                      alt={item.titulo}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                      Sin imagen
                    </div>
                  )}

                  {/* Badge categoría */}
                  <div className="absolute top-3 right-3 bg-background/95 backdrop-blur-sm px-2 py-1 rounded-md text-label">
                    {categoryLabels[item.tipo] ?? item.tipo}
                  </div>

                  {/* Badge especial */}
                  {special && (
                    <div className="absolute top-3 left-3 bg-gradient-bauly text-white text-label px-2 py-1 rounded-md shadow-halo">
                      {special}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="mt-3 px-1">
                  {eyebrow && (
                    <div className="text-label text-muted-foreground line-clamp-1">
                      {eyebrow}
                    </div>
                  )}
                  <h3 className="font-display font-bold text-foreground line-clamp-1 mt-1">
                    {item.titulo}
                  </h3>
                  {item.precio_estimado && (
                    <div className="font-display text-lg font-bold text-primary mt-1">
                      ${Number(item.precio_estimado).toLocaleString()}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
