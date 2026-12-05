import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base=process.env.PREVIEW_URL||"http://127.0.0.1:17881/";
const {biographies}=JSON.parse(readFileSync(new URL("../../src/data/generated-v2/public-biographies.json",import.meta.url)));
const groups=[["overview",[1,2,11,12]],["journey",[3,4,5,9]],["privacy",[6,7,8,13]],["school",[10]]];
const browser=await chromium.launch({args:["--no-sandbox"]});
let count=0,sections=0;
const norm=s=>s.replace(/\s+/g," ").trim();
try{
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:900}});
  const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  await p.goto(base+"#/personnages");
  await p.locator(".explorer-character-card").first().waitFor();
  assert.equal(await p.locator(".explorer-character-card").count(),17);
  for(const b of biographies){
   await p.goto(base+"#/personnages/"+b.id.toLowerCase());
   await p.getByRole("heading",{level:1,name:b.name,exact:true}).waitFor();
   assert.equal(norm(await p.locator(".biography-profile__description").innerText()),norm(b.shortDescription));
   for(const [group,nums] of groups){
    await p.locator("#biography-tab-"+group).click();
    for(const n of nums){
     const sec=b.sections.find(s=>s.number===n);
     await p.locator("#biography-section-button-"+group+"-"+n).click();
     const panel=p.locator("#biography-section-panel-"+group+"-"+n);
     await panel.waitFor({state:"visible"});
     const actual=norm(await panel.innerText());
     for(const block of sec.blocks){
      const tokens=block.type==="paragraph"?[block.content.map(x=>x.text).join("")]:block.type==="list"?block.items.map(x=>x.map(y=>y.text).join("")):block.type==="timeline"?block.entries.flatMap(x=>[x.period,x.content.map(y=>y.text).join("")]):block.entries.flatMap(x=>[x.group,x.currentSituation]);
      for(const token of tokens)assert.ok(actual.includes(norm(token)),b.id+"/"+n+" missing "+token);
     }
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),b.id+"/"+n+" overflow");
     sections++;
     if(width===390&&["P07","XP04","P02","XP05"].includes(b.id)&&n===6)await panel.screenshot({path:join(process.env.VISUAL_DIR||tmpdir(),b.id+"-privacy-390.png")});
    }
   }
   count++;console.log("BIOGRAPHIE_OK",b.id,width,13);
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 assert.equal(count,34);assert.equal(sections,442);console.log("BIOGRAPHIES_CONSOLIDATION_OK",count,sections);
}finally{await browser.close();}
