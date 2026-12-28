export const kinds = {
  mcq: "Multiple choice", multi: "Multiple select", tf: "True / False",
  match: "Matching", numeric: "Numeric", writing: "Short answer",
  essay: "Essay", fill: "Fill in the blank", reading: "Reading",
  code: "Coding"
};
export const examples = [
  {id:"q1",type:"mcq",prompt:"Which is a GPU?",choices:["Graphics Processing Unit","Database"],answer:0,explanation:"A GPU processes graphics and parallel workloads."},
  {id:"q2",type:"multi",prompt:"Select activation functions.",choices:["ReLU","SQL","Sigmoid"],answer:[0,2]},
  {id:"q3",type:"tf",prompt:"ReLU can output zero.",answer:true},
  {id:"q4",type:"match",prompt:"Match each term.",pairs:[{left:"ANN",right:"Artificial Neural Network"},{left:"GPU",right:"Graphics Processing Unit"}]},
  {id:"q5",type:"numeric",prompt:"What is sigmoid(0)?",answer:0.5,acceptedAnswers:[0.5]},
  {id:"q6",type:"writing",prompt:"Define a bias.",modelAnswer:"A trainable offset."},
  {id:"q7",type:"essay",prompt:"Explain backpropagation.",modelAnswer:"It computes gradients using the chain rule."},
  {id:"q8",type:"fill",prompt:"The output of sigmoid at zero is ____.",modelAnswer:"0.5"},
  {id:"q9",type:"reading",text:"A neuron combines weighted inputs and a bias."},
  {id:"q10",type:"code",prompt:"Write a ReLU function.",modelAnswer:"def relu(z):\n    return max(0, z)"}
];
export function compactQuiz(quiz) {
  const {questions = [], ...meta} = quiz;
  const head = JSON.stringify(meta);
  return head.slice(0,-1) + (Object.keys(meta).length ? "," : "") + '\n  "questions": [\n' +
    questions.map(q => "    " + JSON.stringify(q)).join(",\n") + "\n  ]\n}";
}
export function parseQuiz(input) {
  const parsed = JSON.parse(input);
  const quiz = Array.isArray(parsed) ? {questions:parsed} : parsed;
  if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) throw Error("Provide a quiz object or a nonempty questions array.");
  const ids = new Set();
  quiz.questions = quiz.questions.map((raw,i) => {
    if (!raw || !Object.hasOwn(kinds,raw.type) && raw.type !== "code-writing") throw Error("Question " + (i+1) + ": unsupported type.");
    const q = {...raw,id:String(raw.id || "q"+(i+1))};
    if (ids.has(q.id)) throw Error("Duplicate question ID: " + q.id);
    ids.add(q.id);
    const fail = msg => { throw Error("Question " + (i+1) + ": " + msg); };
    if (q.type === "reading") { if (!q.text && !q.prompt) fail("add reading text."); }
    else if (!String(q.prompt || "").trim()) fail("add a prompt.");
    if (["mcq","multi"].includes(q.type)) {
      if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.some(c=>!String(c).trim())) fail("add at least two choices.");
      const answers = q.type === "multi" ? q.answer : [q.answer];
      if (!Array.isArray(answers) || !answers.length || new Set(answers).size !== answers.length || answers.some(a=>!Number.isInteger(a)||a<0||a>=q.choices.length)) fail("select valid answer indexes.");
    }
    if (q.type === "tf" && typeof q.answer !== "boolean") fail("answer must be true or false.");
    if (q.type === "match" && (!Array.isArray(q.pairs) || !q.pairs.length || q.pairs.some(p=>!p.left||!p.right))) fail("add complete matching pairs.");
    if (q.type === "numeric" && (q.answer === undefined || q.answer === "")) fail("add a numeric answer.");
    if (["writing","essay","fill","code","code-writing"].includes(q.type) && !String(q.modelAnswer || "").trim()) fail("add a model answer.");
    return q;
  });
  return quiz;
}
