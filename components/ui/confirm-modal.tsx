"use client";
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message: string;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  message,
}: ConfirmModalProps) {
  const [isMounted, setIsMounted] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];

  useEffect(() => {
    setIsMounted(true); // asegura que estamos en cliente
  }, []);

  if (!isMounted || !isOpen) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="modal-content bg-white p-6 rounded shadow-md max-w-sm w-full">
        <p className="text-center text-gray-800">{message}</p>
        <div className="modal-actions mt-4 flex justify-between">
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            {t.delete}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
