import { z } from "zod";
import { estadoEnum } from "./shared/enums";

/* 3. En el renderizado (por ejemplo en un <select>)
const idioma = "es"; // o "en"
const opciones = estadoEnum.options.map(valor => ({
  value: valor,
  label: estadoEnumLabels[valor][idioma]
}));*/

const baseFields = {
  titulo: z.string(),
  descripcion: z.string(),
  estado: estadoEnum.optional(),
  //.describe("describe the condition of the collectible"),
  precio_estimado: z.string().optional(),
  historia: z.string().optional(),
  imagen_url: z.string().url().optional(),
  fecha_agregacion: z.string().datetime().optional(),
  categoria: z.string(),
};

// Cada categoría tiene su schema específico
export const collectibleSchemas = {
  books: z.object({
    ...baseFields,
    autor: z.string(),
    editorial: z.string(),
    idioma: z.string(),
    formato: z.string(),
    genero: z.string(),
    paginas_aproximadas: z.string(),
    coleccion: z.string(),
  }),
  mangas: z.object({
    ...baseFields,
    autor: z.string(),
    editorial: z.string(),
    idioma: z.string(),
    formato: z.string(),
    genero: z.string(),
    franquicia: z.string(),
    coleccion: z.string(),
    pais_de_origen: z.string(),
  }),
  vinyls: z.object({
    ...baseFields,
    sello_discografico: z.string(),
    año_de_lanzamiento: z.string(),
    autor: z.string(),
    estado_del_disco: estadoEnum,
    comentario: z.string(),
    formato: z.string(),
    genero: z.string(),
    pais_de_origen: z.string(),
  }),
  cards: z.object({
    ...baseFields,
    cantidad: z.string(),
    franquicia: z.string(),
    tipo: z.string(),
    hp: z.string(),
    rareza: z.string(),
    coleccion: z.string(),
  }),
  other_collectibles: z.object({
    ...baseFields,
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
  }),
  // Futuro: categoría para Hot Wheels
  carros_coleccionables: z.object({
    ...baseFields,
    marca: z.string(),
    modelo: z.string(),
    año: z.string(),
    escala: z.string(),
    franquicia: z.string(),
    velocidad: z.number().min(1).max(10),
    aceleracion: z.number().min(1).max(10),
    maniobrabilidad: z.number().min(1).max(10),
    rareza: z.string(),
  }),
};

export type CategoryKey = keyof typeof collectibleSchemas;
