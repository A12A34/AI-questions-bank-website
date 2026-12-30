const fs = require('node:fs');
const sections = [
  `أسلوب الاستفهام
التعريف: طلب معرفة شيء مجهول.
الهمزة (أ): حرف استفهام.
هل: حرف استفهام.
الاستفهام التصديقي: جوابه نعم أو لا.
الاستفهام التصوري: جوابه بالتعيين.
من: للعاقل.
ما: لغير العاقل.
متى: للزمان.
أيان: للزمان.
أين: للمكان.
كيف: للحال.
كم: للعدد.
أنّى: بحسب السياق.
أيّ: بحسب ما تضاف إليه.
بلى: للإثبات بعد السؤال المنفي.
نعم: لإقرار النفي.
الأغراض البلاغية: الإنكار، التوبيخ، التقرير، التمني، التعجب، التحسر.`,
  `أسلوب الأمر والنهي
الأمر: طلب القيام بفعل، مثل اكتبْ.
النهي: طلب الكف عن فعل.
لا الناهية: تدخل على المضارع وتجزمه، مثل لا تُهملْ درسك.
لا النافية: تنفي المضارع دون جزمه، مثل لا يُهملُ المجتهد درسه.`,
  `أسلوب الشرط والجزاء
أركان الشرط: أداة الشرط، فعل الشرط، جواب الشرط.
الأدوات الجازمة: تجزم الفعلين المضارعين.
إن: للشرط العام.
من: للعاقل.
ما: لغير العاقل.
مهما: لغير العاقل.
متى: للزمان.
أيان: للزمان.
أين: للمكان.
حيثما: للمكان.
كيفما: للحال.
أيّ: بحسب المضاف إليه.
الأدوات غير الجازمة: إذا، لو، لولا، كلما، لما.
إذا: أداة شرط غير جازمة.
لو: أداة شرط غير جازمة.
لولا: أداة شرط غير جازمة.
كلما: أداة شرط غير جازمة.
لما: أداة شرط غير جازمة في الاستعمال الشرطي.
الفاء في جواب الشرط: تقترن بالجواب في مواضع منها أن يكون فعلاً جامداً مثل ليس، أو منفياً بلن.
مثال: من يجتهدْ ينجحْ.`,
  `أسلوب الإثبات والنفي
الخبر: كلام يحتمل الصدق أو الكذب.
الإثبات: يخلو من أدوات النفي.
النفي: يحتوي على أداة نفي.
ما: تنفي الماضي في مثل ما حضر.
لم: تنفي المضارع وتجزمه وتقلب زمنه للماضي.
لن: تنفي المستقبل وتنصب المضارع.
لا النافية: تنفي المضارع دون جزمه.
ليس: ترفع الاسم وتنصب الخبر.
لا النافية للجنس: تنفي الجنس كله.
إنّ: من أدوات التوكيد.
قد مع الماضي: من أدوات التوكيد.
القسم: من أساليب التوكيد.
اللام: من أدوات التوكيد.
نون التوكيد: تؤكد الفعل.`
];
const text = sections.join('\n\n');
async function main() {
  if(process.argv.includes('--live')) {
    if(fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
    const {db} = require('../server/api.cjs');
    const rows = await db('quizzes',{id:'eq.arabic-final-exam',select:'content,updated_at'});
    if(rows.length!==1 || rows[0].content.title!=='Arabic Final Exam') throw Error('Unexpected quiz');
    const content = {...rows[0].content,pinnedReferences:{...rows[0].content.pinnedReferences,text}};
    await db('quizzes',{id:'eq.arabic-final-exam',updated_at:'eq.'+rows[0].updated_at},
      {method:'PATCH',body:JSON.stringify({content})});
    const check = await db('quizzes',{id:'eq.arabic-final-exam',select:'content'});
    if(check[0]?.content.pinnedReferences?.text!==text) throw Error('Live verification failed');
    console.log('Verified formatted live reference');
  } else {
    const file='data/final/arabic-final-exam.json';
    const quiz=JSON.parse(fs.readFileSync(file,'utf8'));
    quiz.pinnedReferences={...quiz.pinnedReferences,text};
    fs.writeFileSync(file,JSON.stringify(quiz,null,2)+'\n');
    console.log('Formatted local reference');
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
