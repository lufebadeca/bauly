"use client";

import Link from "next/link";
import Image from "next/image";
import { Countdown } from "./Countdown";

interface AuctionCardProps {
  id: number;
  titulo: string | null;
  imagen_url: string | null;
  categoria: string | null;
  starting_price: number;
  current_bid: number | null;
  auction_end_date: string;
}

function resolveImage(path: string | null, categoria: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  // imagen_url ya viene con el prefijo de categoría desde el upload original
  return `${base}/storage/v1/object/public/collection-pics/${path}`;
}

export function AuctionCard({
  id,
  titulo,
  imagen_url,
  categoria,
  starting_price,
  current_bid,
  auction_end_date,
}: AuctionCardProps) {
  const imgSrc = resolveImage(imagen_url, categoria);
  const price = current_bid ?? starting_price;

  return (
    <Link
      href={`/auctions/${id}`}
      className="group block"
    >
      <div className="relative aspect-square bg-muted rounded-lg overflow-hidden border border-border transition-all duration-300 group-hover:shadow-halo group-hover:border-primary">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={titulo ?? "Subasta"}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            Sin imagen
          </div>
        )}
        <div className="absolute bottom-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded font-display font-semibold text-sm tabular-nums">
          <Countdown endDate={auction_end_date} compact />
        </div>
      </div>
      <div className="mt-3">
        <div className="text-label text-muted-foreground">
          LOT #{id}
        </div>
        <h3 className="font-display font-semibold text-foreground line-clamp-1 mt-1">
          {titulo ?? "Sin título"}
        </h3>
        <div className="mt-1 font-display text-lg font-bold text-foreground">
          ${price.toLocaleString()}
        </div>
      </div>
    </Link>
  );
}
