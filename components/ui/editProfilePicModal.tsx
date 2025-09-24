"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { ImCamera } from "react-icons/im";
import { useLanguage } from "@/context/languageContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UploadSectionProps {
  title: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  currentImage?: string | null;
  bucket: "avatars" | "banner";
  language: string;
}

const UploadSection = ({
  title,
  file,
  onFileChange,
  currentImage,
  bucket,
  language,
}: UploadSectionProps) => (
  <div className="space-y-2">
    <h3 className="font-medium">{title}</h3>
    <div className="p-4 border-2 border-primary rounded-lg">
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="w-24 h-24 bg-muted rounded-md overflow-hidden flex-shrink-0">
          {file ? (
            <img
              src={URL.createObjectURL(file)}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          ) : currentImage ? (
            <img
              src={
                currentImage.includes("http")
                  ? currentImage
                  : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${currentImage}`
              }
              alt="Current"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/placeholder-user.jpg";
              }}
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted">No image</span>
            </div>
          )}
        </div>

        <div className="flex-1 w-full">
          <label className="block w-full">
            <span className="sr-only">
              {language === "es" ? "Seleccionar archivo" : "Select file"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onFileChange(e.target.files?.[0] || null)}
              className="block w-full text-sm text-muted-foreground
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-primary/10 file:text-primary
                hover:file:bg-primary/20"
            />
          </label>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {file?.name ||
              (language === "es"
                ? "Ningún archivo seleccionado"
                : "No file selected")}
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default function EditProfilePicModal({ profile }: { profile: any }) {
  const [open, setOpen] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { language } = useLanguage();

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    setUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createClient();
    const extension = avatarFile.name.split(".").pop();
    const filePath = `${profile.id}/avatar.${extension}`;

    try {
      // Subir el archivo
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, avatarFile, { upsert: true });

      if (uploadError) throw uploadError;

      // Actualizar la base de datos
      const { error: updateError } = await supabase
        .from("usuarios")
        .update({ photo_profile: filePath })
        .eq("id", profile.id);

      if (updateError) throw updateError;

      setSuccessMsg(
        language === "es"
          ? "¡Foto de perfil actualizada correctamente!"
          : "Profile picture updated successfully!"
      );

      // Limpiar el archivo del estado después de 2 segundos
      setTimeout(() => {
        setSuccessMsg(null);
        setAvatarFile(null);
      }, 2000);
    } catch (error) {
      console.error(`Error al subir avatar:`, error);
      setErrorMsg(
        language === "es"
          ? `Error al subir la foto de perfil`
          : `Error uploading profile picture`
      );
    } finally {
      setUploading(false);
    }
  };

  const handleBannerUpload = async () => {
    if (!bannerFile) return;

    setUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createClient();
    const extension = bannerFile.name.split(".").pop();
    const filePath = `${profile.id}/banner.${extension}`;

    try {
      // Subir el archivo
      const { error: uploadError } = await supabase.storage
        .from("banner")
        .upload(filePath, bannerFile, { upsert: true });

      if (uploadError) throw uploadError;

      // Actualizar la base de datos
      const { error: updateError } = await supabase
        .from("usuarios")
        .update({ photo_banner: filePath })
        .eq("id", profile.id);

      if (updateError) throw updateError;

      setSuccessMsg(
        language === "es"
          ? "¡Banner actualizado correctamente!"
          : "Banner updated successfully!"
      );

      // Limpiar el archivo del estado después de 2 segundos
      setTimeout(() => {
        setSuccessMsg(null);
        setBannerFile(null);
      }, 2000);
    } catch (error) {
      console.error(`Error al subir banner:`, error);
      setErrorMsg(
        language === "es"
          ? `Error al subir el banner`
          : `Error uploading banner`
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="circle" size="icon" onClick={() => setOpen(true)}>
            <ImCamera />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{language === "es" ? "Editar imágenes" : "Edit images"}</p>
        </TooltipContent>
      </Tooltip>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 border">
          <div className="bg-card rounded-lg shadow-xl w-full max-w-2xl overflow-hidden border-2 border-primary max-h-[90vh] flex flex-col overflow-y-auto">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-xl font-semibold">
                {language === "es" ? "Editar imágenes" : "Edit images"}
              </h2>
              <button
                onClick={() => {
                  setOpen(false);
                  setAvatarFile(null);
                  setBannerFile(null);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {errorMsg && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="bg-green-50 text-green-600 p-3 rounded-md text-sm">
                  {successMsg}
                </div>
              )}

              <UploadSection
                title={language === "es" ? "Foto de perfil" : "Profile picture"}
                file={avatarFile}
                onFileChange={setAvatarFile}
                currentImage={profile.photo_profile}
                bucket="avatars"
                language={language}
              />

              <div className="flex justify-end">
                <Button
                  onClick={handleAvatarUpload}
                  disabled={!avatarFile || uploading}
                  className="w-full sm:w-auto"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⟳</span>
                      {language === "es" ? "Subiendo..." : "Uploading..."}
                    </span>
                  ) : language === "es" ? (
                    "Subir foto de perfil"
                  ) : (
                    "Upload profile picture"
                  )}
                </Button>
              </div>

              <div className="border-t pt-6">
                <UploadSection
                  title={
                    language === "es" ? "Banner de perfil" : "Profile banner"
                  }
                  file={bannerFile}
                  onFileChange={setBannerFile}
                  currentImage={profile.photo_banner}
                  bucket="banner"
                  language={language}
                />

                <div className="flex justify-end mt-4">
                  <Button
                    onClick={handleBannerUpload}
                    disabled={!bannerFile || uploading}
                    className="w-full sm:w-auto"
                  >
                    {uploading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">⟳</span>
                        {language === "es" ? "Subiendo..." : "Uploading..."}
                      </span>
                    ) : language === "es" ? (
                      "Subir banner"
                    ) : (
                      "Upload banner"
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-muted px-6 py-4 border-t flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={uploading}
              >
                {language === "es" ? "Cerrar" : "Close"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
