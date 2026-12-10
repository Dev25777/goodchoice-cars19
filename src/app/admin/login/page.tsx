import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  const session = await auth().catch(() => null);
  if (session?.user) redirect("/admin");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative, static */}
        <img src="/images/showroom.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-obsidian" />
      </div>
      <div className="flex flex-col justify-center px-8 py-16 sm:px-16">
        <Logo />
        <h1 className="mt-16 text-4xl font-light">Showroom console</h1>
        <p className="mt-3 text-mist">Sign in to manage inventory, leads and content.</p>
        <div className="mt-12 max-w-sm"><LoginForm /></div>
      </div>
    </main>
  );
}
