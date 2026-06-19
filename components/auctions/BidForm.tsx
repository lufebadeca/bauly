"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface BidFormProps {
  auctionId: number;
  minBid: number;
  disabled?: boolean;
  disabledReason?: string;
}

export function BidForm({ auctionId, minBid, disabled, disabledReason }: BidFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeholder = (minBid + 1).toString();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      toast.error("Monto inválido");
      return;
    }
    if (numeric <= minBid) {
      toast.error(`Tu oferta debe ser mayor a $${minBid.toLocaleString()}`);
      return;
    }

    setSubmitting(true);
    const res = await fetch(`/api/auctions/${auctionId}/bid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: numeric }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo pujar");
      return;
    }

    toast.success("¡Tu oferta entró!");
    setAmount("");
    router.refresh();
  };

  if (disabled) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-4 text-center">
        <p className="text-sm text-muted-foreground">
          {disabledReason ?? "No puedes pujar en esta subasta."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            $
          </span>
          <Input
            type="number"
            min={minBid + 1}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Mínimo ${placeholder}`}
            className="pl-7 h-12 text-lg font-display"
            disabled={submitting}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Debe superar el bid actual de ${minBid.toLocaleString()}
        </p>
      </div>
      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={submitting}
      >
        {submitting ? "Enviando..." : "Pujar"}
      </Button>
    </form>
  );
}
