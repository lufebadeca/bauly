// 📁 schemas/other-collectibles.ts
import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const otherCollectiblesSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  estado: estadoEnum.optional(),
  //.describe("describe the condition of the collectible"),
  precio_estimado: z.string().optional(),
  historia: z.string().optional(),
  imagen_url: z.string().url().optional(),
  fecha_agregacion: z.string().datetime().optional(),
  categoria: z.literal("other-collectibles"),
  tipo_de_articulo: z.string(),
  material: z.string(),
  dimensiones: z.string(),
  marca: z.string(),
  modelo: z.string(),
  año_de_fabricacion: z.string(),
  franquicia: z.string(),
  pais_de_origen: z.string(),
  coleccion: z.string(),
  observaciones_adicionales: z.string(),
});

export type OtherCollectible = z.infer<typeof otherCollectiblesSchema>;

export const otherCollectibleFieldLabels: Record<
  keyof OtherCollectible,
  { es: string; en: string }
> = {
  titulo: { es: "Título", en: "Title" },
  descripcion: { es: "Descripción", en: "Description" },
  estado: { es: "Estado", en: "Condition" },
  precio_estimado: { es: "Precio estimado", en: "Estimated price" },
  historia: { es: "Historia", en: "Story" },
  fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
  imagen_url: { es: "URL de imagen", en: "Image URL" },
  categoria: { es: "Categoría", en: "Category" },
  tipo_de_articulo: { es: "Tipo de artículo", en: "Type of article" },
  material: { es: "Material", en: "Material" },
  dimensiones: { es: "Dimensiones", en: "Dimensions" },
  marca: { es: "Marca", en: "Brand" },
  modelo: { es: "Modelo", en: "Model" },
  año_de_fabricacion: { es: "Año de fabricación", en: "Year of manufacture" },
  franquicia: { es: "Franquicia", en: "Franchise" },
  pais_de_origen: { es: "País de origen", en: "Country of origin" },
  coleccion: { es: "Colección", en: "Collection" },
  observaciones_adicionales: {
    es: "Observaciones adicionales",
    en: "Additional observations",
  },
};
