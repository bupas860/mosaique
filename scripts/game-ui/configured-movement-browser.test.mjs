import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const banks = ["visible-obstacles", "ordinary-norms", "invisible-effects", "intersectionalities"].map(mode =>
  JSON.parse(readFileSync(new URL("../../src/data/generated-v2/modes/" + mode + ".json", import.meta.url))).situations);
const canonical = Object.fromEntries(banks.flat().map(s => [s.id, s]));
const general = banks.slice(0, 3).flat().map(s => s.id);
const intersectional = banks[3].map(s => s.id);
const g = ["P06","P05","P01"];
const x = ["XP01","XP02","XP03"];
const mixed = ["V01","I01","N02","N01", ...general.filter(id => !["V01","I01","N02","N01"].includes(id))];
const cases = [1,2,4,10,20,45].map(n => ["discovery",mixed.slice(0,n),g]);
cases.push(["intersectionalities",intersectional.slice(0,4),x], ["intersectionalities",intersectional,x]);
const browser = await chromium.launch({args:["--no-sandbox"]});
let verified = 0;
async function run([mode,ids,characters], free=false) {
  const page = await browser.newPage({viewport:{width:1360,height:820},reducedMotion:"reduce"});
  page.setDefaultTimeout(10000);
  const errors=[]; page.on("pageerror", e=>errors.push(String(e)));
  const selected=characters[0];
  const code=Buffer.from(JSON.stringify({v:1,m:mode,s:ids,c:characters})).toString("base64url");
  const snap=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem("mosaique.game-session.v1")).active);
  const start = async (id) => {
    await page.locator('input[name=game-character][value='+id+']').check();
    await page.getByRole("button",{name:"Commencer la partie"}).click();
    await page.getByRole("button",{name:/^Oui —/}).waitFor();
  };
  try {
    await page.goto(base+"#/jouer"+(free?"":"?seance="+code));
    await start(selected);
    let initial=await snap();
    if(free){ ids=initial.gameSet.situationIds; characters=initial.characters.map(c=>c.id); }
    assert.deepEqual(initial.gameSet.situationIds,ids);
    assert.deepEqual(initial.characters.map(c=>c.id).sort(),[...characters].sort());
    const expected=Object.fromEntries(characters.map(c=>[c,0]));
    for(let i=0;i<ids.length;i++){
      const id=ids[i], decision=i%3===2?"advance":i%3===1?"stay":canonical[id].effectsByCharacter[selected];
      let advances=0;
      for(const c of characters){const step=Number((c===selected?decision:canonical[id].effectsByCharacter[c])==="advance");expected[c]+=step;advances+=step;}
      await page.getByRole("button",{name:decision==="advance"?/^Non —/:/^Oui —/}).click();
      await page.getByTestId("game-movement-summary").waitFor();
      const state=await snap();
      assert.deepEqual(Object.fromEntries(state.characters.map(c=>[c.id,c.position])),expected,id);
      assert.equal(state.choiceHistory.length,i+1);
      assert.equal(state.choiceHistory.at(-1).proposedDecision,canonical[id].effectsByCharacter[selected]);
      const message=await page.getByTestId("game-movement-summary").innerText();
      assert.ok(advances===0?message.includes("aucun"):message.includes(advances+" personnage"));
      await page.waitForFunction(()=>[...document.querySelectorAll(".privilege-row")].every(row=>{
        const b=row.querySelector('button[aria-label*="pas sur"]'), t=b.parentElement;
        const br=b.getBoundingClientRect(),tr=t.getBoundingClientRect();
        return Math.abs(br.y+br.height/2-tr.y-tr.height/2)<1 && Math.abs((br.x+br.width/2-tr.x)/tr.width-parseFloat(b.style.left)/100)<0.01;
      }));
      verified+=characters.length;
      if(ids.length===4&&i===1){ await page.reload();await page.getByTestId("game-movement-summary").waitFor();assert.deepEqual(Object.fromEntries((await snap()).characters.map(c=>[c.id,c.position])),expected); }
      await page.getByRole("button",{name:i===ids.length-1?"Voir le bilan":"Situation suivante"}).click();
    }
    await page.getByRole("heading",{name:"Bilan de votre parcours"}).waitFor();
    assert.deepEqual(Object.fromEntries((await snap()).characters.map(c=>[c.id,c.position])),expected);
    if(ids.length===4&&!free){
      await page.reload();await page.getByRole("heading",{name:"Bilan de votre parcours"}).waitFor();
      await page.getByRole("button",{name:"Changer de personnage"}).click();await start(characters[1]);
      const fresh=await snap();assert.equal(fresh.selectedCharacterId,characters[1]);assert.equal(fresh.currentIndex,0);assert.equal(fresh.choiceHistory.length,0);assert.ok(fresh.characters.every(c=>c.position===0));
    }
    assert.deepEqual(errors,[]);
    console.log("OK",free?"libre":mode,ids.length,"situations",characters.length,"personnages");
  }finally{await page.close();}
}
try {
  for(const c of cases) await run(c);
  await run(["discovery",[],g],true);
  console.log("POSITIONS_VERIFIEES",verified);
}finally{await browser.close();}
