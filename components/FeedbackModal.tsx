'use client';

import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useLanguage } from '@/context/languageContext';
import { translations } from '@/lib/translations';

type FeedbackModalProps = {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
};

type FeedbackData = {
  experiencia: number;
  feedback: string;
};

export default function FeedbackModal({ isOpen, onClose, userId }: FeedbackModalProps) {
  const { language } = useLanguage();
  const t = translations[language]?.feedback || {};
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackData>({
    experiencia: 0,
    feedback: ''
  });

  if (!isOpen) {
    console.log('Modal cerrado, no renderizando...');
    return null;
  }

  console.log('Renderizando FeedbackModal con props:', { isOpen, userId });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await createClient()
        .from('feedback')
        .insert([{
          user_id: userId,
          experiencia: feedback.experiencia,
          feedback: feedback.feedback,
          creado_en: new Date().toISOString()
        }]);

      if (error) throw error;

      onClose();
      // Mostrar toast de éxito si lo deseas
    } catch (error) {
      console.error('Error enviando feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        // Prevenir el cierre al hacer clic fuera del modal
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onKeyDown={(e) => {
        // Prevenir el cierre con la tecla Escape
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">{t.title || '¡Gracias por tu feedback!'}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pregunta de calificación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.ratingQuestion || '¿Cómo calificarías tu experiencia?'}
              <span className="text-red-500">*</span>
            </label>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`text-2xl ${star <= feedback.experiencia ? 'text-yellow-400' : 'text-gray-300'}`}
                  onClick={() => setFeedback({ ...feedback, experiencia: star })}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          {/* Comentarios */}
          <div>
            <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-1">
              {t.comments || '¿Tienes algún comentario o sugerencia?'}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="feedback"
              rows={3}
              value={feedback.feedback}
              onChange={(e) => setFeedback({ ...feedback, feedback: e.target.value })}
              className="w-full border rounded p-2 text-sm"
              placeholder={t.commentsPlaceholder || 'Tu opinión es muy valiosa para nosotros...'}
              required
            />
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded hover:bg-blue-600 disabled:opacity-50 w-full"
              disabled={isSubmitting || feedback.experiencia === 0 || !feedback.feedback.trim()}
            >
              {isSubmitting ? (t.submitting || 'Enviando...') : (t.submit || 'Enviar feedback')}
            </button>
          </div>

          {(feedback.experiencia === 0 || !feedback.feedback.trim()) && (
            <p className="text-sm text-muted-foreground text-center mt-2">
              {language === 'es'
                ? 'Por favor completa todos los campos requeridos para continuar'
                : 'Please complete all required fields to continue'}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
