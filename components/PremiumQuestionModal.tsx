'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage } from '@/context/languageContext';
import { translations } from '@/lib/translations';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface PremiumQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PremiumFeedback) => void;
}

export interface PremiumFeedback {
  features: string[];
  otherFeature?: string;
  interestReason: string;
  willingnessToPay: string;
  priorityFeature?: string;
  suggestions: string;
  email?: string;
}

const FEATURES = [
  'Acceso a análisis avanzados',
  'Plantillas personalizables',
  'Exportación de datos en múltiples formatos',
  'Integración con otras herramientas',
  'Soporte prioritario',
  'Almacenamiento ampliado',
];

const WILLINGNESS_OPTIONS = [
  'Nada dispuesto/a',
  'Poco dispuesto/a',
  'Algo dispuesto/a',
  'Muy dispuesto/a',
  'Extremadamente dispuesto/a'
];

export function PremiumQuestionModal({ isOpen, onClose, onSubmit }: PremiumQuestionModalProps) {
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState<Omit<PremiumFeedback, 'email'>>({
    features: [],
    interestReason: '',
    willingnessToPay: '',
    suggestions: ''
  });

  const [email, setEmail] = useState('');
  const [otherFeature, setOtherFeature] = useState('');
  const [showOtherInput, setShowOtherInput] = useState(false);

  const handleFeatureChange = (feature: string) => {
    setFormData(prev => {
      const features = prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature];
      return { ...prev, features };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      ...(otherFeature && { otherFeature }),
      ...(email && { email })
    };
    onSubmit(finalData);
    onClose();
  };

  const isFormValid =
    formData.features.length > 0 &&
    formData.interestReason.trim() !== '' &&
    formData.willingnessToPay !== '';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      // Solo permitir cerrar si el formulario está completo
      if (!open && !isFormValid) return;
      onClose();
    }}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        onEscapeKeyDown={(e) => {
          // Prevenir el cierre con la tecla Escape
          if (!isFormValid) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          // Prevenir el cierre haciendo clic fuera del modal
          if (!isFormValid) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
            {language === 'es' ? '¡Tu opinión nos importa!' : 'Your opinion matters!'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {language === 'es'
              ? 'Ayúdanos a mejorar nuestras funciones premium'
              : 'Help us improve our premium features'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Pregunta 1: Características */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg">
              {language === 'es'
                ? '1. ¿Qué función premium te parece más valiosa o interesante?'
                : '1. Which premium feature do you find most valuable or interesting?'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'es' ? 'Selecciona todas las que apliquen' : 'Select all that apply'}
            </p>

            <div className="space-y-2">
              {FEATURES.map((feature) => (
                <div key={feature} className="flex items-center space-x-2">
                  <Checkbox
                    id={feature}
                    checked={formData.features.includes(feature)}
                    onCheckedChange={() => handleFeatureChange(feature)}
                  />
                  <Label htmlFor={feature}>{feature}</Label>
                </div>
              ))}

              <div className="flex items-center space-x-2 pt-2">
                <Checkbox
                  id="other-feature"
                  checked={showOtherInput}
                  onCheckedChange={(checked) => setShowOtherInput(!!checked)}
                />
                <Label htmlFor="other-feature">
                  {language === 'es' ? 'Otra (especifica)' : 'Other (please specify)'}
                </Label>
              </div>

              {showOtherInput && (
                <Input
                  value={otherFeature}
                  onChange={(e) => setOtherFeature(e.target.value)}
                  placeholder={language === 'es' ? 'Describe la función' : 'Describe the feature'}
                  className="mt-2"
                />
              )}
            </div>
          </div>

          {/* Pregunta 2: Razón de interés */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg">
              {language === 'es'
                ? '2. ¿Por qué te interesaría (o no) esta función?'
                : '2. Why would you be interested (or not) in this feature?'}
            </h3>
            <Textarea
              value={formData.interestReason}
              onChange={(e) => setFormData({ ...formData, interestReason: e.target.value })}
              placeholder={
                language === 'es'
                  ? '¿Qué problema te ayudaría a resolver o qué beneficio te aportaría?'
                  : 'What problem would it help you solve or what benefit would it provide?'
              }
              rows={3}
              required
            />
          </div>

          {/* Pregunta 3: Disposición a pagar */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg">
              {language === 'es'
                ? '3. ¿Qué tan dispuesto/a estarías a pagar por estas funciones?'
                : '3. How willing would you be to pay for these features?'}
            </h3>
            <div className="space-y-2">
              {WILLINGNESS_OPTIONS.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id={option}
                    name="willingness"
                    checked={formData.willingnessToPay === option}
                    onChange={() => setFormData({ ...formData, willingnessToPay: option })}
                    className="text-purple-600 focus:ring-purple-500"
                    required
                  />
                  <Label htmlFor={option}>{option}</Label>
                </div>
              ))}
            </div>
          </div>

          {/* Pregunta 4: Prioridad */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg">
              {language === 'es'
                ? '4. ¿Cuál sería tu principal prioridad si tuviéramos que lanzar una sola función?'
                : '4. What would be your top priority if we had to launch just one feature?'}
            </h3>
            <select
              value={formData.priorityFeature || ''}
              onChange={(e) => setFormData({ ...formData, priorityFeature: e.target.value })}
              className="w-full p-2 border rounded-md"
            >
              <option value="">
                {language === 'es' ? '-- Selecciona una opción --' : '-- Select an option --'}
              </option>
              {[...FEATURES, otherFeature].filter(Boolean).map((feature) => (
                <option key={feature} value={feature}>
                  {feature}
                </option>
              ))}
            </select>
          </div>

          {/* Pregunta 5: Sugerencias */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg">
              {language === 'es'
                ? '5. ¿Alguna otra sugerencia o comentario?'
                : '5. Any other suggestions or comments?'}
            </h3>
            <Textarea
              value={formData.suggestions}
              onChange={(e) => setFormData({ ...formData, suggestions: e.target.value })}
              rows={3}
            />
          </div>

          {/* Email opcional */}
          <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
            <Label htmlFor="email">
              {language === 'es'
                ? 'Correo electrónico (opcional)'
                : 'Email (optional)'}
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                language === 'es'
                  ? 'Para informarte cuando esté disponible'
                  : 'To notify you when available'
              }
            />
            <p className="text-xs text-muted-foreground">
              {language === 'es'
                ? 'No compartiremos tu correo con nadie más.'
                : 'We will not share your email with anyone else.'}
            </p>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="submit"
              disabled={!isFormValid}
              className="w-full"
            >
              {language === 'es' ? 'Enviar encuesta' : 'Submit survey'}
            </Button>
            {!isFormValid && (
              <p className="text-sm text-muted-foreground text-center mt-2">
                {language === 'es'
                  ? 'Por favor completa todos los campos requeridos para continuar'
                  : 'Please complete all required fields to continue'}
              </p>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
