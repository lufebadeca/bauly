"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ItemType, Vinyl, CardItem, Book, Manga, Other } from "@/types/types";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";

export default function ExplorePage() {
  const { language } = useLanguage();
  const t = translations[language];

  const [items, setItems] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [tempSearchTerm, setTempSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    tipo: "todos",
    precioRango: "todos",
    genero: "",
    franquicia: "",
    editorial: "",
    formato: "",
    marca: "",
    material: "",
  });
  const [currentPage, setCurrentPage] = useState(1);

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
          .select(
            `
            *,
            usuarios:user_id (nombre, apellido)
          `
          )
          .order("fecha_agregacion", { ascending: false });

        let cardsQuery = supabase
          .from("cartas")
          .select(
            `
            *,
            usuarios:user_id (nombre, apellido)
          `
          )
          .order("fecha_agregacion", { ascending: false });

        let booksQuery = supabase
          .from("libros")
          .select(
            `
            *,
            usuarios:user_id (nombre, apellido)
          `
          )
          .order("fecha_agregacion", { ascending: false });

        let mangasQuery = supabase
          .from("mangas")
          .select(
            `
            *,
            usuarios:user_id (nombre, apellido)
          `
          )
          .order("fecha_agregacion", { ascending: false });

        let otrosQuery = supabase
          .from("otros")
          .select(
            `
            *,
            usuarios:user_id (nombre, apellido)
          `
          )
          .order("fecha_agregacion", { ascending: false });

        // Excluir los items del usuario actual si está autenticado
        if (user) {
          vinylsQuery = vinylsQuery.neq("user_id", user.id);
          cardsQuery = cardsQuery.neq("user_id", user.id);
          booksQuery = booksQuery.neq("user_id", user.id);
          mangasQuery = mangasQuery.neq("user_id", user.id);
          otrosQuery = otrosQuery.neq("user_id", user.id);
        }

        // Aplicar filtro de tipo
        if (filters.tipo !== "todos") {
          if (filters.tipo !== "otro") {
            otrosQuery = otrosQuery.eq("id", "no-results");
          }
          if (filters.tipo !== "vinyl") {
            vinylsQuery = vinylsQuery.eq("id", "no-results");
          }
          if (filters.tipo !== "card") {
            cardsQuery = cardsQuery.eq("id", "no-results");
          }
          if (filters.tipo !== "book") {
            booksQuery = booksQuery.eq("id", "no-results");
          }
          if (filters.tipo !== "manga") {
            mangasQuery = mangasQuery.eq("id", "no-results");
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
          tipo: "vinyl" as const,
        }));

        const cartas = (cardsResult.data || []).map((c) => ({
          ...c,
          tipo: "card" as const,
          subtipo: c.tipo,
        }));

        const libros = (booksResult.data || []).map((l) => ({
          ...l,
          tipo: "book" as const,
        }));

        const mangas = (mangasResult.data || []).map((m) => ({
          ...m,
          tipo: "manga" as const,
        }));

        const otros = (otrosResult.data || []).map((o) => ({
          ...o,
          tipo: "otro" as const,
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

  const getImageUrl = (
    path: string | null,
    type: "vinyls" | "cards" | "books" | "mangas" | "otros" = "vinyls"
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

  // Obtener opciones únicas para los filtros
  const generos = Array.from(
    new Set(
      items
        .filter((item): item is Vinyl => item.tipo === "vinyl")
        .map((v) => v.genero)
    )
  );

  const franquicias = Array.from(
    new Set(
      items
        .filter((item): item is CardItem => item.tipo === "card")
        .map((c) => c.franquicia)
    )
  );

  const rarezas = Array.from(
    new Set(
      items
        .filter((item): item is CardItem => item.tipo === "card")
        .map((c) => c.rareza)
    )
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{t.exploreTreasures}</h1>

      {/* Filtros */}
      <div className="mb-8 space-y-4">
        <div className="flex gap-2">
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
          <Button
            variant="default"
            size="default"
            onClick={handleSearch}
            className="h-10"
          >
            <Search className="h-4 w-4 mr-2" />
            {t.searchButton}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Filtro de tipo */}
          <div className="relative">
            <select
              className="border rounded-md px-3 py-2 text-sm"
              value={filters.tipo}
              onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
            >
              <option value="todos">{t.allItems}</option>
              <option value="vinyl">{t.vinyls}</option>
              <option value="card">{t.cards}</option>
              <option value="book">{t.books}</option>
              <option value="manga">{t.mangas}</option>
              <option value="otro">{t.others}</option>
            </select>
          </div>

          {/* Filtro de rango de precios */}
          <div>
            <label className="block text-sm font-medium mb-1">
              {t.priceRange}
            </label>
            <select
              value={filters.precioRango}
              onChange={(e) =>
                setFilters({ ...filters, precioRango: e.target.value })
              }
              className="w-full p-2 border rounded-md"
            >
              {rangosPrecio.map((rango) => (
                <option key={rango.valor} value={rango.valor}>
                  {rango.etiqueta}
                </option>
              ))}
            </select>
          </div>

          {/* Otros filtros existentes... */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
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
            }}
          >
            {t.clearFilters}
          </Button>
        </div>
      </div>

      {/* Resultados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <Card
            key={`${item.tipo}-${item.id}`}
            className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-full"
          >
            <div
              className={`${["vinyl", "card"].includes(item.tipo) ? "aspect-square" : "aspect-[2/3]"} bg-muted relative`}
            >
              {item.imagen_url ? (
                <div className="w-full h-full relative">
                  <Image
                    src={
                      getImageUrl(
                        item.imagen_url,
                        item.tipo === "otro"
                          ? "others"
                          : (`${item.tipo}s` as any)
                      ) || ""
                    }
                    alt={item.titulo}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      // console.log('Image error:', {
                      //     src: target.src,
                      //     parent: !!parent,
                      //     error: e
                      //   });
                      if (parent) {
                        parent.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                          <span>Imagen no disponible</span>
                        </div>
                      `;
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                  <span>Sin imagen</span>
                </div>
              )}
              <div className="absolute top-2 right-2 bg-background/80 px-2 py-1 rounded-md text-xs font-medium">
                {item.tipo === "vinyl"
                  ? "Vinilo"
                  : item.tipo === "card"
                    ? "Carta"
                    : item.tipo === "book"
                      ? "Libro"
                      : item.tipo === "manga"
                        ? "Manga"
                        : "Otros"}
              </div>
            </div>
            <CardHeader>
              <CardTitle className="text-lg line-clamp-1">
                {item.titulo}
              </CardTitle>
              <CardDescription className="line-clamp-1">
                {"autor" in item && item.autor
                  ? item.autor
                  : "marca" in item && item.marca
                    ? item.marca
                    : "No disponible"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1 text-sm flex-grow">
              {item.tipo === "vinyl" && (
                <>
                  <p>
                    <span className="font-medium">Año:</span>{" "}
                    {(item as Vinyl).año_de_lanzamiento}
                  </p>
                  <p>
                    <span className="font-medium">Género:</span>{" "}
                    {(item as Vinyl).genero}
                  </p>
                  <p>
                    <span className="font-medium">Estado:</span>{" "}
                    {(item as Vinyl).estado_del_disco}
                  </p>
                </>
              )}
              {item.tipo === "card" && (
                <>
                  <p>
                    <span className="font-medium">Rareza:</span>{" "}
                    {(item as CardItem).rareza}
                  </p>
                  <p>
                    <span className="font-medium">Tipo:</span>{" "}
                    {(item as CardItem).subtipo}
                  </p>
                </>
              )}
              {item.tipo === "book" && (
                <>
                  <p>
                    <span className="font-medium">Editorial:</span>{" "}
                    {(item as Book).editorial}
                  </p>
                  <p>
                    <span className="font-medium">Género:</span>{" "}
                    {(item as Book).genero}
                  </p>
                  <p>
                    <span className="font-medium">Estado:</span>{" "}
                    {(item as Book).estado}
                  </p>
                </>
              )}
              {item.tipo === "manga" && (
                <>
                  <p>
                    <span className="font-medium">Editorial:</span>{" "}
                    {(item as Manga).editorial}
                  </p>
                  <p>
                    <span className="font-medium">Género:</span>{" "}
                    {(item as Manga).genero}
                  </p>
                  <p>
                    <span className="font-medium">Estado:</span>{" "}
                    {(item as Manga).estado}
                  </p>
                  {(item as Manga).franquicia && (
                    <p>
                      <span className="font-medium">Franquicia:</span>{" "}
                      {(item as Manga).franquicia}
                    </p>
                  )}
                </>
              )}
              {item.tipo === "otro" && (
                <>
                  <p>
                    <span className="font-medium">Tipo:</span>{" "}
                    {(item as Other).tipo_de_articulo}
                  </p>
                  <p>
                    <span className="font-medium">Franquicia:</span>{" "}
                    {(item as Other).franquicia}
                  </p>
                  <p>
                    <span className="font-medium">Modelo:</span>{" "}
                    {(item as Other).modelo}
                  </p>
                  <p>
                    <span className="font-medium">Estado:</span>{" "}
                    {(item as Other).estado}
                  </p>
                </>
              )}
              {item.precio_estimado && (
                <p className="text-lg font-semibold mt-2">
                  ${item.precio_estimado.toLocaleString()}
                </p>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-2 w-full">
              <Link
                href={`/collection/${item.user_id}/${item.tipo === "vinyl" ? "vinilos" : item.tipo === "card" ? "cartas" : item.tipo === "book" ? "libros" : item.tipo === "manga" ? "mangas" : "otros"}/${item.id}`}
              >
                <Button className="w-full" variant="outline">
                  {t.viewDetails}
                </Button>
              </Link>
              <Link
                href={`/profile/${item.user_id}`}
                className="text-xs text-muted-foreground w-full text-center"
              >
                Posted by: {(item as any).usuarios?.nombre}{" "}
                {(item as any).usuarios?.apellido}
              </Link>
            </CardFooter>
          </Card>
        ))}
        {items.length === 0 && (
          <div className="col-span-full text-center py-12">
            <h3 className="text-lg font-medium">No se encontraron ítems</h3>
            <p className="text-muted-foreground mt-2">
              Intenta ajustar tus criterios de búsqueda o filtros.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
