import assert from "node:assert/strict";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const load = (env, name) => import(process.env[env] ? pathToFileURL(process.env[env]).href : name);
const {chromium}=await load("PLAYWRIGHT_MODULE","playwright");
const {default:jsQR}=await load("JSQR_MODULE","jsqr");
const {default:pngjs}=await load("PNGJS_MODULE","pngjs");
const base=process.env.PREVIEW_URL||"http://127.0.0.1:17881/";
const browser=await chromium.launch({args:["--no-sandbox"]});
try{
 for(const [mode,banks,cs,viewport] of [
 ["discovery",["visible-obstacles","ordinary-norms","invisible-effects"],Array.from({length:9},(_,i)=>"P0"+(i+1)),{width:1360,height:820}],
 ["intersectionalities",["intersectionalities"],Array.from({length:8},(_,i)=>"XP0"+(i+1)),{width:390,height:844}],
 ]){
 const ids=banks.flatMap(m=>JSON.parse(readFileSync(new URL("../../src/data/generated-v2/modes/"+m+".json",import.meta.url))).situations.map(s=>s.id)).reverse();
 const legacy=Buffer.from(JSON.stringify({v:1,m:mode,s:ids,c:cs,n:"Égalité — séance 🌈"})).toString("base64url");
 const ctx=await browser.newContext({viewport,permissions:["clipboard-read","clipboard-write"]});
 const p=await ctx.newPage(); p.setDefaultTimeout(10000);const errors=[];p.on("pageerror",e=>errors.push(String(e)));
 await p.goto(base+"#/preparer?config="+legacy);
 await p.locator("[data-stage-tab=share]").click();
 const student=await p.locator("#teacher-session-url").inputValue(),edit=await p.locator("#teacher-edit-url").inputValue();
 assert.ok(student.includes("seance=2_"));assert.ok(edit.includes("config=2_"));
 const qr=p.getByRole("img",{name:"QR code du lien élève de cette séance"});await qr.waitFor();
 const png=pngjs.PNG.sync.read(Buffer.from((await qr.getAttribute("src")).split(",")[1],"base64"));
 const decoded=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);assert.equal(decoded?.data,student);
 await p.getByRole("button",{name:"Copier le lien élève",exact:true}).click();
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),student);
 await p.getByRole("button",{name:"Projeter le QR code"}).click();assert.ok(await p.getByRole("dialog").isVisible());await p.keyboard.press("Escape");
 const [download]=await Promise.all([p.waitForEvent("download"),p.getByRole("link",{name:"Télécharger le QR code (PNG)"}).click()]);assert.equal(download.suggestedFilename(),"marche-des-privileges-seance.png");
 const independent=await browser.newContext({viewport});const q=await independent.newPage();
 await q.goto(edit);await q.locator("[data-stage-tab=share]").click();
 assert.equal(await q.locator("#teacher-session-title").inputValue(),"Égalité — séance 🌈");
 assert.deepEqual(await q.locator("[data-recap-situation]").evaluateAll(es=>es.map(e=>e.getAttribute("data-recap-situation"))),ids);
 assert.deepEqual(await q.locator("[data-recap-character]").evaluateAll(es=>es.map(e=>e.getAttribute("data-recap-character"))),cs);
 await q.goto(decoded.data);await q.locator("input[name=game-character][value="+cs[0]+"]").check();await q.getByRole("button",{name:"Commencer la partie"}).click();
 await q.getByRole("button",{name:/^Oui —/}).waitFor();
 const snap=await q.evaluate(()=>JSON.parse(sessionStorage.getItem("mosaique.game-session.v1")).active);
 assert.deepEqual(snap.gameSet.situationIds,ids);assert.equal(snap.characters.length,cs.length);
 await q.getByRole("button",{name:/^Non —/}).click();await q.getByTestId("game-movement-summary").waitFor();await q.reload();await q.getByTestId("game-movement-summary").waitFor();
 const broken=student.slice(0,-2);await q.goto(broken);await q.getByRole("heading",{name:"Séance indisponible"}).waitFor();
 await p.getByRole("heading",{name:"Votre séance est prête",exact:false}).scrollIntoViewIfNeeded();
 await qr.scrollIntoViewIfNeeded();await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(), "mosaique-compact-"+mode+".png")});
 assert.deepEqual(errors,[]);
 console.log("COMPACT_QR_OK",mode,ids.length,cs.length,"student URL",student.length,"QR PNG",png.width);
 await independent.close();await ctx.close();
 }
}finally{await browser.close();}
