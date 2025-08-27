// 📁 schemas/books.ts
import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const booksSchema = z.object({
  titulo: z.string(),
  descripcion: z.string(),
  autor: z.string(),
  editorial: z.string(),
  idioma: z.string(),
  formato: z.string(),
  genero: z.string(),
  paginas_aproximadas: z.string(),
  estado: estadoEnum,
  coleccion: z.string(),
  precio_estimado: z.string(),
  historia: z.string().optional(),
  fecha_agregacion: z.string().datetime(),
  imagen_url: z.string().url().optional(),
  categoria: z.literal("books"),
});

export type Book = z.infer<typeof booksSchema>;

export const bookFieldLabels: Record<keyof Book, { es: string; en: string }> = {
  titulo: { es: "Título", en: "Title" },
  descripcion: { es: "Descripción", en: "Description" },
  autor: { es: "Autor", en: "Author" },
  editorial: { es: "Editorial", en: "Publisher" },
  idioma: { es: "Idioma", en: "Language" },
  formato: { es: "Formato", en: "Format" },
  genero: { es: "Género", en: "Genre" },
  paginas_aproximadas: { es: "Páginas aproximadas", en: "Approx. pages" },
  estado: { es: "Estado", en: "Condition" },
  coleccion: { es: "Colección", en: "Collection" },
  precio_estimado: { es: "Precio estimado", en: "Estimated price" },
  historia: { es: "Historia", en: "Story" },
  fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
  imagen_url: { es: "URL de imagen", en: "Image URL" },
  categoria: { es: "Categoría", en: "Category" },
};
