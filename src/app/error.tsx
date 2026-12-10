"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="container-site flex min-h-screen flex-col justify-center py-24">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-6 text-4xl font-light">We hit a bump in the road.</h1>
      <p className="mt-4 max-w-md text-mist">Please try again. If it keeps happening, call or WhatsApp us on +91 87488 85246.</p>
      <button onClick={reset} className="mt-10 w-fit bg-gold px-7 py-3.5 text-[0.72rem] font-semibold tracking-[0.22em] text-obsidian uppercase">Try again</button>
    </main>
  );
}
