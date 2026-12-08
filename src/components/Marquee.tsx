"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { lag } from "@/lib/motion";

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
      const skew = gsap.quickTo(".mq-row", "skewX", { duration: 0.4, ease: "power3.out" });
      gsap.fromTo(".mq-a", { xPercent: 0 }, { xPercent: -33, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: lag(0.4) } });
      gsap.fromTo(
        ".mq-b",
        { xPercent: -33 },
        {
          xPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: lag(0.4),
            onUpdate: (self) => skew(gsap.utils.clamp(-12, 12, self.getVelocity() / -250)),
          },
        }
      );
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
