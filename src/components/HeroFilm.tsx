"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, FILM_STEPS } from "@/data";

import { lag, pinLen } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

type Manifest = { desktop: number; mobile: number };

const src = (set: "d" | "m", i: number) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/film/${set}/f_${String(i + 1).padStart(3, "0")}.webp`;

export default function HeroFilm({ manifest }: { manifest: Manifest }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tape = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const c = canvas.current!;
    const ctx2d = c.getContext("2d")!;
    const mobile = matchMedia("(max-width: 767px)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = mobile ? "m" : "d";
    const count = mobile ? manifest.mobile : manifest.desktop;
    const imgs: HTMLImageElement[] = new Array(count);
    const state = { frame: reduce ? count - 1 : 0 };
    let last = -1;

    const draw = (force = false) => {
      // Use the nearest frame that has loaded, so fast scrolling never shows a blank canvas
      let i = Math.round(state.frame);
      while (i > 0 && !(imgs[i]?.complete && imgs[i].naturalWidth)) i--;
      const img = imgs[i];
      if (!img?.complete || !img.naturalWidth || (i === last && !force)) return;
      last = i;
      const dpr = Math.min(devicePixelRatio, 1.5);
      const w = c.clientWidth * dpr, h = c.clientHeight * dpr;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx2d.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    const load = (i: number) => {
      const im = new Image();
      im.decoding = "async";
      im.src = src(set, i);
      im.onload = () => draw(true);
      imgs[i] = im;
    };
    // First frame now, then the rest in order once the page is idle
    load(reduce ? count - 1 : 0);
    if (reduce) { setStep(FILM_STEPS.length - 1); return; }
    const rest = setTimeout(() => { for (let i = 1; i < count; i++) load(i); }, 200);

    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: pinLen(400),
      pin: true,
      scrub: lag(0.5),
      onUpdate: (self) => {
        const p = self.progress;
        state.frame = p * (count - 1);
        draw();
        let k = 0;
        FILM_STEPS.forEach((f, j) => { if (p >= f.at) k = j; });
        setStep(k);
        tape.current?.style.setProperty("--p", String(p));
      },
    });
    const onResize = () => draw(true);
    addEventListener("resize", onResize);
    return () => { clearTimeout(rest); st.kill(); removeEventListener("resize", onResize); };
  }, [manifest]);

  const cur = FILM_STEPS[step];

  return (
    <section ref={root} className="film" aria-label={`${BRAND} scrubs`}>
      <canvas ref={canvas} className="film-canvas" aria-hidden="true" />
      <div className="film-shade" aria-hidden="true" />

      <div className="film-copy">
        <h1>Scrubs we cut and stitch ourselves</h1>
        <p className="lede">Tops, trousers and full sets for doctors, nurses and students. Order online, pay on delivery.</p>
        <div className="actions">
          <a className="btn primary" href="#shop">Shop scrubs</a>
          <a className="btn quiet on-film" href="#bulk">Order for a ward</a>
        </div>
      </div>

      <div className="film-step" aria-live="polite" key={step}>
        <span className="mono step-n">{String(step + 1).padStart(2, "0")} / {String(FILM_STEPS.length).padStart(2, "0")}</span>
        <span className="step-label">{cur.label}</span>
        <span className="step-line">{cur.line}</span>
      </div>

      <div ref={tape} className="tape" aria-hidden="true">
        <div className="ticks" />
        <div className="marker" />
      </div>
    </section>
  );
}
