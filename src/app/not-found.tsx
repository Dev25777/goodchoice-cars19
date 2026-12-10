import Link from "next/link";
import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main className="container-site flex min-h-screen flex-col justify-center py-24">
      <Logo />
      <p className="eyebrow mt-20">404</p>
      <h1 className="mt-6 max-w-2xl text-5xl leading-tight font-light sm:text-6xl">This road doesn’t <em className="font-serif text-gold-soft">lead anywhere.</em></h1>
      <p className="mt-6 max-w-md text-mist">The page may have moved, or the car may have found a new owner.</p>
      <div className="mt-10 flex gap-8 text-[0.72rem] font-semibold tracking-[0.22em] uppercase">
        <Link href="/cars" className="link-underline text-gold">Browse cars</Link>
        <Link href="/" className="link-underline text-white">Home</Link>
      </div>
    </main>
  );
}
