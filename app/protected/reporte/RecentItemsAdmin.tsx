"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { categories } from "@/utils/categories/categories";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, RotateCcw } from "lucide-react";

interface RecentItem {
  id: string;
  titulo: string | null;
  user_id: string | null;
  fecha_agregacion: string | null;
  deleted_at: string | null;
  imagen_url: string | null;
  category: string;
}

// Fetch a slice of each category and merge — cheaper than a single huge join.
const PER_CATEGORY_LIMIT = 30;
const DISPLAY_LIMIT = 50;

export function RecentItemsAdmin() {
  const supabase = createClient();
  const [items, setItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const fetchItems = async () => {
    setLoading(true);

    const results = await Promise.all(
      categories.map(async (cat) => {
        const { data, error } = await supabase
          .from(cat.name)
          .select("id, titulo, user_id, fecha_agregacion, deleted_at, imagen_url")
          .order("fecha_agregacion", { ascending: false })
          .limit(PER_CATEGORY_LIMIT);

        if (error || !data) return [] as RecentItem[];
        return data.map((row) => ({ ...row, category: cat.name }));
      }),
    );

    const merged = results.flat();
    merged.sort((a, b) => {
      const da = a.fecha_agregacion ? new Date(a.fecha_agregacion).getTime() : 0;
      const db = b.fecha_agregacion ? new Date(b.fecha_agregacion).getTime() : 0;
      return db - da;
    });

    setItems(merged.slice(0, DISPLAY_LIMIT));
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = showDeleted ? items : items.filter((i) => !i.deleted_at);

  const handleDelete = async (item: RecentItem) => {
    if (
      !window.confirm(
        `¿Eliminar (soft) "${item.titulo ?? "sin título"}"? Se puede restaurar después.`,
      )
    ) {
      return;
    }
    setPendingId(item.id);

    const res = await fetch(`/api/admin/items/${item.category}/${item.id}`, {
      method: "DELETE",
    });

    setPendingId(null);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo eliminar");
      return;
    }

    toast.success("Ítem eliminado");
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, deleted_at: new Date().toISOString() } : i,
      ),
    );
  };

  const handleRestore = async (item: RecentItem) => {
    setPendingId(item.id);

    const res = await fetch(`/api/admin/items/${item.category}/${item.id}`, {
      method: "POST",
    });

    setPendingId(null);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo restaurar");
      return;
    }

    toast.success("Ítem restaurado");
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, deleted_at: null } : i)),
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Ítems recientes</CardTitle>
          <CardDescription>
            Últimos {DISPLAY_LIMIT} ítems subidos en todas las categorías
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDeleted((v) => !v)}
        >
          {showDeleted ? "Ocultar eliminados" : "Mostrar eliminados"}
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-label">Título</th>
                <th className="px-4 py-3 text-left text-label">Categoría</th>
                <th className="px-4 py-3 text-left text-label">Subido</th>
                <th className="px-4 py-3 text-left text-label">Estado</th>
                <th className="px-4 py-3 text-right text-label">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    Cargando ítems…
                  </td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    No hay ítems
                  </td>
                </tr>
              ) : (
                visible.map((item) => {
                  const deleted = !!item.deleted_at;
                  return (
                    <tr key={`${item.category}-${item.id}`} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-foreground max-w-[20rem] truncate">
                        {item.titulo ?? <span className="text-muted-foreground italic">sin título</span>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {item.fecha_agregacion
                          ? new Date(item.fecha_agregacion).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {deleted ? (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium">
                            Eliminado
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                            Activo
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {deleted ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pendingId === item.id}
                            onClick={() => handleRestore(item)}
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                            Restaurar
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={pendingId === item.id}
                            onClick={() => handleDelete(item)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                            Eliminar
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
