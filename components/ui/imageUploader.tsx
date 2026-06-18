'use client';
import { useState, useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Camera, X, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { toast } from "sonner";

export interface ImageUploaderRef {
  clearImage: () => void;
}

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  isProcessing?: boolean;
  category?: string;
  clearSelectedFiles?: () => void;
}

const ImageUploader = forwardRef<ImageUploaderRef, ImageUploaderProps>(({ 
  onImageSelected, 
  isProcessing = false, 
  category = "", 
  clearSelectedFiles = () => { } 
}, ref) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { language } = useLanguage();
  const t = translations[language];

  const handleFileSelect = (file: File) => {
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      toast.error(t.invalidFileType);
      return;
    }

    // Validar tamaño de archivo (ejemplo: 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t.fileTooLarge);
      return;
    }

    // Crear preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Pasar archivo al componente padre
    onImageSelected(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    handleFileSelect(file);
  };

  const clearImage = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    clearSelectedFiles();
  };

  // Exponer el método clearImage al componente padre a través de la ref
  useImperativeHandle(ref, () => ({
    clearImage
  }));

  return (
    <div className="w-[350px]">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        ref={fileInputRef}
      />
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
        ref={cameraInputRef}
      />

      {!previewUrl ? (
        <Card
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-dashed border-2 transition-colors w-[350px] ${
            isDragging
              ? "border-primary bg-primary/5 shadow-halo"
              : "hover:border-primary/50"
          }`}
        >
          <CardContent className="flex flex-col items-center justify-center p-10 text-center">
            <Upload className={`w-12 h-12 mb-4 transition-colors ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
            <h3 className="font-display text-lg font-semibold mb-2">{t.uploadOnePicture} {category}</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {isDragging
                ? (language === "es" ? "Suéltala aquí" : "Drop it here")
                : t.useOneofOptions}
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2" />
                {t.uploadPicture}
              </Button>
              <Button
                variant="outline"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="mr-2" />
                {t.takePicture}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          <div className="relative aspect-square rounded-md overflow-hidden">
            <img
              src={previewUrl}
              alt="Carátula de vinilo"
              className="w-full h-full object-cover"
            />
            {isProcessing && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <Loader2 className="w-10 h-10 text-white animate-spin mb-2" />
                  <p className="text-white text-sm font-medium">{t.processingWithAI}</p>
                </div>
              </div>
            )}
          </div>

          {!isProcessing && (
            <Button
              variant="outline"
              size="sm"
              className="absolute top-2 right-2 rounded-full p-2 bg-white/80 backdrop-blur-sm hover:bg-white"
              onClick={clearImage}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
});

// Añadir displayName para mejor depuración
ImageUploader.displayName = 'ImageUploader';

export { ImageUploader };
