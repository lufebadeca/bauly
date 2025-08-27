import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const cardsSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  cantidad: z.string(),
  franquicia: z.string(),
  tipo: z.string(),
  hp: z.string(),
  rareza: z.string(),
  estado: estadoEnum,
  precio_estimado: z.string(),
  historia: z.string().optional(),
  fecha_agregacion: z.string().datetime(),
  imagen_url: z.string().url().optional(),
  categoria: z.literal("cards"),
});

export type Card = z.infer<typeof cardsSchema>;

export const cardFieldLabels: Record<keyof Card, { es: string; en: string }> = {
  titulo: { es: "Título", en: "Title" },
  descripcion: { es: "Descripción", en: "Description" },
  cantidad: { es: "Cantidad", en: "Quantity" },
  franquicia: { es: "Franquicia", en: "Franchise" },
  tipo: { es: "Tipo", en: "Type" },
  hp: { es: "HP", en: "HP" },
  rareza: { es: "Rareza", en: "Rarity" },
  estado: { es: "Estado", en: "Condition" },
  precio_estimado: { es: "Precio estimado", en: "Estimated price" },
  historia: { es: "Historia", en: "Story" },
  fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
  imagen_url: { es: "URL de imagen", en: "Image URL" },
  categoria: { es: "Categoría", en: "Category" },
};
