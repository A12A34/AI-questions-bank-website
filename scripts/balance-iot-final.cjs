// Run from the repository root. Keeps the selected original IDs on repeat runs.
const fs = require('node:fs');
const file = 'data/final/iot-final-w1-w9.json';
const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
const old = new Map(bank.questions.map(q => [q.id, q]));
const foundation = JSON.parse(fs.readFileSync('data/iot-quiz.json', 'utf8')).questions;
const traffic = JSON.parse(fs.readFileSync('data/iot301-ws6-ws7.json', 'utf8')).questions;
const topics = {
  1: 'WS1 – IoT Systems and Services', 2: 'WS2 – IoT Components and Programming',
  3: 'WS3 – Raspberry Pi 4B and Raspberry Pi 5', 4: 'WS4 – LEDs',
  5: 'WS5 – Buttons', 6: 'WS6 – Traffic Lights', 7: 'WS7 – RGB LEDs',
  9: 'WS9 – PIR Sensors and Alarms',
};
const questions = [];
function add(q, ws, id) {
  if (!q) throw Error('Missing question ' + id);
  questions.push({ ...q, id, topic: topics[ws] });
}
// Worksheet foundation questions. Exclude the capacity-list question whose answer can change.
for (let i = 1; i <= 90; i++) {
  if (i === 72) continue;
  const ws = i <= 25 ? 1 : i <= 60 ? 2 : 3;
  add(foundation[i - 1], ws, 'iot-final-foundation-' + i);
}

// Each row supplies a correct answer, three alternatives, and an explanation.
const scenarios = {
  1: [
    ['A school monitors classroom air quality remotely. Which part is the service?', 'The remote air-quality dashboard', 'The sensor casing', 'The power cable', 'The Wi-Fi antenna', 'The dashboard delivers monitoring through the connected system.'],
    ['A warehouse tracks packages and sends their locations to staff. Which sector best fits?', 'Logistics and supply chain', 'Healthcare', 'Entertainment', 'Agriculture', 'Package tracking supports the movement of goods.'],
    ['A city measures air pollution at several locations. What is the main use of the collected data?', 'Identify changes in air quality across locations', 'Power the sensors', 'Replace the network cable', 'Control screen brightness', 'Environmental monitoring uses readings to compare conditions.'],
    ['A smart thermostat achieves the same comfort level using less energy. Which consideration is strongest?', 'Efficiency and effectiveness', 'Productivity only', 'Entertainment', 'Data storage', 'The system achieves its goal with fewer resources.'],
    ['A technician receives an alert before a connected machine fails. Which service is this?', 'Predictive maintenance', 'Personalised entertainment', 'Manual stock counting', 'Local file editing', 'Monitoring can reveal signs of developing faults.'],
    ['A patient wants to know who can view wearable health readings. Which concern is central?', 'Privacy', 'Motor speed', 'Display resolution', 'Battery size', 'Privacy concerns how personal data is accessed and used.'],
    ['A sensor reads 34°C and a controller checks it against a 30°C limit. Which stage is the comparison?', 'Analyse/process', 'Collect', 'Act', 'Power supply', 'Processing interprets the collected reading.'],
    ['After comparing a temperature reading with a limit, a controller chooses to start a fan. Which stage is choosing?', 'Decide', 'Collect', 'Transmit power', 'Actuate', 'The decision selects the action before it is carried out.'],
    ['A smart meter sends electricity usage to a utility company. Which service is provided?', 'Remote metering', 'Video streaming', 'Vehicle steering', 'Soil monitoring', 'The readings support remote measurement of consumption.'],
    ['A connected museum guide adapts information to a visitor’s preferences. Which benefit is most direct?', 'User experience and satisfaction', 'Higher motor torque', 'Lower network bandwidth by definition', 'Physical security only', 'Personalisation can make the service more useful to visitors.'],
    ['A factory produces more units per hour after introducing connected monitoring. Which measure increased?', 'Productivity', 'Privacy', 'Latency', 'Power consumption necessarily', 'Productivity concerns useful output per unit of work or time.'],
    ['A camera sends data over an untrusted network. What protects its contents in transit?', 'Encryption', 'Increasing image size', 'Removing authentication', 'Publishing the password', 'Encryption makes intercepted data harder for unauthorised parties to read.'],
    ['An irrigation controller loses network access. Which function is most directly affected?', 'Remote access to current readings', 'The physical soil moisture', 'The sensor’s mounting position', 'The water already in the pipe', 'Remote monitoring depends on communication. Local control may still work.'],
    ['A shop receives stock alerts from connected shelves. Which action is the system supporting?', 'Restocking products', 'Monitoring heart rate', 'Adjusting traffic signals', 'Playing music', 'Stock alerts help retail staff replenish goods.'],
    ['A connected bus tracker shows arrival estimates. Which combination describes the system and service?', 'Location devices and network form the system, arrival updates are the service', 'Arrival updates are the power supply', 'The service is only the GPS antenna', 'The system is only a printed timetable', 'Connected components support the arrival-information service.'],
    ['A company stores smart-lock access records. Which action helps protect them?', 'Limit access to authorised staff', 'Share the records publicly', 'Use one public password', 'Disable access controls', 'Access control helps protect sensitive records.'],
  ],
  2: [
    ['A tank sensor reports a continuously varying voltage to a digital controller. What conversion may be needed?', 'Analog-to-digital conversion', 'Digital-to-analog conversion', 'Audio amplification only', 'Mechanical switching only', 'An ADC converts the voltage into digital data.'],
    ['A processor must produce a true analog control voltage from digital data. Which component is needed?', 'DAC', 'ADC', 'PIR sensor', 'Push button', 'A DAC converts digital values into an analog signal.'],
    ['A pump only needs to be switched on or off. Which output stage can do this without a DAC?', 'A suitable relay or driver', 'A temperature sensor alone', 'A microphone alone', 'An ADC alone', 'A suitable driver can switch the pump using a digital control signal.'],
    ['A sensor module already outputs digital data. Why might an external ADC be unnecessary?', 'Conversion is already handled or is not needed at the interface', 'Digital data is always an analog voltage reading', 'The controller cannot read digital data', 'The module has no output', 'The interface already provides digital data.'],
    ['A robot must turn its arm to a commanded angle. Which actuator fits?', 'Servo motor', 'Soil-moisture sensor', 'PIR sensor', 'LED only', 'A servo can move to a controlled position.'],
    ['A bin measures distance to the waste surface. Which sensor can use sound echoes?', 'Ultrasonic sensor', 'Temperature sensor', 'Buzzer', 'Relay', 'An ultrasonic sensor measures distance using the travel time of sound.'],
    ['A controller needs to switch a separate circuit. Which component provides switching?', 'Relay', 'PIR sensor', 'LED', 'Soil sensor', 'A relay switches an electrical circuit.'],
    ['A small battery-powered device only reads a sensor and controls an output. Why might an MCU suit it?', 'Low power use and integrated I/O', 'It always requires a desktop OS', 'It has no memory', 'It cannot process input', 'Microcontrollers integrate processing, memory and I/O and often use little power.'],
    ['A project needs a full operating system and several applications. Which is usually the better fit?', 'A Raspberry Pi single-board computer', 'A passive resistor', 'A standalone LED', 'A push button', 'An SBC can run a full operating system and multiple applications.'],
    ['A board contains a processor, memory and connectors. What does the processor itself do?', 'Execute instructions', 'Provide every physical connector', 'Measure soil moisture directly', 'Replace all power circuitry', 'The processor executes instructions while the board includes supporting components.'],
    ['A button provides either pressed or released. Which signal description fits?', 'Digital state', 'Continuously varying analog value', 'An acoustic waveform only', 'An encrypted image', 'A button commonly represents two states digitally.'],
    ['A device uses Ethernet and another uses Bluetooth. Which is the wired connection?', 'Ethernet', 'Bluetooth', 'Both', 'Neither', 'Ethernet commonly uses a cable, while Bluetooth is wireless.'],
    ['A program uses `import gpiozero`. Which name accesses the LED class?', 'gpiozero.LED', 'LED.gpiozero', 'gpiozero.led', 'LED without any other import', 'A module import makes the class available through the module name.'],
    ['A program imports `LED` directly from gpiozero. Why might `gpiozero.LED` then fail?', 'The module name was not imported', 'LED cannot be imported', 'GPIO requires a network', 'The LED must be on first', 'A direct class import does not automatically bind the module name.'],
    ['A student places a statement inside a Python loop. What indicates its membership in the loop body?', 'Indentation', 'A file extension', 'A GPIO label', 'A comment alone', 'Python uses indentation to group statements.'],
    ['A student wants to edit a Python file from the terminal. Which command matches the worksheet?', '`sudo nano file.py`', '`python file.py`', '`from time import sleep`', '`led.on()`', 'Nano opens the file for editing.'],
    ['A Python file has been saved. Which worksheet command runs it from the terminal?', '`python file.py`', '`sudo nano file.py`', '`import file.py`', '`time.sleep(file.py)`', 'The Python command runs the saved script.'],
  ],
  3: [
    ['A Pi 5 needs an NVMe drive. What connects the drive to its PCIe interface?', 'A compatible M.2 adapter or HAT', 'A plain GPIO jumper alone', 'A micro-HDMI cable', 'A fan connector', 'The Pi 5 needs compatible expansion hardware for an M.2 NVMe drive.'],
    ['A user wants two displays connected to a Pi 5. Which connectors are intended for displays?', 'The micro-HDMI ports', 'The fan header', 'The RTC battery connector', 'The power button', 'The Pi 5 provides two micro-HDMI display outputs.'],
    ['A Pi 5 needs to retain the time while main power is off. What can support its RTC?', 'A compatible backup battery', 'A GPIO LED', 'A monitor', 'A USB mouse', 'The RTC can keep time with a suitable backup battery.'],
    ['A Pi 5 becomes hot under sustained load. Which built-in connection supports a compatible fan?', 'The dedicated fan connector', 'The micro-HDMI port', 'The Ethernet port', 'The RTC connector', 'The dedicated fan connector supports a compatible cooling fan.'],
    ['A camera module needs a compatible camera/display interface on a Pi 5. Which connector type is used?', 'MIPI', 'Ethernet only', 'Audio jack', 'RTC battery header', 'The camera/display connectors use MIPI interfaces.'],
    ['A network is unavailable over Wi-Fi but a cable is available. Which Pi interface can provide network access?', 'Ethernet', 'GPIO power pin', 'Micro-HDMI', 'Fan header', 'Ethernet provides a wired network connection.'],
    ['A student compares Pi 4B and Pi 5. Which processor pairing is correct?', 'Pi 4B BCM2711, Pi 5 BCM2712', 'Pi 4B BCM2712, Pi 5 BCM2711', 'Both use BCM2712', 'Both use BCM2835', 'The Pi 4B uses BCM2711 and the Pi 5 uses BCM2712.'],
    ['A Pi 5 has several USB peripherals attached. Which supply is recommended for full peripheral power?', 'A suitable 5 V / 5 A USB-C supply', 'A 3 V supply', 'An HDMI cable', 'A 1 V supply', 'A compatible 5 V / 5 A supply provides the recommended power headroom.'],
    ['A student connects an external sensor to a Pi. What is the role of GPIO?', 'Read input signals and control outputs', 'Store the operating system', 'Supply video to a display', 'Replace the CPU', 'GPIO interfaces with suitable external input and output hardware.'],
    ['A Pi boots from a microSD card. What is stored on the card?', 'The operating system and files', 'Only live sensor voltage', 'The physical GPIO pins', 'The cooling fan firmware only', 'The card provides storage for the operating system and files.'],
    ['Which CPU clock comparison matches the worksheet?', 'Pi 4B 1.8 GHz and Pi 5 2.4 GHz', 'Pi 4B 2.4 GHz and Pi 5 1.8 GHz', 'Both 1 GHz', 'Both 3 GHz', 'The worksheet compares 1.8 GHz on Pi 4B with 2.4 GHz on Pi 5.'],
    ['Which memory types match the two boards?', 'Pi 4B LPDDR4 and Pi 5 LPDDR4X', 'Pi 4B LPDDR4X and Pi 5 LPDDR4', 'Both DDR3', 'Both SRAM only', 'The worksheet identifies LPDDR4 for Pi 4B and LPDDR4X for Pi 5.'],
    ['A student needs the recommended supply for the Pi 4B. Which rating matches the worksheet?', '5 V / 3 A', '5 V / 5 A for every Pi 4B task', '12 V / 1 A', '3 V / 1 A', 'The worksheet specifies a 5 V / 3 A supply for Pi 4B.'],
    ['Which connection can both Pi 4B and Pi 5 use for wired networking?', 'Gigabit Ethernet', 'MIPI camera connector', 'Micro-HDMI', 'Fan header', 'Both boards provide Gigabit Ethernet.'],
    ['A student compares wireless networking on Pi 4B and Pi 5. Which feature do they share?', 'Dual-band Wi-Fi', 'A built-in M.2 SSD socket', 'A dedicated Pi 5 fan connector', 'A Pi 5 power button', 'Both support Wi-Fi on 2.4 GHz and 5 GHz bands.'],
  ],
};
for (const [ws, rows] of Object.entries(scenarios)) {
  rows.forEach(([prompt, correct, a, b, c, explanation], i) => {
    const choices = [correct, a, b, c];
    const shift = i % 4;
    const rotated = choices.slice(shift).concat(choices.slice(0, shift));
    add({ type: 'mcq', prompt, choices: rotated, answer: (4 - shift) % 4, explanation }, ws, `iot-final-scenario-${ws}-${i + 1}`);
  });
}

// Select distinct learning objectives and single-line exercises from the existing bank.
const selected = {
  4: [46,47,48,49,50,51,52,53,54,55,56,59,60,111,112,113,116,117,128,223,276,277,278],
  5: [61,63,64,65,66,69,70,132,133,134,135,136,137,140,144,147,148,225,227,228,229,289],
  7: [71,72,74,75,76,77,78,79,80,151,152,153,154,155,156,157,158,159,160,166,170,233,235,297,298],
  9: [81,82,85,86,87,88,89,90,93,94,95,171,172,173,174,175,176,181,184,188,194,196,197,236,244,245,246,247,248,249,299,315,317,318],
};
for (const [ws, ids] of Object.entries(selected)) {
  for (const n of ids) {
    const q = { ...old.get('iot-final-q' + n) };
    if (n === 47) q.prompt = 'What is the purpose of `led.on()`?';
    if (n === 48) q.prompt = 'What is the purpose of `led.off()`?';
    if (n === 49) q.prompt = 'What is the purpose of `led.toggle()`?';
    add(q, ws, q.id);
  }
}
for (const n of [1,2,5,33,34,35,36,37,39,55,58,59,60]) {
  add(traffic[n - 1], 6, 'iot-final-traffic-' + n);
}
for (const n of [7,8,13,15,16,18,25,29,30,31,32,40]) {
  add(traffic[n - 1], 7, 'iot-final-traffic-' + n);
}
// Preserve the 20 multi-select exercises and label them by worksheet.
const multiWs = [1,1,2,2,2,4,2,5,5,5,7,7,7,9,9,9,9,2,3,9];
for (let i = 1; i <= 20; i++) {
  const q = old.get('iot-final-multi-' + i);
  add(q, multiWs[i - 1], q.id);
}
bank.questions = questions.sort((a, b) =>
  Number(a.topic.match(/^WS(\d+)/)[1]) - Number(b.topic.match(/^WS(\d+)/)[1])
);
bank.revision = 'balanced-ws1-ws9';
fs.writeFileSync(file, JSON.stringify(bank, null, 2) + '\n');
