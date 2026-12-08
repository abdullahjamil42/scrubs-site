"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, WHATSAPP } from "@/data";


gsap.registerPlugin(ScrollTrigger);

const STICKERS = [
  { t: "Names embroidered", r: -8 },
  { t: "Hospital logo", r: 6 },
  { t: "XS to 3XL", r: -4 },
  { t: "Bulk pricing", r: 9 },
];

export function Ward() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // a longer scroll range and a softer scrub than elsewhere, so the words and stickers settle slowly
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 90%", end: "center 30%", scrub: 1.2 } });
      tl.from(".w-line", { yPercent: 100, stagger: 0.2, ease: "power2.out" }).from(
        ".w-sticker",
        { y: 200, x: (i) => (i % 2 ? 120 : -120), rotation: (i) => (i % 2 ? 40 : -40), opacity: 0, stagger: 0.15, ease: "power2.out" },
        0.3
      );
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="ward" className="ward">
      <h2 className="display w-h" aria-label="Kit out the whole ward">
        <span className="w-mask">
          <span className="w-line">Kit out</span>
        </span>
        <span className="w-mask">
          <span className="w-line">the whole</span>
        </span>
        <span className="w-mask">
          <span className="w-line lime-t">ward</span>
        </span>
      </h2>
      <div className="w-stickers">
        {STICKERS.map((s) => (
          <span key={s.t} className="w-sticker" style={{ rotate: `${s.r}deg` }}>
            {s.t}
          </span>
        ))}
      </div>
      <div className="w-cta">
        <p className="muted">Ten sets or more, in your colours, with names or your hospital logo on the chest.</p>
        <a className="btn lime magnetic" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          Get a quote on WhatsApp
        </a>
      </div>
    </section>
  );
}

export function BigFoot() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".bf-ch", { yPercent: 100, stagger: 0.06, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".bf-word", start: "top 95%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={root} className="bigfoot">
      <div className="bf-row">
        <span className="muted">Cash on delivery across Pakistan</span>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        <a href="#">Instagram</a>
        <a href="#">TikTok</a>
        <span className="credit">Product image: Magnific</span>
      </div>
      <div className="bf-word display" aria-label={BRAND}>
        {BRAND.split("").map((c, i) => (
          <span key={i} className="bf-mask" aria-hidden="true">
            <span className="bf-ch">{c}</span>
          </span>
        ))}
      </div>
    </footer>
  );
}

/** Dot cursor that inverts what it passes over, and magnetic buttons */
export function Cursor() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dot = document.querySelector<HTMLElement>(".cursor")!;
    dot.style.display = "block";
    const x = gsap.quickTo(dot, "x", { duration: 0.25, ease: "power3.out" });
    const y = gsap.quickTo(dot, "y", { duration: 0.25, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const hit = (e.target as HTMLElement).closest("a, button");
      dot.classList.toggle("big", !!hit);
    };
    addEventListener("pointermove", move);

    const mags = Array.from(document.querySelectorAll<HTMLElement>(".magnetic"));
    const handlers = mags.map((el) => {
      const mx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const my = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      const m = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3);
        my((e.clientY - r.top - r.height / 2) * 0.3);
      };
      const l = () => {
        mx(0);
        my(0);
      };
      el.addEventListener("pointermove", m);
      el.addEventListener("pointerleave", l);
      return { el, m, l };
    });
    return () => {
      removeEventListener("pointermove", move);
      handlers.forEach(({ el, m, l }) => {
        el.removeEventListener("pointermove", m);
        el.removeEventListener("pointerleave", l);
      });
    };
  }, []);
  return <div className="cursor" aria-hidden="true" />;
}
