// Procedural cloth: turbulence lit from the upper right reads as draped fabric, multiplied by the scrub colour.
// The flood colour can be tweened (attr "flood-color") to blend between colours.

export function FabricFilter({ id, colour, fold = [0.0032, 0.0007], scale = 34, octaves = 2, weave = true, elevation = 38 }: { id: string; colour: string; fold?: [number, number]; scale?: number; octaves?: number; weave?: boolean; elevation?: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={`${fold[0]} ${fold[1]}`} numOctaves={octaves} seed="7" result="folds" />
      <feDiffuseLighting in="folds" surfaceScale={scale} lightingColor="#ffffff" diffuseConstant="1.1" result="lit">
        <feDistantLight azimuth="-40" elevation={elevation} />
      </feDiffuseLighting>
      {weave ? (
        <>
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves="1" seed="2" result="w" />
          <feColorMatrix in="w" type="saturate" values="0" result="wg0" />
          <feComponentTransfer in="wg0" result="wg">
            <feFuncR type="linear" slope="0.35" intercept="0.72" />
            <feFuncG type="linear" slope="0.35" intercept="0.72" />
            <feFuncB type="linear" slope="0.35" intercept="0.72" />
          </feComponentTransfer>
          <feBlend in="lit" in2="wg" mode="multiply" result="woven" />
        </>
      ) : (
        <feOffset in="lit" result="woven" />
      )}
      <feFlood className="fab-colour" floodColor={colour} result="c" />
      <feBlend in="woven" in2="c" mode="multiply" />
    </filter>
  );
}

/** Full-bleed fabric background */
export function FabricBg({ id, colour, className }: { id: string; colour: string; className?: string }) {
  return (
    <svg className={className} preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 1000" aria-hidden="true">
      <defs>
        <FabricFilter id={id} colour={colour} />
      </defs>
      <rect width="1600" height="1000" filter={`url(#${id})`} />
    </svg>
  );
}
