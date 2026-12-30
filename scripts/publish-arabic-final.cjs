const fs = require('node:fs');
if (fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
const { db } = require('../server/api.cjs');
const content = JSON.parse(fs.readFileSync('data/final/arabic-final-exam.json','utf8'));
async function main() {
  const folders = await db('folders',{id:'eq.s1-f4ed8fa656b74c5d',select:'id,name,semester_id,visible'});
  if (folders.length!==1 || folders[0].name!=='Final' || folders[0].semester_id!=='s1' || !folders[0].visible)
    throw Error('Unexpected destination folder');
  const existing = await db('quizzes',{id:'eq.arabic-final-exam',select:'id'});
  if (existing.length) throw Error('Quiz already exists; no changes made');
  await db('quizzes',{on_conflict:'id'},{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify({id:content.id,folder_id:folders[0].id,semester_id:'s1',status:'approved',content})});
  const rows = await db('quizzes',{id:'eq.arabic-final-exam',select:'id,status,content'});
  if(rows.length!==1 || rows[0].status!=='approved' || JSON.stringify(rows[0].content.questions.map(q=>q.id))!==JSON.stringify(content.questions.map(q=>q.id)))
    throw Error('Verification failed');
  console.log('Verified approved Arabic Final Exam with '+rows[0].content.questions.length+' questions.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
