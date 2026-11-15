import { mkdirSync,readFileSync,writeFileSync } from "node:fs";
import { seed,plan } from "../src/seed.mjs";
const read=(file)=>readFileSync(new URL("../src/"+file,import.meta.url),"utf8");
const page=read("index.html").replace("/* STYLE */",()=>read("style.css")).replace("/* APP */",()=>read("app.js"));
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js", "const page="+JSON.stringify(page)+";\nconst seed="+JSON.stringify(seed)+";\nconst defaultPlan="+JSON.stringify(plan)+";\n"+read("worker.js"));
