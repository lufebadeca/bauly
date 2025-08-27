'use client';

import { createClient } from "@/utils/supabase/client";
import { FormMessage, type Message } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface UserProfile {
  fullName: string;
}

const initialProfile: UserProfile = {
  fullName: '',
};

export default function UserProfileForm() {
  const [message, setMessage] = useState<Message | null>(null);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage({ error: "Usuario no autenticado" });
        return;
      }

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          full_name: profile.fullName,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setMessage({ success: "¡Perfil actualizado exitosamente!" });
    } catch (error) {
      setMessage({ error: "Error al actualizar el perfil. Por favor, intente nuevamente." });
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800">Completa tu Perfil</h2>
        <p className="text-sm text-gray-600">
          Esta información nos ayudará a personalizar tu experiencia de entrenamiento
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-gray-700">
            Nombre Completo
          </Label>
          <Input
            id="fullName"
            name="fullName"
            placeholder="Tu nombre completo"
            value={profile.fullName}
            onChange={handleInputChange}
            className="w-full transition-colors focus:border-blue-500"
            required
          />
        </div>
      </div>

      <div className="flex flex-col space-y-4">
        <SubmitButton disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Guardar Perfil'}
        </SubmitButton>

        {message && <FormMessage message={message} />}
      </div>
    </form>
  );
}