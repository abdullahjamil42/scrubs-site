import fs from "node:fs";
import path from "node:path";
import Hero from "@/components/Hero";
import ColourLab from "@/components/ColourLab";
import Marquee from "@/components/Marquee";
import Rail from "@/components/Rail";
import HeroFilm from "@/components/HeroFilm";
import { Ward, BigFoot, Cursor } from "@/components/Extras";
import SmoothScroll from "@/components/SmoothScroll";
import { BRAND, SIZES } from "@/data";

// Real footage, when added with scripts/frames.sh, plays as a scroll film after the hero
function filmManifest() {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/film/manifest.json"), "utf8")) as { desktop: number; mobile: number };
  } catch {
    return null;
  }
}

export default function Home() {
  const film = filmManifest();
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <header className="nav2">
        <a className="logo display" href="#">
          {BRAND}
        </a>
        <nav aria-label="Main">
          <a href="#range">Shop</a>
          <a href="#colours">Colours</a>
          <a href="#sizes">Sizes</a>
          <a href="#ward">Wards</a>
        </nav>
        <a className="btn bag" href="#range">
          Bag <span className="mono">0</span>
        </a>
      </header>

      <main>
        <Hero />
        {film && <HeroFilm manifest={film} />}
        <ColourLab />
        <Marquee />
        <Rail />

        <section id="sizes" className="sizes2">
          <div data-reveal>
            <span className="mono lime-t">Size guide</span>
            <h2 className="display">Find your fit</h2>
            <p className="muted">Measure around the fullest part of your chest and your natural waist. Between sizes? Go up one.</p>
          </div>
          <div className="size-grid" data-reveal>
            {SIZES.map((s) => (
              <div key={s.size} className="size-cell">
                <span className="display size-s">{s.size}</span>
                <span className="mono muted">chest {s.chest}</span>
                <span className="mono muted">waist {s.waist}</span>
              </div>
            ))}
          </div>
        </section>

        <Ward />
      </main>

      <BigFoot />
      <Cursor />
      <SmoothScroll />
    </>
  );
}
