import Link from "next/link";
export default function Forbidden() {
  return (
    <main className="container-site flex min-h-screen flex-col justify-center">
      <p className="eyebrow">Access restricted</p>
      <h1 className="mt-4 text-3xl font-light">Your role doesn’t include this area.</h1>
      <p className="mt-3 text-mist">Ask the owner to update your permissions if you need access.</p>
      <Link href="/admin" className="mt-8 text-gold">Back to dashboard</Link>
    </main>
  );
}
