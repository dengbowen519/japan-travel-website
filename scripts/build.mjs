import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { seed, plan } from "../src/seed.mjs";
import { placeArt } from "./place-art.mjs";
import { referenceArt } from "./reference-art.mjs";
import { listBannerArt } from "./list-banner-art.mjs";
import { japanMapData } from "../src/japan-map-data.mjs";

const read = (file) => readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
const outDir = new URL("../dist/server/", import.meta.url);
const outFile = new URL("index.js", outDir);

const appSource = read("app.js").replace("/* JAPAN_MAP_DATA */", () => JSON.stringify(japanMapData));
const page = read("index.html")
  .replace("/* STYLE */", () => read("style.css"))
  .replace("/* APP */", () => appSource);

// The Met Open Access, collection object 56727 (Red Fuji); Wikimedia Commons CC photos.
const photoNames = ["skytree", "shibuya-escalator", "rurikoin", "hokusai-red-fuji"];
const photos = Object.fromEntries(photoNames.map((key) => [
  "/photos/" + key + ".webp",
  readFileSync(new URL("../src/photos/" + key + ".webp", import.meta.url)).toString("base64")
]));

// Home page hero: layered vector "Under the Wave off Kanagawa"; every layer shares viewBox 0 0 1536 1024.
const kanagawaLayers = ["sky", "swell", "breaker", "spray", "skiff", "front", "grain"].map((layer) => "kanagawa-" + layer);
const illustrations = Object.fromEntries(kanagawaLayers.map((key) => [
  "/illustrations/" + key + ".svg",
  read("illustrations/" + key + ".svg")
]));
Object.assign(illustrations, placeArt(), referenceArt(), listBannerArt());

mkdirSync(outDir, { recursive: true });
writeFileSync(
  outFile,
  "const page=" + JSON.stringify(page) + ";\n" +
  "const seed=" + JSON.stringify(seed) + ";\n" +
  "const defaultPlan=" + JSON.stringify(plan) + ";\n" +
  "const photos=" + JSON.stringify(photos) + ";\n" +
  "const illustrations=" + JSON.stringify(illustrations) + ";\n" +
  read("worker.js")
);
