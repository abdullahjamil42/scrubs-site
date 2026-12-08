"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FabricBg } from "./Fabric";
import { COLOURS } from "@/data";

import { isPhone, lag } from "@/lib/motion";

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

      // Scroll out. The backdrop holds still in the viewport (it moves down exactly as far as the page
      // scrolls up), so there is no moving edge; the colour section's backdrop crossfades in over it.
      // Text and sticker drift apart and fade in the first part of the scroll.
      gsap.to(".h-clip", {
        y: () => root.current!.offsetHeight,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
      const tl = gsap.timeline({ defaults: { ease: "power1.out" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: lag(0.6) } });
      tl.to(".hl-0", { xPercent: -30, duration: 0.5 }, 0)
        .to(".hl-1", { xPercent: 24, duration: 0.5 }, 0)
        .to(".hl-2", { xPercent: -16, duration: 0.5 }, 0)
        .to(".h-headline", { opacity: 0, filter: "blur(10px)", duration: 0.4 }, 0)
        .to(".h-foot", { opacity: 0, y: -24, duration: 0.3 }, 0)
        .to(".sticker", { opacity: 0, scale: 0.6, duration: 0.35 }, 0)
        .to(".h-bg", { scale: 1.12, duration: 1, ease: "none" }, 0)
        .to(".h-dim", { opacity: 0.5, duration: 1, ease: "none" }, 0)
        .to(".sticker", { rotation: 200 }, 0);

      // Focus and lock: the garment layer is position: fixed. The first part of the scroll pulls the
      // top to the centre (the colour section's stage, measured from its layout); after that it stays
      // put while the hero leaves and the colour section's background fades in behind it.
      // There is no handoff to a second element, so nothing can flicker when the section pins.
      const fly = document.querySelector<HTMLElement>(".h-fly")!;
      const img = document.querySelector<HTMLImageElement>(".h-col")!;
      const target = document.querySelector<HTMLElement>(".cl-g")!;
      const lab = document.querySelector<HTMLElement>(".lab")!;
      // rendered size of an object-fit: contain image inside a box
      const fit = (w: number, h: number) => Math.min(w / (img.naturalWidth || 1200), h / (img.naturalHeight || 1285));
      const geo = () => {
        gsap.set(fly, { clearProps: "transform" });
        const r = fly.getBoundingClientRect();
        const px = Number(gsap.getProperty(g, "x")) || 0, py = Number(gsap.getProperty(g, "y")) || 0;
        const ax = r.left - px + r.width / 2, ay = r.top - py + r.height / 2;
        // where the lab garment sits in the viewport once the lab reaches the top: its offset inside the lab
        const stage = target.parentElement!.getBoundingClientRect(), lr = lab.getBoundingClientRect();
        const tx = stage.left + stage.width / 2, ty = stage.top - lr.top + stage.height / 2;
        return { dx: tx - ax, dy: ty - ay, s: fit(target.offsetWidth, target.offsetHeight) / fit(r.width, r.height) };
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
            damp = Math.max(0, 1 - st.progress * 4);
            if (st.progress > 0.02) {
              qx(0);
              qy(0);
            }
          },
        },
      });
      // Desktop: a quick pull into focus, then a long hold. Phone: the garment starts small and
      // grows steadily over most of the scroll, so it only takes over the screen as the colours arrive.
      const phone = isPhone();
      const d = phone ? 0.8 : 0.3;
      flyTl
        .to(fly, { x: () => g0.dx, y: () => g0.dy, scale: () => g0.s, ease: phone ? "power1.inOut" : "power3.inOut", duration: d }, 0)
        .to(fly, { rotation: -6, duration: d / 2, ease: "sine.inOut" }, 0)
        .to(fly, { rotation: 0, duration: d / 2, ease: "sine.inOut" }, d / 2)
        .to({}, { duration: 1 - d }); // locked
      // Phone: the garment sits dimmed in the hero and lights up as it comes into focus
      if (phone) flyTl.fromTo(fly, { filter: "brightness(0.7) saturate(0.85)" }, { filter: "brightness(1) saturate(1)", ease: "power1.in", duration: d }, 0);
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

      {/* The one garment on the page: it flies into the colour section, takes every colour there,
          then scrolls away with it. wrap = fixed + pointer parallax, exit = leaving with the colour
          section, fly = flight to the centre, h-garment = load-in. */}
      <div className="h-garment-wrap">
        <div className="h-exit">
          <div className="h-fly">
            <div className="h-garment">
              {COLOURS.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c.name} src={c.img} alt={i === 0 ? "Navy V-neck scrub top" : ""} aria-hidden={i > 0 || undefined} className="h-col photo" fetchPriority={i === 0 ? "high" : "low"} />
              ))}
            </div>
          </div>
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
