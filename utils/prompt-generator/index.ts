import { Category } from "../../types/types";

export function generatePrompt(category: Category, language: string) {
  const geminiPrompt =
    language === "en"
      ? `Analyze this image of a collectible item of the category: ${category.clase.en}. Estimate its price in COP. Return a JSON with as much information as possible, using both the visual data and your general knowledge of the album if you recognize it.
If a field does not appear explicitly in the image, you can reasonably infer it.
Avoid leaving fields as null if you can deduce something reliable. If it is not possible to deduce it in any way, use null.
Return only the JSON as the result. Make sure that “estimated_price” is a number in COP (without quotes).

Translated with DeepL.com (free version)`
      : `Analiza esta imagen de un artículo coleccionable de categoría ${category.clase.es} y devuelve un JSON con la mayor cantidad de información posible, usando tanto los datos visuales como tu conocimiento general del álbum si lo reconoces.
Si algún campo no aparece explícitamente en la imagen, puedes inferirlo razonablemente.
Evita dejar campos como null si puedes deducir algo confiable. Si no es posible deducirlo de ningún modo, usa null.
Devuelve únicamente el JSON como resultado. Asegúrate de que "precio_estimado" sea un número en COP (sin comillas).`;
  return geminiPrompt;
}

import { Type } from "@google/genai"; // asegúrate que esté importado

export function buildResponseSchema(category: Category, language: string) {
  const fields = language === "en" ? category.campos.en : category.campos.es;

  const properties: Record<string, any> = {};

  fields.forEach((field) => {
    // Reglas especiales:
    if (field === "precio_estimado" || field === "estimated_price") {
      properties[field] = {
        type: Type.NUMBER,
        nullable: true,
        maxLength: 12,
      };
    } else if (field === "descripcion" || field === "description") {
      properties[field] = {
        type: Type.STRING,
        nullable: true,
        maxLength: 250,
      };
    } else {
      properties[field] = {
        type: Type.STRING,
        nullable: true,
        maxLength: 100,
      };
    }
  });

  return {
    type: Type.OBJECT,
    properties,
  };
}
