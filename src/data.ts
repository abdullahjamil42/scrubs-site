// Content for the draft. Everything marked PLACEHOLDER must be replaced with the brand's real facts.

export const BRAND = "Rounds"; // PLACEHOLDER brand name

export const WHATSAPP = "https://wa.me/920000000000"; // PLACEHOLDER number

// Prefix for files in public/ (the site is served from a sub-path on GitHub Pages)
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;

export type Colour = { name: string; hex: string; img: string };

export const COLOURS: Colour[] = [
  { name: "Navy", hex: "#22304f", img: asset("/scrubs/top-navy.webp") },
  { name: "Ceil blue", hex: "#8fb0cc", img: asset("/scrubs/top-ceil.webp") },
  { name: "Wine", hex: "#6a2333", img: asset("/scrubs/top-wine.webp") },
  { name: "Royal", hex: "#2e4c9e", img: asset("/scrubs/top-royal.webp") },
  { name: "Charcoal", hex: "#3a3d42", img: asset("/scrubs/top-charcoal.webp") },
];

// The scroll story, one entry per step
export const STEPS = [
  { label: "Cut", line: "Six pieces laid out and cut on the table" },
  { label: "Stitch", line: "Centre, shoulder and sleeve seams joined and topstitched" },
  { label: "Fabric", line: "Soft, breathable poly-cotton blend" }, // PLACEHOLDER fabric
  { label: "Colour", line: "Five colours, one fit" },
  { label: "Details", line: "Built for a full shift" },
];

// Numbered tags on the garment, matched by the list in the hero
export const DETAILS = [
  "Bound V-neck that keeps its shape",
  "Chest pocket for pens and a pen light",
  "Two deep hip pockets",
  "Reinforced centre seam",
];

export type Product = {
  id: string;
  name: string;
  kind: "top" | "trousers" | "set" | "jogger";
  price: number; // PKR
  note: string;
};

// PLACEHOLDER prices and products
export const PRODUCTS: Product[] = [
  { id: "vneck", name: "V-neck top", kind: "top", price: 2800, note: "3 pockets · unisex fit" },
  { id: "cargo", name: "Cargo trousers", kind: "trousers", price: 3200, note: "Drawstring · 2 cargo pockets" },
  { id: "set", name: "Full set", kind: "set", price: 5600, note: "Top and trousers in one colour" },
  { id: "jogger", name: "Jogger trousers", kind: "jogger", price: 3200, note: "Ribbed cuffs · drawstring" },
];

// PLACEHOLDER size chart, chest and waist in cm
export const SIZES = [
  { size: "XS", chest: "84–88", waist: "66–70" },
  { size: "S", chest: "88–94", waist: "70–76" },
  { size: "M", chest: "94–100", waist: "76–82" },
  { size: "L", chest: "100–106", waist: "82–88" },
  { size: "XL", chest: "106–112", waist: "88–94" },
  { size: "2XL", chest: "112–120", waist: "94–102" },
  { size: "3XL", chest: "120–128", waist: "102–110" },
];

export const pkr = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

// Captions for the scroll film, shown from progress `at` (0 to 1). Match them to the real footage.
export const FILM_STEPS = [
  { at: 0, label: "V-neck top", line: "Cut and stitched in our own workshop" }, // PLACEHOLDER claim
  { at: 0.25, label: "Bound V-neck", line: "Keeps its shape wash after wash" },
  { at: 0.5, label: "Three pockets", line: "Chest pocket for pens, two deep hip pockets" },
  { at: 0.75, label: "Five colours, one fit", line: "Navy, ceil blue, wine, royal and charcoal" },
];
