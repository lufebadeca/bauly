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
import { Link, Search, Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { Footer } from "@/components/landing/footer";
import { trackBuyClick, trackCartClick } from "@/utils/analytics";
import { useCart } from "@/context/cartContext";
import { useFavorites } from "@/context/favoritesContext";
import { ItemType, Vinyl, CardItem, Book, Manga, Other } from "@/types/types";

export default function MarketplacePage() {
  const [items, setItems] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [user, setUser] = useState<any>(null);

  // Use cart and favorites contexts
  const { addToCart } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const [filters, setFilters] = useState({
    tipo: "todos", // 'todos', 'vinyl', 'card', 'book', 'manga', 'otro'
    minPrice: "",
    maxPrice: "",
    genero: "",
    franquicia: "",
    editorial: "",
    formato: "",
    marca: "",
    material: "",
  });

  // Handler functions
  const toggleFavorite = (item: ItemType) => {
    const favoriteItem = {
      id: item.id,
      titulo: item.titulo,
      precio_estimado: item.precio_estimado,
      imagen_url: item.imagen_url,
      tipo: item.tipo,
      user_id: (item as any).user_id,
      seller_name: (item as any).profiles?.nombre || "Usuario",
    };

    if (isFavorite(item.id)) {
      removeFromFavorites(item.id);
    } else {
      addToFavorites(favoriteItem);
    }
  };

  const handleAddToCart = async (item: ItemType) => {
    // Track analytics for cart click
    if (user?.id) {
      await trackCartClick(user.id);
    }

    const cartItem = {
      id: item.id,
      titulo: item.titulo,
      precio_estimado: item.precio_estimado,
      imagen_url: item.imagen_url,
      tipo: item.tipo,
      user_id: (item as any).user_id,
      seller_name: (item as any).profiles?.nombre || "Usuario",
    };

    addToCart(cartItem);
    alert(`${item.titulo} agregado al carrito`);
  };

  const buyNow = async (item: ItemType) => {
    // Track analytics for buy click
    if (user?.id) {
      await trackBuyClick(user.id);
    }
    // TODO: Implement purchase functionality
    console.log("Buy now:", item);
    alert(`Comprando ${item.titulo}`);
  };

  const viewDetails = (item: ItemType) => {
    // Navigate to item details page in same tab
    const categoryMap: { [key: string]: string } = {
      vinyl: "vinilos",
      card: "cartas",
      book: "libros",
      manga: "mangas",
      otro: "otros",
    };
    const category = categoryMap[item.tipo];
    window.location.href = `/collection/${(item as any).user_id}/${category}/${item.id}`;
  };

  const viewUserProfile = (userId: string) => {
    // Navigate to user profile in same tab
    window.location.href = `/profile/${userId}`;
  };

  // Fetch current user for analytics tracking
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        let vinylsQuery = supabase
          .from("vinilos")
          .select(
            `
            *,
            profiles:user_id (nombre, apellido)
          `
          )
          .eq("venta", true)
          .order("fecha_agregacion", { ascending: false });
        let cardsQuery = supabase
          .from("cartas")
          .select(
            `
            *,
            profiles:user_id (nombre, apellido)
          `
          )
          .eq("venta", true)
          .order("fecha_agregacion", { ascending: false });
        let booksQuery = supabase
          .from("libros")
          .select(
            `
            *,
            profiles:user_id (nombre, apellido)
          `
          )
          .eq("venta", true)
          .order("fecha_agregacion", { ascending: false });
        let mangasQuery = supabase
          .from("mangas")
          .select(
            `
            *,
            profiles:user_id (nombre, apellido)
          `
          )
          .eq("venta", true)
          .order("fecha_agregacion", { ascending: false });
        let otrosQuery = supabase
          .from("otros")
          .select(
            `
            *,
            profiles:user_id (nombre, apellido)
          `
          )
          .eq("venta", true)
          .order("fecha_agregacion", { ascending: false });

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

        // Aplicar filtros de precio
        if (filters.minPrice) {
          const minPrice = Number(filters.minPrice);
          otrosQuery = otrosQuery.gte("precio_estimado", minPrice);
          vinylsQuery = vinylsQuery.gte("precio_estimado", minPrice);
          cardsQuery = cardsQuery.gte("precio_estimado", minPrice);
          booksQuery = booksQuery.gte("precio_estimado", minPrice);
          mangasQuery = mangasQuery.gte("precio_estimado", minPrice);
        }
        if (filters.maxPrice) {
          const maxPrice = Number(filters.maxPrice);
          otrosQuery = otrosQuery.lte("precio_estimado", maxPrice);
          vinylsQuery = vinylsQuery.lte("precio_estimado", maxPrice);
          cardsQuery = cardsQuery.lte("precio_estimado", maxPrice);
          booksQuery = booksQuery.lte("precio_estimado", maxPrice);
          mangasQuery = mangasQuery.lte("precio_estimado", maxPrice);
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
        ] = await Promise.all([
          otrosQuery,
          vinylsQuery,
          cardsQuery,
          booksQuery,
          mangasQuery,
        ]);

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
    type: "vinyls" | "cards" | "books" | "mangas" | "otro" = "vinyls"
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
      otro: "others",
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
    const url = `https://tfnjwlvgomxdwudjqrzz.supabase.co/storage/v1/object/public/collection-pics/${folder}/${filename}`;
    console.log("Generated URL:", url);

    return url;
  };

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
      <h1 className="text-3xl font-bold mb-8">Bienvenido al Marketplace</h1>

      {/* Filtros */}
      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por título o artista..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          {/* Filtro de tipo */}
          <div className="relative">
            <select
              className="border rounded-md px-3 py-2 text-sm"
              value={filters.tipo}
              onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
            >
              <option value="todos">Todos los ítems</option>
              <option value="vinyl">Solo vinilos</option>
              <option value="card">Solo cartas</option>
              <option value="book">Solo libros</option>
              <option value="manga">Solo mangas</option>
              <option value="otro">Solo otros</option>
            </select>
          </div>

          {/* Filtro de precios */}
          <div className="flex items-center gap-2">
            <Input
              type="number"
              placeholder="Precio min"
              className="w-28"
              value={filters.minPrice}
              onChange={(e) =>
                setFilters({ ...filters, minPrice: e.target.value })
              }
              min="0"
              step="0.01"
            />
            <span>-</span>
            <Input
              type="number"
              placeholder="Precio max"
              className="w-28"
              value={filters.maxPrice}
              onChange={(e) =>
                setFilters({ ...filters, maxPrice: e.target.value })
              }
              min="0"
              step="0.01"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchTerm("");
              setFilters({
                tipo: "todos",
                minPrice: "",
                maxPrice: "",
                genero: "",
                franquicia: "",
                editorial: "",
                formato: "",
                marca: "",
                material: "",
              });
            }}
          >
            Limpiar filtros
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
                        item.tipo === "otro" ? "otro" : (`${item.tipo}s` as any)
                      ) || ""
                    }
                    alt={item.titulo}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      console.log("Image error:", {
                        src: target.src,
                        parent: !!parent,
                        error: e,
                      });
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
                        : "Otro"}
              </div>
              {/* Favorite Heart Icon */}
              <button
                onClick={() => {
                  toggleFavorite(item);
                }}
                className="absolute top-2 left-2 p-2 bg-background/80 rounded-full hover:bg-background transition-colors"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isFavorite(item.id)
                      ? "fill-red-500 text-red-500"
                      : "text-gray-600 hover:text-red-500"
                  }`}
                />
              </button>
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
              <div className="flex gap-2 w-full">
                <Button
                  className="flex-1"
                  variant="default"
                  onClick={() => buyNow(item)}
                >
                  Comprar
                </Button>
                <Button
                  className="flex-1 min-w-0"
                  variant="outline"
                  onClick={() => handleAddToCart(item)}
                  size="sm"
                >
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  <span className="truncate"></span>
                </Button>
              </div>
              <Button
                className="w-full"
                variant="ghost"
                size="sm"
                onClick={() => viewDetails(item)}
              >
                Ver detalles
              </Button>
              <div className="text-xs text-muted-foreground w-full text-center">
                Posted by:
                <button
                  className="text-blue-600 hover:text-blue-800 hover:underline ml-1"
                  onClick={() => viewUserProfile((item as any).user_id)}
                >
                  {(item as any).profiles?.nombre}{" "}
                  {(item as any).profiles?.apellido}
                </button>
              </div>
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
      <Footer />
    </div>
  );
}
