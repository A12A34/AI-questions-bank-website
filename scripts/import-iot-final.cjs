// Usage: node scripts/import-iot-final.cjs first.txt remaining.txt
const fs = require('node:fs');
const path = require('node:path');

function restoreCode(code) {
  return code.trim()
    .replace(/(from (?:gpiozero|colorzero|time|signal) import (?:RGBLED|MotionSensor|Button|Buzzer|LED|Color|sleep|pause)(?:, (?:RGBLED|MotionSensor|Button|Buzzer|LED|Color|sleep|pause))*)(?=from |import time|while |for |if |[A-Za-z_]\w*\s*=)/g, '$1\n')
    .replace(/(import time)(?=[a-zA-Z_]\w*\s*=)/g, '$1\n')
    .replace(/(import gpiozero)(?=[a-zA-Z_]\w*\s*=)/g, '$1\n')
    .replace(/(\.(?:on|off|toggle))(?=button\.|pause\()/g, '$1\n')
    .replace(/\)(?=[A-Za-z_])/g, ')\n')
    .replace(/ {4,}/g, m => '\n' + m)
    .replace(/\n\n+/g, '\n')
    .trim();
}

function codeFences(text) {
  return text.replace(/```\s*([\s\S]*?)\s*```/g, (_, code) => {
    const restored = restoreCode(code).replace(/(_{5,})(?=[A-Za-z_]+\.)/g, '$1\n');
    return '\n' + restored + '\n';
  }).replace(/\n{3,}/g, '\n\n').trim();
}

function parseFile(filename) {
  const text = fs.readFileSync(filename, 'utf8').replace(/\r/g, '').replace(/&#x20;/g, ' ');
  const headings = [...text.matchAll(/^#{1,2} \*\*(.*?)\*\*\s*$/gm)];
  const starts = [...text.matchAll(/^\*\*(\d+)\.\*\*/gm)];
  return starts.map((start, index) => {
    const n = Number(start[1]);
    const block = text.slice(start.index + start[0].length, starts[index + 1]?.index ?? text.length);
    const answerMark = block.indexOf('**Answer:**');
    const explanationMark = block.indexOf('**Explanation:**');
    if (answerMark < 0 || explanationMark < 0) throw Error(`Missing answer or explanation at ${n}`);
    const before = block.slice(0, answerMark);
    const answerText = block.slice(answerMark + 11, explanationMark).trim();
    const explanation = block.slice(explanationMark + 16).split(/\n#{1,2} |\n\n(?:Section \d+ complete:|The next section is|\d+ questions completed|\*\*Question distribution\*\*)/)[0].trim();
    const topic = headings.filter(h => h.index < start.index && h[0].startsWith('## ')).at(-1)?.[1] ?? '';
    const type = n <= 100 || (n >= 201 && n <= 250) ? 'mcq' : n <= 200 ? 'code' : 'tf';
    const q = { id: `iot-final-q${n}`, type, prompt: '', explanation: explanation.split(/\n---/)[0].trim(), topic };
    if (type === 'mcq') {
      const choices = [...before.matchAll(/^([A-D])\.\s+([\s\S]*?)(?=^[A-D]\.\s+|\s*$)/gm)];
      // Split at option starts to retain wrapped option text.
      const markers = [...before.matchAll(/^([A-D])\.\s+/gm)];
      if (markers.length !== 4) throw Error(`Options at ${n}`);
      q.prompt = codeFences(before.slice(0, markers[0].index).trim());
      q.choices = markers.map((m, i) => codeFences(before.slice(m.index + m[0].length, markers[i + 1]?.index ?? before.length).trim().replace(/\\$/gm, '').trim()));
      q.answer = 'ABCD'.indexOf(answerText[0]);
      if (q.answer < 0) throw Error(`Answer at ${n}`);
    } else {
      q.prompt = codeFences(before.trim());
      if (type === 'code') {
        q.answer = restoreCode(answerText.replace(/^```\s*|\s*```$/g, ''));
      } else {
        if (!/^(True|False)\./i.test(answerText)) throw Error(`Boolean at ${n}`);
        q.answer = /^True/i.test(answerText);
      }
    }
    return q;
  });
}

const questions = process.argv.slice(2).flatMap(parseFile);
if (questions.length !== 320 || questions.some((q, i) => q.id !== `iot-final-q${i + 1}`)) throw Error('Unexpected question sequence');
const bank = { id: 'iot-final-w1-w9', title: 'IoT Final question bank W1-W9', questions };
require('./revise-iot-final.cjs').reviseBank(bank);
const dir = path.join('data', 'final');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'iot-final-w1-w9.json'), JSON.stringify(bank, null, 2) + '\n');
require('./balance-iot-final.cjs');
