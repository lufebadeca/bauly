"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { toast } from "sonner"; // para notificaciones
import FeedbackModal from "./FeedbackModal";
import { categories } from "@/utils/categories/categories";
import { Button } from "@/components/ui/button";

interface DynamicFormProps {
  data: Record<string, any>; // o el tipo que estés usando para los datos
  type: string; // ← asegúrate de incluir esta línea
  onDelete?: (index: number) => void;
  formIndex: number;
  onSuccess?: () => void; // Nueva prop para manejar éxito en la edición
  isEditing?: boolean; // Nueva prop para indicar si estamos editando
}

interface NewItem {
  user_id: string;
  fecha_agregacion: string;
  categoria: string;
  imagen_url?: string;
  // Add other fields from dataToUpdate here
}
export default function DynamicForm({
  data,
  type,
  onDelete,
  formIndex,
  onSuccess,
  isEditing = false,
}: DynamicFormProps) {
  //data es un objeto con los datos del formulario: uno
  const entries = Object.entries(data); //objeto a array de pares key / val

  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState(data);

  const [userId, setUserId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [lastSavedItemId, setLastSavedItemId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const router = useRouter();
  // Ref (not state) to avoid stale-closure: it's set in onClick and read
  // inside handleSubmit which runs in the same event tick.
  const pendingRedirectRef = useRef(false);

  useEffect(() => {
    console.log(entries);
    const getUser = async () => {
      const { data } = await createClient().auth.getUser();
      setUserId(data.user?.id || null);
    };
    getUser();
    console.log("hola", userId);
  }, []);

  if (entries.length === 0) {
    return <p>No data to show.</p>;
  }

  // Función para verificar cuántos ítems ha subido el usuario
  const checkUserStats = async (userId: string) => {
    const { data, error } = await createClient()
      .from("estadisticas_usuario")
      .select("items_subidos")
      .eq("user_id", userId)
      .single();

    if (error || !data) return 0;
    return data.items_subidos || 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const firstKey = entries[0]?.[0];
    const firstValue = firstKey !== undefined ? formData[firstKey] : undefined;
    if (
      firstKey &&
      (firstValue === null ||
        firstValue === undefined ||
        String(firstValue).trim() === "")
    ) {
      toast.error(
        language === "en"
          ? "The title field cannot be empty."
          : "El campo título no puede estar vacío."
      );
      setIsSubmitting(false);
      return;
    }

    try {
      const supabase = createClient();
      // 1) Obtener usuario autenticado
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) {
        console.log("No hay usuario autenticado");
        toast.error("Debes estar autenticado para guardar coleccionables.");
        return;
      }

      // Solo actualizamos estadísticas si es un nuevo ítem
      if (!isEditing) {
        // 2) Actualizar estadísticas de items subidos
        const { data: statsData, error: statsError } = await supabase
          .from("estadisticas_usuario")
          .select("*")
          .eq("user_id", user.id)
          .single();

        const isFirstItem = !statsData || statsData.items_subidos === 0;

        if (statsError || !statsData) {
          // Crear nuevo registro si no existe
          await supabase.from("estadisticas_usuario").insert([
            {
              user_id: user.id,
              items_subidos: 1,
            },
          ]);
        } else {
          // Actualizar contador existente
          await supabase
            .from("estadisticas_usuario")
            .update({
              items_subidos: (statsData.items_subidos || 0) + 1,
            })
            .eq("id", statsData.id);
        }
      }

      const categoriaActual = categories.find(
        (cat) => cat.name === type || cat.clase.en === type
      );
      if (!categoriaActual) {
        throw new Error(
          `Configuración para la categoría "${type}" no encontrada.`
        );
      }

      const dataToUpdate: {
        [key: string]: string | number | boolean | null | undefined;
      } = {};

      for (const dbField of categoriaActual.database_fields) {
        const fieldIndex = categoriaActual.campos.es.indexOf(dbField);

        if (fieldIndex > -1) {
          const formFieldName = categoriaActual.campos[language][fieldIndex];
          dataToUpdate[dbField] = formData[formFieldName];
        } else if (dbField === "fecha_actualizacion") {
          // Actualizamos la fecha de actualización si el campo existe
          dataToUpdate[dbField] = new Date().toISOString();
        } else if (dbField === "imagen_url" && formData.imagen_url) {
          // Aseguramos que la URL de la imagen se incluya si existe
          dataToUpdate[dbField] = formData.imagen_url;
        }
      }

      console.log("Datos a guardar/actualizar:", dataToUpdate); // Para depuración

      let response;

      if (isEditing && data.id) {
        // Actualizar ítem existente
        response = await createClient()
          .from(categoriaActual.name)
          .update(dataToUpdate)
          .eq("id", data.id);

        if (response.error) throw response.error;

        toast.success(t.itemUpdated || "Item actualizado correctamente");

        if (pendingRedirectRef.current) {
          pendingRedirectRef.current = false;
          router.push(`/profile/${user.id}`);
          return;
        }

        if (onSuccess) onSuccess();
      } else {
        // Insertar nuevo ítem
        const newItem: NewItem = {
          ...dataToUpdate,
          user_id: user.id,
          fecha_agregacion: new Date().toISOString(),
          categoria: type,
          imagen_url: formData.imagen_url,
        };

        console.log("Insertando nuevo ítem:", newItem); // Para depuración

        response = await createClient()
          .from(categoriaActual.name)
          .insert([newItem])
          .select("id")
          .single();

        if (response.error) throw response.error;

        setLastSavedItemId(response.data?.id);
        toast.success(t.success || "Item creado correctamente");

        if (pendingRedirectRef.current) {
          pendingRedirectRef.current = false;
          router.push(`/profile/${user.id}`);
          return;
        }

        // Cerrar el formulario después de guardar exitosamente
        if (onDelete) {
          onDelete(formIndex);
        }

        if (onSuccess) onSuccess();
      }
    } catch (error) {
      console.error("Error al guardar los datos:", error);
      toast.error(t.error || "Error al guardar el ítem");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseFeedback = () => {
    setShowFeedbackModal(false);
    // Eliminar el formulario después de cerrar el modal
    if (onDelete) {
      onDelete(formIndex);
    }
  };

  const categoryTitle = categories.find(category => category.name === type)?.title[language] || "Articulo";

  const formattedType =
  categoryTitle.charAt(0).toUpperCase() + categoryTitle.slice(1, categoryTitle.length );

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="bg-muted/40 border-border p-4 border rounded space-y-3 text-sm mb-6"
      >
        <h2 className="text-xl font-semibold mb-2">
          {formattedType} {formIndex + 1}
        </h2>

        {entries.map(([key, value], index) => {
          // Ocultar campos específicos
          const hiddenFields = [
            "id",
            "user_id",
            "created_at",
            "categoria",
            "fecha_agregacion",
          ];
          if (hiddenFields.includes(key)) {
            return null;
          }

          const label = key
            .replace(/_/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
          const inputId = `input-${key}`;

          // Campos que no deben ser editables
          const readOnlyFields = ["id", "user_id"];
          const isReadOnly = isEditing && readOnlyFields.includes(key);

          //title
          if (index === 0) {
            return (
              <div key={key} className="w-full">
                <label
                  htmlFor={inputId}
                  className="block font-medium mb-1 text-muted-foreground"
                >
                  {label}
                </label>
                <input
                  id={inputId}
                  name={inputId}
                  type="text"
                  defaultValue={value ?? ""}
                  className={`w-full border rounded px-2 py-1 ${isReadOnly ? "bg-gray-100" : ""}`}
                  onChange={(e) =>
                    !isReadOnly &&
                    setFormData({ ...formData, [key]: e.target.value })
                  }
                  readOnly={isReadOnly}
                />
                {isReadOnly && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Este campo no se puede modificar
                  </p>
                )}
              </div>
            );
          }

          //description
          if (index === 1) {
            return (
              <div key={key} className="w-full">
                <label
                  htmlFor={inputId}
                  className="block font-medium mb-1 text-muted-foreground"
                >
                  {label}
                </label>
                <textarea
                  id={inputId}
                  name={inputId}
                  defaultValue={value ?? ""}
                  rows={2}
                  className={`w-full border rounded px-2 py-1 h-16 resize-none ${isReadOnly ? "bg-card" : ""}`}
                  onChange={(e) =>
                    !isReadOnly &&
                    setFormData({ ...formData, [key]: e.target.value })
                  }
                  readOnly={isReadOnly}
                />
                {isReadOnly && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Este campo no se puede modificar
                  </p>
                )}
              </div>
            );
          }

          //data armada en el scan, no mostrar últimos 3: imagen_url,__id(crypto.randomUUID(), __fileIndex
          if (
            index === entries.length - 3 ||
            index === entries.length - 2 ||
            index === entries.length - 1
          ) {
            return null;
          }

          return (
            <div key={key} className="w-full md:w-1/2 px-2 inline-block mb-3">
              <label
                htmlFor={inputId}
                className="block font-medium mb-1 text-muted-foreground"
              >
                {label}
              </label>
              <input
                id={inputId}
                name={inputId}
                type="text"
                defaultValue={value ?? ""}
                className={`w-full border rounded px-2 py-1 ${isReadOnly ? "bg-card" : ""}`}
                onChange={(e) =>
                  !isReadOnly &&
                  setFormData({ ...formData, [key]: e.target.value })
                }
                readOnly={isReadOnly}
              />
              {isReadOnly && (
                <p className="text-xs text-muted-foreground mt-1">
                  Este campo no se puede modificar
                </p>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap gap-2 pt-2">
          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={isSubmitting}
          >
            {t.save}
          </Button>

          <Button
            type="submit"
            variant="gradient"
            size="sm"
            disabled={isSubmitting}
            onClick={() => {
              pendingRedirectRef.current = true;
            }}
          >
            {t.saveAndGoToProfile}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => {
              onDelete?.(formIndex);
              toast.success(t.itemDeleted);
            }}
          >
            {t.discard}
          </Button>
        </div>
      </form>
      {/* Solo renderizar el modal si showFeedbackModal es true */}
      {showFeedbackModal && (
        <FeedbackModal
          isOpen={showFeedbackModal}
          onClose={handleCloseFeedback}
          userId={userId || ""}
        />
      )}
    </>
  );
}
