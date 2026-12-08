"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FabricBg } from "./Fabric";
import { COLOURS } from "@/data";

gsap.registerPlugin(ScrollTrigger);

const LINES = ["Scrubs for", "the 3am", "round"];

function Chars({ text }: { text: string }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span key={i} className="ch" aria-hidden="true">
          {ch === " " ? " " : ch}
        </span>
      ))}
    </>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      // Load: letters rise out of their lines, garment drops in
      gsap.from(".hero2 .ch", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.025, delay: 0.1 });
      gsap.from(".h-garment", { y: 80, rotation: 8, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.3 });
      gsap.from(".h-foot > *, .sticker", { y: 24, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08, delay: 0.6 });

      // Pointer parallax on the garment
      const g = document.querySelector<HTMLElement>(".h-garment-wrap");
      const qx = gsap.quickTo(g, "x", { duration: 0.8, ease: "power3.out" });
      const qy = gsap.quickTo(g, "y", { duration: 0.8, ease: "power3.out" });
      let damp = 1; // parallax fades out while the garment flies, so the handoff lands exactly
      const onMove = (e: PointerEvent) => {
        qx((e.clientX / innerWidth - 0.5) * 30 * damp);
        qy((e.clientY / innerHeight - 0.5) * 20 * damp);
      };
      addEventListener("pointermove", onMove);

      // Scroll out: lines split apart, garment pushes towards the camera, everything dims into the next scene
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      tl.to(".hl-0", { xPercent: -40 }, 0)
        .to(".hl-1", { xPercent: 30 }, 0)
        .to(".hl-2", { xPercent: -20 }, 0)
        .to(".h-headline", { opacity: 0, filter: "blur(12px)" }, 0.2)
        .to(".h-bg", { scale: 1.25 }, 0)
        .to(".h-dim", { opacity: 1 }, 0)
        .to(".sticker", { rotation: 200 }, 0);

      // Flight: the hero top travels down into the colour section and becomes its first garment.
      // Positions are measured from layout, so it lands on the .cl-g it hands over to.
      const fly = document.querySelector<HTMLElement>(".h-fly")!;
      const img = document.querySelector<HTMLImageElement>(".h-garment")!;
      const target = document.querySelector<HTMLElement>(".cl-g")!;
      const lab = document.querySelector<HTMLElement>(".lab")!;
      // rendered size of an object-fit: contain image inside a box
      const fit = (w: number, h: number) => Math.min(w / (img.naturalWidth || 1200), h / (img.naturalHeight || 1285));
      const docRect = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, h: r.height };
      };
      const geo = () => {
        gsap.set(fly, { clearProps: "transform" });
        const a = docRect(fly);
        // .cl-g may carry transforms from the lab timeline; use its untransformed box
        const t = docRect(target.parentElement!);
        const tw = target.offsetWidth, th = target.offsetHeight;
        return { dx: t.x - a.x, dy: t.y - a.y, s: fit(tw, th) / fit(a.w, a.h) };
      };
      let g0 = geo();
      const flyTl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          endTrigger: lab,
          end: "top top",
          scrub: true,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            g0 = geo();
          },
          onUpdate: (st) => {
            damp = 1 - st.progress;
            if (st.progress > 0.02) {
              qx(0);
              qy(0);
            }
          },
          // handoff: at the lab's pin the real lab garment takes over
          onLeave: () => {
            lab.classList.add("caught");
            fly.style.visibility = "hidden";
          },
          onEnterBack: () => {
            lab.classList.remove("caught");
            fly.style.visibility = "";
          },
        },
      });
      flyTl
        .to(fly, { x: () => g0.dx, y: () => g0.dy, scale: () => g0.s, ease: "power2.inOut", duration: 1 }, 0)
        .to(fly, { rotation: -9, duration: 0.5, ease: "sine.inOut" }, 0)
        .to(fly, { rotation: 0, duration: 0.5, ease: "sine.inOut" }, 0.5);
      if (scrollY > 0) ScrollTrigger.refresh();

      return () => removeEventListener("pointermove", onMove);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hero2">
      <div className="h-clip">
        <div className="h-bg">
          <FabricBg id="hbg" colour="#ffffff" className="fill" />
          <div className="tint" style={{ background: COLOURS[0].hex }} />
        </div>
        <div className="h-vignette" />
        <div className="h-dim" />
      </div>

      <div className="h-garment-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="h-fly">
          <img src={COLOURS[0].img} alt="Navy V-neck scrub top" className="h-garment photo" fetchPriority="high" />
        </div>
      </div>

      <h1 className="h-headline" aria-label="Scrubs for the 3am round">
        {LINES.map((l, i) => (
          <span key={l} className={`hl hl-${i}`}>
            <Chars text={l} />
          </span>
        ))}
      </h1>

      <svg className="sticker" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="ring" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="var(--lime)" />
        <text fontSize="17" letterSpacing="2.4" fill="#0b0c0c" className="mono">
          <textPath href="#ring">cash on delivery · all of pakistan · </textPath>
        </text>
        <text x="100" y="112" textAnchor="middle" fontSize="40" fill="#0b0c0c" className="display">
          COD
        </text>
      </svg>

      <div className="h-foot">
        <p className="h-lede">Tops, trousers and full sets for doctors, nurses and students. Cut and stitched in-house.</p>
        <div className="actions">
          <a className="btn lime magnetic" href="#range">
            Shop the drop
          </a>
          <a className="btn ghost magnetic" href="#ward">
            Kit out a ward
          </a>
        </div>
        <span className="scroll-hint mono">scroll</span>
      </div>
    </section>
  );
}
