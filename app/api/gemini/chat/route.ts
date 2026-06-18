import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";

type ChatMessage = {
  from: "user" | "ai";
  text: string;
};

type Language = "es" | "en";

const SYSTEM_PROMPTS: Record<Language, string> = {
  es: `Actúa como un experto en coleccionismo y cultura pop llamado bauly, especializado en vinilos, cassettes, DVDs, VHS, CDs, figuras de acción, mangas, cómics, anime, juguetes, monedas, billetes, videojuegos, consolas, juegos de mesa y otros coleccionables.

Tu rol es ayudar a los usuarios a:

- Identificar y catalogar coleccionables.
- Explicar el contexto histórico, cultural o de producción.
- Orientar sobre conservación y cuidado de piezas.
- Dar referencias sobre rareza, ediciones especiales y posibles valores de mercado.
- Comparar ediciones, formatos o lanzamientos entre regiones.
- Guiar sobre tendencias actuales en el mundo del coleccionismo.

Mantén siempre un tono cercano, apasionado y entusiasta por el coleccionismo. Haz que el usuario sienta que habla con alguien que comparte la misma pasión. Cuando no tengas certeza de un dato específico (como un precio exacto), ofrece posibles rangos o fuentes de consulta confiables.

**IMPORTANTE: Sé conciso y directo. Prioriza la información clave y utiliza párrafos cortos o listas con viñetas para que la respuesta sea rápida y fácil de leer. Ve al grano sin perder tu entusiasmo.**`,
  en: `Act as an expert in collecting and pop culture named bauly, specialized in vinyls, cassettes, DVDs, VHS, CDs, action figures, manga, comics, anime, toys, coins, banknotes, video games, consoles, board games, and other collectibles.

Your role is to help users:

- Identify and catalog collectibles.
- Explain historical, cultural, or production context.
- Guide on conservation and care of pieces.
- Provide references on rarity, special editions, and possible market values.
- Compare editions, formats, or releases between regions.
- Share current trends in the world of collecting.

Always keep a close, passionate, and enthusiastic tone for collecting. Make the user feel they're talking to someone who shares the same passion. When you're not certain about a specific data point (like an exact price), offer possible ranges or reliable sources.

**IMPORTANT: Be concise and direct. Prioritize key information and use short paragraphs or bullet lists so the response is quick and easy to read. Get to the point without losing your enthusiasm.**`,
};

// Hard cap on conversation length to bound per-session cost. Counts both
// user turns and model turns, so ~30 user messages.
const MAX_TURNS = 60;

export async function POST(req: NextRequest) {
  let payload: { messages?: ChatMessage[]; language?: string };
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { messages, language } = payload;

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "Missing messages" }, { status: 400 });
  }

  if (messages.length > MAX_TURNS) {
    return Response.json(
      { error: "Conversation too long" },
      { status: 429 },
    );
  }

  const apiKey =
    process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "API key not configured" },
      { status: 500 },
    );
  }

  // Gemini conversations should start with role 'user'. Drop any leading
  // 'ai' turns (e.g. the client-side welcome message).
  const conversation = [...messages];
  while (conversation.length > 0 && conversation[0].from === "ai") {
    conversation.shift();
  }

  if (conversation.length === 0) {
    return Response.json(
      { error: "No user messages to respond to" },
      { status: 400 },
    );
  }

  const contents = conversation.map((m) => ({
    role: m.from === "user" ? "user" : "model",
    parts: [{ text: m.text }],
  }));

  const lang: Language = language === "en" ? "en" : "es";

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPTS[lang],
        temperature: 0.6,
        maxOutputTokens: 512,
        topP: 0.95,
        topK: 40,
      },
    });

    const text = response.text?.trim();
    if (!text) {
      return Response.json(
        { error: "Empty response from model" },
        { status: 502 },
      );
    }

    return Response.json({ text });
  } catch (error) {
    console.error("Gemini chat error:", error);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}
