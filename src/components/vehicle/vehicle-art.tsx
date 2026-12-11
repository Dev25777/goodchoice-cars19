import type { Body } from "@/lib/labels";

/**
 * Brand-style placeholder for listings without photographs: a hand-drawn
 * side-profile of the body type, lit like a studio floor. Deliberately
 * abstract — it is never presented as a photograph of the actual car.
 */
type Profile = { body: string; glass: string; pillars: string; belt: string; wheels: [number, number]; r: number };

const PROFILES: Record<"hatch" | "sedan" | "suv", Profile> = {
  hatch: {
    body: "M150 340 L146 300 Q148 272 166 256 L204 198 Q214 183 236 181 L414 176 Q442 176 462 192 L540 252 Q600 260 640 272 Q664 280 668 300 L670 330 Q668 342 650 344 L612 344 A52 52 0 0 0 508 344 L290 344 A52 52 0 0 0 186 344 L158 344 Q150 344 150 340 Z",
    glass: "M220 207 Q227 195 241 194 L404 190 Q424 190 438 202 L494 246 L196 250 Z",
    pillars: "M334 192 L332 249",
    belt: "M172 262 L520 258 Q590 264 646 280",
    wheels: [238, 560],
    r: 44,
  },
  sedan: {
    body: "M140 338 L136 302 Q138 282 156 276 L232 268 Q252 262 268 240 L300 198 Q310 186 330 184 L452 180 Q474 180 492 194 L560 250 Q616 258 652 270 Q672 278 676 300 L678 330 Q676 342 658 344 L622 344 A52 52 0 0 0 518 344 L292 344 A52 52 0 0 0 188 344 L150 344 Q140 344 140 338 Z",
    glass: "M286 242 L316 202 Q324 193 338 193 L446 190 Q464 190 478 201 L536 247 Z",
    pillars: "M402 191 L400 245",
    belt: "M160 280 L240 272 Q420 262 560 262 Q616 266 656 282",
    wheels: [240, 570],
    r: 44,
  },
  suv: {
    body: "M146 336 L142 286 Q142 262 156 250 L170 176 Q174 160 192 158 L440 154 Q462 154 478 168 L548 234 Q612 242 650 256 Q672 264 676 290 L678 326 Q676 342 656 344 L624 344 A56 56 0 0 0 512 344 L294 344 A56 56 0 0 0 182 344 L160 344 Q146 344 146 336 Z",
    glass: "M184 234 L190 178 Q192 170 202 170 L432 166 Q450 166 464 178 L528 232 Z",
    pillars: "M318 168 L316 233 M408 167 L408 232 M200 150 L436 146",
    belt: "M152 252 L540 244 Q608 250 654 266",
    wheels: [238, 568],
    r: 48,
  },
};

function profileFor(body: Body | null | undefined): Profile {
  if (body === "SEDAN" || body === "COUPE" || body === "CONVERTIBLE") return PROFILES.sedan;
  if (body === "SUV" || body === "COMPACT_SUV" || body === "MUV" || body === "PICKUP" || body === "VAN") return PROFILES.suv;
  return PROFILES.hatch;
}

export function VehicleArt({
  id,
  body,
  make,
  model,
  variant,
  showCaption = true,
  className,
}: {
  id: string;
  body: Body | null | undefined;
  make: string;
  model: string;
  variant?: string | null;
  showCaption?: boolean;
  className?: string;
}) {
  const p = profileFor(body);
  const uid = `va-${id.replace(/[^a-z0-9]/gi, "")}`;
  const ground = 344 + p.r;
  return (
    <svg viewBox={showCaption ? "0 0 800 500" : "70 110 660 412"} className={className} role="img" aria-label={`${make} ${model} — illustration, photographs to follow`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${uid}-spot`} cx="50%" cy="38%" r="62%">
          <stop offset="0" stopColor="#24272c" />
          <stop offset="0.55" stopColor="#141619" />
          <stop offset="1" stopColor="#0a0b0d" />
        </radialGradient>
        <radialGradient id={`${uid}-floor`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#c6a66b" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c6a66b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-paint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2d33" />
          <stop offset="0.45" stopColor="#16181c" />
          <stop offset="1" stopColor="#0b0c0e" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b4048" stopOpacity="0.9" />
          <stop offset="1" stopColor="#0d0e10" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${uid}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c6a66b" stopOpacity="0" />
          <stop offset="0.25" stopColor="#c6a66b" stopOpacity="0.9" />
          <stop offset="0.8" stopColor="#d9c39a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#c6a66b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-fadeg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}-fade`} maskUnits="userSpaceOnUse" x="0" y={ground} width="800" height="90">
          <rect x="0" y={ground} width="800" height="90" fill={`url(#${uid}-fadeg)`} />
        </mask>
      </defs>
      <rect width="800" height="500" fill={`url(#${uid}-spot)`} />
      {/* studio floor */}
      <ellipse cx="408" cy={ground + 4} rx="330" ry="34" fill={`url(#${uid}-floor)`} />
      <line x1="60" y1={ground + 1} x2="740" y2={ground + 1} stroke="#ffffff" strokeOpacity="0.07" />
      {/* reflection */}
      <g mask={`url(#${uid}-fade)`}>
        <g opacity="0.05" transform={`translate(0 ${2 * ground}) scale(1 -1)`}>
          <path d={p.body} fill="#c4c8ce" />
        </g>
      </g>
      {/* body */}
      <path d={p.body} fill={`url(#${uid}-paint)`} stroke="#c4c8ce" strokeOpacity="0.55" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={p.glass} fill={`url(#${uid}-glass)`} stroke="#c4c8ce" strokeOpacity="0.35" strokeWidth="1" />
      <path d={p.pillars} stroke="#c4c8ce" strokeOpacity="0.3" strokeWidth="1" fill="none" />
      <path d={p.belt} stroke={`url(#${uid}-line)`} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {p.wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={344} r={p.r} fill="#0a0b0d" stroke="#c4c8ce" strokeOpacity="0.45" />
          <circle cx={cx} cy={344} r={p.r * 0.64} fill="none" stroke="#c6a66b" strokeOpacity="0.55" />
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i * 72 * Math.PI) / 180;
            return <line key={i} x1={cx + Math.cos(a) * 7} y1={344 + Math.sin(a) * 7} x2={cx + Math.cos(a) * p.r * 0.6} y2={344 + Math.sin(a) * p.r * 0.6} stroke="#c4c8ce" strokeOpacity="0.28" />;
          })}
          <circle cx={cx} cy={344} r="5" fill="#c6a66b" fillOpacity="0.8" />
        </g>
      ))}
      {showCaption && (
        <g fontFamily="var(--font-inter), sans-serif">
          <text x="48" y="58" fill="#c6a66b" fontSize="11" letterSpacing="4">{make.toUpperCase()}</text>
          <text x="48" y="96" fill="#ffffff" fillOpacity="0.92" fontSize="34" fontFamily="var(--font-cormorant), serif" fontStyle="italic">
            {model}
            {variant ? <tspan fill="#a5a7ab" fontSize="22" dx="10">{variant}</tspan> : null}
          </text>
          <text x="752" y="470" fill="#a5a7ab" fillOpacity="0.55" fontSize="10" letterSpacing="3" textAnchor="end">PHOTOGRAPHS TO FOLLOW</text>
        </g>
      )}
    </svg>
  );
}
