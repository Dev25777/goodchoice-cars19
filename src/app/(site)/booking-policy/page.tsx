import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";

export const metadata = pageMetadata({ title: "Booking & Refund Policy", description: "How vehicle reservations and booking amounts work at Good Choice Cars.", path: "/booking-policy" });

const BODY = `This policy applies if you reserve a vehicle with Good Choice Cars. Online payment is not currently offered on this website; reservations are made in person or by arrangement with our team.

## Test drives and visits
Test-drive and showroom-visit requests made online are requests, not confirmed bookings. Our team will call to confirm a time. A valid driving licence is required for a test drive.

## Reserving a vehicle
A vehicle may be reserved against a booking amount agreed with our team. The amount, the reservation period and whether it is refundable will be stated on your written booking receipt before you pay.

## Refunds
Where a booking amount is refundable under the terms on your receipt, it will be returned to the original payment method within a reasonable time. If we are unable to complete the sale for reasons on our side (for example, the vehicle becomes unavailable or documents cannot be verified), any booking amount paid will be refunded in full.

## Questions
Please ask us before paying anything. goodchoicecarssale@gmail.com · +91 87488 85246`;

export default function BookingPolicyPage() {
  return <LegalPage title="Booking & Refund Policy" path="/booking-policy" updated="10 December 2026" body={BODY} />;
}
