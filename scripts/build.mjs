import { mkdirSync,readFileSync,writeFileSync } from "node:fs";
import { seed,plan } from "../src/seed.mjs";
import { placeArt } from "./place-art.mjs";
import { referenceArt } from "./reference-art.mjs";
import { greatWaveLayers } from "./wave-art.mjs";
const read=(file)=>readFileSync(new URL("../src/"+file,import.meta.url),"utf8");
const waves=greatWaveLayers();
const page=read("index.html").replace("/* STYLE */",()=>read("style.css")).replace("/* APP */",()=>read("app.js"));
// The Met Open Access, collection objects 45434, 55736, and 56727.
const photoNames=["skytree","shibuya-escalator","rurikoin","hokusai-great-wave","hokusai-red-fuji","hokusai-kajikazawa"];
// Newly painted, registration-aligned parts for the home page hero.
photoNames.push(...["dusk","breaker","skiff","shore-break"].map(layer=>"kanagawa-painted/"+layer));
const photos=Object.fromEntries(photoNames.map(key=>[
 "/photos/"+key+".webp",readFileSync(new URL("../src/photos/"+key+".webp",import.meta.url)).toString("base64")
]));
const illustrations=Object.fromEntries(["skytree","akihabara","shibuya-sky","rurikoin"].map(key=>[
 "/illustrations/"+key+".svg",read("illustrations/"+key+".svg")
]));
Object.assign(illustrations,placeArt(),referenceArt());
for(const [name,svg] of Object.entries(waves)) illustrations["/illustrations/great-wave/"+name+".svg"]=svg;
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js", "const page="+JSON.stringify(page)+";\nconst seed="+JSON.stringify(seed)+";\nconst defaultPlan="+JSON.stringify(plan)+";\n"+"const photos="+JSON.stringify(photos)+";\nconst illustrations="+JSON.stringify(illustrations)+";\n"+read("worker.js"));
