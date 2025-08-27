"use client";
import React, { useState } from "react";
import { ConfirmModal } from "./confirm-modal";
import { Trash } from "lucide-react";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "./button";

export function DeleteButton({
  onDelete,
  className,
}: {
  onDelete: () => void;
  className?: string;
}) {
  const [showModal, setShowModal] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];

  const handleDelete = () => {
    onDelete(); // aquí podrías hacer un fetch o eliminar del estado
    setShowModal(false);
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={() => setShowModal(true)}
            variant="destructive"
            size="icon"
            className={className}
          >
            <Trash />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{t.deleteItem}</p>
        </TooltipContent>
      </Tooltip>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        message={
          language === "es"
            ? "¿Estás seguro de que deseas eliminar este elemento?"
            : "Are you sure you want to delete this item?"
        }
      />
    </>
  );
}
