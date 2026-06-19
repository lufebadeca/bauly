"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { categories } from "@/utils/categories/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface OwnedItem {
  id: string;
  titulo: string | null;
  categoria: string;
}

interface CreateAuctionFormProps {
  userId: string;
}

const DURATION_PRESETS: { label: string; hours: number }[] = [
  { label: "24h", hours: 24 },
  { label: "3 días", hours: 72 },
  { label: "7 días", hours: 168 },
  { label: "14 días", hours: 336 },
];

export function CreateAuctionForm({ userId }: CreateAuctionFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [items, setItems] = useState<OwnedItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);

  const [selectedItem, setSelectedItem] = useState<string>("");
  const [startingPrice, setStartingPrice] = useState<string>("");
  const [durationHours, setDurationHours] = useState<number>(72);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOwned = async () => {
      setLoadingItems(true);
      const results = await Promise.all(
        categories.map(async (cat) => {
          const { data, error } = await supabase
            .from(cat.name)
            .select("id, titulo")
            .eq("user_id", userId)
            .is("deleted_at", null)
            .order("fecha_agregacion", { ascending: false });

          if (error || !data) return [] as OwnedItem[];
          return data.map((d) => ({
            id: d.id,
            titulo: d.titulo,
            categoria: cat.name,
          }));
        }),
      );
      setItems(results.flat());
      setLoadingItems(false);
    };
    fetchOwned();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !startingPrice) {
      toast.error("Selecciona un ítem y un precio inicial");
      return;
    }

    const price = parseFloat(startingPrice);
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Precio inválido");
      return;
    }

    if (!Number.isFinite(durationHours) || durationHours <= 0) {
      toast.error("Duración inválida");
      return;
    }

    const item = items.find((i) => `${i.categoria}:${i.id}` === selectedItem);
    if (!item) {
      toast.error("Ítem no encontrado");
      return;
    }

    setSubmitting(true);
    const endDate = new Date(Date.now() + durationHours * 3_600_000);

    const res = await fetch("/api/auctions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item_id: item.id,
        categoria: item.categoria,
        starting_price: price,
        end_date: endDate.toISOString(),
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo crear la subasta");
      return;
    }

    const { id } = await res.json();
    toast.success("Subasta creada");
    router.push(`/auctions/${id}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="item">Tu ítem a subastar</Label>
        <select
          id="item"
          value={selectedItem}
          onChange={(e) => setSelectedItem(e.target.value)}
          className="mt-1 w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-60"
          disabled={loadingItems || submitting}
          required
        >
          <option value="">
            {loadingItems ? "Cargando ítems..." : "Selecciona un ítem"}
          </option>
          {items.map((item) => (
            <option key={`${item.categoria}:${item.id}`} value={`${item.categoria}:${item.id}`}>
              {item.titulo ?? "Sin título"} ({item.categoria})
            </option>
          ))}
        </select>
        {!loadingItems && items.length === 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            No tienes ítems disponibles para subastar.
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="price">Precio inicial</Label>
        <div className="relative mt-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            $
          </span>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            className="pl-7"
            placeholder="100"
            required
            disabled={submitting}
          />
        </div>
      </div>

      <div>
        <Label>Duración</Label>
        <div className="grid grid-cols-4 gap-2 mt-1">
          {DURATION_PRESETS.map((preset) => (
            <Button
              key={preset.hours}
              type="button"
              variant={durationHours === preset.hours ? "default" : "outline"}
              size="sm"
              onClick={() => setDurationHours(preset.hours)}
              disabled={submitting}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Input
            type="number"
            min="1"
            max="720"
            value={durationHours}
            onChange={(e) => setDurationHours(Number(e.target.value))}
            disabled={submitting}
            className="w-24"
          />
          <span className="text-sm text-muted-foreground">horas custom</span>
        </div>
      </div>

      <Button
        type="submit"
        variant="gradient"
        className="w-full"
        disabled={submitting || loadingItems}
      >
        {submitting ? "Creando..." : "Subastar ítem"}
      </Button>
    </form>
  );
}
