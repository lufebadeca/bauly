"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Share2, SquarePenIcon, Trash, Upload } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { DeleteButton } from "./ui/delete-button";
import { useParams } from "next/navigation";
import { categories } from "@/utils/categories/categories";
import DynamicForm from "./dynamicForm";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function PublicItem({
  userId,
  category: categoryName,
  item,
}: {
  userId: string;
  category: string;
  item: string;
}) {
  const [profile, setProfile] = useState<any | null>(null);
  const [itemData, setItemData] = useState<any | null>(null);
  const [authUser, setAuthUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const supabase = createClient();
  const { language } = useLanguage();
  const t = translations[language];
  const params = useParams();
  console.log("params", params);

  console.log("SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

  const deleteItem = async () => {
    try {
      // Primero, obtener el usuario autenticado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return;
      }

      // Eliminar el ítem de la base de datos
      const { error } = await supabase
        .from(categoryName)
        .delete()
        .eq("user_id", userId)
        .eq("id", item);

      if (error) throw error;

      // Actualizar estadísticas de items eliminados
      const { data: statsData } = await supabase
        .from("estadisticas_usuario")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (statsData) {
        // Actualizar contador existente
        await supabase
          .from("estadisticas_usuario")
          .update({
            items_eliminados: (statsData.items_eliminados || 0) + 1,
          })
          .eq("id", statsData.id);
      } else {
        // Crear nuevo registro si no existe
        await supabase.from("estadisticas_usuario").insert([
          {
            user_id: userId,
            items_eliminados: 1,
          },
        ]);
      }

      // Mostrar notificación y redirigir
      toast.success(t.itemDeleted);
      window.location.href = `/collection/${userId}/${categoryName}`;
    } catch (error) {
      console.error("Error al eliminar el ítem:", error);
    }
  };

  const handleUpdateSuccess = () => {
    setIsEditing(false);
    // Recargar los datos del ítem después de la actualización
    fetchItemData();
    toast.success(t.itemUpdated || "Item actualizado correctamente");
  };

  const fetchItemData = async () => {
    try {
      const { data, error } = await supabase
        .from(categoryName)
        .select("*")
        .eq("id", item)
        .single();

      if (error) throw error;
      setItemData(data);
    } catch (error) {
      console.error("Error al cargar el ítem:", error);
      toast.error("Error al cargar el ítem");
    }
  };

  useEffect(() => {
    let active = true;
    const setupAuthProfile = async () => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        console.error("Error getting user:", authError);
        setAuthUser(null);
        return;
      }

      if (!userId) {
        console.error("No user ID provided");
        setAuthUser(null);
        return;
      }

      setAuthUser({ ...user });
    };
    setupAuthProfile();

    const fetchData = async () => {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from("usuarios")
          .select("id, nombre, apellido, photo_profile")
          .eq("id", userId)
          .single();

        if (profileError) throw profileError;
        setProfile(profileData);
        console.log("profileData:", profileData);

        const { data: itemData, error: itemError } = await supabase
          .from(categoryName)
          .select("*")
          .eq("user_id", userId)
          .eq("id", item)
          .single();

        if (itemError) throw itemError;
        setItemData(itemData);
        console.log("itemData:", itemData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, categoryName, item]);

  const shareItem = async (itemData: any) => {
    try {
      // Obtener el usuario autenticado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Intentar obtener el registro existente
        const { data: estadisticaExistente } = await supabase
          .from("estadisticas_usuario")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (estadisticaExistente) {
          // Actualizar contador existente
          await supabase
            .from("estadisticas_usuario")
            .update({
              compartir_items: (estadisticaExistente.compartir_items || 0) + 1,
            })
            .eq("id", estadisticaExistente.id);
        } else {
          // Crear nuevo registro
          await supabase.from("estadisticas_usuario").insert([
            {
              user_id: user.id,
              compartir_items: 1,
            },
          ]);
        }
      }

      // Copiar el enlace al portapapeles
      const shareUrl = `https://bauly.co/collection/${userId}/${categoryName}/${itemData.id}`;
      await navigator.clipboard.writeText(shareUrl);
      console.log("Enlace copiado al portapapeles:", shareUrl);
      toast.success(t.itemCopied);
    } catch (error) {
      console.error(
        "Error al compartir el artículo o actualizar estadísticas:",
        error
      );
      toast.error(
        language === "es"
          ? "Error al compartir el artículo"
          : "Error sharing item"
      );
    }
  };

  const formatPriceInCop = (price: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">{t.loading}</div>;
  }

  if (!profile) {
    return <div className="container mx-auto px-4 py-8">{t.userNotFound}</div>;
  }

  const campos = categories.find((cat) => cat.name === categoryName)?.campos;
  const category = categories.find((cat) => cat.name === categoryName);
  const categoryIndex = categories.find(
    (cat) => cat.name === categoryName
  )?.selectIndex;

  console.log("Current language:", language);
  console.log("Campos:", campos);
  console.log("Item Data:", itemData);

  // Si estamos en modo edición, mostrar el formulario
  if (isEditing && itemData) {
    return (
      <div className="container border border-muted-foreground rounded-lg mx-auto px-4 py-8 max-w-4xl">
        <h2 className="text-2xl font-bold mb-6">
          {t.editItem || "Editar artículo"}
        </h2>
        <DynamicForm
          data={itemData}
          type={categoryName}
          onDelete={() => {}}
          formIndex={0}
          isEditing={true}
          onSuccess={handleUpdateSuccess}
        />
        <div className="flex gap-2 mt-4">
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              setIsEditing(false);
              toast.success(t.changesDiscarded || "Cambios descartados");
            }}
          >
            {t.discardChanges || "Descartar cambios"}
          </Button>
          {/* <Button type="submit" form="edit-form">
            {t.saveChanges || 'Guardar cambios'}
          </Button> */}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href={`/profile/${itemData?.user_id || userId}`}
          className="flex items-center gap-4 hover:opacity-80 transition-opacity"
        >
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
                ? `Artículo de ${profile.nombre} ${profile.apellido}`
                : `${profile.nombre} ${profile.apellido}'s Item`}
            </h2>
            <p className="text-muted-foreground">{category?.title[language]}</p>
          </div>
        </Link>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="circle"
              size="icon"
              className=""
              onClick={() => shareItem(itemData)}
            >
              <Share2 />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t.shareItem}</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {itemData ? (
        <>
          <Card className="relative">
            <CardHeader>
              <img
                src={
                  itemData.imagen_url
                    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/collection-pics/${itemData.imagen_url}`
                    : "https://png.pngtree.com/png-vector/20221125/ourmid/pngtree-illustration-of-a-flat-vector-icon-set-featuring-a-camera-symbol-and-a-placeholder-image-icon-vector-png-image_40968740.jpg"
                }
                alt={itemData.titulo}
                className="rounded-lg object-contain w-full h-64"
              />
            </CardHeader>

            <CardContent className="space-y-4">
              {campos &&
                campos[language].map((campo, index) => {
                  // 1. Obtener el nombre del campo en español usando el índice
                  const campoDeDatos = campos.es[index];

                  // 2. Usar el campo en español para acceder al valor en itemData
                  const valor = itemData[campoDeDatos];

                  // Opcional: si el valor no existe, no renderizar nada
                  if (valor === null || valor === undefined || valor === "")
                    return null;

                  // 3. Las comprobaciones se hacen con el nombre del campo en español (el de la DB)
                  const isPrecio = campoDeDatos === "precio_estimado";
                  const isTitulo = campoDeDatos === "titulo";

                  return (
                    <div key={campo}>
                      <h3
                        className={`font-semibold text-base ${isTitulo ? "text-xl" : ""}`}
                      >
                        {campo
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                        :
                      </h3>
                      <p className="text-muted-foreground">
                        {isPrecio ? formatPriceInCop(valor) : valor}
                      </p>
                    </div>
                  );
                })}
            </CardContent>

            <CardFooter>
              <p className="text-xs text-muted-foreground">
                {language === "es" ? "Publicado por" : "Posted by"}{" "}
                {profile.nombre}
              </p>
            </CardFooter>
          </Card>

          <section className="flex justify-between mt-4">
            <div className="flex gap-4 ">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => shareItem(itemData)}
                    variant="circle"
                    size="icon"
                  >
                    <Share2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t.shareItem}</p>
                </TooltipContent>
              </Tooltip>
              {authUser?.id === userId && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="circle"
                      size="icon"
                      onClick={() => setIsEditing(true)}
                    >
                      <SquarePenIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t.editItem}</p>
                  </TooltipContent>
                </Tooltip>
              )}

              <Link href={"/protected/loadPicture/" + categoryIndex}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="circle" size="icon">
                      <Upload />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      {language === "es"
                        ? "Cargar " + category?.clase[language]
                        : "Upload " + category?.clase[language]}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </Link>
            </div>
            {authUser?.id === userId && <DeleteButton onDelete={deleteItem} />}
          </section>
        </>
      ) : (
        <p className="text-muted-foreground ">
          {language === "es"
            ? `Artículo de tipo ${category?.clase[language]} no encontrado en la colección de ${profile.nombre}`
            : `Article of type ${category?.clase[language]} not found in ${profile.nombre}'s collection`}
        </p>
      )}
    </div>
  );
}
