import Link from "next/link";
import { FOOTER_LINKS } from "@/config/site";
import type { BusinessSettings } from "@/config/site";
import { telLink, waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { Logo } from "./logo";

export function Footer({ b }: { b: BusinessSettings }) {
  const year = new Date().getFullYear();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${b.geo.lat},${b.geo.lng}`;
  return (
    <footer className="no-print relative border-t border-line bg-obsidian pt-24 pb-10">
      <div className="container-site">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Logo />
            <p className="mt-8 max-w-sm font-serif text-2xl leading-snug text-white/90 italic">{b.tagline}</p>
            <div className="mt-8 flex gap-6 text-[0.72rem] tracking-[0.2em] uppercase">
              <a href={b.social.instagram} target="_blank" rel="noopener noreferrer" className="link-underline text-mist hover:text-white">Instagram</a>
              <a href={b.social.facebook} target="_blank" rel="noopener noreferrer" className="link-underline text-mist hover:text-white">Facebook</a>
            </div>
          </div>

          <address className="not-italic lg:col-span-4">
            <p className="eyebrow">Showroom</p>
            <p className="mt-5 leading-relaxed text-white/80">
              {b.address.line1}
              <br />
              {b.address.line2}, {b.address.city}
              <br />
              {b.address.state} {b.address.postalCode}
            </p>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="link-underline mt-3 inline-block text-sm text-gold">Open in Google Maps</a>
            <dl className="mt-8 grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
              <dt className="text-mist">Phone</dt>
              <dd><a href={telLink(b.phone)} className="link-underline text-white/85 tabular">{b.phoneDisplay}</a></dd>
              <dt className="text-mist">WhatsApp</dt>
              <dd><a href={waLink(WA_MESSAGES.general, b.whatsapp)} target="_blank" rel="noopener noreferrer" className="link-underline text-white/85 tabular">{b.phoneDisplay}</a></dd>
              <dt className="text-mist">Email</dt>
              <dd><a href={`mailto:${b.email}`} className="link-underline break-all text-white/85">{b.email}</a></dd>
              <dt className="text-mist">Hours</dt>
              <dd className="text-white/85">{b.hours.days}<br />{b.hours.summary.replace(/^Open every day,\s*/i, "")}</dd>
            </dl>
          </address>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-5">
            {(["explore", "services", "company"] as const).map((group) => (
              <div key={group}>
                <p className="eyebrow">{group}</p>
                <ul className="mt-5 space-y-3 text-sm">
                  {FOOTER_LINKS[group].map((l) => (
                    <li key={l.href}><Link href={l.href} className="link-underline text-white/70 hover:text-white">{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="hairline mt-20" />
        <div className="mt-8 flex flex-col gap-4 text-xs text-mist sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {b.legalName}, {b.address.city}. Serving customers since {b.foundedYear}.</p>
          <ul className="flex gap-6">
            {FOOTER_LINKS.legal.map((l) => (
              <li key={l.href}><Link href={l.href} className="link-underline hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
