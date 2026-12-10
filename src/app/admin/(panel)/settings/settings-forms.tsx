"use client";

import { useActionState } from "react";
import { saveBusiness, saveMarketing } from "./actions";
import { Check, F, keepValues, Message, Submit, TextArea, TextInput } from "@/components/admin/form";
import type { BusinessSettings } from "@/config/site";
import type { SiteSettings } from "@/lib/data/content";

export function BusinessForm({ b }: { b: BusinessSettings }) {
  const [state, action, pending] = useActionState(saveBusiness, null);
  const e = (k: string) => state?.errors?.[k];
  return (
    <form onSubmit={keepValues(action)} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <F label="Display name" name="name" error={e("name")}><TextInput name="name" defaultValue={b.name} /></F>
      <F label="Legal name" name="legalName"><TextInput name="legalName" defaultValue={b.legalName} /></F>
      <F label="Tagline" name="tagline" className="sm:col-span-2"><TextInput name="tagline" defaultValue={b.tagline} /></F>
      <F label="Established" name="foundedYear"><TextInput name="foundedYear" type="number" defaultValue={b.foundedYear} /></F>
      <F label="Address line 1" name="line1"><TextInput name="line1" defaultValue={b.address.line1} /></F>
      <F label="Address line 2" name="line2"><TextInput name="line2" defaultValue={b.address.line2} /></F>
      <F label="City" name="city"><TextInput name="city" defaultValue={b.address.city} /></F>
      <F label="State" name="state"><TextInput name="state" defaultValue={b.address.state} /></F>
      <F label="PIN code" name="postalCode"><TextInput name="postalCode" defaultValue={b.address.postalCode} /></F>
      <F label="Latitude" name="lat"><TextInput name="lat" defaultValue={b.geo.lat} /></F>
      <F label="Longitude" name="lng"><TextInput name="lng" defaultValue={b.geo.lng} /></F>
      <F label="Hours (sentence)" name="hoursSummary" className="sm:col-span-2"><TextInput name="hoursSummary" defaultValue={b.hours.summary} /></F>
      <F label="Days" name="hoursDays"><TextInput name="hoursDays" defaultValue={b.hours.days} /></F>
      <div className="grid grid-cols-2 gap-3"><F label="Opens" name="open"><TextInput name="open" type="time" defaultValue={b.hours.open} /></F><F label="Closes" name="close"><TextInput name="close" type="time" defaultValue={b.hours.close} /></F></div>
      <F label="Main phone" name="phone" error={e("phone")}><TextInput name="phone" defaultValue={b.phone} /></F>
      <F label="WhatsApp number" name="whatsapp" error={e("whatsapp")}><TextInput name="whatsapp" defaultValue={b.whatsapp} /></F>
      <F label="Email" name="email" error={e("email")}><TextInput name="email" type="email" defaultValue={b.email} /></F>
      <F label="Other numbers (internal, comma separated)" name="altPhones"><TextInput name="altPhones" defaultValue={b.altPhones.join(", ")} /></F>
      <F label="Google rating" name="rating"><TextInput name="rating" type="number" step="0.1" defaultValue={b.reviews.rating} /></F>
      <F label="Number of reviews" name="reviewCount"><TextInput name="reviewCount" type="number" defaultValue={b.reviews.count} /></F>
      <F label="Google reviews link" name="reviewsUrl" className="sm:col-span-2" error={e("reviewsUrl")}><TextInput name="reviewsUrl" defaultValue={b.reviews.url} /></F>
      <div className="flex items-center gap-4 sm:col-span-2 xl:col-span-4"><Submit pending={pending}>Save business details</Submit><Message state={state} /></div>
    </form>
  );
}

export function MarketingForm({ s }: { s: SiteSettings }) {
  const [state, action, pending] = useActionState(saveMarketing, null);
  const e = (k: string) => state?.errors?.[k];
  return (
    <form onSubmit={keepValues(action)} className="grid gap-5 lg:grid-cols-2">
      <F label="Instagram URL" name="instagram" error={e("instagram")}><TextInput name="instagram" defaultValue={s.business.social.instagram} /></F>
      <F label="Facebook URL" name="facebook" error={e("facebook")}><TextInput name="facebook" defaultValue={s.business.social.facebook} /></F>
      <F label="Default page title" name="defaultTitle" error={e("defaultTitle")}><TextInput name="defaultTitle" defaultValue={s.seo.defaultTitle} /></F>
      <F label="Google Analytics 4 Measurement ID" name="gaMeasurementId" error={e("gaMeasurementId")}><TextInput name="gaMeasurementId" defaultValue={s.seo.gaMeasurementId ?? ""} placeholder="G-XXXXXXX" /></F>
      <F label="Default meta description" name="defaultDescription" error={e("defaultDescription")} className="lg:col-span-2"><TextArea name="defaultDescription" defaultValue={s.seo.defaultDescription} rows={2} /></F>
      <F label="Google Search Console verification code" name="gscVerification"><TextInput name="gscVerification" defaultValue={s.seo.gscVerification ?? ""} /></F>
      <div />
      <F label="Announcement banner text" name="bannerText" hint="A thin bar above the navigation, e.g. an offer or holiday hours"><TextInput name="bannerText" defaultValue={s.banner.text} /></F>
      <F label="Banner link" name="bannerHref" error={e("bannerHref")}><TextInput name="bannerHref" defaultValue={s.banner.href ?? ""} placeholder="/cars" /></F>
      <Check name="bannerEnabled" label="Show banner" defaultChecked={s.banner.enabled} />
      <div />
      <F label="About us story" name="aboutStory" error={e("aboutStory")} className="lg:col-span-2" hint="Paragraphs separated by a blank line"><TextArea name="aboutStory" defaultValue={s.about.story} rows={8} /></F>
      <div className="flex items-center gap-4 lg:col-span-2"><Submit pending={pending}>Save</Submit><Message state={state} /></div>
    </form>
  );
}
