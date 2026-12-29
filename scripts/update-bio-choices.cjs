// Update only the choices of the existing live BIO bank. Run without --apply first.
const fs=require("node:fs");
if(fs.existsSync(".env.local"))process.loadEnvFile(".env.local");
const {db}=require("../server/api.cjs");
async function main(){
  const local=JSON.parse(fs.readFileSync("data/final/bio-final-exam.json","utf8"));
  const rows=await db("quizzes",{id:"eq.bio-final-exam",select:"id,content,updated_at"});
  if(rows.length!==1)throw Error("Expected one live BIO bank.");
  const row=rows[0],qs=row.content.questions;
  if(!Array.isArray(qs)||qs.length!==210||local.questions.length!==210)throw Error("Question count differs.");
  const questions=qs.map((q,i)=>{
    const n=local.questions[i];
    if(q.id!==n.id||q.prompt!==n.prompt||q.type!=="mcq"||q.answer!==n.answer||n.choices.length!==4)
      throw Error("Live question differs at "+i+". Review before updating.");
    return {...q,choices:n.choices};
  });
  if(!process.argv.includes("--apply")){console.log("Validated 210 matching live questions. No changes made.");return;}
  const updated=await db("quizzes",{id:"eq.bio-final-exam",updated_at:"eq."+row.updated_at},{
    method:"PATCH",body:JSON.stringify({content:{...row.content,questions},updated_at:new Date().toISOString()})
  });
  if(updated.length!==1)throw Error("Live bank changed concurrently. No update applied.");
  console.log("Updated choices for 210 live BIO questions.");
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
