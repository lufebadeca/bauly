import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Countdown } from "@/components/auctions/Countdown";
import { BidForm } from "@/components/auctions/BidForm";
import { Card, CardContent } from "@/components/ui/card";

function resolveImage(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/collection-pics/${path}`;
}

export default async function AuctionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auctionId = Number(id);

  if (!Number.isInteger(auctionId)) notFound();

  const supabase = await createClient();

  const { data: auction } = await supabase
    .from("subastas")
    .select(
      "id, item_id, user_id, categoria, titulo, descripcion, imagen_url, auction_start_date, auction_end_date, starting_price, current_bid, bidder_id, estado, deleted_at",
    )
    .eq("id", auctionId)
    .single();

  if (!auction || auction.deleted_at) notFound();

  const { data: bids } = await supabase
    .from("bids")
    .select("id, bidder_id, bid_amount, bid_time")
    .eq("auction_id", auctionId)
    .order("bid_amount", { ascending: false })
    .limit(10);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const imgSrc = resolveImage(auction.imagen_url);
  const currentBid =
    auction.current_bid !== null ? Number(auction.current_bid) : null;
  const startingPrice = Number(auction.starting_price);
  const minBid = Math.max(currentBid ?? 0, startingPrice);
  const now = new Date();
  const ended = new Date(auction.auction_end_date) <= now;
  const isOwner = user?.id === auction.user_id;
  const canBid = !!user && !isOwner && !ended && auction.estado === "activa";

  const disabledReason = !user
    ? "Inicia sesión para pujar."
    : isOwner
      ? "No puedes pujar en tu propia subasta."
      : ended
        ? "Esta subasta ya finalizó."
        : auction.estado !== "activa"
          ? "Esta subasta no está activa."
          : undefined;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <Link
        href="/auctions"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Todas las subastas
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-6">
        {/* Foto */}
        <div>
          <div className="relative aspect-square bg-muted rounded-lg overflow-hidden border border-border">
            {!ended && auction.estado === "activa" && (
              <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 bg-bauly-vinyl/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-bauly-red animate-pulse" />
                LIVE NOW
              </div>
            )}
            {imgSrc ? (
              <Image
                src={imgSrc}
                alt={auction.titulo ?? "Subasta"}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                Sin imagen
              </div>
            )}
          </div>
        </div>

        {/* Info + bid */}
        <div>
          <div className="text-label text-primary">
            LOT #{auction.id} · {auction.categoria?.toUpperCase()}
          </div>
          <h1 className="text-h1 mt-2">{auction.titulo ?? "Sin título"}</h1>
          {auction.descripcion && (
            <p className="mt-4 text-muted-foreground leading-relaxed">
              {auction.descripcion}
            </p>
          )}

          <div className="grid grid-cols-2 gap-6 mt-8">
            <div>
              <div className="text-label text-muted-foreground">
                Oferta actual
              </div>
              <div className="font-display text-3xl font-bold text-foreground mt-1">
                ${(currentBid ?? startingPrice).toLocaleString()}
              </div>
              {currentBid === null && (
                <div className="text-xs text-muted-foreground mt-1">
                  Precio inicial
                </div>
              )}
            </div>
            <div>
              <div className="text-label text-muted-foreground">
                Tiempo restante
              </div>
              <div className="font-display text-3xl font-bold text-primary mt-1 tabular-nums">
                <Countdown endDate={auction.auction_end_date} />
              </div>
            </div>
          </div>

          <div className="mt-8">
            <BidForm
              auctionId={auction.id}
              minBid={minBid}
              disabled={!canBid}
              disabledReason={disabledReason}
            />
          </div>

          {/* Lista de bids */}
          {bids && bids.length > 0 && (
            <Card className="mt-8">
              <CardContent className="p-0">
                <div className="px-6 py-3 border-b border-border">
                  <div className="text-label text-muted-foreground">
                    Historial de ofertas
                  </div>
                </div>
                <div className="divide-y divide-border max-h-72 overflow-y-auto">
                  {bids.map((bid) => (
                    <div
                      key={bid.id}
                      className="px-6 py-3 flex items-center justify-between"
                    >
                      <div className="text-sm">
                        <span className="text-muted-foreground">Bidder </span>
                        <span className="font-mono">
                          {bid.bidder_id.substring(0, 8)}…
                        </span>
                      </div>
                      <div className="font-display font-semibold tabular-nums">
                        ${Number(bid.bid_amount).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
