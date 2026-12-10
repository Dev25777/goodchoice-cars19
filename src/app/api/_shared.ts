import { NextResponse } from "next/server";
import { dbAvailable } from "@/lib/db";

export const unavailable = () =>
  NextResponse.json({ ok: false, error: "Online enquiries are temporarily unavailable. Please call or WhatsApp us and we'll help right away." }, { status: 503 });

export const serverError = (e: unknown) => {
  console.error("[lead] failed", e);
  return NextResponse.json({ ok: false, error: "We couldn't save your enquiry. Please try again, or message us on WhatsApp." }, { status: 500 });
};

export { dbAvailable };
