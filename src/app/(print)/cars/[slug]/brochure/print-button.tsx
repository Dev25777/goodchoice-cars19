"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="bg-[#08090B] px-5 py-2 text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
      Print / Save PDF
    </button>
  );
}
