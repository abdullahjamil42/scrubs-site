"use client";

import { useState } from "react";
import { COLOURS, PRODUCTS, pkr, type Product } from "@/data";
import { Top, Trousers } from "./Garment";

function Art({ kind, colour, name }: { kind: Product["kind"]; colour: string; name: string }) {
  if (kind === "top") return <Top colour={colour} className="art" title={name} />;
  if (kind === "trousers") return <Trousers colour={colour} className="art" title={name} />;
  if (kind === "jogger") return <Trousers colour={colour} className="art" title={name} jogger />;
  return (
    <div className="art-set" role="img" aria-label={name}>
      <Top colour={colour} className="art" />
      <Trousers colour={colour} className="art" />
    </div>
  );
}

function Card({ p }: { p: Product }) {
  const [c, setC] = useState(0);
  return (
    <article className="card">
      <div className="card-art">
        <Art kind={p.kind} colour={COLOURS[c].hex} name={`${p.name} in ${COLOURS[c].name}`} />
      </div>
      <div className="card-body">
        <div className="card-row">
          <h3>{p.name}</h3>
          <span className="price mono">{pkr(p.price)}</span>
        </div>
        <p className="muted">{p.note}</p>
        <div className="card-row">
          <div className="picker" role="radiogroup" aria-label={`${p.name} colour`}>
            {COLOURS.map((col, i) => (
              <button
                key={col.name}
                role="radio"
                aria-checked={i === c}
                aria-label={col.name}
                title={col.name}
                className={`chip ${i === c ? "on" : ""}`}
                style={{ background: col.hex }}
                onClick={() => setC(i)}
              />
            ))}
          </div>
          <span className="muted small">{COLOURS[c].name}</span>
        </div>
        <button className="btn add">Add to cart</button>
      </div>
    </article>
  );
}

export default function Catalogue() {
  return (
    <div className="grid">
      {PRODUCTS.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  );
}
