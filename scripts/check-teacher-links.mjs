import assert from "node:assert/strict";
import { rolldown } from "rolldown";
const bundler = await rolldown({input:"src/features/teacher/teacherConfig.ts",plugins:[{name:"ignore-images",load(id){if(/\.(webp|png|svg|jpe?g)$/.test(id))return {code:"export default null;"}}}]});
const result=await bundler.generate({format:"es"});await bundler.close();
const {encodeTeacherSession:encode,decodeTeacherSession:decode,teacherSituationsForMode:bank,validateTeacherSession:validate}=await import("data:text/javascript;base64,"+Buffer.from(result.output[0].code).toString("base64"));
const old=(s,title=false)=>Buffer.from(JSON.stringify({v:1,m:s.mode,s:s.situationIds,c:s.characterIds,...(title&&s.title?{n:s.title}:{})})).toString("base64url");
let checked=0;
for(const mode of ["discovery","visible-obstacles","ordinary-norms","invisible-effects","intersectionalities"]){
 const ids=bank(mode).map(s=>s.id);
 const cs=Array.from({length:mode==="intersectionalities"?8:9},(_,i)=>(mode==="intersectionalities"?"XP":"P")+String(i+1).padStart(2,"0"));
 for(let n=1;n<=ids.length;n++){
  const session={version:1,mode,situationIds:ids.slice(0,n).reverse(),characterIds:cs.slice(0,1+(n%cs.length)).reverse(),title:"Égalité — séance 🌈"};
  for(const title of [false,true]){
   const expected=validate({...session,title:title?session.title:undefined});
   const code=encode(session,title);
   assert.deepEqual(decode(code),expected);
   assert.deepEqual(decode(old(session,title)),expected);
   assert.ok(code.length<old(session,title).length);
   const bytes=Buffer.from(code.slice(2),"base64url");
   bytes[3]^=1;assert.throws(()=>decode("2_"+bytes.toString("base64url")));
   assert.throws(()=>decode(code.slice(0,-2)));
   checked++;
  }
 }
 for(const n of [1,4,10,ids.length].filter(n=>n<=ids.length)){
  const s={version:1,mode,situationIds:ids.slice(0,n),characterIds:cs};
  console.log(mode,n,cs.length,"ancien",old(s).length,"nouveau",encode(s).length);
 }
 const max={version:1,mode,situationIds:ids,characterIds:cs,title:"😀".repeat(40)};
 assert.deepEqual(decode(encode(max,true)),validate(max));
}
console.log("ROUNDTRIPS_OK",checked);
