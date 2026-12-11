# Admin guide

For the Good Choice Cars team. The console lives at `/admin/login`.

## Signing in

- Use the email and password given to you by the owner.
- Change your password the first time: **Account → Change password**.
- After 8 wrong attempts in 15 minutes, sign-in pauses for that account. Ask a Super Admin to reset your password if you are stuck.

## Adding a car

1. **Vehicles → Add vehicle.**
2. Fill make, model, variant, year, registration year and state, km driven, fuel, transmission, owners, colour, insurance and price. Leave a field empty rather than guessing; the site hides empty fields.
3. Write a short, honest description. Mention known defects in **Known defects / disclosures**; buyers trust it more.
4. Upload photos: at least 8 (front three-quarter, rear, both sides, dashboard, front seats, rear seats, boot). Mark one as **Cover**. Landscape, daylight, no number plate visible.
5. Untick **Sample listing (unverified)**. Only untick it once the details are checked against the RC.
6. Tick **RC checked by our team** only after you have seen the original RC.
7. **Publish**. The car appears on the website within about two minutes.

## Updating status

| Status | Meaning on the website |
|---|---|
| Available | Listed normally |
| Coming soon | Listed with a tag; enquiries open |
| Under inspection | Being checked before listing |
| Reserved | Listed with a "Reserved" tag; enquiries still allowed |
| Sold | Moves to `/sold`, hidden from search engines |

Unticking **Published** hides a car completely.

Lowering the price shows a "Price revised" tag automatically.

## Working leads

- **Leads** lists every enquiry, test drive, sell, exchange and finance request with its ID (e.g. `GCC-SELL-2026-000001`).
- Open a lead → set status (New → Contacted → Interested → Visit scheduled → Negotiation → Converted, or Lost), add notes and a follow-up date.
- Managers can assign leads. Sales executives see their own and unassigned leads.
- Reply within 15 minutes during working hours (9 AM–8 PM). Use the WhatsApp button on the lead to open a chat with the customer.

## Content

- **Testimonials**: only real customer words. Copy reviews exactly, keep the reviewer's name as shown on Google, and tick **Consent obtained** before using a customer photo.
- **FAQs** and **Blog**: Marketing Manager and above.
- **Settings**: phone, WhatsApp, address, hours (Super Admin); SEO text, banners and social links (Marketing Manager).

## Team

**Users** (Super Admin only): invite a member, choose a role, deactivate leavers the same day. Roles are explained in `ARCHITECTURE.md`.

## Rules

- Never publish a claim you cannot prove ("certified", "accident-free", "best price") or a badge you have not earned.
- Never upload RC, insurance or ID scans as listing photos.
- Every change is recorded in **Audit log** with who made it and when.
