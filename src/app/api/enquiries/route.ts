import { NextResponse, after } from "next/server";
import { enquirySchema, fieldErrors } from "@/lib/validation";
import { fakeCode, guardLead, readBody } from "@/lib/lead-guard";
import { createEnquiry } from "@/lib/leads";
import { notifyNewLead } from "@/lib/notify";
import { ENQUIRY_CODE_PREFIX, type EType } from "@/lib/labels";
import { dbAvailable, serverError, unavailable } from "../_shared";

/** Purchase, WhatsApp, test-drive, showroom-visit, callback, finance, insurance and general enquiries. */
export async function POST(req: Request) {
  const { data } = await readBody(req);
  const guard = await guardLead(req, data, "enquiry");
  if (!guard.ok) return guard.response;
  const parsed = enquirySchema.safeParse(data);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  if (guard.trap) return NextResponse.json({ ok: true, enquiryCode: fakeCode(ENQUIRY_CODE_PREFIX[parsed.data.type as EType]) });
  if (!dbAvailable()) return unavailable();
  try {
    const e = await createEnquiry(parsed.data, guard);
    after(() => notifyNewLead(e.id));
    return NextResponse.json({ ok: true, enquiryCode: e.enquiryCode }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
