import { mkdirSync,readFileSync,writeFileSync } from "node:fs";
import { seed,plan } from "../src/seed.mjs";
import { placeArt } from "./place-art.mjs";
import { referenceArt } from "./reference-art.mjs";
import { waveEffects } from "./wave-art.mjs";
const read=(file)=>readFileSync(new URL("../src/"+file,import.meta.url),"utf8");
const waveMask=read("illustrations/hokusai-wave-ink.svg").match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1].trim();
const app=read("app.js").replace('"/* WAVE EFFECTS */"',()=>JSON.stringify(waveEffects(waveMask)));
const page=read("index.html").replace("/* STYLE */",()=>read("style.css")).replace("/* APP */",()=>app);
// The Met Open Access, collection objects 45434, 55736, and 56727.
const photos=Object.fromEntries(["skytree","shibuya-escalator","rurikoin","hokusai-great-wave","hokusai-red-fuji","hokusai-kajikazawa"].map(key=>[
 "/photos/"+key+".webp",readFileSync(new URL("../src/photos/"+key+".webp",import.meta.url)).toString("base64")
]));
const illustrations=Object.fromEntries(["skytree","akihabara","shibuya-sky","rurikoin","hokusai-wave"].map(key=>[
 "/illustrations/"+key+".svg",read("illustrations/"+key+".svg")
]));
Object.assign(illustrations,placeArt(),referenceArt());
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js", "const page="+JSON.stringify(page)+";\nconst seed="+JSON.stringify(seed)+";\nconst defaultPlan="+JSON.stringify(plan)+";\n"+"const photos="+JSON.stringify(photos)+";\nconst illustrations="+JSON.stringify(illustrations)+";\n"+read("worker.js"));
