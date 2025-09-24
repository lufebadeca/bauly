"use client";

import React, { useState, FormEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Edit, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Profile {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  photo_profile?: string;
  photo_banner?: string;
  bio?: string;
  genero?: string;
  fecha_nacimiento?: string | null;
  pais?: string;
  ciudad?: string;
  rol?: string;
  fecha_creacion?: string;
  fecha_actualizacion?: string;
  followers?: number;
  following?: number;
  collections?: number;
  isFollowing?: boolean;
}

export default function EditarPerfilModal({
  profile,
  type,
}: {
  profile: Profile;
  type: "icon" | "button";
}) {
  const [open, setOpen] = useState(false);
  const [nombre, setNombre] = useState(profile.nombre || "");
  const [apellido, setApellido] = useState(profile.apellido || "");
  const [genero, setGenero] = useState(profile.genero || "");
  const [fecha_nacimiento, setFechaNacimiento] = useState(
    profile.fecha_nacimiento || ""
  );
  const [pais, setPais] = useState(profile.pais || "");
  const [ciudad, setCiudad] = useState(profile.ciudad || "");
  const [bio, setBio] = useState(profile.bio || "");

  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { language } = useLanguage();
  const t = translations[language];

  useEffect(() => {
    const getUser = async () => {
      const { data } = await createClient().auth.getUser();
      setUserId(data.user?.id || null);
    };
    getUser();
    setNombre(profile.nombre || "");
    setApellido(profile.apellido || "");
    setGenero(profile.genero || "");
    setFechaNacimiento(profile.fecha_nacimiento || "");
    setPais(profile.pais || "");
    setCiudad(profile.ciudad || "");
    setBio(profile.bio || "");
  }, [open]);

  const handleEditProfile = async () => {
    if (!userId) {
      console.log("No hay usuario autenticado");
      return false;
    }
    setErrorMsg(null);
    setUploading(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("usuarios")
      .update({
        nombre: nombre || null,
        apellido: apellido || null,
        genero: genero || null,
        fecha_nacimiento: fecha_nacimiento || null,
        pais: pais || null,
        ciudad: ciudad || null,
        bio: bio || null,
      })
      .eq("id", userId);
    setUploading(false);

    if (error) {
      console.log("Error al actualizar el perfil:", error);
      setErrorMsg("Error al actualizar el perfil");
      return false;
    }

    console.log("Perfil actualizado correctamente");
    setOpen(false);
    return true;
  };

  return (
    <>
      {
        <Tooltip>
          <TooltipTrigger asChild>
            {type === "button" ? (
              <Button variant="outline" onClick={() => setOpen(true)}>
                {t.editProfile}
              </Button>
            ) : (
              <Button
                size="icon"
                variant="circle"
                onClick={() => setOpen(true)}
              >
                <Edit />
              </Button>
            )}
          </TooltipTrigger>
          <TooltipContent>
            <p>{t.editProfile}</p>
          </TooltipContent>
        </Tooltip>
      }

      {open && (
        <div className="fixed inset-0 bg-popover-foreground/70  flex items-center justify-center z-50 overflow-y-scroll font-normal">
          <div className="container modal-content bg-card p-6 rounded-lg shadow-lg w-3/4 md:w-1/2 border-primary border-2">
            <h2 className="text-lg font-semibold mb-4">{t.editProfile}</h2>
            <form onSubmit={handleEditProfile}>
              <div className="mb-4 flex flex-col md:flex-row gap-4">
                <label className="block text-sm font-medium text-primary dark:text-gray-500">
                  {t.nombre}
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="mt-1 bg-secondary/50 block w-full rounded-md border-primary border-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
                <label className="block text-sm font-medium text-primary dark:text-gray-500">
                  {t.apellido}
                </label>
                <input
                  type="text"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  className="mt-1 block w-full rounded-md border-primary border-2 bg-secondary/50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
              </div>
              <div className="mb-4 flex flex-col items-left">
                <label className="text-sm font-medium text-primary dark:text-gray-500">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-md border-primary border-2 bg-secondary/50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
              </div>
              <div className="mb-4 flex flex-col md:flex-row gap-4 items-center">
                <label className="block w-1/2 text-sm font-medium text-primary dark:text-gray-500">
                  {t.genero}
                </label>
                <select
                  value={genero}
                  onChange={(e) => setGenero(e.target.value)}
                  className="mt-1 block w-full rounded-md border-primary border-2 bg-secondary/50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                >
                  <option value="Masculino">M</option>
                  <option value="Femenino">F</option>
                  <option value="Otro">Prefiero no decirlo</option>
                </select>

                <label className="block w-1/2 text-sm font-medium text-primary dark:text-gray-500">
                  {t.fecha_nacimiento}
                </label>
                <input
                  type="date"
                  value={fecha_nacimiento}
                  onChange={(e) => setFechaNacimiento(e.target.value)}
                  className="mt-1 block bg-secondary/50 w-full rounded-md border-primary border-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
              </div>

              <div className="mb-4 flex flex-col md:flex-row gap-4 items-center">
                <label className="block w-1/2 text-sm font-medium text-primary dark:text-gray-500">
                  {t.pais}
                </label>
                <input
                  type="text"
                  value={pais}
                  onChange={(e) => setPais(e.target.value)}
                  className="mt-1 block bg-secondary/50 w-full rounded-md border-primary border-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
                <label className="block w-1/2 text-sm font-medium text-primary dark:text-gray-500">
                  {t.ciudad}
                </label>
                <input
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="mt-1 block bg-secondary/50 w-full rounded-md border-primary border-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                />
              </div>

              <div className="flex md:flex-row flex-col gap-4 justify-end">
                <Button type="button" onClick={() => setOpen(false)}>
                  {t.cancel}
                </Button>
                <Button
                  type="button"
                  onClick={async () => {
                    const result = await handleEditProfile();
                    if (result === true) {
                      setOpen(false);
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
                >
                  {t.saveChanges}
                </Button>
              </div>
            </form>
          </div>
          {errorMsg && (
            <div className="text-red-500 mt-2 text-sm">{errorMsg}</div>
          )}
          {uploading && (
            <div className="text-blue-500 mt-2 text-sm">{t.uploading}</div>
          )}
        </div>
      )}
    </>
  );
}
