# Vroom

```
                 ______________
            ____/ |   |   |    \___
       ____/      |   |   |        \____
   ,--/___________|___|___|_____________\--,
  //  _    .-------------------------.    _  \\
 ||  / \  /                           \  / \  ||
  \\_\o/_/_____________________________\_\o/_//
     '-'                                 '-'
         V  R  O  O  M  ·  how a car works
```

How a car really works, explained with interactive models of a Lexus IS300. Fifteen short lessons cover the engine, turbo, gears, differential, brakes, steering, suspension, tyre grip, cooling, aerodynamics, electronics, add-ons and EVs, then finish with a quiz.

## Learning in English or Chinese

- Use **中文 / EN** in the header to change the course language without resetting the current model. The glossary has its own English, Simplified Chinese and bilingual modes.
- Select an underlined word or open **Terminology**. Search the 51 terms in English, Chinese or Pinyin, with or without tones (for example `torque`, `扭矩`, `niǔjǔ` or `niuju`). Common alternatives such as `transmission` and `gearbox` open the same entry.
- A dot marks a lesson you have opened. A check marks a correct checkpoint answer or a quiz score of at least 4/5. The progress bar counts checks. **Continue** resumes the last lesson if unfinished, then looks for the next unfinished lesson in course order.
- The guides respond to the model controls. Practise freely and try the checkpoint whenever you are ready. Reopening a lesson restarts its exercise. The quiz saves your answers, current question and results. Retaking a checkpoint or quiz preserves earned checks. **Reset progress** clears progress and quiz answers while keeping language settings and your car.
- Fit accessories in `/#addons` and return home to see your build. **Back to stock** clears the fitted parts. Progress, preferences and selections are stored locally in this browser, not synced to a server.
- Lessons load on demand. The 3D views need WebGL; the text, glossary, component explanations and other lessons remain usable without it.

## The 15 lessons

1. **3D Powertrain & Chassis Explorer (`ChassisViewer3D`)**
   - WebGL / Three.js 3D assembly model.
   - Interactive 360° orbit rotation, exploded view assembly disassembly, camera angle presets (Perspective, Top-down, Side profile).
   - Follow the engine, transmission, driveshaft, differential and rear wheels in order. Inspect the brakes, suspension, exhaust and body rails. Hide the body or separate parts in exploded view.

2. **4-Stroke Internal Combustion Engine Simulator (`EngineSimulator`)**
   - Pause and compare intake, compression, power and exhaust over two crankshaft revolutions.
   - The slow-motion animation and `AudioEngineSynth` share an RPM setting (600 to 6,500). Compare the firing rates of an inline-four, inline-six and V8.

3. **Turbocharging (`TurbochargerSimulator`)**
   - Try a hypothetical turbo installation on the naturally aspirated IS300. Change engine speed and toggle the wastegate and intercooler to compare boost and intake temperature.

4. **Transmission & Gear Leverage Simulator (`TransmissionSimulator`)**
   - Torque multiplication dynamics ($Power = \tau \times \omega$).
   - 5-speed manual gear selector with real-time pinion/driven gear pitch diameter animations.
   - Live calculations for driveshaft RPM, final drive differential reduction, road speed (km/h), and wheel torque (Nm).
   - Overdrive ratio explanation (how gear ratios $< 1.0$ drop highway engine RPM to conserve fuel).

5. **Wheel speeds in a turn (`DifferentialSimulator`)**
   - The cornering radius paradox: why outer wheels must spin faster than inner wheels in a turn.
   - Epicyclic spider gear cutaway diagram with left/straight/right steering modes and formula verification ($(RPM_{left} + RPM_{right}) / 2 = RPM_{carrier}$).

6. **Hydraulic Disc Brakes & ABS Simulator (`BrakeSimulator`)**
   - Pascal's Principle ($P = F_1 / A_1 = F_2 / A_2$) hydraulic force multiplication.
   - Kinetic energy conversion ($E_k = \frac{1}{2}mv^2$) to thermal heat.
   - Pedal pressure control with real-time brake line pressure (bar), rotor temperature (°C), and caliper clamping force (N).
   - ABS toggle demonstrating static vs kinetic friction slip regulation.

7. **Steering Kinematics & Ackermann Geometry (`SteeringSimulator`)**
   - Why front wheels must turn at non-parallel angles to track concentric turning radii.
   - Rack and pinion steering animation with tie rods and steering knuckles.

8. **Suspension Dynamics: Springs & Dampers (`SuspensionSimulator`)**
   - Quarter-car suspension rig with spring constant ($k$) and viscous hydraulic damping ($c$).
   - Bump response simulation (potholes, speed bumps, corrugations).

9. **Tyre grip (`TyreGripSimulator`)**
   - Combine cornering with braking or acceleration. Compare the friction circle on dry roads, wet roads and ice.

10. **Cooling & Hydrodynamic Lubrication (`CoolingLubricationSimulator`)**
    - Engine water jacket coolant flow and thermostat heat rejection.
    - Compare example coolant temperatures and oil film thicknesses at different loads and oil grades.

11. **Automotive Aerodynamics & Drag Physics (`AerodynamicsSimulator`)**
    - Compare a sedan, a sedan with a spoiler and a large SUV. The saved garage build adds a drag estimate at the selected speed.
    - Explains aerodynamic drag equation ($F_d = \frac{1}{2}\rho v^2 C_d A$) and the velocity cubed ($P \propto v^3$) power requirement.

12. **Automotive Electronics, CAN Bus & ECU Diagnostics (`ElectricalEcuSimulator`)**
    - See how controllers share information and explore examples of valve timing (P1349), wheel speed (C0200) and misfire (P0302) faults.

13. **Add-on garage (`AddonGarage`)**
    - Fit eight accessories, inspect changes in weight, drag and ground clearance, and see why a tow hitch conflicts with a diffuser.

14. **EV vs Internal Combustion (ICE) Comparison (`EvVsIceComparison`)**
    - Sankey-style thermal loss breakdown (ICE 25% efficiency vs EV 88% efficiency).
    - Instant torque from 0 RPM vs ICE torque curve build-up.
    - Skateboard architecture vs traditional high center-of-gravity unibodies.

15. **Automotive Engineering Knowledge Quiz (`CarQuiz`)**
    - Interactive 5-question test with immediate technical rationales and score feedback.

## Public References & Standards

- **Combustion & Thermodynamics:** SAE J1349 / ISO 1585 standards.
- **Forced Induction:** Garrett Motion / BorgWarner turbocharger compressor map physics.
- **Epicyclic Gearing & Pascal's Law:** SAE Vehicle Dynamics Standards.
- **Ackermann Steering:** Rudolph Ackermann (1818) kinematic steering equations.
- **Vehicle Networking:** ISO 11898 CAN Bus protocol specifications.

## Development & Testing

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev # http://127.0.0.1:5180

# Build for production
npm run build

# Run the browser checks and generate the HTML report
npm run test:e2e
```


## UX verification

The explorer groups all 15 lessons in a desktop drawer and a mobile bottom sheet.
Topic URLs (for example `/#engine`) support refresh and browser history. Every topic has
an introduction, an experiment prompt, and previous/next navigation.

```bash
npm run build
npm run test:e2e
npx playwright show-report
# Run the same checks against a deployment:
PLAYWRIGHT_BASE_URL=https://vroom.example.com npm run test:e2e
```

The suite covers all modules, the complete quiz flow, deep links, keyboard focus,
mobile navigation, 375px layouts, labeled sliders, and unavailable WebGL. `tests/learning.spec.js`
also exercises Chinese lessons at 360px with 4× Chromium CPU throttling, glossary lookup,
checkpoint completion and garage persistence. Emulation does not measure physical device GPU performance. Desktop,
mobile overview, and mobile engine screenshots are generated under
`test-results/app-save-desktop-and-mobile-UX-review-screenshots/`.


The beginner lessons use plain-language introductions, exercises with expected results,
and expandable definitions. The quiz checks five ideas from the lessons and opens review
links in a separate tab so the learner keeps their answers. Interface typography uses a
shared 12 / 14 / 16 / 18 / 20px scale with separate display headings. Action toolbars
use icon-only controls with consistent 18px icons, 40px targets on desktop, 44px on touch,
and accessible names plus tooltips. Reading text is at least 16px; compact labels stay
separate from the explanations. The engine animation is deliberately
slowed down and follows the labeled four-stroke sequence. The models illustrate concepts
rather than predict the performance of a particular car.


## Credits

The landing-page car is “Draft request: Toyota Altezza 2001” by Chai
(https://sketchfab.com/3d-models/draft-request-toyota-altezza-2001-0396aafda6294dc4843250d979783656),
licensed under CC BY 4.0. `scripts/build-car-model.mjs` downloads it from the Objaverse mirror and
compresses it to `public/models/is300/altezza.glb`; materials (white paint, glass, lamps) are applied
at runtime in `src/three/heroCar.js`.
