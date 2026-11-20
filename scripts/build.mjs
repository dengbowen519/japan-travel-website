import { mkdirSync,readFileSync,writeFileSync } from "node:fs";
import { seed,plan } from "../src/seed.mjs";
import { placeArt } from "./place-art.mjs";
const read=(file)=>readFileSync(new URL("../src/"+file,import.meta.url),"utf8");
const page=read("index.html").replace("/* STYLE */",()=>read("style.css")).replace("/* APP */",()=>read("app.js"));
// The Met Open Access, collection objects 45434, 55736, and 56727.
const photos=Object.fromEntries(["skytree","shibuya-escalator","rurikoin","hokusai-great-wave","hokusai-red-fuji","hokusai-kajikazawa"].map(key=>[
 "/photos/"+key+".webp",readFileSync(new URL("../src/photos/"+key+".webp",import.meta.url)).toString("base64")
]));
const illustrations=Object.fromEntries(["skytree","akihabara","shibuya-sky","rurikoin"].map(key=>[
 "/illustrations/"+key+".svg",read("illustrations/"+key+".svg")
]));
Object.assign(illustrations,placeArt());
const [akihabaraHeader,...akihabaraLayers]=illustrations["/illustrations/akihabara.svg"]
 .replace(/<\/svg>\s*$/,"").split("<!-- card-layer -->");
const layerNames=["distance","subject","near"];
if(akihabaraLayers.length!==layerNames.length)throw Error("Akihabara art requires three layers.");
layerNames.forEach((name,index)=>{
 illustrations["/illustrations/places/akihabara-"+name+".svg"]=akihabaraHeader+akihabaraLayers[index]+"</svg>";
});
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js", "const page="+JSON.stringify(page)+";\nconst seed="+JSON.stringify(seed)+";\nconst defaultPlan="+JSON.stringify(plan)+";\n"+"const photos="+JSON.stringify(photos)+";\nconst illustrations="+JSON.stringify(illustrations)+";\n"+read("worker.js"));
