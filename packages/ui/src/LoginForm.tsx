"use client";

import { useActionState } from "react";
import type { AuthState } from "@lap/core";
import { AuthField } from "./AuthField";
import { Button } from "./Button";

type SignInAction = (previous: AuthState, form: FormData) => Promise<AuthState>;

/** Sign-in form. Each app passes its own server action, so the role check stays with the app. */
export function LoginForm({ action }: { action: SignInAction }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate={false}>
      <AuthField id="login-email" name="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <AuthField id="login-password" name="password" label="Password" type="password" autoComplete="current-password" placeholder="Your password" />

      <p role="status" aria-live="polite" className="min-h-5 text-[13px] text-red-600">
        {state.error}
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
