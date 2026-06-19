import { createClient } from "@/utils/supabase/server";
import { AuctionCard } from "@/components/auctions/AuctionCard";
import { CreateAuctionForm } from "@/components/auctions/CreateAuctionForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AuctionRow {
  id: number;
  item_id: string;
  user_id: string;
  categoria: string | null;
  titulo: string | null;
  descripcion: string | null;
  imagen_url: string | null;
  auction_start_date: string;
  auction_end_date: string;
  starting_price: number;
  current_bid: number | null;
  bidder_id: string | null;
  estado: string;
  created_at: string;
}

async function fetchActiveAuctions(): Promise<AuctionRow[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const { data } = await supabase
    .from("subastas")
    .select(
      "id, item_id, user_id, categoria, titulo, descripcion, imagen_url, auction_start_date, auction_end_date, starting_price, current_bid, bidder_id, estado, created_at",
    )
    .eq("estado", "activa")
    .is("deleted_at", null)
    .gt("auction_end_date", nowIso)
    .order("auction_end_date", { ascending: true })
    .limit(50);

  return data ?? [];
}

export default async function AuctionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const auctions = await fetchActiveAuctions();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <header className="mb-10">
        <div className="text-label text-primary">Subastas</div>
        <h1 className="text-h1 mt-2">Acabando pronto</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Tesoros con tiempo limitado. Puja, gana, lleva la pieza a tu colección.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        {/* Grid de subastas */}
        <section>
          {auctions.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  No hay subastas activas en este momento.
                </p>
                {user && (
                  <p className="text-sm text-muted-foreground mt-2">
                    ¿Tienes una pieza única? Empieza la primera subasta desde el panel a la derecha.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {auctions.map((auction) => (
                <AuctionCard
                  key={auction.id}
                  id={auction.id}
                  titulo={auction.titulo}
                  imagen_url={auction.imagen_url}
                  categoria={auction.categoria}
                  starting_price={Number(auction.starting_price)}
                  current_bid={
                    auction.current_bid !== null ? Number(auction.current_bid) : null
                  }
                  auction_end_date={auction.auction_end_date}
                />
              ))}
            </div>
          )}
        </section>

        {/* Sidebar: subastar tu colección */}
        <aside>
          <Card className="sticky top-24">
            <CardHeader>
              <div className="text-label text-primary">Vende tu rareza</div>
              <CardTitle>Subasta tu colección</CardTitle>
            </CardHeader>
            <CardContent>
              {user ? (
                <CreateAuctionForm userId={user.id} />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Necesitas estar autenticado para crear una subasta.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
