"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FabricBg } from "./Fabric";
import { COLOURS } from "@/data";

import { isPhone, lag, pinLen } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const MOOD = ["Night shift classic", "Calm on the ward", "Main character energy", "Loud, in a good way", "Goes with everything"];

export default function ColourLab() {
  const root = useRef<HTMLElement>(null);

  // Each colour name fills at most 94% of the screen width (they differ a lot in length)
  useEffect(() => {
    const words = Array.from(root.current!.querySelectorAll<HTMLElement>(".cl-word"));
    const fitWords = () =>
      words.forEach((w) => {
        w.style.fontSize = "";
        const max = innerWidth * 0.94;
        if (w.scrollWidth > max) w.style.fontSize = `${(parseFloat(getComputedStyle(w).fontSize) * max) / w.scrollWidth}px`;
      });
    fitWords();
    document.fonts?.ready.then(fitWords);
    addEventListener("resize", fitWords);
    return () => removeEventListener("resize", fitWords);
  }, []);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const n = COLOURS.length;
      // the garment shown here is the hero's fixed one (it has one image per colour)
      const cols = Array.from(document.querySelectorAll<HTMLElement>(".h-col"));
      gsap.set(cols.slice(1), { opacity: 0, scale: 0.92, rotation: 6 });
      gsap.set(".cl-word:not(:first-child)", { clipPath: "inset(100% 0 0 0)" });
      gsap.set(".cl-mood:not(:first-child)", { opacity: 0, y: 16 });

      // Entry: the background layers hold still in the viewport while the section rises,
      // so it reads as the backdrop changing behind the locked garment rather than a new section sliding in
      // Phones: the layers are position: fixed in CSS instead (a script chasing native touch scroll
      // lags a frame and shakes), and the section's clip-path cuts them off at its bottom edge.
      if (!isPhone()) gsap.fromTo(
        [".cl-bg", ".cl-shade", ".cl-words"],
        { y: () => -root.current!.offsetHeight },
        // start one section-height below the top (not "top bottom"): the section is the large viewport
        // tall on phones, so the scroll distance has to match it exactly or the backdrop drifts
        { y: 0, ease: "none", scrollTrigger: { trigger: root.current, start: () => `top top+=${root.current!.offsetHeight}`, end: "top top", scrub: true, invalidateOnRefresh: true } }
      );
      // crossfade over the hero's backdrop; the outlined colour word and caption follow a little later
      gsap.from([".cl-bg", ".cl-shade"], { opacity: 0, ease: "sine.inOut", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 15%", scrub: true } });
      gsap.from(".cl-words", { opacity: 0, scale: 1.06, ease: "power1.out", scrollTrigger: { trigger: root.current, start: "top 40%", end: "top top", scrub: true } });
      gsap.from(".cl-side", { opacity: 0, y: 24, ease: "power1.out", scrollTrigger: { trigger: root.current, start: "top 35%", end: "top top", scrub: true } });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: root.current, start: "top top", end: pinLen(n * 90), pin: true, scrub: lag(0.7) },
      });
      for (let i = 1; i < n; i++) {
        const at = i - 1 + 0.3;
        tl.to(".cl-tint", { backgroundColor: COLOURS[i].hex, duration: 0.7 }, at)
          .to(cols[i - 1], { opacity: 0, scale: 1.08, rotation: -6, duration: 0.7 }, at)
          .to(cols[i], { opacity: 1, scale: 1, rotation: 0, duration: 0.7 }, at)
          .to(`.cl-word:nth-child(${i})`, { clipPath: "inset(0 0 100% 0)", duration: 0.6 }, at)
          .to(`.cl-word:nth-child(${i + 1})`, { clipPath: "inset(0% 0 0 0)", duration: 0.6 }, at + 0.1)
          .to(`.cl-mood:nth-child(${i})`, { opacity: 0, y: -16, duration: 0.3 }, at)
          .to(`.cl-mood:nth-child(${i + 1})`, { opacity: 1, y: 0, duration: 0.3 }, at + 0.35)
          .to(".cl-count-n", { innerText: i + 1, snap: { innerText: 1 }, duration: 0.01 }, at + 0.35);
      }
      tl.to({}, { duration: 0.4 });

      // After the last colour the section scrolls away, and the fixed garment leaves with it at the same speed
      const exit = document.querySelector<HTMLElement>(".h-exit")!;
      gsap.fromTo(
        exit,
        { y: 0 },
        {
          y: () => -innerHeight,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            start: () => tl.scrollTrigger!.end,
            end: () => tl.scrollTrigger!.end + innerHeight,
            scrub: true,
            invalidateOnRefresh: true,
            onLeave: () => gsap.set(exit, { autoAlpha: 0 }),
            onEnterBack: () => gsap.set(exit, { autoAlpha: 1 }),
          },
        }
      );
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

      {/* Layout target for the hero garment's flight; shows its own garment only with reduced motion */}
      <div className="cl-stage">
        {COLOURS.map((c) => (
          <div key={c.name} className="cl-g">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.img} alt={`${c.name} scrub top`} className="cl-svg photo" loading="lazy" />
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
