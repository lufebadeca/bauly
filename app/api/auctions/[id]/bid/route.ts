import { NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

// POST /api/auctions/[id]/bid — pujar en una subasta.
// Body: { amount: number }
//
// Validaciones server-side (defensa-en-profundidad sobre los triggers DB):
//   - usuario autenticado
//   - subasta activa, no eliminada, no vencida
//   - bidder no es el dueño
//   - amount > max(starting_price, current_bid)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const auctionId = Number(id);

  if (!Number.isInteger(auctionId)) {
    return Response.json({ error: "Invalid auction id" }, { status: 400 });
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  let amount: number | undefined;
  try {
    const body = await req.json();
    amount = Number(body?.amount);
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!amount || amount <= 0 || !Number.isFinite(amount)) {
    return Response.json({ error: "Invalid bid amount" }, { status: 400 });
  }

  const { data: auction, error: auctionErr } = await supabase
    .from("subastas")
    .select(
      "user_id, starting_price, current_bid, auction_end_date, estado, deleted_at",
    )
    .eq("id", auctionId)
    .single();

  if (auctionErr || !auction) {
    return Response.json({ error: "Auction not found" }, { status: 404 });
  }

  if (auction.deleted_at || auction.estado !== "activa") {
    return Response.json({ error: "Auction not active" }, { status: 400 });
  }

  if (new Date(auction.auction_end_date) <= new Date()) {
    return Response.json({ error: "Auction has ended" }, { status: 400 });
  }

  if (auction.user_id === user.id) {
    return Response.json(
      { error: "You cannot bid on your own auction" },
      { status: 400 },
    );
  }

  const minBid = Math.max(
    Number(auction.starting_price) || 0,
    Number(auction.current_bid) || 0,
  );

  if (amount <= minBid) {
    return Response.json(
      {
        error: `Bid must be greater than ${minBid}`,
        minBid,
      },
      { status: 400 },
    );
  }

  const { error: insertErr } = await supabase.from("bids").insert({
    auction_id: auctionId,
    bidder_id: user.id,
    bid_amount: amount,
  });

  if (insertErr) {
    console.error("Error placing bid:", insertErr);
    return Response.json({ error: "Failed to place bid" }, { status: 500 });
  }

  // Trigger DB ya sincronizó subastas.current_bid + bidder_id
  return Response.json({ ok: true, amount });
}
