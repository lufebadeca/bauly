"use client";
import { signUpAction } from "@/app/actions";
import { useState } from "react";
import { FormMessage, Message } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { GoogleSignInButton } from "@/components/ui/google-signin-button";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [gender, setGender] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { language } = useLanguage();
  const t = translations[language];

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    try {
      await signUpAction(formData);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Ha ocurrido un error inesperado"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="flex-1 flex flex-col min-w-64">
      <h1 className="text-2xl font-medium">{t.signUpTitle}</h1>
      <p className="text-sm text-foreground">
        {t.signUpDescription}
        <Link href="/sign-in" className="text-foreground font-medium underline">
          {t.signUpSignInLink}
        </Link>
      </p>

      <div className="flex flex-col gap-2 [&>input]:mb-3 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">
              {t.nombre} <span className="text-[#FF3D00]">*</span>
            </Label>
            <Input
              id="name"
              name="name"
              placeholder="John"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">
              {t.apellido} <span className="text-[#FF3D00]">*</span>
            </Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Doe"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2 mt-4">
          <Label htmlFor="email">
            {t.email} <span className="text-[#FF3D00]">*</span>
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="tu@ejemplo.com"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="password">
              {t.password} <span className="text-[#FF3D00]">*</span>
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              showPasswordToggle
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              {t.confirmPassword} <span className="text-[#FF3D00]">*</span>
            </Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="••••••••"
              showPasswordToggle
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-500/10 p-4 backdrop-blur-sm border border-red-500/20 mt-4">
            <div className="flex items-center space-x-2">
              <svg
                className="w-5 h-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-sm font-medium text-red-400">{error}</h3>
            </div>
          </div>
        )}

        <SubmitButton
          formAction={handleSubmit}
          pendingText={t.creatingAccount}
          disabled={loading}
          className="mt-6"
        >
          {t.createAccount}
        </SubmitButton>
      </div>
      <div className="mt-6">
        <h3>
          O registrate con tu cuenta de Gmail
        </h3>
        <div className="mt-4">
          <GoogleSignInButton />
        </div>
      </div>
    </form>
  );
}
