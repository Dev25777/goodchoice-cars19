"use client";

import { useEffect, useState } from "react";

/** Multi-photo picker with previews and client-side size/count checks (re-validated on the server). */
export function PhotoInput({ max = 10, error }: { max?: number; error?: string }) {
  const [previews, setPreviews] = useState<{ url: string; name: string }[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);
  return (
    <div>
      <label htmlFor="photos" className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-white/20 px-6 py-10 text-center transition-colors hover:border-gold/60">
        <span className="text-[0.66rem] font-semibold tracking-[0.22em] text-gold uppercase">Add photographs</span>
        <span className="mt-2 text-sm text-mist">Up to {max} photos · JPG, PNG or WebP · max 8 MB each</span>
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            if (files.length > max) {
              setMsg(`Please choose at most ${max} photos.`);
              e.target.value = "";
              setPreviews([]);
              return;
            }
            const big = files.find((f) => f.size > 8 * 1024 * 1024);
            if (big) {
              setMsg(`${big.name} is larger than 8 MB.`);
              e.target.value = "";
              setPreviews([]);
              return;
            }
            setMsg(null);
            setPreviews(files.map((f) => ({ url: URL.createObjectURL(f), name: f.name })));
          }}
        />
      </label>
      {(msg || error) && <p className="mt-2 text-xs text-[#e08a95]" role="alert">{msg ?? error}</p>}
      {previews.length > 0 && (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {previews.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element -- local blob previews
            <li key={p.url}><img src={p.url} alt={p.name} className="aspect-square w-full object-cover" /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
