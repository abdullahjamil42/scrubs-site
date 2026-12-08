// SVG scrub top and trousers. Coordinates are in a 600 x 700 space, garment centred on x = 300.

export const PIECES = [
  { id: "frontL", name: "Front left", d: "M250,100 L300,230 L300,620 L176,620 L188,252 L180,122 Z", label: [238, 430] },
  { id: "frontR", name: "Front right", d: "M350,100 L300,230 L300,620 L424,620 L412,252 L420,122 Z", label: [362, 430] },
  { id: "sleeveL", name: "Sleeve", d: "M180,122 L78,212 L118,300 L188,252 Z", label: [142, 222] },
  { id: "sleeveR", name: "Sleeve", d: "M420,122 L522,212 L482,300 L412,252 Z", label: [458, 222] },
  { id: "pocketC", name: "Pocket", d: "M340,270 L392,270 L392,324 Q366,334 340,324 Z", label: [366, 300] },
  { id: "pocketL", name: "Pocket", d: "M196,450 L276,450 L276,532 Q236,544 196,532 Z", label: [236, 494] },
  { id: "pocketR", name: "Pocket", d: "M324,450 L404,450 L404,532 Q364,544 324,532 Z", label: [364, 494] },
] as const;

export const NECK = "M250,100 L300,230 L350,100";

export const SEAMS = [
  "M300,236 L300,616", // centre
  "M180,122 L188,252", // sleeve joins
  "M420,122 L412,252",
  "M84,220 L122,292", // sleeve hems
  "M516,220 L478,292",
  "M184,606 L416,606", // hem
  "M344,276 L388,276", // pocket tops
  "M200,456 L272,456",
  "M328,456 L400,456",
];

// Tag positions for DETAILS, in the same order
export const TAGS: [number, number][] = [
  [300, 160],
  [366, 300],
  [236, 494],
  [300, 380],
];

type Props = { colour: string; className?: string; title?: string };

/** Static assembled top, used in product cards */
export function Top({ colour, className, title }: Props) {
  return (
    <svg viewBox="40 70 520 580" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id="shadeTop" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".14" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
      {PIECES.map((p) => (
        <path key={p.id} d={p.d} fill={colour} stroke="rgba(0,0,0,.28)" strokeWidth="2" strokeLinejoin="round" />
      ))}
      {PIECES.map((p) => (
        <path key={p.id + "s"} d={p.d} fill="url(#shadeTop)" />
      ))}
      <path d={NECK} fill="none" stroke="rgba(0,0,0,.3)" strokeWidth="9" strokeLinejoin="round" />
      <g stroke="rgba(255,255,255,.35)" strokeWidth="1.6" strokeDasharray="5 5" fill="none">
        {SEAMS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

const TROUSERS = "M206,90 L394,90 L414,640 L324,640 L300,280 L276,640 L186,640 Z";
const JOGGER = "M206,90 L394,90 L404,600 L332,600 L300,280 L268,600 L196,600 Z";

/** Static trousers; jogger adds ribbed cuffs */
export function Trousers({ colour, className, title, jogger }: Props & { jogger?: boolean }) {
  const d = jogger ? JOGGER : TROUSERS;
  return (
    <svg viewBox="40 70 520 600" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id="shadeTr" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".14" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <path d={d} fill={colour} stroke="rgba(0,0,0,.28)" strokeWidth="2" strokeLinejoin="round" />
      <path d={d} fill="url(#shadeTr)" />
      <rect x="206" y="90" width="188" height="30" fill="rgba(0,0,0,.22)" />
      <path d="M296,120 L292,160 M304,120 L308,160" stroke="rgba(255,255,255,.55)" strokeWidth="3" strokeLinecap="round" />
      {!jogger && (
        <g fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" strokeDasharray="5 5">
          <path d="M206,330 L262,330 L262,420 L210,420" />
          <path d="M394,330 L338,330 L338,420 L390,420" />
        </g>
      )}
      {jogger && (
        <g fill="rgba(0,0,0,.25)">
          <rect x="196" y="600" width="72" height="34" rx="4" />
          <rect x="332" y="600" width="72" height="34" rx="4" />
        </g>
      )}
      <g stroke="rgba(255,255,255,.35)" strokeWidth="1.6" strokeDasharray="5 5" fill="none">
        <path d="M300,124 L300,278" />
      </g>
    </svg>
  );
}
