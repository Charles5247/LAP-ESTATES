import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container, LoginForm } from "@lap/ui";
import { getCurrentUser } from "@lap/server";
import { adminSignIn } from "../actions/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <section className="bg-soft py-16 sm:py-20">
      <Container className="max-w-md">
        <Suspense fallback={<div className="h-96 rounded-3xl bg-white" aria-busy="true" />}>
          <LoginCard />
        </Suspense>
      </Container>
    </section>
  );
}

async function LoginCard() {
  const user = await getCurrentUser("ADMIN");
  if (user) redirect("/admin");

  return (
    <div className="rounded-3xl border border-line bg-white p-8 shadow-sm sm:p-10">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-green">Admin dashboard</p>
      <h1 className="mt-3 text-[28px] font-extrabold leading-tight text-ink">Admin sign in</h1>
      <div className="mt-8">
        <LoginForm action={adminSignIn} />
      </div>
    </div>
  );
}
