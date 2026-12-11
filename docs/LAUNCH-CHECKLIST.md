# Launch checklist

## Owner to confirm
- [ ] Main phone and WhatsApp number (site uses +91 87488 85246)
- [ ] Other numbers to show or remove (80502 09048, 70222 30007, 87679 49958, 98806 35910)
- [ ] Address wording and map pin (Near Aqsa Masjid, Ashok Nagar, Shivaji Nagar, Belagavi 590016)
- [ ] Opening hours (9 AM–8 PM, all days)
- [ ] Email, Instagram and Facebook links
- [ ] Exact wording of the Raichur customer review, or remove it
- [ ] Kannada and Hindi wording checked by a native speaker
- [ ] Privacy, terms and booking policy reviewed

## Inventory
- [ ] Add real stock with real photos (8+ per car)
- [ ] Remove or replace all sample listings and their representative images
- [ ] Every price, km and owner count checked against RC

## Accounts and keys
- [ ] Custom domain connected, `NEXT_PUBLIC_SITE_URL` updated
- [ ] Cloudinary for photo uploads
- [ ] Email alerts (Resend or Gmail SMTP)
- [ ] WhatsApp Business API (optional)
- [ ] Google Analytics 4 and Search Console
- [ ] Cloudflare Turnstile on forms (optional)

## Security
- [ ] Owner changes the admin password after first sign-in
- [ ] Team accounts created with the right roles
- [ ] Database backups scheduled
- [ ] Redis rate limiting before advertising campaigns

## Go live
- [ ] Test every form: enquiry, test drive, sell, exchange, finance
- [ ] Check on a phone: home, inventory, a car page, WhatsApp button
- [ ] Set `NEXT_PUBLIC_ALLOW_INDEXING=true` and redeploy
- [ ] Submit sitemap in Search Console
- [ ] Update Google Business Profile website link
