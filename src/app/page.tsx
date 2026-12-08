import fs from "node:fs";
import path from "node:path";
import HeroScrub from "@/components/HeroScrub";
import HeroFilm from "@/components/HeroFilm";
import Catalogue from "@/components/Catalogue";
import SmoothScroll from "@/components/SmoothScroll";
import { BRAND, COLOURS, SIZES, WHATSAPP } from "@/data";

// Use the scroll film when frames exist (scripts/frames.sh), otherwise the drawn version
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
      <header className="nav">
        <a className="logo" href="#">
          {BRAND}
        </a>
        <nav aria-label="Main">
          <a href="#shop">Shop</a>
          <a href="#colours">Colours</a>
          <a href="#sizes">Sizes</a>
          <a href="#bulk">Bulk orders</a>
        </nav>
        <a className="btn primary sm" href="#shop">
          Cart · 0
        </a>
      </header>

      <main>
        {film ? <HeroFilm manifest={film} /> : <HeroScrub />}

        <section id="shop" className="section">
          <div className="head" data-reveal>
            <h2>Shop the range</h2>
            <p className="muted">Pick a colour on any piece to see it</p>
          </div>
          <Catalogue />
        </section>

        <section id="colours" className="section">
          <div className="head" data-reveal>
            <h2>Five colours, one fit</h2>
            <p className="muted">Tops and trousers in the same colour match across a set</p>
          </div>
          <ul className="bolts" data-reveal>
            {COLOURS.map((c) => (
              <li key={c.name} style={{ background: c.hex }}>
                <span>{c.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="sizes" className="section split">
          <div className="head" data-reveal>
            <h2>Find your size</h2>
            <p className="muted">
              Measure around the fullest part of your chest and your natural waist. Between sizes, pick the larger one.
            </p>
          </div>
          <table className="sizes mono" data-reveal>
            <thead>
              <tr>
                <th>Size</th>
                <th>Chest, cm</th>
                <th>Waist, cm</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((s) => (
                <tr key={s.size}>
                  <td>{s.size}</td>
                  <td>{s.chest}</td>
                  <td>{s.waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="bulk" className="section bulk" data-reveal>
          <div>
            <h2>Ordering for a ward or clinic?</h2>
            <p className="muted">
              Matching sets for your whole team, with names or your hospital logo embroidered on the chest.
            </p>
          </div>
          <a className="btn primary" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
            Ask for a quote on WhatsApp
          </a>
        </section>
      </main>

      <footer className="foot">
        <span>{BRAND}</span>
        <span className="muted">Cash on delivery across Pakistan</span>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
      </footer>
      <SmoothScroll />
    </>
  );
}
