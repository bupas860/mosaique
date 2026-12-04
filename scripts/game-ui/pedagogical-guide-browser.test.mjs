import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const b=await chromium.launch({args:["--no-sandbox"]});
const base=process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
try {
 for(const width of [320,390,1440]){
  const p=await b.newPage({viewport:{width,height:900}}); const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  await p.goto(base+"#/");
  await p.getByText("Adapter la séance au public et au temps disponible",{exact:true}).click();
  await p.getByText("Repères institutionnels et compétences psychosociales",{exact:true}).click();
  await p.getByText("30 minutes — classe entière",{exact:false}).first().waitFor();
  assert.equal(await p.getByRole("link",{name:/Programme d’EMC/}).count(),1);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.getByText("Adapter la séance au public et au temps disponible",{exact:true}).scrollIntoViewIfNeeded();
  await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(), "guide-"+width+".png")});
  await p.goto(base+"#/jouer");
  await p.locator('input[name=game-character][value=P02]').check();
  await p.getByText("Personnage sélectionné — à lire avant de jouer",{exact:true}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await p.close(); console.log("Guide et préparation OK",width);
 }
 const p=await b.newPage({viewport:{width:390,height:844}});
 const code=Buffer.from(JSON.stringify({v:1,m:"discovery",s:["V01","N01"],c:["P02","P05"]})).toString("base64url");
 await p.goto(base+"#/jouer?seance="+code);
 await p.locator('input[name=game-character][value=P02]').check();
 await p.getByRole("button",{name:"Commencer la partie"}).click();
 for(let i=0;i<2;i++){await p.getByRole("button",{name:/^Oui —/}).click();await p.getByRole("button",{name:i===1?"Voir le bilan":"Situation suivante"}).click();}
 await p.locator("#open-advanced-debrief").click();
 await p.getByRole("button",{name:"Par situation",exact:true}).click();
 await p.getByRole("heading",{name:"À discuter ensemble"}).waitFor();
 assert.equal(await p.locator("[data-debrief-comparison-character]").count(),2);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.getByRole("heading",{name:"À discuter ensemble"}).scrollIntoViewIfNeeded();
 await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(), "debrief-390.png")});
 await p.close();console.log("Débriefing CPS OK 390");
} finally{await b.close()}
