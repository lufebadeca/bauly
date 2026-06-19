import { NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

// GET /api/auctions/[id] — detalle de una subasta + sus bids (últimos 50).
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const auctionId = Number(id);

  if (!Number.isInteger(auctionId)) {
    return Response.json({ error: "Invalid auction id" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: auction, error: auctionErr } = await supabase
    .from("subastas")
    .select(
      "id, item_id, user_id, categoria, titulo, descripcion, imagen_url, auction_start_date, auction_end_date, starting_price, current_bid, bidder_id, estado, created_at, deleted_at",
    )
    .eq("id", auctionId)
    .single();

  if (auctionErr || !auction) {
    return Response.json({ error: "Auction not found" }, { status: 404 });
  }

  if (auction.deleted_at) {
    return Response.json({ error: "Auction not found" }, { status: 404 });
  }

  const { data: bids } = await supabase
    .from("bids")
    .select("id, bidder_id, bid_amount, bid_time")
    .eq("auction_id", auctionId)
    .order("bid_amount", { ascending: false })
    .limit(50);

  return Response.json({ auction, bids: bids ?? [] });
}
