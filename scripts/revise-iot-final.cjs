const fs = require('node:fs');

const objects = {
  temperatureLED: 'LED', warningLight: 'LED', warningLED: 'LED', led: 'LED',
  red_led: 'LED', green_led: 'LED', startButton: 'Button', button: 'Button',
  disarmButton: 'Button', doorButton: 'Button', officeSensor: 'MotionSensor',
  shopSensor: 'MotionSensor', entrySensor: 'MotionSensor', pir: 'MotionSensor',
  alarmBuzzer: 'Buzzer', alarm: 'Buzzer', buzzer: 'Buzzer',
};

// These questions ask for one line of the original exercise.
const singleLines = {
  103: ['Import RGBLED from gpiozero.', 'from gpiozero import RGBLED'],
  110: ['Create an LED named `warningLight` on GPIO17.', 'warningLight = LED(17)'],
  116: ['Write the delay statement for 3 seconds using the time module.', 'time.sleep(3)'],
  117: ['Write the for-loop header to repeat 8 times.', 'for i in range(8):'],
  119: ['Write the for-loop header to repeat 4 times.', 'for i in range(4):'],
  121: ['Write the while-loop header that repeats continuously.', 'while True:'],
  125: ['Write the delay statement for 2 seconds using the time module.', 'time.sleep(2)'],
  126: ['Write the for-loop header to repeat 10 times.', 'for i in range(10):'],
  128: ['Assume `import gpiozero` has run. Create an LED named `led` on GPIO17 using the module name.', 'led = gpiozero.LED(17)'],
  129: ['Write the for-loop header to repeat 3 times.', 'for i in range(3):'],
  140: ['Set the button press callback to toggle `buzzer`.', 'button.when_pressed = buzzer.toggle'],
  142: ['Write the statement that waits for `button` to be pressed.', 'button.wait_for_press()'],
  143: ['Write the while-loop header that repeats continuously.', 'while True:'],
  149: ['Write the statement that waits for `button` to be released.', 'button.wait_for_release()'],
  166: ['Write the innermost for-loop header for `b` to take values 0 and 1.', 'for b in range(2):'],
  168: ['Create an RGB LED named `led` with red, green and blue on GPIO17, GPIO27 and GPIO22 respectively.', 'led = RGBLED(17, 27, 22)'],
  181: ['Create a buzzer named `alarm` on GPIO23.', 'alarm = Buzzer(23)'],
  187: ['Write the statement to make `alarm` beep for 0.1 seconds ON and 0.1 seconds OFF.', 'alarm.beep(0.1, 0.1)'],
  189: ['Write the statement to turn `alarm` OFF.', 'alarm.off()'],
  190: ['Write the statement to make `alarm` beep for 0.1 seconds ON and 0.1 seconds OFF.', 'alarm.beep(on_time=0.1, off_time=0.1)'],
  196: ['Write the while-loop header that repeats while `pir` detects no motion and `disarmButton` is not pressed.', 'while not pir.motion_detected and not disarmButton.is_pressed:'],
  197: ['Inside a loop, write the statement that skips to the next iteration.', 'continue'],
  199: ['Write the while-loop header that repeats while `pir` detects no motion.', 'while not pir.motion_detected:'],
};

const multiQuestions = [
  ['Which statements describe an IoT system? Select all that apply.', ['It can collect data from sensors', 'It can exchange data over a network', 'It must have no connectivity', 'It can trigger actions using data'], [0,1,3], 'Connected devices collect and exchange data and can trigger actions.'],
  ['Which are examples of IoT services? Select all that apply.', ['Remote monitoring', 'A bare GPIO pin', 'Remote control', 'Maintenance alerts'], [0,2,3], 'Services are functions delivered by a connected system.'],
  ['Which devices provide input to a Raspberry Pi? Select all that apply.', ['Push button', 'PIR sensor', 'LED', 'Buzzer'], [0,1], 'Buttons and PIR sensors provide input signals.'],
  ['Which components are outputs? Select all that apply.', ['LED', 'Buzzer', 'Button', 'PIR sensor'], [0,1], 'LEDs produce light and buzzers produce sound.'],
  ['Which imports allow you to use the LED class? Select all that apply.', ['from gpiozero import LED', 'import gpiozero', 'import LED from gpiozero', 'from gpiozero import led'], [0,1], 'The first imports the class directly. The second allows gpiozero.LED.'],
  ['Which statements explicitly set the state of an LED named led regardless of its current state? Select all that apply.', ['led.on()', 'led.off()', 'led.toggle()', 'led.is_pressed'], [0,1], 'on() and off() explicitly set the state. toggle() changes the current state.'],
  ['Which statements can introduce a two-second delay? Select all that apply.', ['time.sleep(2) after import time', 'sleep(2) after from time import sleep', 'time.sleep(0.2)', 'sleep(20)'], [0,1], 'Sleep durations are measured in seconds.'],
  ['Which statements describe a push button object? Select all that apply.', ['It can be created with Button', 'It has an is_pressed property', 'It is an output LED', 'It supports wait_for_release()'], [0,1,3], 'Button supports state checks and waiting for release.'],
  ['Which callbacks are valid for a button named button and a buzzer named buzzer? Select all that apply.', ['button.when_pressed = buzzer.on', 'button.when_released = buzzer.off', 'button.when_pressed = buzzer.on()', 'button.when_released = buzzer.toggle'], [0,1,3], 'Assign a callable method without calling it immediately.'],
  ['Which statements about while not button.is_pressed: are correct? Select all that apply.', ['The condition is true when the button is released', 'The condition becomes false when the button is pressed', 'It always repeats forever', 'not reverses the Boolean condition'], [0,1,3], 'The loop continues while the button is not pressed.'],
  ['Which statements about a common-cathode RGB LED are correct? Select all that apply.', ['The common cathode connects to GND', 'It has red, green and blue channels', 'Each colour channel normally needs a current-limiting resistor', 'The common cathode connects to positive supply'], [0,1,2], 'The common cathode connects to ground and each colour needs current limiting.'],
  ['Which RGB values produce yellow or cyan? Select all that apply.', ['(1, 1, 0)', '(0, 1, 1)', '(1, 0, 0)', '(0, 0, 0)'], [0,1], 'Yellow combines red and green. Cyan combines green and blue.'],
  ['Which statements about RGBLED.color are correct? Select all that apply.', ['The values represent red, green and blue', '(0, 0, 0) turns all channels OFF', '(1, 1, 1) activates all channels', '(1, 0, 0) means blue only'], [0,1,2], 'The tuple gives the red, green and blue channel levels in order.'],
  ['Which statements describe a PIR motion sensor? Select all that apply.', ['It detects changes in infrared radiation', 'It is an input device', 'It sends out an infrared beam to measure reflections', 'It can signal motion to a GPIO input'], [0,1,3], 'A PIR is passive and detects changes in infrared radiation.'],
  ['Which methods are available on a gpiozero MotionSensor? Select all that apply.', ['wait_for_motion()', 'wait_for_no_motion()', 'on()', 'off()'], [0,1], 'The wait methods block until the corresponding motion state occurs.'],
  ['Which statements about motion_detected are correct? Select all that apply.', ['It can be checked in an if statement', 'It is true when motion is detected', 'It is a method that must be called with parentheses', 'not pir.motion_detected checks for no motion'], [0,1,3], 'motion_detected is a Boolean property.'],
  ['Which statements about a buzzer named alarm are valid? Select all that apply.', ['alarm.on()', 'alarm.off()', 'alarm.beep(0.1, 0.1)', 'alarm.wait_for_motion()'], [0,1,2], 'A buzzer can be switched on, off or made to beep.'],
  ['Which commands are used to edit or run a Python file in the worksheet? Select all that apply.', ['sudo nano signal.py', 'python signal.py', 'nano python signal.py', 'python signal.txt'], [0,1], 'The first opens the file in Nano and the second runs it with Python.'],
  ['Which statements about Raspberry Pi connectivity are correct? Select all that apply.', ['Wi-Fi can connect it to a wireless network', 'Ethernet can provide a wired network connection', 'GPIO is used only for Internet access', 'A Pi 5 can use a compatible PCIe adapter for an NVMe drive'], [0,1,3], 'Wi-Fi and Ethernet provide networking. A compatible adapter can connect an NVMe drive to PCIe.'],
  ['Which statements help control an alarm with a button and PIR? Select all that apply.', ['Check pir.motion_detected', 'Check button.is_pressed', 'Assign button.when_pressed to a callback', 'Call LED.wait_for_motion()'], [0,1,2], 'The sensor and button provide states or events that can control the alarm.'],
];

function reviseBank(bank) {
  if (bank.revision === 'single-line-2026') return bank;
  const removed = new Set([39, 73, 83, 91, 92, 267, 305, 320,
    120, 122, 127, 130, 141, 146, 150, 164, 165, 167, 178, 179, 180, 186, 198, 200]);
  bank.questions = bank.questions.filter(q => !removed.has(Number(q.id.match(/q(\d+)$/)[1])));
  for (const q of bank.questions) {
    const n = Number(q.id.match(/q(\d+)$/)[1]);
    if (q.type === 'code') {
      if (singleLines[n]) {
        [q.prompt, q.answer] = singleLines[n];
        q.explanation = `The required line is ${q.answer}.`;
      }
      if (n === 123) q.answer = 'sudo nano signal.py';
      if (n === 124) q.answer = 'python signal.py';
      if (/\n/.test(q.answer)) throw Error(`Multiline answer at ${n}`);
      const context = [];
      const imports = new Set();
      for (const [name, cls] of Object.entries(objects)) {
        if (new RegExp(`\\b${name}\\.`).test(q.answer)) {
          const actualClass = name === 'led' && n >= 151 && n <= 170 ? 'RGBLED' : cls;
          context.push(`\`${name}\` has type \`${actualClass}\``);
          imports.add(actualClass);
        }
      }
      for (const cls of ['LED', 'Button', 'MotionSensor', 'Buzzer', 'RGBLED']) {
        if (q.answer.includes(`= ${cls}(`)) imports.add(cls);
      }
      if (q.answer.startsWith('from ') || q.answer.startsWith('import ')) {
        context.length = 0;
      } else if (q.answer.startsWith('sudo ') || q.answer.startsWith('python ')) {
        context.length = 0;
        q.prompt = q.prompt.replace(/Python statement|Python command/g, 'terminal command');
      } else {
        if (imports.size && n !== 128) context.unshift(`\`from gpiozero import ${[...imports].join(', ')}\` has already run`);
        if (q.answer.includes('time.sleep')) context.unshift('`import time` has already run');
        if (q.answer.startsWith('sleep(')) context.unshift('`from time import sleep` has already run');
        if (q.answer.includes('Color(')) context.unshift('`from colorzero import Color` has already run');
        if (context.length) q.prompt = `Assume ${context.join(' and ')}. ${q.prompt}`;
      }
      if (n === 152) q.prompt = q.prompt.replace('Create an RGB LED object', 'Create an RGB LED object named `led`');
      if (/^for i in range/.test(q.answer)) q.prompt += ' Use `i` as the loop variable.';
      q.explanation = q.explanation.replace(/`?python3 /g, 'python ').replace(/(?<!sudo )\bnano /g, 'sudo nano ');
    }
    const commands = value => typeof value === 'string'
      ? value.replace(/\bpython3 /g, 'python ').replace(/(?<!sudo )\bnano (?=[\w.-]+\.py)/g, 'sudo nano ') : value;
    q.prompt = commands(q.prompt);
    q.explanation = commands(q.explanation);
    if (q.choices) q.choices = q.choices.map(commands);
  }
  multiQuestions.forEach(([prompt, choices, answer, explanation], i) => {
    bank.questions.push({id: `iot-final-multi-${i + 1}`, type: 'multi', prompt, choices, answer, explanation, topic: 'Multiple selections'});
  });
  bank.revision = 'single-line-2026';
  return bank;
}

module.exports = { reviseBank };
if (require.main === module) {
  const file = 'data/final/iot-final-w1-w9.json';
  const bank = reviseBank(JSON.parse(fs.readFileSync(file, 'utf8')));
  fs.writeFileSync(file, JSON.stringify(bank, null, 2) + '\n');
}
