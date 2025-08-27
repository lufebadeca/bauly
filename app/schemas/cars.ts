// 📁 schemas/carrosColeccionables.ts
import { z } from "zod";
import { estadoEnum } from "./shared/enums";

export const escalaEnum = z.enum([
  "1:30",
  "1:36",
  "1:43",
  "1:50",
  "1:64",
  "1:72",
  "Otro",
]);

export const marcaVehiculoEnum = z.enum([
  "Toyota",
  "Nissan",
  "Mitsubishi",
  "Mazda",
  "Honda",
  "Ford",
  "Chevrolet",
  "BMW",
  "Porche",
  "Mercedes-Benz",
  "Porsche",
  "Volkswagen",
  "Ferrari",
  "Lamborghini",
  "Maserati",
  "Cupra",
  "Triumph",
  "Cadillac",
  "Tesla",
  "General Motors",
  "Dodge",
  "Jeep",
  "Land Rover",
  "McLaren",
  "Other",
]);

export const fabricanteReplicaEnum = z.enum([
  "Hot Wheels",
  "Matchbox",
  "Jiaye",
  "Maisto",
  "Tomica",
  "Other",
]);

export const serieColeccionEnum = z.enum([
  "Silver Series",
  "Silver Series II",
  "Treasure Hunt",
  "Formula 1",
  "Premium",
  "Other",
]);

export const hwLabelEnum = z.enum([
  "HW Screentime",
  "HW J-Imports",
  "HW Factory Fresh",
  "HW Track Aces",
  "HW Art Cars",
  "HW EV",
  "HW Race Dirt",
  "HW '70s VS '90s",
  "HW Metro",
  "HW Modified",
  "HW Then and Now",
  "HW Hot Trucks",
  "HW Celebration Races",
  "Other",
]);

export const clasificacionSubjetivaEnum = z.enum([
  "Deportivo",
  "F1",
  "Gama Alta",
  "Drifter",
  "Clásico",
  "Otro",
]);

export const clasificacionSubjetivaLabels = {
  Deportivo: { es: "Deportivo", en: "Sports" },
  F1: { es: "Fórmula 1", en: "Formula 1" },
  "Gama Alta": { es: "Gama Alta", en: "High-End" },
  Drifter: { es: "Drifter", en: "Drifter" },
  Clásico: { es: "Clásico", en: "Classic" },
  Otro: { es: "Otro", en: "Other" },
};

export const carrosColeccionablesSchema = z.object({
  //titulo: z.string(),
  //descripcion: z.string(),
  marca: marcaVehiculoEnum,
  modelo: z.string(),
  toy_number: z.string().describe("Código del modelo, formato sugerido: HYW18"),
  col_number: z.string().describe("Número de colección, formato sugerido: 001"),
  serie_number: z.string().describe("Número de serie, formato sugerido: 2/5"),
  año: z.string(),
  escala: escalaEnum,
  fabricante: fabricanteReplicaEnum,
  serie_coleccion: serieColeccionEnum.optional(),
  hw_label: hwLabelEnum.optional(),
  clasificacion_subjetiva: clasificacionSubjetivaEnum.optional(),
  velocidad: z.number().min(1).max(10),
  aceleracion: z.number().min(1).max(10),
  maniobrabilidad: z.number().min(1).max(10),
  rareza: z.string().optional(),
  estado: estadoEnum,
  precio_estimado: z.string().optional(),
  historia: z.string().optional(),
  imagen_url: z.string().url().optional(),
  fecha_agregacion: z.string().datetime(),
  categoria: z.literal("carros_coleccionables"),
});

export type Carro = z.infer<typeof carrosColeccionablesSchema>;

export const carroFieldLabels: Record<keyof Carro, { es: string; en: string }> =
  {
    modelo: { es: "Modelo", en: "Model" },
    marca: { es: "Marca del vehículo", en: "Vehicle brand" },
    //titulo: { es: "Título", en: "Title" },
    //descripcion: { es: "Descripción", en: "Description" },
    toy_number: { es: "Número del juguete", en: "Toy number" },
    col_number: { es: "Número de colección", en: "Collection number" },
    serie_number: { es: "Número de serie", en: "Series number" },
    año: { es: "Año", en: "Year" },
    escala: { es: "Escala", en: "Scale" },
    fabricante: { es: "Fabricante de réplica", en: "Replica manufacturer" },
    serie_coleccion: { es: "Serie de colección", en: "Collection series" },
    hw_label: { es: "Etiqueta HW", en: "HW label" },
    clasificacion_subjetiva: {
      es: "Clasificación subjetiva",
      en: "Subjective classification",
    },
    velocidad: { es: "Velocidad", en: "Speed" },
    aceleracion: { es: "Aceleración", en: "Acceleration" },
    maniobrabilidad: { es: "Maniobrabilidad", en: "Handling" },
    rareza: { es: "Rareza", en: "Rarity" },
    estado: { es: "Estado", en: "Condition" },
    precio_estimado: { es: "Precio estimado", en: "Estimated price" },
    historia: { es: "Historia", en: "Story" },
    imagen_url: { es: "URL de imagen", en: "Image URL" },
    fecha_agregacion: { es: "Fecha de agregado", en: "Date added" },
    categoria: { es: "Categoría", en: "Category" },
  };
