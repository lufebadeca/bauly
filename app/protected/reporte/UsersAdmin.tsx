"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Search, Ban, RotateCcw } from "lucide-react";

interface UserRow {
  id: string;
  nombre: string | null;
  apellido: string | null;
  email: string | null;
  rol: string | null;
  fecha_creacion: string | null;
  banned_at: string | null;
  ban_reason: string | null;
}

export function UsersAdmin() {
  const supabase = createClient();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("usuarios")
      .select("id, nombre, apellido, email, rol, fecha_creacion, banned_at, ban_reason")
      .order("fecha_creacion", { ascending: false })
      .limit(200);

    if (error) {
      console.error("Error loading users:", error);
      toast.error("Error al cargar usuarios");
    } else {
      setUsers(data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const hay = `${u.nombre ?? ""} ${u.apellido ?? ""} ${u.email ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [users, query]);

  const handleBan = async (user: UserRow) => {
    const reason = window.prompt(
      `Razón del baneo para ${user.nombre ?? user.email ?? user.id}? (opcional)`,
    );
    // If the user hits Cancel on the prompt, `reason` is null — we still ban.
    setPendingId(user.id);

    const res = await fetch(`/api/admin/users/${user.id}/ban`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reason ?? undefined }),
    });

    setPendingId(null);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo banear");
      return;
    }

    toast.success("Usuario baneado");
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id
          ? { ...u, banned_at: new Date().toISOString(), ban_reason: reason }
          : u,
      ),
    );
  };

  const handleUnban = async (user: UserRow) => {
    if (!window.confirm(`¿Desbanear a ${user.nombre ?? user.email ?? user.id}?`)) {
      return;
    }
    setPendingId(user.id);

    const res = await fetch(`/api/admin/users/${user.id}/ban`, {
      method: "DELETE",
    });

    setPendingId(null);

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Error" }));
      toast.error(err.error || "No se pudo desbanear");
      return;
    }

    toast.success("Usuario desbaneado");
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, banned_at: null, ban_reason: null } : u,
      ),
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Usuarios</CardTitle>
        <CardDescription>
          {users.length} usuarios cargados (últimos 200 por fecha de registro)
        </CardDescription>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por nombre o email…"
            className="pl-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-label">Usuario</th>
                <th className="px-4 py-3 text-left text-label">Email</th>
                <th className="px-4 py-3 text-left text-label">Rol</th>
                <th className="px-4 py-3 text-left text-label">Registro</th>
                <th className="px-4 py-3 text-left text-label">Estado</th>
                <th className="px-4 py-3 text-right text-label">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                    Cargando usuarios…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                    {query ? "Sin resultados" : "No hay usuarios"}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const banned = !!u.banned_at;
                  return (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-foreground">
                        {u.nombre} {u.apellido}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.email ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.rol ?? "usuario"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {u.fecha_creacion
                          ? new Date(u.fecha_creacion).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {banned ? (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-medium">
                            Baneado
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                            Activo
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {banned ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={pendingId === u.id}
                            onClick={() => handleUnban(u)}
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                            Desbanear
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={pendingId === u.id || u.rol === "admin"}
                            onClick={() => handleBan(u)}
                            title={u.rol === "admin" ? "No se puede banear a un admin" : ""}
                          >
                            <Ban className="w-3.5 h-3.5 mr-1.5" />
                            Banear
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
