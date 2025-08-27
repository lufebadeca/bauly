// 📁 shared/enums.ts
import { z } from "zod";

export const estadoEnum = z.enum([
  "Mint",
  "Very Good Plus",
  "Very Good",
  "Good Plus",
  "Good",
  "Fair",
  "Poor",
]);

export type EstadoEnum = z.infer<typeof estadoEnum>;

export const estadoLabels: Record<EstadoEnum, { es: string; en: string }> = {
  Mint: { es: "Como nuevo", en: "Mint" },
  "Very Good Plus": { es: "Muy bueno +", en: "Very Good Plus" },
  "Very Good": { es: "Muy bueno", en: "Very Good" },
  "Good Plus": { es: "Bueno +", en: "Good Plus" },
  Good: { es: "Bueno", en: "Good" },
  Fair: { es: "Regular", en: "Fair" },
  Poor: { es: "Malo", en: "Poor" },
};
