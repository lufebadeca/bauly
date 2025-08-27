// 📁 schemas/vinyls.ts
import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const vinylsSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  sello_discografico: z.string(),
  año_de_lanzamiento: z.string(),
  autor: z.string(),
  estado: estadoEnum,
  comentario: z.string(),
  formato: z.string(),
  genero: z.string(),
  pais_de_origen: z.string(),
  precio_estimado: z.string(),
  historia: z.string().optional(),
  fecha_agregacion: z.string().datetime(),
  imagen_url: z.string().url().optional(),
  categoria: z.literal("vinyls"),
});

export type Vinyl = z.infer<typeof vinylsSchema>;

export const vinylFieldLabels: Record<keyof Vinyl, { es: string; en: string }> =
  {
    titulo: { es: "Título", en: "Title" },
    descripcion: { es: "Descripción", en: "Description" },
    sello_discografico: { es: "Sello discográfico", en: "Label" },
    año_de_lanzamiento: { es: "Año de lanzamiento", en: "Release year" },
    autor: { es: "Autor", en: "Author" },
    estado: { es: "Estado del disco", en: "Condition" },
    comentario: { es: "Comentario", en: "Comment" },
    formato: { es: "Formato", en: "Format" },
    genero: { es: "Género", en: "Genre" },
    pais_de_origen: { es: "País de origen", en: "Country of origin" },
    precio_estimado: { es: "Precio estimado", en: "Estimated price" },
    historia: { es: "Historia", en: "Story" },
    fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
    imagen_url: { es: "URL de imagen", en: "Image URL" },
    categoria: { es: "Categoría", en: "Category" },
  };
