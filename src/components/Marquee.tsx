"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const A = ["Bound V-neck", "Three pockets", "Unisex fit", "XS to 3XL", "Breathable"];
const B = ["Built for 12-hour shifts", "Cash on delivery", "Names embroidered", "Made in Pakistan"]; // PLACEHOLDER claims

function Row({ items, cls }: { items: string[]; cls: string }) {
  const all = [...items, ...items, ...items];
  return (
    <div className={`mq-row ${cls}`}>
      {all.map((t, i) => (
        <span key={i} className={`mq-item display ${i % 2 ? "outline" : ""}`}>
          {t}
          <span className="mq-star" aria-hidden="true">
            ✕
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // The rows move on their own all the time (one copy of the text = 33.333% of a row, so the loop
      // is seamless). Scrolling speeds them up in the scroll direction and skews them a little.
      const a = root.current!.querySelector<HTMLElement>(".mq-a")!;
      const b = root.current!.querySelector<HTMLElement>(".mq-b")!;
      const setA = gsap.quickSetter(a, "xPercent");
      const setB = gsap.quickSetter(b, "xPercent");
      const skew = gsap.quickTo(".mq-row", "skewX", { duration: 0.4, ease: "power3.out" });
      const wrap = gsap.utils.wrap(-100 / 3, 0);
      let pos = 0, boost = 0, dir = 1, visible = false;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (visible = self.isActive),
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (v) dir = v > 0 ? 1 : -1;
          boost = Math.min(Math.abs(v) / 300, 8);
          skew(gsap.utils.clamp(-12, 12, v / -250));
        },
      });
      const tick = (_t: number, dt: number) => {
        if (!visible) return;
        boost *= 0.92;
        pos += dir * (1 + boost) * dt * 0.0007; // a slow drift at rest (about 60px a second on a phone)
        setA(wrap(-pos));
        setB(wrap(pos - 100 / 3));
        if (boost < 0.05) skew(0);
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        st.kill();
      };
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="mq" aria-label="Features">
      <Row items={A} cls="mq-a" />
      <Row items={B} cls="mq-b" />
    </section>
  );
}
