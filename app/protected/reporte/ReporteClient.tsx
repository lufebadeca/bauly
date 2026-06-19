"use client";

import { useEffect, useMemo, useState } from "react";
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
import { Star } from "lucide-react";
import { UsersAdmin } from "./UsersAdmin";
import { RecentItemsAdmin } from "./RecentItemsAdmin";

interface EstadisticaUsuario {
  id: string;
  user_id: string;
  items_subidos: number;
  compartir_perfil: number;
  compartir_items: number;
  busqueda: number;
  inicios_sesion: number;
  clics_boton_premium: number;
  seguidores: number;
  seguidos: number;
  marketplace: number;
  carrito: number;
  fecha_actualizacion: string;
}

interface Feedback {
  id: string;
  user_id: string;
  experiencia: number;
  feedback: string;
  creado_en: string;
}

interface FeedbackPremium {
  id: string;
  user_id: string;
  funcion_interes_principal: string;
  razon_interes_o_no: string;
  disposicion_a_pagar: string;
  prioridad_funcion: string;
  sugerencias_adicionales: string;
  email_contacto: string;
  fecha_envio: string;
}

type SalesCounts = Record<string, number | null>;

const PREMIUM_FEATURES = [
  "Acceso a análisis avanzados",
  "Plantillas personalizables",
  "Exportación de datos en múltiples formatos",
  "Integración con otras herramientas",
  "Soporte prioritario",
  "Almacenamiento ampliado",
  "Otra característica",
];

function StatCard({
  label,
  value,
  loading,
}: {
  label: string;
  value: number | string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="font-display text-2xl font-bold text-foreground">
          {loading ? (
            <div className="animate-pulse h-8 w-20 bg-muted rounded" />
          ) : (
            value
          )}
        </div>
        <div className="text-sm text-muted-foreground mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}

function StarRating({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5 text-bauly-amber">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className="w-4 h-4"
          fill={i < filled ? "currentColor" : "none"}
          stroke="currentColor"
        />
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        ({rating}/5)
      </span>
    </span>
  );
}

export default function ReporteClient() {
  const supabase = createClient();

  const [estadisticas, setEstadisticas] = useState<EstadisticaUsuario[]>([]);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [totalFollows, setTotalFollows] = useState(0);
  const [salesByCategory, setSalesByCategory] = useState<SalesCounts>({});

  const [feedbackData, setFeedbackData] = useState<Feedback[]>([]);
  const [feedbackPromedio, setFeedbackPromedio] = useState(0);
  const [premiumFeedback, setPremiumFeedback] = useState<FeedbackPremium[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);

    try {
      // Run independent queries in parallel.
      const [
        estadisticasRes,
        usuariosCount,
        followsCount,
        feedbackRes,
        premiumRes,
        salesResults,
      ] = await Promise.all([
        supabase.from("estadisticas_usuario").select("*"),
        supabase.from("usuarios").select("*", { count: "exact", head: true }),
        supabase.from("follows").select("*", { count: "exact", head: true }),
        supabase
          .from("feedback")
          .select("*")
          .order("creado_en", { ascending: false }),
        supabase
          .from("feedback_premium_features")
          .select("*")
          .order("fecha_envio", { ascending: false }),
        Promise.all(
          categories.map(async (cat) => {
            const { count, error: salesErr } = await supabase
              .from(cat.name)
              .select("*", { count: "exact", head: true })
              .eq("venta", true);
            // Tables not yet created (or without `venta` column) report null
            // so the UI shows a dash instead of crashing.
            return [cat.name, salesErr ? null : count ?? 0] as const;
          }),
        ),
      ]);

      if (estadisticasRes.error) throw estadisticasRes.error;
      setEstadisticas(estadisticasRes.data ?? []);

      setTotalUsuarios(usuariosCount.count ?? 0);
      setTotalFollows(followsCount.count ?? 0);

      if (feedbackRes.data) {
        setFeedbackData(feedbackRes.data);
        if (feedbackRes.data.length > 0) {
          const suma = feedbackRes.data.reduce(
            (acc, item) => acc + (item.experiencia || 0),
            0,
          );
          setFeedbackPromedio(
            parseFloat((suma / feedbackRes.data.length).toFixed(2)),
          );
        }
      }

      if (premiumRes.data) {
        setPremiumFeedback(premiumRes.data);
      }

      setSalesByCategory(Object.fromEntries(salesResults));
    } catch (err) {
      console.error("Error cargando reporte:", err);
      setError("Error al cargar los datos del reporte");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sum aggregations from estadisticas_usuario rows.
  const totals = useMemo(() => {
    const sumField = (field: keyof EstadisticaUsuario) =>
      estadisticas.reduce(
        (acc, row) => acc + ((row[field] as number) || 0),
        0,
      );
    return {
      items_subidos: sumField("items_subidos"),
      compartir_perfil: sumField("compartir_perfil"),
      compartir_items: sumField("compartir_items"),
      busqueda: sumField("busqueda"),
      inicios_sesion: sumField("inicios_sesion"),
      clics_boton_premium: sumField("clics_boton_premium"),
      marketplace: sumField("marketplace"),
      carrito: sumField("carrito"),
    };
  }, [estadisticas]);

  // Total artículos en venta — suma de categorías que reportaron valor (no null)
  const totalEnVenta = useMemo(
    () =>
      Object.values(salesByCategory).reduce<number>(
        (sum, count) => sum + (count ?? 0),
        0,
      ),
    [salesByCategory],
  );

  // Feature counts for the premium feedback breakdown.
  const { featureCounts, allFeatures, totalSelections } = useMemo(() => {
    const counts: Record<string, number> = {};
    PREMIUM_FEATURES.forEach((f) => (counts[f] = 0));

    premiumFeedback.forEach((item) => {
      if (!item.funcion_interes_principal) return;
      item.funcion_interes_principal
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean)
        .forEach((feature) => {
          counts[feature] = (counts[feature] || 0) + 1;
        });
    });

    const all = Array.from(
      new Set([...PREMIUM_FEATURES, ...Object.keys(counts)]),
    ).filter(Boolean);
    const total = Object.values(counts).reduce((acc, n) => acc + n, 0);

    return { featureCounts: counts, allFeatures: all, totalSelections: total };
  }, [premiumFeedback]);

  const feedbackComments = feedbackData.filter(
    (item) => item.feedback?.trim(),
  );

  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      <header className="text-center">
        <h1 className="text-h1">Panel de Reportes</h1>
        <p className="text-muted-foreground mt-2">
          Métricas clave de actividad, ventas y feedback de la plataforma
        </p>
      </header>

      {error && (
        <Card className="border-destructive">
          <CardContent className="p-6 flex items-center justify-between">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchAll}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Métricas generales */}
      <section>
        <h2 className="text-h3 mb-4">Métricas generales</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard
            label="Usuarios totales"
            value={totalUsuarios.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Ítems subidos"
            value={totals.items_subidos.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Inicios de sesión"
            value={totals.inicios_sesion.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Búsquedas"
            value={totals.busqueda.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Relaciones de seguimiento"
            value={totalFollows.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Veces compartido perfil"
            value={totals.compartir_perfil.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Ítems compartidos"
            value={totals.compartir_items.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Clics botón Premium"
            value={totals.clics_boton_premium.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Favoritos"
            value={totals.marketplace.toLocaleString()}
            loading={loading}
          />
          <StatCard
            label="Carrito"
            value={totals.carrito.toLocaleString()}
            loading={loading}
          />
        </div>
      </section>

      {/* Ventas por categoría */}
      <section>
        <h2 className="text-h3 mb-4">Artículos en venta por categoría</h2>
        <Card>
          <CardContent className="p-0">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <span className="font-display font-semibold text-lg">Total</span>
              <span className="font-display text-2xl font-bold text-foreground">
                {loading ? "…" : totalEnVenta.toLocaleString()}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-label">
                      Categoría
                    </th>
                    <th className="px-6 py-3 text-right text-label">
                      En venta
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {categories.map((cat) => {
                    const count = salesByCategory[cat.name];
                    return (
                      <tr key={cat.name} className="hover:bg-muted/30">
                        <td className="px-6 py-3 text-foreground">
                          {cat.title.es}
                        </td>
                        <td className="px-6 py-3 text-right font-display font-semibold">
                          {loading
                            ? "…"
                            : count === null
                              ? <span className="text-muted-foreground">—</span>
                              : count.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground mt-2">
          "—" indica que la tabla aún no existe o no tiene la columna{" "}
          <code className="px-1 rounded bg-muted">venta</code>.
        </p>
      </section>

      {/* Gestión de usuarios */}
      <section>
        <h2 className="text-h3 mb-4">Gestión de usuarios</h2>
        <UsersAdmin />
      </section>

      {/* Gestión de ítems */}
      <section>
        <h2 className="text-h3 mb-4">Gestión de ítems</h2>
        <RecentItemsAdmin />
      </section>

      {/* Feedback de usuarios */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-h3">Feedback de usuarios</h2>
          {!loading && feedbackData.length > 0 && (
            <div className="text-sm text-muted-foreground">
              <span className="font-display font-bold text-foreground text-lg">
                {feedbackPromedio}
              </span>{" "}
              / 5 · {feedbackData.length} respuestas
            </div>
          )}
        </div>
        <Card>
          <CardContent className="p-6">
            {loading ? (
              <p className="text-muted-foreground">Cargando…</p>
            ) : feedbackComments.length === 0 ? (
              <p className="text-muted-foreground">
                No hay comentarios disponibles.
              </p>
            ) : (
              <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-2">
                {feedbackComments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-foreground">
                          Usuario: {item.user_id.substring(0, 8)}…
                        </p>
                        <div className="mt-1">
                          <StarRating rating={item.experiencia} />
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.creado_en).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-3 text-foreground/90">{item.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Feedback premium */}
      <section>
        <h2 className="text-h3 mb-4">Interés en funcionalidades Premium</h2>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Funcionalidades más solicitadas</CardTitle>
            <CardDescription>
              {totalSelections > 0
                ? `${totalSelections} selecciones agregadas`
                : "Sin respuestas todavía"}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-label">
                      Característica
                    </th>
                    <th className="px-6 py-3 text-right text-label">
                      Cantidad
                    </th>
                    <th className="px-6 py-3 text-right text-label">
                      Porcentaje
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {allFeatures.map((feature) => {
                    const c = featureCounts[feature] || 0;
                    const pct =
                      totalSelections > 0
                        ? ((c / totalSelections) * 100).toFixed(1) + "%"
                        : "0%";
                    return (
                      <tr key={feature} className="hover:bg-muted/30">
                        <td className="px-6 py-3 text-foreground">{feature}</td>
                        <td className="px-6 py-3 text-right text-muted-foreground">
                          {c}
                        </td>
                        <td className="px-6 py-3 text-right text-muted-foreground">
                          {pct}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Respuestas individuales</CardTitle>
            <CardDescription>
              {premiumFeedback.length}{" "}
              {premiumFeedback.length === 1 ? "respuesta" : "respuestas"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Cargando…</p>
            ) : premiumFeedback.length === 0 ? (
              <p className="text-muted-foreground">
                No hay respuestas todavía.
              </p>
            ) : (
              <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-2">
                {premiumFeedback.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <p className="font-medium text-foreground">
                        Usuario: {item.user_id.substring(0, 8)}…
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.fecha_envio).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <div>
                        <span className="font-medium">Funciones de interés: </span>
                        <span className="text-foreground/80">
                          {item.funcion_interes_principal}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Razón: </span>
                        <span className="text-foreground/80">
                          {item.razon_interes_o_no}
                        </span>
                      </div>
                      {item.disposicion_a_pagar && (
                        <div>
                          <span className="font-medium">Disposición a pagar: </span>
                          <span className="text-foreground/80">
                            {item.disposicion_a_pagar}
                          </span>
                        </div>
                      )}
                      {item.email_contacto && (
                        <div>
                          <span className="font-medium">Contacto: </span>
                          <a
                            href={`mailto:${item.email_contacto}`}
                            className="text-primary hover:underline"
                          >
                            {item.email_contacto}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
