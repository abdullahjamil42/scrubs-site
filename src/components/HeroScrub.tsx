"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PIECES, NECK, SEAMS, TAGS } from "./Garment";
import { BRAND, COLOURS, DETAILS, STEPS } from "@/data";

gsap.registerPlugin(ScrollTrigger);

// Where each piece lies on the cutting mat before it is stitched: x, y, rotation
const LAYOUT: Record<string, [number, number, number]> = {
  frontL: [-170, 20, -6],
  frontR: [170, 20, 6],
  sleeveL: [-232, -40, -14],
  sleeveR: [232, -40, 14],
  pocketC: [-66, -170, -4],
  pocketL: [64, -190, 5],
  pocketR: [-64, -10, -5],
};

const CHALK = "rgba(255,255,255,0.8)";
const SEAM = "rgba(0,0,0,0.28)";
const SWATCH_STEP = 0.7;
const COLOUR_ORDER = [0, 1, 2, 3, 4, 0];

export default function HeroScrub() {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [colour, setColour] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = svg.current!;
    const q = gsap.utils.selector(s);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setStep(STEPS.length - 1);
      setReady(true);
      return;
    }

    const ctx = gsap.context(() => {
      // Start state: flat pieces with chalk outlines, nothing stitched
      PIECES.forEach((p) => {
        const [x, y, r] = LAYOUT[p.id];
        gsap.set(q(`#${p.id}`), { x, y, rotation: r, transformOrigin: "50% 50%" });
      });
      gsap.set(q(".fab"), { attr: { "fill-opacity": 0, stroke: CHALK, "stroke-dasharray": "7 6" } });
      gsap.set(q(".shade, .neck"), { opacity: 0 });
      gsap.set(q(".reveal"), { attr: { "stroke-dashoffset": 1 } });
      gsap.set(q(".tag"), { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(q(".plabel"), { opacity: 1 });

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      tl.addLabel("cut")
        .to({}, { duration: 0.6 })
        .addLabel("stitch")
        .to(q(".piece"), { x: 0, y: 0, rotation: 0, duration: 2, stagger: 0.08, ease: "power2.inOut" })
        .to(q(".plabel"), { opacity: 0, duration: 0.5 }, "<")
        .to(q(".reveal"), { attr: { "stroke-dashoffset": 0 }, duration: 1.4, stagger: 0.05 })
        .to(q(".neck"), { opacity: 1, duration: 0.4 }, "<0.4")
        .addLabel("fabric")
        .to(q(".fab"), { attr: { "fill-opacity": 1, stroke: SEAM, "stroke-dasharray": "7 0" }, duration: 1 })
        .to(q(".shade"), { opacity: 1, duration: 1 }, "<")
        .addLabel("colour");
      COLOUR_ORDER.slice(1).forEach((i) => tl.to(q(".fab"), { attr: { fill: COLOURS[i].hex }, duration: SWATCH_STEP }));
      tl.addLabel("details")
        .to(q(".tag"), { scale: 1, duration: 0.5, stagger: 0.25, ease: "back.out(2)" })
        .to({}, { duration: 0.8 });

      const dur = tl.duration();
      const marks = ["cut", "stitch", "fabric", "colour", "details"].map((l) => tl.labels[l] / dur);
      const colourStart = tl.labels.colour;

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "+=420%",
        pin: true,
        scrub: 0.6,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          let i = 0;
          marks.forEach((m, k) => {
            if (p >= m - 0.001) i = k;
          });
          setStep(i);
          const t = p * dur;
          const k = Math.min(COLOUR_ORDER.length - 1, Math.max(0, Math.round((t - colourStart) / SWATCH_STEP)));
          setColour(COLOUR_ORDER[k]);
          tape.current?.style.setProperty("--p", String(p));
        },
      });
    }, s);

    setReady(true);
    return () => ctx.revert();
  }, []);

  const current = STEPS[step];

  return (
    <section ref={root} className="hero" aria-label={`${BRAND} scrubs`}>
      <div className="hero-grid">
        <div className="hero-copy">
          <h1>Scrubs we cut and stitch ourselves</h1>
          <p className="lede">
            Tops, trousers and full sets for doctors, nurses and students. Order online, pay on delivery.
          </p>

          <div className="step" aria-live="polite">
            <span className="mono step-n">
              {String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
            </span>
            <span className="step-label">{current.label}</span>
            <span className="step-line">{current.line}</span>
          </div>

          <ol className={`details ${step === STEPS.length - 1 ? "on" : ""}`}>
            {DETAILS.map((d, i) => (
              <li key={d}>
                <span className="tag-n mono">{i + 1}</span>
                {d}
              </li>
            ))}
          </ol>

          <div className="actions">
            <a className="btn primary" href="#shop">
              Shop scrubs
            </a>
            <a className="btn quiet" href="#bulk">
              Order for a ward
            </a>
          </div>
        </div>

        <div className={`stage ${ready ? "ready" : ""}`}>
          <svg ref={svg} viewBox="-200 -20 1000 760" className="mat" role="img" aria-label="A scrub top being assembled on a cutting mat">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse" x="-200" y="-20">
                <path d="M40 0 L0 0 0 40" fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1" />
              </pattern>
              <linearGradient id="shade" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".16" />
                <stop offset=".55" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity=".3" />
              </linearGradient>
              <mask id="seamMask" maskUnits="userSpaceOnUse" x="-200" y="-20" width="1000" height="760">
                {SEAMS.map((d) => (
                  <path key={d} className="reveal" d={d} pathLength={1} strokeDasharray="1 1" stroke="#fff" strokeWidth="10" fill="none" />
                ))}
              </mask>
            </defs>

            <rect x="-196" y="-16" width="992" height="752" rx="18" fill="var(--mat)" />
            <rect x="-196" y="-16" width="992" height="752" rx="18" fill="url(#grid)" />
            <g className="ruler mono" fill="var(--chalk-yellow)" fontSize="14">
              {Array.from({ length: 24 }, (_, i) => (
                <text key={i} x={-160 + i * 40} y="8" textAnchor="middle">
                  {i + 1}
                </text>
              ))}
            </g>

            <g className="garment" filter="drop-shadow(0 10px 14px rgba(0,0,0,.28))">
              {PIECES.map((p) => (
                <g key={p.id} id={p.id} className="piece">
                  <path className="fab" d={p.d} fill={COLOURS[0].hex} stroke={SEAM} strokeWidth="2.2" strokeLinejoin="round" />
                  <path className="shade" d={p.d} fill="url(#shade)" />
                  <text className="plabel mono" x={p.label[0]} y={p.label[1]} textAnchor="middle" fontSize="15" fill="var(--chalk-yellow)">
                    {p.name}
                  </text>
                </g>
              ))}
              <path className="neck" d={NECK} fill="none" stroke="rgba(0,0,0,.32)" strokeWidth="10" strokeLinejoin="round" />
              <g mask="url(#seamMask)" stroke="rgba(255,255,255,.55)" strokeWidth="1.8" strokeDasharray="6 5" fill="none">
                {SEAMS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              {TAGS.map(([x, y], i) => (
                <g key={i} className="tag">
                  <circle cx={x} cy={y} r="17" fill="var(--chalk-yellow)" />
                  <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="500" fill="#14181a" className="mono">
                    {i + 1}
                  </text>
                </g>
              ))}
            </g>
          </svg>

          <ul className="swatches" aria-label="Colours">
            {COLOURS.map((c, i) => (
              <li key={c.name} className={i === colour && step >= 3 ? "on" : ""}>
                <span className="dot" style={{ background: c.hex }} />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={tape} className="tape" aria-hidden="true">
        <div className="ticks" />
        <div className="marker" />
      </div>
    </section>
  );
}
