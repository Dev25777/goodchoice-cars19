import { NextResponse, after } from "next/server";
import { fieldErrors, exchangeSchema } from "@/lib/validation";
import { fakeCode, guardLead, readBody } from "@/lib/lead-guard";
import { createExchangeLead } from "@/lib/leads";
import { notifyNewLead } from "@/lib/notify";
import { storeImages, UploadError } from "@/lib/uploads";
import { dbAvailable, serverError, unavailable } from "../_shared";

export async function POST(req: Request) {
  const { data, files } = await readBody(req);
  const guard = await guardLead(req, data, "exchange");
  if (!guard.ok) return guard.response;
  const parsed = exchangeSchema.safeParse(data);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, { status: 422 });
  if (guard.trap) return NextResponse.json({ ok: true, enquiryCode: fakeCode("EXCH") });
  if (!dbAvailable()) return unavailable();
  try {
    const photos = await storeImages(files, "leads/exchange");
    const e = await createExchangeLead(parsed.data, photos, guard);
    after(() => notifyNewLead(e.id));
    return NextResponse.json({ ok: true, enquiryCode: e.enquiryCode }, { status: 201 });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ ok: false, error: err.message, fieldErrors: { photos: [err.message] } }, { status: 422 });
    return serverError(err);
  }
}
