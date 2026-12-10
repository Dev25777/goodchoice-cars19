import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { leadScope } from "@/lib/admin-leads";
import { ENQUIRY_TYPE_LABELS, FUEL_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, TRANSMISSION_LABELS, type EType, type LStatus } from "@/lib/labels";
import { formatDate, formatKm, formatPrice } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";
import { AdminHeader, Badge, Card, btnDanger, btnOutline } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { LeadUpdateForm } from "./lead-update-form";
import { archiveLead } from "../actions";

export const metadata = { title: "Lead" };

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  if (v == null || v === "") return null;
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-4 border-b border-line py-2.5 text-sm last:border-0">
      <dt className="text-mist">{k}</dt>
      <dd className="text-white/90">{v}</dd>
    </div>
  );
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("leads.read");
  const { id } = await params;
  const e = await prisma.enquiry.findFirst({
    where: { id, ...leadScope(user) },
    include: {
      vehicle: { select: { id: true, make: true, model: true, variant: true, stockCode: true, slug: true, price: true } },
      assignedTo: { select: { id: true, name: true } },
      followups: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      testDrive: true,
      sellLead: true,
      exchangeLead: { include: { desiredVehicle: { select: { make: true, model: true, variant: true, stockCode: true } } } },
      financeLead: true,
      notifications: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!e) notFound();
  const team = await prisma.user.findMany({ where: { isActive: true, deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const photos = e.sellLead?.photos ?? e.exchangeLead?.photos ?? [];
  const wa = e.whatsapp ?? e.phone;

  return (
    <>
      <AdminHeader
        back={{ href: "/admin/leads", label: "Leads" }}
        title={e.name}
        description={<span className="flex flex-wrap items-center gap-3"><span className="font-mono text-gold-soft">{e.enquiryCode}</span><Badge>{ENQUIRY_TYPE_LABELS[e.type as EType]}</Badge><Badge tone={e.status === "NEW" ? "gold" : "neutral"}>{LEAD_STATUS_LABELS[e.status as LStatus]}</Badge></span>}
        actions={
          <>
            <a href={`tel:${e.phone}`} className={btnOutline}>Call</a>
            <a href={waLink(`Hello ${e.name}, this is Good Choice Cars regarding your enquiry ${e.enquiryCode}.`, `91${wa}`)} target="_blank" rel="noopener noreferrer" className={btnOutline}>WhatsApp</a>
            {e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.enquiryCode}`)}`} className={btnOutline}>Email</a>}
          </>
        }
      />
      <div className="grid gap-8 xl:grid-cols-[1fr_24rem]">
        <div className="space-y-8">
          <Card title="Customer">
            <dl>
              <Row k="Phone" v={e.phone} />
              <Row k="WhatsApp" v={e.whatsapp} />
              <Row k="Email" v={e.email} />
              <Row k="Received" v={formatDate(e.createdAt, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} />
              <Row k="Source" v={`${LEAD_SOURCE_LABELS[e.source]}${e.sourcePage ? ` · ${e.sourcePage}` : ""}`} />
              <Row k="Campaign" v={[e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ")} />
              <Row k="Consent" v={`Contact: ${e.consentContact ? "yes" : "no"} · WhatsApp updates: ${e.consentWhatsapp ? "yes" : "no"}`} />
              <Row k="Interested vehicle" v={e.vehicle && <Link href={`/admin/vehicles/${e.vehicle.id}`} className="text-gold hover:underline">{e.vehicle.make} {e.vehicle.model} {e.vehicle.variant} · {e.vehicle.stockCode}</Link>} />
              <Row k="Message" v={e.message && <span className="whitespace-pre-line">{e.message}</span>} />
            </dl>
          </Card>

          {e.testDrive && (
            <Card title={e.testDrive.isShowroomVisit ? "Showroom visit" : "Test drive"}>
              <dl>
                <Row k="Preferred date" v={formatDate(e.testDrive.preferredDate, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} />
                <Row k="Preferred time" v={e.testDrive.preferredSlot} />
                <Row k="Driving licence" v={e.testDrive.hasLicence == null ? null : e.testDrive.hasLicence ? "Confirmed by customer" : "Not confirmed"} />
              </dl>
            </Card>
          )}

          {e.sellLead && (
            <Card title="Car to sell">
              <dl>
                <Row k="Vehicle" v={`${e.sellLead.make} ${e.sellLead.model} ${e.sellLead.variant ?? ""}`} />
                <Row k="Mfg / Reg year" v={[e.sellLead.manufacturingYear, e.sellLead.registrationYear].map((x) => x ?? "—").join(" / ")} />
                <Row k="Kilometres" v={formatKm(e.sellLead.kmDriven)} />
                <Row k="Fuel" v={e.sellLead.fuelType && FUEL_LABELS[e.sellLead.fuelType]} />
                <Row k="Transmission" v={e.sellLead.transmission && TRANSMISSION_LABELS[e.sellLead.transmission]} />
                <Row k="Owners" v={e.sellLead.ownerCount} />
                <Row k="Insurance till" v={formatDate(e.sellLead.insuranceValidTill)} />
                <Row k="Expected price" v={e.sellLead.expectedPrice != null ? formatPrice(e.sellLead.expectedPrice) : null} />
                <Row k="City" v={e.sellLead.city} />
              </dl>
            </Card>
          )}

          {e.exchangeLead && (
            <Card title="Exchange">
              <dl>
                <Row k="Current car" v={`${e.exchangeLead.currentMake} ${e.exchangeLead.currentModel} ${e.exchangeLead.currentVariant ?? ""}`} />
                <Row k="Year" v={e.exchangeLead.currentYear} />
                <Row k="Kilometres" v={formatKm(e.exchangeLead.currentKm)} />
                <Row k="Fuel" v={e.exchangeLead.currentFuel && FUEL_LABELS[e.exchangeLead.currentFuel]} />
                <Row k="Transmission" v={e.exchangeLead.transmission && TRANSMISSION_LABELS[e.exchangeLead.transmission]} />
                <Row k="Owners" v={e.exchangeLead.currentOwners} />
                <Row k="Expected value" v={e.exchangeLead.expectedValue != null ? formatPrice(e.exchangeLead.expectedValue) : null} />
                <Row k="Wants" v={e.exchangeLead.desiredVehicle ? `${e.exchangeLead.desiredVehicle.make} ${e.exchangeLead.desiredVehicle.model} ${e.exchangeLead.desiredVehicle.variant ?? ""} · ${e.exchangeLead.desiredVehicle.stockCode}` : e.exchangeLead.desiredVehicleText} />
                <Row k="Additional budget" v={e.exchangeLead.additionalBudget != null ? formatPrice(e.exchangeLead.additionalBudget) : null} />
              </dl>
            </Card>
          )}

          {e.financeLead && (
            <Card title="Finance">
              <dl>
                <Row k="Vehicle price" v={e.financeLead.vehiclePrice != null ? formatPrice(e.financeLead.vehiclePrice) : null} />
                <Row k="Down payment" v={e.financeLead.downPayment != null ? formatPrice(e.financeLead.downPayment) : null} />
                <Row k="Loan amount" v={e.financeLead.loanAmount != null ? formatPrice(e.financeLead.loanAmount) : null} />
                <Row k="Tenure" v={e.financeLead.tenureMonths ? `${e.financeLead.tenureMonths} months` : null} />
                <Row k="Rate used" v={e.financeLead.interestRate != null ? `${e.financeLead.interestRate}% (calculator)` : null} />
                <Row k="Employment" v={e.financeLead.employmentType} />
                <Row k="Monthly income" v={e.financeLead.monthlyIncome != null ? formatPrice(e.financeLead.monthlyIncome) : null} />
              </dl>
            </Card>
          )}

          {photos.length > 0 && (
            <Card title={`Photographs (${photos.length})`}>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {photos.map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element -- customer uploads, shown at thumbnail size
                  <li key={p}><a href={p} target="_blank" rel="noopener noreferrer"><img src={p} alt="Customer upload" className="aspect-square w-full object-cover" /></a></li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Activity">
            {e.followups.length ? (
              <ol className="space-y-5">
                {e.followups.map((f) => (
                  <li key={f.id} className="border-l border-gold/40 pl-4 text-sm">
                    <p className="text-xs text-mist">{formatDate(f.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} · {f.author?.name ?? "System"}{f.statusTo && f.statusFrom !== f.statusTo ? ` · ${LEAD_STATUS_LABELS[f.statusFrom as LStatus] ?? "—"} → ${LEAD_STATUS_LABELS[f.statusTo as LStatus]}` : ""}</p>
                    <p className="mt-1 whitespace-pre-line text-white/90">{f.note}</p>
                    {f.nextFollowUpAt && <p className="mt-1 text-xs text-gold">Next follow-up {formatDate(f.nextFollowUpAt)}</p>}
                  </li>
                ))}
              </ol>
            ) : <p className="text-sm text-mist">No activity yet.</p>}
          </Card>

          {e.notifications.length > 0 && (
            <Card title="Notifications sent">
              <ul className="space-y-1.5 text-xs">
                {e.notifications.map((n) => (
                  <li key={n.id} className="flex flex-wrap gap-3 text-mist"><Badge tone={n.status === "SENT" ? "green" : n.status === "FAILED" ? "red" : "muted"}>{n.status}</Badge><span>{n.channel}</span><span>{n.type}</span><span>{n.recipient}</span>{n.error && <span className="text-mist/60">{n.error}</span>}</li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-8 xl:sticky xl:top-10 xl:self-start">
          {can(user.role, "leads.write") && (
            <Card title="Update">
              <LeadUpdateForm
                id={e.id}
                status={e.status}
                assignedToId={e.assignedToId}
                followUpAt={e.followUpAt?.toISOString().slice(0, 10) ?? ""}
                team={team}
                canAssign={can(user.role, "leads.assign")}
                me={user.id}
              />
            </Card>
          )}
          {can(user.role, "leads.assign") && (
            <form action={archiveLead}>
              <input type="hidden" name="id" value={e.id} />
              <ConfirmButton message="Archive this lead? It will be hidden from lists." className={btnDanger}>Archive lead</ConfirmButton>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
