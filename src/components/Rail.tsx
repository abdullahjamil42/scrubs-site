"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COLOURS, PRODUCTS, pkr, type Product } from "@/data";
import { FabricGarment } from "./FabricGarment";

import { lag, isPhone } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

function Card({ p, n }: { p: Product; n: number }) {
  const [c, setC] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const col = COLOURS[c];

  // Tilt toward the pointer
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: x * 10, rotateX: -y * 10, duration: 0.4, ease: "power3.out" });
  };
  const onLeave = () => gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.6, ease: "power3.out" });

  return (
    <article ref={ref} className="pcard" onPointerMove={onMove} onPointerLeave={onLeave} style={{ ["--c" as string]: col.hex }}>
      <div className="pcard-glow" />
      <span className="pcard-n mono">{String(n).padStart(2, "0")}</span>
      <div className="pcard-art">
        {p.kind === "set" ? (
          // PLACEHOLDER: no trouser photo yet, the set shows its top
          // eslint-disable-next-line @next/next/no-img-element
          <img src={col.img} alt={`${p.name} in ${col.name}`} className="pcard-svg photo" loading="lazy" />
        ) : (
          p.kind === "top" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={col.img} alt={`${p.name} in ${col.name}`} className="pcard-svg photo" loading="lazy" />
          ) : (
            <FabricGarment kind={p.kind === "jogger" ? "jogger" : "trousers"} colour={col.hex} id={`${p.id}-${c}`} className="pcard-svg" title={`${p.name} in ${col.name}`} />
          )
        )}
      </div>
      <div className="pcard-body">
        <div className="pcard-row">
          <h3 className="display">{p.name}</h3>
          <span className="mono pcard-price">{pkr(p.price)}</span>
        </div>
        <p className="pcard-note">{p.note}</p>
        <div className="pcard-row">
          <div className="picker" role="radiogroup" aria-label={`${p.name} colour`}>
            {COLOURS.map((k, i) => (
              <button key={k.name} role="radio" aria-checked={i === c} aria-label={k.name} title={k.name} className={`chip ${i === c ? "on" : ""}`} style={{ background: k.hex }} onClick={() => setC(i)} />
            ))}
          </div>
          <button className="btn lime sm magnetic">Add to bag</button>
        </div>
      </div>
    </article>
  );
}

export default function Rail() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    const ctx = gsap.context(() => {
      const t = track.current!;
      const dist = () => t.scrollWidth - innerWidth;
      // Phones swipe the track natively (CSS scroll-snap); desktops get the pinned horizontal scroll
      // The sideways move takes twice its own distance in scroll (at least a screen and a half), then holds
      // on the last card for a moment before the section scrolls away.
      if (!isPhone()) {
        const tl = gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${Math.max(dist() * 2, innerHeight * 1.5) * 1.15}`, pin: true, scrub: lag(0.8), invalidateOnRefresh: true },
          })
          .to(t, { x: () => -dist(), ease: "none", duration: 1 })
          .to({}, { duration: 0.15 });

        // Swipe / drag the track sideways: the pinned scene is driven by scroll, so a drag of dx px
        // becomes the matching scroll distance and the timeline follows.
        const st = tl.scrollTrigger!;
        let startX = 0, startY = 0, dragging = false, down = false, moved = false;
        const px = () => (st.end - st.start) / 1.15 / Math.max(dist(), 1); // scroll px per track px
        const onDown = (e: PointerEvent) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          if ((e.target as HTMLElement).closest("button, a, input")) return;
          down = true; dragging = false; moved = false;
          startX = e.clientX; startY = scrollY;
        };
        const onMoveDrag = (e: PointerEvent) => {
          if (!down) return;
          const dx = e.clientX - startX;
          if (!dragging && Math.abs(dx) > 6) {
            dragging = true; moved = true;
            t.setPointerCapture(e.pointerId);
            t.classList.add("dragging");
          }
          if (dragging) scrollTo({ top: startY - dx * px(), behavior: "instant" as ScrollBehavior });
        };
        const onUp = () => { down = false; dragging = false; t.classList.remove("dragging"); };
        const onClickCapture = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
        t.addEventListener("pointerdown", onDown);
        t.addEventListener("pointermove", onMoveDrag);
        t.addEventListener("pointerup", onUp);
        t.addEventListener("pointercancel", onUp);
        t.addEventListener("click", onClickCapture, true);
        cleanup = () => {
          t.removeEventListener("pointerdown", onDown);
          t.removeEventListener("pointermove", onMoveDrag);
          t.removeEventListener("pointerup", onUp);
          t.removeEventListener("pointercancel", onUp);
          t.removeEventListener("click", onClickCapture, true);
        };
      }
      gsap.from(".pcard", { y: 120, rotation: (i) => (i % 2 ? 6 : -6), opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => { cleanup(); ctx.revert(); };
  }, []);

  return (
    <section ref={root} id="range" className="rail">
      {/* phones: the intro sits above the swipe carousel */}
      <div className="rail-intro rail-head">
        <span className="mono lime-t">The drop · 4 pieces</span>
        <h2 className="display rail-h">The range</h2>
        <p className="muted">Tap a colour on any piece. Swipe →</p>
      </div>
      <div ref={track} className="rail-track">
        <div className="rail-intro">
          <span className="mono lime-t">The drop · 4 pieces</span>
          <h2 className="display rail-h">The range</h2>
          <p className="muted">Tap a colour on any piece. Keep scrolling →</p>
        </div>
        {PRODUCTS.map((p, i) => (
          <Card key={p.id} p={p} n={i + 1} />
        ))}
        <div className="rail-end">
          <h2 className="display">Not sure on size?</h2>
          <a className="btn ghost magnetic" href="#sizes">
            Size guide
          </a>
        </div>
      </div>
    </section>
  );
}
