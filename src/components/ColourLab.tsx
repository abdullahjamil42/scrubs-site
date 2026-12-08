"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FabricBg } from "./Fabric";
import { FabricGarment } from "./FabricGarment";
import { COLOURS } from "@/data";

gsap.registerPlugin(ScrollTrigger);

const MOOD = ["Night shift classic", "Calm on the ward", "Main character energy", "Loud, in a good way", "Goes with everything"];

export default function ColourLab() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const n = COLOURS.length;
      gsap.set(".cl-g:not(:first-child)", { opacity: 0, scale: 0.92, rotation: 6 });
      gsap.set(".cl-word:not(:first-child)", { clipPath: "inset(100% 0 0 0)" });
      gsap.set(".cl-mood:not(:first-child)", { opacity: 0, y: 16 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: root.current, start: "top top", end: `+=${n * 90}%`, pin: true, scrub: 0.7 },
      });
      for (let i = 1; i < n; i++) {
        const at = i - 1 + 0.3;
        tl.to(".cl-tint", { backgroundColor: COLOURS[i].hex, duration: 0.7 }, at)
          .to(`.cl-g:nth-child(${i})`, { opacity: 0, scale: 1.08, rotation: -6, duration: 0.7 }, at)
          .to(`.cl-g:nth-child(${i + 1})`, { opacity: 1, scale: 1, rotation: 0, duration: 0.7 }, at)
          .to(`.cl-word:nth-child(${i})`, { clipPath: "inset(0 0 100% 0)", duration: 0.6 }, at)
          .to(`.cl-word:nth-child(${i + 1})`, { clipPath: "inset(0% 0 0 0)", duration: 0.6 }, at + 0.1)
          .to(`.cl-mood:nth-child(${i})`, { opacity: 0, y: -16, duration: 0.3 }, at)
          .to(`.cl-mood:nth-child(${i + 1})`, { opacity: 1, y: 0, duration: 0.3 }, at + 0.35)
          .to(".cl-count-n", { innerText: i + 1, snap: { innerText: 1 }, duration: 0.01 }, at + 0.35);
      }
      tl.to({}, { duration: 0.4 });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="colours" className="lab">
      <div className="cl-bg">
        <FabricBg id="clbg" colour="#ffffff" className="fill" />
        <div className="cl-tint tint" style={{ background: COLOURS[0].hex }} />
      </div>
      <div className="cl-shade" />

      <div className="cl-words" aria-hidden="true">
        {COLOURS.map((c) => (
          <span key={c.name} className="cl-word display">
            {c.name}
          </span>
        ))}
      </div>

      <div className="cl-stage">
        {COLOURS.map((c) => (
          <div key={c.name} className="cl-g">
            <FabricGarment kind="top" colour={c.hex} id={`cl-${c.name.replace(/\s/g, "")}`} className="cl-svg" title={`${c.name} scrub top`} />
          </div>
        ))}
      </div>

      <div className="cl-side">
        <span className="mono cl-count">
          <span className="cl-count-n">1</span> / {COLOURS.length}
        </span>
        <h2 className="cl-title">Five colours. Same fit.</h2>
        <div className="cl-moods">
          {MOOD.map((m) => (
            <span key={m} className="cl-mood">
              {m}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
