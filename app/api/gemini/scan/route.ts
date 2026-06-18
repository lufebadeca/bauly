import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";
import { NextRequest } from "next/server";
import { categories } from "@/utils/categories/categories";
import { generatePrompt } from "@/utils/prompt-generator";

const SCAN_SYSTEM_INSTRUCTION = `
ROL: Eres un autómata de extracción de datos para un catálogo.
FUNCIÓN: Tu única salida debe ser un objeto JSON válido y completo.
REGLAS ESTRICTAS:
1. Los valores de los campos no deben superar 150 caracteres como máximo.
2. NO generes NADA de texto, explicaciones, markdown (como \`\`\`json), o comentarios.
3. Los valores de los campos deben ser extremadamente concisos y directos, extraídos de la imagen.
4. NUNCA uses saltos de línea (\n) dentro de los valores string.
`;

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return Response.json({ error: "Invalid form data" }, { status: 400 });
  }

  const files = formData.getAll("files") as File[];
  const categoryName = formData.get("categoryName") as string | null;
  const language = (formData.get("language") as string | null) ?? "es";

  if (files.length === 0) {
    return Response.json({ error: "No files provided" }, { status: 400 });
  }

  if (!categoryName) {
    return Response.json({ error: "Missing categoryName" }, { status: 400 });
  }

  const opcion = categories.find((c) => c.name === categoryName);
  if (!opcion) {
    return Response.json({ error: "Category not found" }, { status: 400 });
  }

  const apiKey =
    process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "API key not configured" },
      { status: 500 },
    );
  }

  const lang: "es" | "en" = language === "en" ? "en" : "es";

  try {
    const ai = new GoogleGenAI({ apiKey });

    const uploadedImages = await Promise.all(
      files.map((file) => ai.files.upload({ file })),
    );

    const parts = uploadedImages.map((image) =>
      createPartFromUri(image.uri ?? "", image.mimeType ?? ""),
    );

    const geminiPrompt = generatePrompt(opcion, lang);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [createUserContent([geminiPrompt, ...parts])],
      config: {
        systemInstruction: SCAN_SYSTEM_INSTRUCTION,
        temperature: 0.3,
      },
    });

    const cleanedText = response.text?.replace(/^```json\s*|\s*```$/g, "");
    if (!cleanedText) {
      return Response.json(
        { error: "Empty response from model" },
        { status: 502 },
      );
    }

    let jsonResp: any;
    try {
      jsonResp = JSON.parse(cleanedText);
    } catch {
      return Response.json(
        { error: "Invalid JSON from model" },
        { status: 502 },
      );
    }

    // Reorder fields to match the category definition order
    const fieldsOrder = lang === "en" ? opcion.campos.en : opcion.campos.es;
    const reorderObject = (obj: any) => {
      const ordered: Record<string, any> = {};
      fieldsOrder.forEach((f: string) => {
        ordered[f] = obj?.[f] ?? null;
      });
      Object.keys(obj || {}).forEach((k) => {
        if (!(k in ordered)) {
          ordered[k] = obj[k];
        }
      });
      return ordered;
    };

    const data = Array.isArray(jsonResp)
      ? jsonResp.map(reorderObject)
      : reorderObject(jsonResp);

    return Response.json({ data });
  } catch (error) {
    console.error("Gemini scan error:", error);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}
