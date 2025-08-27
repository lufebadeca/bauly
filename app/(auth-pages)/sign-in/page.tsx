"use client";

import { signInAction } from "@/app/actions";
import { FormMessage, Message } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { useEffect, useState } from "react";

export default function Login({
  searchParams: searchParamsPromise,
}: {
  searchParams: Promise<Message>;
}) {
  const [searchParams, setSearchParams] = useState<Message>({
    message: "",
  });
  const { language } = useLanguage();
  const t = translations[language];

  useEffect(() => {
    searchParamsPromise.then((params) => {
      setSearchParams(params);
    });
  }, [searchParamsPromise]);

  return (
    <form className="flex-1 flex flex-col min-w-64">
      <h1 className="text-2xl font-medium">{t.signInTitle}</h1>
      <p className="text-sm text-foreground">
        {t.signInDescription}
        <Link className="text-foreground font-medium underline" href="/sign-up">
          {t.signInSignUpLink}
        </Link>
      </p>
      <div className="flex flex-col gap-2 [&>input]:mb-3 mt-8">
        <Label htmlFor="email">{t.signInEmailLabel}</Label>
        <Input name="email" placeholder="you@example.com" required />
        <div className="flex justify-between items-center">
          <Label htmlFor="password">{t.signInPasswordLabel}</Label>
          <Link
            className="text-xs text-foreground underline"
            href="/forgot-password"
          >
            {t.signInForgotPasswordLink}
          </Link>
        </div>
        <Input
          type="password"
          name="password"
          placeholder="Your password"
          required
          showPasswordToggle
        />
        <SubmitButton
          pendingText="Signing In..."
          formAction={signInAction}
          className="mt-6"
        >
          {t.signIn}
        </SubmitButton>
        <FormMessage message={searchParams} />
      </div>
    </form>
  );
}
