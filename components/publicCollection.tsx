"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client"; // ajusta esta ruta si es distinta
import { useLanguage } from "@/context/languageContext"; // ajusta esta ruta si es distinta
import { translations } from "@/lib/translations"; // ajusta esta ruta si es distinta
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"; // ajusta según tus componentes
import Link from "next/link";
import { Button } from "@/components/ui/button"; // Ajusta a tu estructura
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Forward,
  Grid,
  ChevronLeft,
  ChevronRight,
  BookMarked,
} from "lucide-react";
import { CollectionFilters, type FilterOptions } from "./ui/collection-filters";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { categories } from "@/utils/categories/categories";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNonEmptyCollections } from "@/hooks/useNonEmptyCollections";
import { Category } from "@/types/types";

type UserProfile = {
  id: string;
  nombre: string;
  apellido: string;
  photo_profile: string;
};

type CollectionItem = {
  id: string;
  titulo: string;
  descripcion?: string;
  imagen_url?: string;
  precio_estimado: number;
  autor?: string;
  franquicia?: string;
  genero?: string;
  sello_discografico?: string;
  user_id: string; // Con
  venta?: boolean;
  tipo_de_articulo?: string;
  estado?: string;
};

export default function PublicCollection({
  userId,
  category: categoryName,
}: {
  userId: string;
  category: string;
}) {
  const router = useRouter();
  const [nonEmptyCategories, setNonEmptyCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  console.log("PublicCollection props:", { userId, categoryName });

  // Cargar las categorías no vacías
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { collections } = await useNonEmptyCollections(
          userId,
          categories // Asegúrate de que 'categories' esté definido o pásalo como prop
        );
        setNonEmptyCategories(collections || []);
      } catch (error) {
        console.error("Error cargando categorías:", error);
        setNonEmptyCategories([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      loadCategories();
    }
  }, [userId]); // Añade 'categories' a las dependencias si lo pasas como prop

  // Redirigir si es necesario
  useEffect(() => {
    if (
      nonEmptyCategories.length > 0 &&
      !nonEmptyCategories.includes(categoryName)
    ) {
      router.push(`/collection/${userId}/${nonEmptyCategories[0]}`);
    }
  }, [nonEmptyCategories, categoryName, router, userId]);

  // Navegación segura
  const currentIndex =
    nonEmptyCategories?.findIndex((cat) => cat === categoryName) ?? -1;
  const prevCategory =
    nonEmptyCategories?.length > 0
      ? nonEmptyCategories[
          (currentIndex - 1 + nonEmptyCategories.length) %
            nonEmptyCategories.length
        ]
      : "";
  const nextCategory =
    nonEmptyCategories?.length > 0
      ? nonEmptyCategories[(currentIndex + 1) % nonEmptyCategories.length]
      : "";

  const handleCategoryChange = (selectedValue: string) => {
    router.push(`/collection/${userId}/${selectedValue}`);
  };
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const supabase = createClient();
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    sortBy: "title",
    sortOrder: "asc",
  });
  const ITEMS_PER_PAGE = 15;
  const { language } = useLanguage();
  const t = translations[language];
  const params = useParams();

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Filtrar y ordenar items
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Aplicar filtro de búsqueda
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter((item) => {
        return (
          item.titulo?.toLowerCase().includes(searchLower) ||
          item.autor?.toLowerCase().includes(searchLower) ||
          item.franquicia?.toLowerCase().includes(searchLower) ||
          item.descripcion?.toLowerCase().includes(searchLower)
        );
      });
    }

    // Aplicar ordenamiento
    result.sort((a, b) => {
      let valueA, valueB;

      switch (filters.sortBy) {
        case "title":
          valueA = a.titulo?.toLowerCase() || "";
          valueB = b.titulo?.toLowerCase() || "";
          break;
        case "price":
          valueA = a.precio_estimado || 0;
          valueB = b.precio_estimado || 0;
          break;
        case "author":
          valueA = a.autor?.toLowerCase() || "";
          valueB = b.autor?.toLowerCase() || "";
          break;
        case "franchise":
          valueA = a.franquicia?.toLowerCase() || "";
          valueB = b.franquicia?.toLowerCase() || "";
          break;
        case "label":
          valueA = a.sello_discografico?.toLowerCase() || "";
          valueB = b.sello_discografico?.toLowerCase() || "";
          break;
        default:
          valueA = a.titulo?.toLowerCase() || "";
          valueB = b.titulo?.toLowerCase() || "";
      }

      if (filters.sortOrder === "asc") {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
      }
    });

    return result;
  }, [items, filters]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch current authenticated user
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData?.session?.user ?? null;
        setCurrentUser(user);

        // Fetch user profile (userId and category from URL)
        const { data: profileData, error: profileError } = await supabase
          .from("usuarios")
          .select("id, nombre, apellido, photo_profile")
          .eq("id", userId)
          .single();

        if (profileError) throw profileError;
        setProfile(profileData);
        console.log(profileData);

        const { data: itemsData, error: itemsError } = await supabase
          .from(categoryName)
          .select("*")
          .eq("user_id", userId);

        if (itemsError) throw itemsError;
        setItems(itemsData);
        console.log(itemsData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, categoryName]);

  const formatPriceInCop = (price: number) => {
    if (typeof price !== "number") return "Free";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const shareCollection = (userId: string) => {
    console.log("Sharing collection:", userId);
    navigator.clipboard.writeText(
      `${process.env.NEXT_PUBLIC_APP_URL}/collection/${userId}/${categoryName}`
    );
    console.log(
      "Copied to clipboard:",
      `${process.env.NEXT_PUBLIC_APP_URL}/collection/${userId}/${categoryName}`
    );
    toast.success(t.collectionCopied);
  };

  const handleSaleToggle = async (
    itemId: string,
    currentSaleStatus: boolean
  ) => {
    try {
      const { error } = await supabase
        .from(categoryName)
        .update({ venta: !currentSaleStatus })
        .eq("id", itemId)
        .eq("user_id", currentUser?.id);

      if (error) throw error;

      // Update local state
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, venta: !currentSaleStatus } : item
        )
      );

      toast.success(
        !currentSaleStatus
          ? language === "es"
            ? "Artículo puesto en venta"
            : "Item put up for sale"
          : language === "es"
            ? "Artículo retirado de la venta"
            : "Item removed from sale"
      );
    } catch (error) {
      console.error("Error updating sale status:", error);
      toast.error(
        language === "es"
          ? "Error al actualizar el estado de venta"
          : "Error updating sale status"
      );
    }
  };

  if (loading)
    return <div className="container mx-auto px-4 py-8">{t.loading}</div>;
  if (!profile)
    return <div className="container mx-auto px-4 py-8">{t.userNotFound}</div>;

  const category = categories.find((cat) => cat.name === categoryName);
  const categoryIndex = categories.find(
    (cat) => cat.name === categoryName
  )?.selectIndex;

  return (
    <div className="container bg-card mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        {profile.photo_profile && (
          <img
            src={
              profile.photo_profile.includes("googleusercontent")
                ? profile.photo_profile
                : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${profile.photo_profile}`
            }
            alt={`${profile.nombre}'s avatar`}
            width={64}
            height={64}
            className="rounded-full"
          />
        )}
        <div>
          <h2 className="text-2xl font-bold">
            {language === "es"
              ? `Colección de ${category?.title[language]}`
              : `${category?.title[language]}'s collection`}
          </h2>
          <p className="text-muted-foreground">
            {language === "es"
              ? `De ${profile.nombre} ${profile.apellido}`
              : `By ${profile.nombre} ${profile.apellido}`}
          </p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="circle"
              size="icon"
              className=""
              onClick={() => shareCollection(profile.id)}
            >
              <Forward />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t.shareCollection}</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="container bg-muted/40 mx-auto px-4 py-8">
        <Tabs defaultValue="cards" className="w-full ">
          <TabsList className="mb-8 bg-primary/30 text-white">
            <TabsTrigger value="cards" className="flex items-center gap-2">
              <Grid className="w-4 h-4" />
              {t.cardView}
            </TabsTrigger>
            <TabsTrigger value="table" className="flex items-center gap-2">
              <BookMarked className="w-4 h-4" />
              {t.tableView}
            </TabsTrigger>
          </TabsList>

          {items.length > 0 ? (
            <>
              <TabsContent value="cards">
                <CollectionFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  category={categoryName}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAndSortedItems
                    .slice(
                      (currentPage - 1) * ITEMS_PER_PAGE,
                      currentPage * ITEMS_PER_PAGE
                    )
                    .map((item, index) => (
                      <Card
                        key={index}
                        className="hover:shadow-lg transition-shadow group"
                      >
                        <Link
                          href={`/collection/${userId}/${categoryName}/${item.id}`}
                        >
                          <CardHeader>
                            <img
                              src={
                                item.imagen_url
                                  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/collection-pics/${item.imagen_url}`
                                  : "https://png.pngtree.com/...default-placeholder.png"
                              }
                              alt={item.titulo}
                              className="rounded-lg object-contain w-full h-48 transition-transform duration-300 group-hover:scale-105"
                            />
                          </CardHeader>
                          <CardContent>
                            <CardTitle className="mb-2">
                              {item.titulo}
                            </CardTitle>
                            <CardDescription className="mb-2 truncate">
                              {item.autor || item.franquicia}
                            </CardDescription>
                          </CardContent>
                          <CardFooter className="flex flex-col gap-2">
                            <p className="text-sm text-muted-foreground">
                              {formatPriceInCop(item.precio_estimado)}
                            </p>
                          </CardFooter>
                        </Link>

                        {/* Sale Switch - Only show if current user owns this collection */}
                        {currentUser?.id === userId && (
                          <div className="px-4 pb-4">
                            <div className="flex items-center justify-between gap-2">
                              <Label
                                htmlFor={`sale-switch-${item.id}`}
                                className="text-sm font-medium"
                              >
                                {language === "es"
                                  ? "¿Quieres venderlo?"
                                  : "Do you want to sell it?"}
                              </Label>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-medium ${
                                    item.venta
                                      ? "text-primary"
                                      : "text-muted-foreground/70"
                                  }`}
                                >
                                  {language === "es" ? "No" : "No"}
                                </span>
                                <Switch
                                  id={`sale-switch-${item.id}`}
                                  checked={item.venta || false}
                                  onCheckedChange={() =>
                                    handleSaleToggle(
                                      item.id,
                                      item.venta || false
                                    )
                                  }
                                  className="data-[state=checked]:bg-accent data-[state=unchecked]:bg-red-500"
                                />
                                <span
                                  className={`text-xs font-medium ${
                                    item.venta
                                      ? "text-accent"
                                      : "text-muted-foreground/70"
                                  }`}
                                >
                                  {language === "es" ? "Sí" : "Yes"}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </Card>
                    ))}
                </div>

                {/* Paginación */}
                {filteredAndSortedItems.length > ITEMS_PER_PAGE && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm">
                      {language === "es" ? t.page : "Page"} {currentPage}{" "}
                      {language === "es" ? t.of : "of"}{" "}
                      {Math.ceil(
                        filteredAndSortedItems.length / ITEMS_PER_PAGE
                      )}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((p) =>
                          Math.min(
                            Math.ceil(
                              filteredAndSortedItems.length / ITEMS_PER_PAGE
                            ),
                            p + 1
                          )
                        )
                      }
                      disabled={
                        currentPage ===
                        Math.ceil(
                          filteredAndSortedItems.length / ITEMS_PER_PAGE
                        )
                      }
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="table" className="mt-4">
                <CollectionFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  category={categoryName}
                />
                <div className="rounded-md border w-[90vw] md:w-full">
                  <div className="w-full overflow-x-scroll">
                    <table className="w-full caption-bottom text-sm">
                      <thead className="[&_tr]:border-b">
                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            #
                          </th>
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            {language === "es" ? t.tableImage : "Image"}
                          </th>
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            {categoryName === "vinilos" ||
                            categoryName === "mangas" ||
                            categoryName === "libros"
                              ? t.author
                              : categoryName === "cartas"
                                ? t.condition
                                : t.type_of_article}
                          </th>
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            {language === "es" ? t.tableTitle : "Title"}
                          </th>
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            {categoryName === "vinilos"
                              ? t.tableLabel
                              : categoryName === "libros"
                                ? t.genero
                                : t.franchise}
                          </th>
                          <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                            {language === "es" ? t.tablePrice : "Price"}
                          </th>
                          {currentUser?.id === userId && (
                            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                              {language === "es" ? "¿En venta?" : "For sale?"}
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="[&_tr:last-child]:border-0">
                        {filteredAndSortedItems
                          .slice(
                            (currentPage - 1) * ITEMS_PER_PAGE,
                            currentPage * ITEMS_PER_PAGE
                          )
                          .map((item, index) => (
                            <tr
                              key={item.id}
                              className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                            >
                              <td className="p-4 align-middle">
                                {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                              </td>
                              <td className="p-2 align-middle">
                                <Link
                                  href={`/collection/${userId}/${categoryName}/${item.id}`}
                                >
                                  <div className="relative h-12 w-12">
                                    <Image
                                      src={
                                        item.imagen_url
                                          ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/collection-pics/${item.imagen_url}`
                                          : "/placeholder.png"
                                      }
                                      alt={item.titulo}
                                      fill
                                      className="object-cover rounded-md"
                                    />
                                  </div>
                                </Link>
                              </td>
                              <td className="p-4 align-middle">
                                {categoryName === "vinilos" ||
                                categoryName === "mangas" ||
                                categoryName === "libros"
                                  ? item.autor || "-"
                                  : categoryName === "cartas"
                                    ? item.estado || "-"
                                    : item.tipo_de_articulo || "-"}
                              </td>
                              <td className="p-4 align-middle hover:text-primary">
                                <Link
                                  href={`/collection/${userId}/${categoryName}/${item.id}`}
                                >
                                  {item.titulo}
                                </Link>
                              </td>
                              <td className="p-4 align-middle">
                                {categoryName === "vinilos"
                                  ? item.sello_discografico || "-"
                                  : categoryName === "libros"
                                    ? item.genero || "-"
                                    : item.franquicia || "-"}
                              </td>
                              <td className="p-4 align-middle">
                                {formatPriceInCop(item.precio_estimado)}
                              </td>
                              {currentUser?.id === userId && (
                                <td className="p-4 align-middle">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-xs font-medium ${
                                        item.venta
                                          ? "text-primary"
                                          : "text-muted-foreground"
                                      }`}
                                    >
                                      {language === "es" ? "No" : "No"}
                                    </span>
                                    <Switch
                                      id={`table-sale-switch-${item.id}`}
                                      checked={item.venta || false}
                                      onCheckedChange={() =>
                                        handleSaleToggle(
                                          item.id,
                                          item.venta || false
                                        )
                                      }
                                      className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                                    />
                                    <span
                                      className={`text-xs font-medium ${
                                        item.venta
                                          ? "text-green-600"
                                          : "text-gray-500"
                                      }`}
                                    >
                                      {language === "es" ? "Sí" : "Yes"}
                                    </span>
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="flex items-center justify-between py-4">
                  <div className="text-sm text-muted-foreground">
                    {t.page} {currentPage} {t.of}{" "}
                    {Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE)}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setCurrentPage((prev) =>
                          Math.min(
                            Math.ceil(
                              filteredAndSortedItems.length / ITEMS_PER_PAGE
                            ),
                            prev + 1
                          )
                        )
                      }
                      disabled={
                        currentPage ===
                        Math.ceil(
                          filteredAndSortedItems.length / ITEMS_PER_PAGE
                        )
                      }
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </>
          ) : (
            <>
              <TabsContent value="cards">
                <p className="text-gray-600">
                  {language === "es"
                    ? `${profile.nombre} no tiene ${category?.clase[language]} aún`
                    : `${profile.nombre} doesn't have any ${category?.clase[language]} yet`}
                </p>
              </TabsContent>
              <TabsContent value="table">
                <p className="text-gray-600">
                  {language === "es"
                    ? `${profile.nombre} no tiene ${category?.clase[language]} aún`
                    : `${profile.nombre} doesn't have any ${category?.clase[language]} yet`}
                </p>
              </TabsContent>
            </>
          )}
        </Tabs>
        <div className="flex items-center justify-between md:justify-start mt-6 gap-2">
          <Link href={"/protected/loadPicture/" + categoryIndex}>
            <Button>
              {language === "es"
                ? "Cargar " + category?.clase[language]
                : "Upload " + category?.clase[language]}
            </Button>
          </Link>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="circle"
                size="icon"
                className="md:ml-4"
                onClick={() => shareCollection(profile.id)}
              >
                <Forward />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t.shareCollection}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      {/* Navegación entre categorías */}
      <div className="fixed bottom-4 right-4 flex gap-2 bg-background/80 backdrop-blur-sm p-2 rounded-lg border shadow-lg">
        <Button asChild variant="outline" size="icon">
          <Link href={`/collection/${userId}/${prevCategory}`}>
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>

        <Select value={categoryName} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {nonEmptyCategories.map((category: string) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button asChild variant="outline" size="icon">
          <Link href={`/collection/${userId}/${nextCategory}`}>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
