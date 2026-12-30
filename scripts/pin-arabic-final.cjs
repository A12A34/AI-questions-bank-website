const fs = require('node:fs');
const file = 'data/final/arabic-final-exam.json';
const text = `أسلوب الاستفهام: طلب معرفة شيء مجهول. حروفه: الهمزة (أ) و(هل). التصديقي جوابه نعم أو لا، والتصوري جوابه بالتعيين. أسماء الاستفهام: من للعاقل، ما لغير العاقل، متى وأيان للزمان، أين للمكان، كيف للحال، كم للعدد، أنّى بحسب السياق، وأيّ بحسب ما تضاف إليه. مع السؤال المنفي: (بلى) للإثبات و(نعم) لإقرار النفي. من أغراضه البلاغية: الإنكار والتوبيخ والتقرير والتمني والتعجب والتحسر.

أسلوب الأمر والنهي: الأمر طلب القيام بفعل، مثل (اكتبْ). النهي طلب الكف عن فعل باستخدام (لا الناهية + مضارع مجزوم)، مثل (لا تُهملْ). الفرق بين لا الناهية ولا النافية: لا تُهملْ درسك (نهي)، ولا يُهملُ المجتهد درسه (نفي خبري).

أسلوب الشرط والجزاء: يتكون من 3 أركان: أداة الشرط + فعل الشرط + جواب الشرط. الأدوات الجازمة تجزم المضارعين: إن، من للعاقل، ما ومهما لغير العاقل، متى وأيان للزمان، أين وحيثما للمكان، كيفما للحال، أي بحسب المضاف إليه. غير الجازمة: إذا، لو، لولا، كلما، لما. تقترن الفاء بالجواب إذا كان فعلاً جامداً مثل (ليس)، أو منفياً بـ(لن)، أو في مواضع أخرى. مثال: من يجتهدْ ينجحْ.

أسلوب الإثبات والنفي: الخبر كلام يحتمل الصدق أو الكذب. المثبت يخلو من أدوات النفي، والمنفي يحتوي عليها. ما تنفي الماضي، لم تنفي المضارع وتجزمه وتقلب زمنه للماضي، لن تنفي المستقبل وتنصب المضارع، لا النافية تنفي المضارع دون جزمه، ليس ترفع الاسم وتنصب الخبر، ولا النافية للجنس تنفي الجنس كله. أدوات التوكيد: إنّ، قد مع الماضي، القسم، اللام ونون التوكيد.`;
async function main() {
  if(process.argv.includes('--live')) {
    if(fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
    const {db} = require('../server/api.cjs');
    const rows = await db('quizzes',{id:'eq.arabic-final-exam',select:'content,updated_at'});
    if(rows.length!==1 || rows[0].content.title!=='Arabic Final Exam') throw Error('Unexpected quiz');
    const content = {...rows[0].content,pinnedReferences:{...rows[0].content.pinnedReferences,text}};
    await db('quizzes',{id:'eq.arabic-final-exam',updated_at:'eq.'+rows[0].updated_at},{method:'PATCH',body:JSON.stringify({content})});
    const check = await db('quizzes',{id:'eq.arabic-final-exam',select:'content'});
    if(check[0]?.content.pinnedReferences?.text!==text) throw Error('Live verification failed');
    console.log('Verified live pinned text');
  } else {
    const quiz=JSON.parse(fs.readFileSync(file,'utf8'));
    quiz.pinnedReferences={...quiz.pinnedReferences,text};
    fs.writeFileSync(file,JSON.stringify(quiz,null,2)+'\n');
    console.log('Pinned text locally');
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
