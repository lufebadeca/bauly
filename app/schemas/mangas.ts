// 📁 schemas/mangas.ts
import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const mangasSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  autor: z.string(),
  editorial: z.string(),
  idioma: z.string(),
  estado: estadoEnum,
  formato: z.string(),
  genero: z.string(),
  franquicia: z.string(),
  coleccion: z.string(),
  pais_de_origen: z.string(),
  precio_estimado: z.string(),
  historia: z.string().optional(),
  fecha_agregacion: z.string().datetime(),
  imagen_url: z.string().url().optional(),
  categoria: z.literal("mangas"),
});

export type Manga = z.infer<typeof mangasSchema>;

export const mangaFieldLabels: Record<keyof Manga, { es: string; en: string }> =
  {
    titulo: { es: "Título", en: "Title" },
    descripcion: { es: "Descripción", en: "Description" },
    autor: { es: "Autor", en: "Author" },
    editorial: { es: "Editorial", en: "Publisher" },
    idioma: { es: "Idioma", en: "Language" },
    estado: { es: "Estado", en: "Condition" },
    formato: { es: "Formato", en: "Format" },
    genero: { es: "Género", en: "Genre" },
    franquicia: { es: "Franquicia", en: "Franchise" },
    pais_de_origen: { es: "País de origen", en: "Country of origin" },
    coleccion: { es: "Colección", en: "Collection" },
    precio_estimado: { es: "Precio estimado", en: "Estimated price" },
    historia: { es: "Historia", en: "Story" },
    fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
    imagen_url: { es: "URL de imagen", en: "Image URL" },
    categoria: { es: "Categoría", en: "Category" },
  };
