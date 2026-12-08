import { PIECES, NECK, SEAMS } from "./Garment";
import { FabricFilter } from "./Fabric";

const TROUSERS = "M206,90 L394,90 L414,640 L324,640 L300,280 L276,640 L186,640 Z";
const JOGGER = "M206,90 L394,90 L404,600 L332,600 L300,280 L268,600 L196,600 Z";

/** A garment cut out of procedural fabric, with seams and a soft shadow. */
export function FabricGarment({ kind, colour, id, className, title }: { kind: "top" | "trousers" | "jogger"; colour: string; id: string; className?: string; title?: string }) {
  const paths = kind === "top" ? PIECES.map((p) => p.d) : [kind === "jogger" ? JOGGER : TROUSERS];
  return (
    <svg viewBox="40 60 520 610" className={className} role="img" aria-label={title}>
      <defs>
        <FabricFilter id={`${id}-f`} colour={colour} fold={[0.009, 0.0025]} scale={14} elevation={50} />
        <clipPath id={`${id}-c`}>
          {paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </clipPath>
        <linearGradient id={`${id}-g`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
      </defs>
      <g style={{ filter: "drop-shadow(0 24px 30px rgba(0,0,0,.45))" }}>
        <g clipPath={`url(#${id}-c)`}>
          <rect x="40" y="60" width="520" height="610" filter={`url(#${id}-f)`} />
          <rect x="40" y="60" width="520" height="610" fill={`url(#${id}-g)`} />
        </g>
        {paths.map((d) => (
          <path key={d + "o"} d={d} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="2" strokeLinejoin="round" />
        ))}
        {kind === "top" && (
          <>
            <path d={NECK} fill="none" stroke="rgba(0,0,0,.4)" strokeWidth="10" strokeLinejoin="round" />
            <g stroke="rgba(255,255,255,.3)" strokeWidth="1.4" strokeDasharray="5 4" fill="none">
              {SEAMS.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </>
        )}
        {kind !== "top" && (
          <>
            <rect x="206" y="90" width="188" height="30" fill="rgba(0,0,0,.3)" />
            <path d="M296,120 L292,165 M304,120 L308,165" stroke="rgba(255,255,255,.6)" strokeWidth="3" strokeLinecap="round" />
            <path d="M300,124 L300,276" stroke="rgba(255,255,255,.3)" strokeWidth="1.4" strokeDasharray="5 4" />
            {kind === "jogger" && (
              <g fill="rgba(0,0,0,.3)">
                <rect x="196" y="600" width="72" height="30" rx="4" />
                <rect x="332" y="600" width="72" height="30" rx="4" />
              </g>
            )}
          </>
        )}
      </g>
    </svg>
  );
}
