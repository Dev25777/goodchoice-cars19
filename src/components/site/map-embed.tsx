export function MapEmbed({ lat, lng, title, className }: { lat: number; lng: number; title: string; className?: string }) {
  // Keyless Google Maps embed. For a styled map, set NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY and switch to the Embed API.
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;
  const src = key
    ? `https://www.google.com/maps/embed/v1/place?key=${key}&q=${lat},${lng}&zoom=16`
    : `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  return (
    <iframe
      title={title}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={className}
      style={{ border: 0, filter: "grayscale(1) invert(0.92) contrast(0.9) brightness(0.95)" }}
      allowFullScreen
    />
  );
}
