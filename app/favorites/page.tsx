"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useFavorites } from "@/context/favoritesContext";
import { useCart } from "@/context/cartContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Eye, User, ArrowLeft } from "lucide-react";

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
  const url = `https://tfnjwlvgomxdwudjqrzz.supabase.co/storage/v1/object/public/collection-pics/${folder}/${filename}`;
  console.log("Generated URL:", url);

  return url;
};
// Utility function to validate image URLs
const isValidImageUrl = (url: string | null): boolean => {
  if (!url) return false;

  // Check if it's an absolute URL (starts with http:// or https://)
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Check if it's a valid relative path (starts with /)
  if (url.startsWith("/")) {
    return true;
  }

  // Invalid URL format
  return false;
};

export default function FavoritesPage() {
  const { favorites, removeFromFavorites } = useFavorites();
  const { addToCart } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = (item: any) => {
    addToCart({
      id: item.id,
      titulo: item.titulo,
      precio_estimado: item.precio_estimado,
      imagen_url: item.imagen_url,
      tipo: item.tipo,
      user_id: item.user_id,
      seller_name: item.seller_name,
    });
  };

  const viewDetails = (item: any) => {
    const categoryMap: { [key: string]: string } = {
      vinyl: "vinilos",
      card: "cartas",
      book: "libros",
      manga: "mangas",
      otro: "otros",
    };
    const category = categoryMap[item.tipo];
    window.location.href = `/collection/${item.user_id}/${category}/${item.id}`;
  };

  const viewUserProfile = (userId: string) => {
    window.location.href = `/profile/${userId}`;
  };

  const getTypeColor = (tipo: string) => {
    const colors: { [key: string]: string } = {
      vinyl: "bg-purple-100 text-purple-800",
      card: "bg-blue-100 text-blue-800",
      book: "bg-green-100 text-green-800",
      manga: "bg-orange-100 text-orange-800",
      otro: "bg-gray-100 text-gray-800",
    };
    return colors[tipo] || colors["otro"];
  };

  const getTypeLabel = (tipo: string) => {
    const labels: { [key: string]: string } = {
      vinyl: "Vinilo",
      card: "Carta",
      book: "Libro",
      manga: "Manga",
      otro: "Otro",
    };
    return labels[tipo] || "Otro";
  };

  if (favorites.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <Heart className="h-24 w-24 mx-auto mb-6 text-gray-300" />
          <h1 className="text-3xl font-bold mb-4">No tienes favoritos aún</h1>
          <p className="text-gray-600 mb-8">
            ¡Explora nuestro marketplace y marca artículos como favoritos para
            encontrarlos fácilmente más tarde!
          </p>
          <Button asChild size="lg">
            <Link href="/marketplace">Explorar Marketplace</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/marketplace">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Marketplace
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Heart className="h-8 w-8 text-red-500" />
            Mis Favoritos
          </h1>
          <p className="text-gray-600 mt-2">
            {favorites.length}{" "}
            {favorites.length === 1
              ? "artículo favorito"
              : "artículos favoritos"}
          </p>
        </div>
      </div>

      {/* Favorites Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favorites.map((item) => (
          <Card
            key={item.id}
            className="group hover:shadow-lg transition-shadow"
          >
            <CardHeader className="p-0">
              <div className="relative aspect-square">
                {item.imagen_url ? (
                  <Image
                    src={
                      getImageUrl(
                        item.imagen_url,
                        item.tipo === "otro"
                          ? "otros"
                          : (`${item.tipo}s` as any)
                      ) || ""
                    }
                    alt={item.titulo}
                    fill
                    className="object-cover rounded-t-lg"
                  />
                ) : (
                  <div className="w-full h-full bg-muted-foreground/10 rounded-t-lg flex items-center justify-center">
                    <div className="text-muted-foreground text-center">
                      <div className="text-4xl mb-2">📦</div>
                      <p className="text-sm">Sin imagen</p>
                    </div>
                  </div>
                )}

                {/* Favorite Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-500 hover:text-red-600"
                  onClick={() => removeFromFavorites(item.id)}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>

                {/* Type Badge */}
                <Badge
                  className={`absolute top-2 left-2 ${getTypeColor(item.tipo)}`}
                >
                  {getTypeLabel(item.tipo)}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <CardTitle className="text-lg mb-2 line-clamp-2">
                {item.titulo}
              </CardTitle>

              <div className="space-y-2 flex flex-col gap-2">
                <p className="text-2xl font-bold text-green-600">
                  {formatPrice(item.precio_estimado)}
                </p>

                <button
                  onClick={() => viewUserProfile(item.user_id)}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span>Por: {item.seller_name}</span>
                </button>

                <p className="text-xs text-gray-500">
                  Agregado a favoritos:{" "}
                  {new Date(item.dateAdded).toLocaleDateString("es-CO")}
                </p>
              </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 space-y-2">
              <div className="flex flex-col gap-2 w-full">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 py-2"
                  onClick={() => viewDetails(item)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Detalles
                </Button>

                <Button
                  size="sm"
                  className="flex-1 py-2"
                  onClick={() => handleAddToCart(item)}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Agregar
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 py-2"
                  onClick={() => removeFromFavorites(item.id)}
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Quitar de Favoritos
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Back to Marketplace */}
      <div className="text-center mt-12">
        <Button asChild variant="outline" size="lg">
          <Link href="/marketplace">Continuar Explorando</Link>
        </Button>
      </div>
    </div>
  );
}
