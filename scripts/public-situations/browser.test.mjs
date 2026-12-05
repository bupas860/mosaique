import assert from "node:assert/strict";
import { buildPublicSituations } from "./lib.mjs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base=process.env.PREVIEW_URL||"http://127.0.0.1:17881/";
const {situations}=buildPublicSituations();
const browser=await chromium.launch({args:["--no-sandbox"]});
let count=0;
try {
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});
  const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  for(const s of situations){
   await p.goto(base+"#/situations/"+s.code);
   await p.getByRole("heading",{level:1,name:s.title,exact:true}).waitFor();
   assert.equal(await p.locator(".public-situation-canonical").textContent(),s.canonicalText);
   assert.deepEqual(await p.locator("#situation-disclosure-panel-observe p").allTextContents(),s.observe);
   for(const [id,values] of [["why",s.whyItMatters],["angle",s.focalAnalysis]]){
    await p.locator("#situation-disclosure-"+id).click();
    await p.locator("#situation-disclosure-panel-"+id).waitFor({state:"visible"});
    assert.deepEqual(await p.locator("#situation-disclosure-panel-"+id+" p").allTextContents(),values);
   }
   for(const [id,values] of [["help",s.protectiveContent],["other",s.otherReading]]){
    await p.locator("#situation-tab-"+id).click();
    await p.locator("#situation-panel-"+id).waitFor({state:"visible"});
    assert.deepEqual(await p.locator("#situation-panel-"+id+" p").allTextContents(),values);
   }
   assert.equal(await p.locator('a[href*="/mots-utiles/"]').count(),3);
   assert.equal(await p.locator(".public-situation-continue-section a").count(),1);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),s.code+" overflow");
   if(width===390&&["V13","I02","X16"].includes(s.code)){
    await p.locator("#situation-tab-understand").click();
    await p.locator("#situation-disclosure-angle").click();
    await p.screenshot({path:join(process.env.VISUAL_DIR||tmpdir(),s.code+"-390.png")});
   }
   count++;console.log("FICHE_OK",s.code,width);
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
 assert.equal(count,122);console.log("PUBLIC_SITUATIONS_BROWSER_OK",count);
}finally{await browser.close();}
