import type { Metadata } from "next";
export const metadata: Metadata = { title: "Offline", robots: { index: false } };
export default function OfflinePage() {
  return (
    <section className="container-site flex min-h-[70vh] flex-col justify-center pt-32">
      <p className="eyebrow">Offline</p>
      <h1 className="mt-6 text-5xl font-light">You’re offline.</h1>
      <p className="mt-6 max-w-md text-mist">Reconnect to browse our cars. You can still call us on +91 87488 85246.</p>
    </section>
  );
}
