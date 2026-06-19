import { NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { categories } from "@/utils/categories/categories";

const VALID_CATEGORIES = new Set(categories.map((c) => c.name));

// GET /api/auctions — lista de subastas activas (estado='activa', no eliminadas,
// que no hayan expirado). Ordenadas por las que cierran primero.
export async function GET() {
  const supabase = await createClient();

  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from("subastas")
    .select(
      "id, item_id, user_id, categoria, titulo, descripcion, imagen_url, auction_start_date, auction_end_date, starting_price, current_bid, bidder_id, estado, created_at",
    )
    .eq("estado", "activa")
    .is("deleted_at", null)
    .gt("auction_end_date", nowIso)
    .order("auction_end_date", { ascending: true })
    .limit(50);

  if (error) {
    console.error("Error listing auctions:", error);
    return Response.json(
      { error: "Failed to load auctions" },
      { status: 500 },
    );
  }

  return Response.json({ auctions: data ?? [] });
}

// POST /api/auctions — crear nueva subasta a partir de un item del usuario.
export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: {
    item_id?: string;
    categoria?: string;
    starting_price?: number;
    end_date?: string;
  };

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { item_id, categoria, starting_price, end_date } = body;

  if (!item_id || !categoria || !starting_price || !end_date) {
    return Response.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  if (!VALID_CATEGORIES.has(categoria)) {
    return Response.json({ error: "Invalid category" }, { status: 400 });
  }

  if (starting_price <= 0) {
    return Response.json(
      { error: "Starting price must be positive" },
      { status: 400 },
    );
  }

  const endDate = new Date(end_date);
  if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
    return Response.json(
      { error: "End date must be in the future" },
      { status: 400 },
    );
  }

  // Validar que el item existe, pertenece al usuario y no está eliminado.
  const { data: item, error: itemErr } = await supabase
    .from(categoria)
    .select("titulo, descripcion, imagen_url, user_id, deleted_at")
    .eq("id", item_id)
    .single();

  if (itemErr || !item) {
    return Response.json({ error: "Item not found" }, { status: 404 });
  }

  if (item.user_id !== user.id) {
    return Response.json(
      { error: "You can only auction your own items" },
      { status: 403 },
    );
  }

  if (item.deleted_at) {
    return Response.json(
      { error: "Cannot auction a deleted item" },
      { status: 400 },
    );
  }

  // Verificar que no haya otra subasta activa para el mismo item
  const { data: existing } = await supabase
    .from("subastas")
    .select("id")
    .eq("item_id", item_id)
    .eq("estado", "activa")
    .is("deleted_at", null)
    .maybeSingle();

  if (existing) {
    return Response.json(
      { error: "This item is already in an active auction" },
      { status: 409 },
    );
  }

  // Insertar subasta con denormalización del item
  const { data: created, error: insertErr } = await supabase
    .from("subastas")
    .insert({
      item_id,
      user_id: user.id,
      categoria,
      titulo: item.titulo,
      descripcion: item.descripcion,
      imagen_url: item.imagen_url,
      auction_start_date: new Date().toISOString(),
      auction_end_date: endDate.toISOString(),
      starting_price,
      estado: "activa",
    })
    .select("id")
    .single();

  if (insertErr || !created) {
    console.error("Error creating auction:", insertErr);
    return Response.json(
      { error: "Failed to create auction" },
      { status: 500 },
    );
  }

  return Response.json({ id: created.id }, { status: 201 });
}
