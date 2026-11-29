import assert from "node:assert/strict";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base=process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
const canonical=Object.fromEntries(["visible-obstacles","ordinary-norms","invisible-effects","intersectionalities"].flatMap(mode=>JSON.parse(readFileSync(new URL("../../src/data/generated-v2/modes/"+mode+".json",import.meta.url))).situations.map(s=>[s.id,s])));
const b=await chromium.launch({args:["--no-sandbox"]});
let tested=0;
try{
 for(const [mode,ids,cs,viewport,free] of [
 ["discovery",["V01","N01","N02","I01"],["P02","P05","P09","P06","P01"],{width:1360,height:820},false],
 ["intersectionalities",["X01","X02"],Array.from({length:8},(_,i)=>"XP0"+(i+1)),{width:390,height:844},false],
 ["discovery",[],Array.from({length:9},(_,i)=>"P0"+(i+1)),{width:1360,height:820},true],
 ]){
 const p=await b.newPage({viewport});p.setDefaultTimeout(10000);const errors=[];p.on("pageerror",e=>errors.push(String(e)));
 const code=Buffer.from(JSON.stringify({v:1,m:mode,s:ids,c:cs})).toString("base64url");
 await p.goto(base+"#/jouer"+(free?"":"?seance="+code));
 await p.locator('input[name=game-character][value='+cs[0]+']').check();
 await p.getByRole("button",{name:"Commencer la partie"}).click();
 const snap=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem("mosaique.game-session.v1")).active);
 await p.getByRole("button",{name:/^Oui —/}).waitFor();const played=(await snap()).gameSet.situationIds;
 for(let i=0;i<played.length;i++){
 await p.getByRole("button",{name:i%2===0?/^Oui —/:/^Non —/}).click();
 await p.getByRole("button",{name:i===played.length-1?"Voir le bilan":"Situation suivante"}).click();
 }
 await p.getByRole("heading",{name:"Bilan de votre parcours"}).waitFor();
 assert.equal(await p.locator("[data-proposed-portrait]").count(),cs.length);
 await p.waitForFunction(()=>[...document.querySelectorAll("[data-proposed-portrait] img")].length===document.querySelectorAll("[data-proposed-portrait]").length&&[...document.querySelectorAll("[data-proposed-portrait] img")].every(i=>i.complete&&i.naturalWidth>0));
 if(!free&&mode==="discovery"){await p.locator("[data-walk-character=P02]").scrollIntoViewIfNeeded();await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(), "mosaique-summary-portraits.png")});}
 for(const c of cs){
 const marker=p.locator("[data-proposed-portrait="+c+"]");
 const expected=played.reduce((n,id)=>n+Number(canonical[id].effectsByCharacter[c]==="advance"),0);
 assert.ok((await marker.getAttribute("aria-label")).endsWith(expected+" pas sur "+played.length));
 await marker.click();
 const profile=p.locator("[data-walk-profile="+c+"]");await profile.waitFor();
 const journey=profile.locator("[data-character-journey="+c+"]");
 await journey.locator(":scope > details > summary").click();
 assert.equal(await journey.locator("[data-journey-situation]").count(),played.length);
 let position=0;
 for(const id of played){
 const row=journey.locator("[data-journey-situation="+id+"]");
 const feedback=canonical[id].feedbacksByCharacter[c];
 position+=Number(feedback.decision==="advance");
 assert.ok((await row.locator("summary").innerText()).includes("Position cumulée : "+position+" pas"));
 await row.locator("summary").click();
 assert.equal(await row.locator("[data-journey-explanation]").innerText(),feedback.explanation.replaceAll("[Prénom]",(await profile.locator("p").first().innerText())));
 assert.equal((await row.locator("summary").innerText()).includes("Votre réponse :"),c===cs[0]);
 tested++;
 }
 assert.ok((await journey.locator("[data-journey-total]").innerText()).includes(expected+" pas sur "+played.length+" possibles"));
 if(!free&&c===cs.at(-1)){await profile.scrollIntoViewIfNeeded();await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(), "mosaique-summary-profile-"+mode+".png")});}
 await p.locator("[data-profile-name="+c+"]").click();assert.equal(await profile.count(),0);
 }
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);
 console.log("SUMMARY_OK",mode,free?"libre":"personnalise",cs.length,played.length);
 await p.close();
 }
 console.log("EXPLANATIONS_VERIFIED",tested);
}finally{await b.close();}
