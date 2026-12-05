import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base = process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
const {reperes} = JSON.parse(readFileSync(new URL("../../src/data/public/publicReperes.generated.json",import.meta.url)));
const {words} = JSON.parse(readFileSync(new URL("../../src/data/public/publicUsefulWords.generated.json",import.meta.url)));
const browser = await chromium.launch({args:["--no-sandbox"]});
let count=0;
try {
  for (const width of [320,390,1440]) {
    const p=await browser.newPage({viewport:{width,height:900}});
    const errors=[];p.on("pageerror",e=>errors.push(String(e)));
    const noOverflow=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"débordement horizontal");
    for (const r of reperes) {
      await p.goto(base+"#/reperes/"+r.routeSegment);
      await p.getByRole("heading",{level:1,name:"Repères",exact:true}).waitFor();
      const panel=p.locator("#repere-panel-"+r.routeSegment);
      await panel.waitFor({state:"visible"});
      assert.equal(await panel.locator(".reference-primary").count(),1);
      assert.equal(await panel.locator('.reference-compact-links a[href*="/mots-utiles/"]').count(),3);
      if(r.id==="R1")assert.match(await panel.innerText(),/huit situations/);
      await panel.getByRole("button",{name:"Approfondir"}).click();
      await panel.locator(".reference-deep-section").first().waitFor({state:"visible"});
      const sources=panel.getByRole("button",{name:"Sources",exact:true});
      if(await sources.count()) {await sources.click();assert.ok(await panel.locator('a[href^="https://"]:visible').count()>0);}
      await noOverflow();
      if(width===390&&["R1","R4"].includes(r.id))await panel.screenshot({path:join(process.env.VISUAL_DIR||tmpdir(),r.id+"-"+width+".png")});
      count++;console.log("REPERE_OK",r.id,width);
    }
    for (const w of width===320?words.filter(w=>["MU-TRA","MU-DISC","MU-OUT"].includes(w.id)):words) {
      await p.goto(base+"#/mots-utiles/"+w.routeSegment+"?from=r1");
      await p.getByRole("heading",{level:1,name:w.label,exact:true}).waitFor();
      assert.equal(await p.locator(".reference-detail header p").innerText(),w.inBrief);
      assert.equal(await p.locator(".reference-detail section").first().locator("p").innerText(),w.example);
      assert.equal(await p.locator('a.context-return').getAttribute("href"),"#/reperes/r1");
      await noOverflow();
      if(width===390&&["MU-OUT","MU-TRA","MU-DISC"].includes(w.id))await p.screenshot({path:join(process.env.VISUAL_DIR||tmpdir(),w.id+"-"+width+".png")});
      count++;console.log("MOT_OK",w.id,width);
    }
    assert.deepEqual(errors,[]);await p.close();
  }
  assert.equal(count,68);console.log("PUBLIC_REFERENCE_BROWSER_OK",count);
} finally {await browser.close();}
