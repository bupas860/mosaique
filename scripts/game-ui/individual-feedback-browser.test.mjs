import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const base=process.env.PREVIEW_URL || "http://127.0.0.1:17881/";
const modes=["visible-obstacles","ordinary-norms","invisible-effects","intersectionalities"];
const scenes=Object.fromEntries(modes.flatMap(mode=>JSON.parse(readFileSync(new URL("../../src/data/generated-v2/modes/"+mode+".json",import.meta.url))).situations.map(s=>[s.id,s])));
const cases=[
 ["discovery","V01","P01","P07",390],["discovery","V01","P07","P01",1440],
 ["ordinary-norms","N01","P01","P03",320],["ordinary-norms","N01","P03","P01",1440],
 ["invisible-effects","I01","P08","P04",390],["invisible-effects","I01","P04","P08",1440],
 ["intersectionalities","X01","XP01","XP08",390],["intersectionalities","X01","XP08","XP01",1440]
];
// Vérifier au moins une rétroaction de chacune des situations du lot éditorial 2.
for(const sid of [...Array.from({length:15},(_,i)=>"X"+String(i+2).padStart(2,"0")),"I11"]){
 const scene=scenes[sid];
 const ids=Object.keys(scene.feedbacksByCharacter);
 const cid=ids.find(id=>scene.feedbacksByCharacter[id].decision==="stay")||ids[0];
 const other=ids.find(id=>id!==cid&&scene.feedbacksByCharacter[id].decision==="advance")||ids.find(id=>id!==cid);
 cases.push([scene.modeId,sid,cid,other,cases.length%2===0?390:1440]);
}
// Vérifier une rétroaction de chacune des situations restantes de Normes ordinaires.
for(const sid of Array.from({length:12},(_,i)=>"N"+String(i+2).padStart(2,"0"))){
 const scene=scenes[sid];
 const ids=Object.keys(scene.feedbacksByCharacter);
 const cid=ids.find(id=>scene.feedbacksByCharacter[id].decision==="stay")||ids[0];
 const other=ids.find(id=>id!==cid&&scene.feedbacksByCharacter[id].decision==="advance")||ids.find(id=>id!==cid);
 cases.push([scene.modeId,sid,cid,other,cases.length%2===0?390:1440]);
}
// Contrôler les nuances liées à l'autodétermination, à l'orientation et à l'intimité.
cases.push(["ordinary-norms","N04","P03","P04",320],["ordinary-norms","N07","P08","P04",390],["ordinary-norms","N10","P04","P01",390],["ordinary-norms","N11","P07","P02",320]);
// Contrôler aussi les hypothèses explicitement signalées pour Charlie et Noé.
cases.push(["intersectionalities","X12","XP04","XP03",320],["intersectionalities","X12","XP08","XP03",390]);
// Consolidation scientifique : contrôler les 20 rétroactions effectivement intégrées.
for(const key of ["V01/P03", "V01/P08", "N01/P05", "N01/P06", "N01/P07", "N01/P08", "N01/P09", "N07/P02", "N09/P09", "N12/P06", "N13/P05", "I01/P02", "I01/P06", "X01/XP05", "X01/XP06", "X01/XP07", "X03/XP03", "X04/XP02", "X12/XP02", "X12/XP06"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push([scene.modeId==="visible-obstacles"?"discovery":scene.modeId,sid,cid,other,cases.length%2===0?390:1440]);
}
// Lot de rapprochement V02/V05/V06/V07 : toutes les rétroactions intégrées.
for(const key of ["V02/P01", "V02/P02", "V02/P03", "V02/P04", "V02/P05", "V02/P06", "V02/P08", "V02/P09", "V05/P01", "V05/P02", "V05/P03", "V05/P04", "V05/P05", "V05/P06", "V05/P07", "V05/P08", "V05/P09", "V06/P01", "V06/P02", "V06/P03", "V06/P04", "V06/P05", "V06/P06", "V06/P07", "V06/P08", "V06/P09", "V07/P01", "V07/P02", "V07/P03", "V07/P04", "V07/P05", "V07/P06", "V07/P07", "V07/P08", "V07/P09"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push(["discovery",sid,cid,other,cases.length%2===0?390:1440]);
}
// Lot de rapprochement V09/V10/V11/V14/V16, sans arbitrages.
for(const key of ["V09/P01", "V09/P02", "V09/P03", "V09/P04", "V09/P05", "V09/P06", "V09/P07", "V09/P08", "V09/P09", "V10/P01", "V10/P02", "V10/P03", "V10/P04", "V10/P05", "V10/P06", "V10/P07", "V10/P08", "V10/P09", "V11/P01", "V11/P02", "V11/P03", "V11/P04", "V11/P05", "V11/P06", "V11/P07", "V11/P08", "V11/P09", "V14/P01", "V14/P02", "V14/P03", "V14/P04", "V14/P05", "V14/P06", "V14/P07", "V14/P08", "V14/P09", "V16/P01", "V16/P02", "V16/P03", "V16/P04", "V16/P05", "V16/P06", "V16/P09"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push(["discovery",sid,cid,other,cases.length%2===0?390:1440]);
}
// Lot de rapprochement I02 à I07, hors arbitrages.
for(const key of ["I02/P01", "I02/P02", "I02/P03", "I02/P04", "I02/P05", "I02/P06", "I02/P07", "I02/P09", "I03/P01", "I03/P02", "I03/P03", "I03/P04", "I03/P05", "I03/P06", "I03/P09", "I04/P01", "I04/P02", "I04/P03", "I04/P04", "I04/P05", "I04/P06", "I04/P07", "I04/P09", "I05/P01", "I05/P02", "I05/P03", "I05/P04", "I05/P05", "I05/P06", "I05/P07", "I05/P08", "I05/P09", "I06/P01", "I06/P02", "I06/P03", "I06/P04", "I06/P05", "I06/P06", "I06/P09", "I07/P01", "I07/P02", "I07/P03", "I07/P04", "I07/P05", "I07/P06", "I07/P09"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push(["invisible-effects",sid,cid,other,cases.length%2===0?390:1440]);
}
// Lot de rapprochement I08 à I16 hors I11 et arbitrages.
for(const key of ["I08/P01", "I08/P02", "I08/P04", "I08/P05", "I08/P06", "I08/P07", "I08/P08", "I08/P09", "I09/P01", "I09/P02", "I09/P04", "I09/P05", "I09/P06", "I09/P07", "I09/P08", "I09/P09", "I10/P01", "I10/P02", "I10/P03", "I10/P04", "I10/P05", "I10/P06", "I10/P07", "I10/P09", "I12/P01", "I12/P02", "I12/P03", "I12/P04", "I12/P05", "I12/P06", "I12/P07", "I12/P08", "I12/P09", "I13/P01", "I13/P02", "I13/P03", "I13/P04", "I13/P05", "I13/P06", "I13/P07", "I13/P08", "I14/P01", "I14/P02", "I14/P03", "I14/P04", "I14/P05", "I14/P06", "I14/P07", "I14/P08", "I14/P09", "I15/P01", "I15/P02", "I15/P03", "I15/P04", "I15/P05", "I15/P06", "I15/P07", "I15/P08", "I15/P09", "I16/P01", "I16/P02", "I16/P04", "I16/P05", "I16/P06", "I16/P07", "I16/P08", "I16/P09"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push(["invisible-effects",sid,cid,other,cases.length%2===0?390:1440]);
}
// Lot V03/V15 : corrections textuelles indépendantes des décisions.
for(const key of ["V03/P02", "V03/P04", "V03/P05", "V03/P06", "V03/P07", "V03/P08", "V03/P09", "V15/P01", "V15/P02", "V15/P03", "V15/P04", "V15/P06", "V15/P09"]){
 const [sid,cid]=key.split("/");
 const scene=scenes[sid];
 const other=Object.keys(scene.feedbacksByCharacter).find(id=>id!==cid);
 cases.push(["discovery",sid,cid,other,cases.length%2===0?390:1440]);
}
// Cohérence avec les besoins documentés dans les biographies 046.
cases.push(["intersectionalities","X01","XP03","XP01",390],["intersectionalities","X12","XP04","XP03",1440]);
// A02 : chaque personnage rencontre l’intrusion de V12.
for(const cid of Object.keys(scenes.V12.feedbacksByCharacter)){
 assert.equal(scenes.V12.feedbacksByCharacter[cid].decision,"stay");
 cases.push(["discovery","V12",cid,cid==="P01"?"P02":"P01",cases.length%2===0?390:1440]);
}
// A03 : la confidence de V13 est directement celle du personnage.
for(const cid of Object.keys(scenes.V13.feedbacksByCharacter)){
 assert.equal(scenes.V13.feedbacksByCharacter[cid].decision,"stay");
 cases.push(["discovery","V13",cid,cid==="P01"?"P02":"P01",cases.length%2===0?390:1440]);
}
// A04 : cohérence de la confidentialité familiale de Camille.
assert.equal(scenes.N03.feedbacksByCharacter.P07.decision,"stay");
cases.push(["ordinary-norms","N03","P07","P04",390]);
// A05 : exposition indirecte à la rumeur, interprétation différenciée.
for(const cid of Object.keys(scenes.V15.feedbacksByCharacter)){
 assert.equal(scenes.V15.feedbacksByCharacter[cid].decision,cid==="P05"?"advance":"stay");
 cases.push(["discovery","V15",cid,cid==="P05"?"P07":"P05",cases.length%2===0?390:1440]);
}
// A06 : refus du prénom uniquement en cas d’écart avec la liste.
for(const cid of Object.keys(scenes.V04.feedbacksByCharacter)){
 assert.equal(scenes.V04.feedbacksByCharacter[cid].decision,cid==="P01"?"stay":"advance");
 cases.push(["discovery","V04",cid,cid==="P01"?"P03":"P01",cases.length%2===0?390:1440]);
}
// A07 : scène de climat, orientation et attirance individuelle distinguées.
for(const cid of Object.keys(scenes.V08.feedbacksByCharacter)){
 assert.equal(scenes.V08.feedbacksByCharacter[cid].decision,["P02","P03","P06","P09"].includes(cid)?"stay":"advance");
 cases.push(["discovery","V08",cid,cid==="P02"?"P01":"P02",cases.length%2===0?390:1440]);
}
// A08 : six rétroactions ancrées dans les biographies, décisions inchangées.
for(const [sid,cid,decision] of [["V02","P07","advance"],["V03","P01","advance"],["V03","P03","stay"],["V16","P07","advance"],["V16","P08","stay"],["I16","P03","advance"]]){
 assert.equal(scenes[sid].feedbacksByCharacter[cid].decision,decision);
 cases.push([sid.startsWith("V")?"discovery":"invisible-effects",sid,cid,cid==="P01"?"P03":"P01",cases.length%2===0?390:1440]);
}
// A09 : conformité apparente et invisibilisation de la bisexualité.
for(const [sid,cid,decision] of [["N04","P01","advance"],["N04","P09","stay"],["N05","P03","advance"],["N05","P07","stay"],["N05","P09","advance"],["N11","P07","stay"],["N11","P09","stay"],["I13","P03","advance"],["I13","P09","advance"]]){
 assert.equal(scenes[sid].feedbacksByCharacter[cid].decision,decision);
 cases.push([sid.startsWith("N")?"ordinary-norms":"invisible-effects",sid,cid,cid==="P01"?"P09":"P01",cases.length%2===0?390:1440]);
}
const b=await chromium.launch({args:["--no-sandbox"]});
try{
 const start=Number(process.env.FEEDBACK_CASE_START || 0);
 assert.ok(Number.isInteger(start)&&start>=0&&start<cases.length,"FEEDBACK_CASE_START invalide");
 for(const [index,[mode,sid,cid,other,width]] of cases.entries()){
  if(index<start)continue;
  const p=await b.newPage({viewport:{width,height:900}}); const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  const code=Buffer.from(JSON.stringify({v:1,m:mode,s:[sid],c:[cid,other]})).toString("base64url");
  await p.goto(base+"#/jouer?seance="+code);
  await p.locator('input[name=game-character][value='+cid+']').check();
  await p.getByRole("button",{name:"Commencer la partie"}).click();
  const expected=scenes[sid].feedbacksByCharacter[cid];
  const choice=index%2===0?expected.decision:expected.decision==="stay"?"advance":"stay";
  await p.getByRole("button",{name:choice==="stay"?/^Oui —/:/^Non —/}).click();
  assert.equal(await p.locator(".interpretation-status strong").innerText(),choice===expected.decision?"Lecture concordante":"Lecture différente");
  const explanation=p.getByTestId("game-individual-explanation");
  await explanation.waitFor({state:"visible"});
  assert.equal(await explanation.innerText(),expected.explanation);
  const details=p.getByRole("button",{name:"Comprendre cette situation"});
  assert.equal(await details.getAttribute("aria-expanded"),"false");
  assert.equal(await p.getByRole("heading",{name:"Pour en discuter"}).isVisible(),false);
  await details.click();
  assert.equal(await p.getByRole("heading",{name:"Pour en discuter"}).isVisible(),true);
  assert.equal(await explanation.count(),1);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await details.click();
  await explanation.scrollIntoViewIfNeeded();
  await p.screenshot({path:join(process.env.VISUAL_DIR || tmpdir(),"feedback-"+sid+"-"+cid+"-"+width+".png")});
  if(sid==="V01"&&cid==="P01"){
   await p.reload();
   await explanation.waitFor({state:"visible"});
   assert.equal(await explanation.innerText(),expected.explanation);
  }
  await p.getByRole("button",{name:"Voir le bilan"}).click();
  await p.getByRole("heading",{name:"Bilan de votre parcours"}).waitFor();
  assert.deepEqual(errors,[]);
  console.log("FEEDBACK_OK",sid,cid,width);
  await p.close();
 }
} finally{await b.close()}
