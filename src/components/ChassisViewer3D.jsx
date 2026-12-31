import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildCar, EXPLODE_OFFSETS } from '../three/carModel.js';
import { loadCar, createStage, MAX_ZONES } from '../three/heroCar.js';
import { Segmented } from './controls/Controls.jsx';
import { RotateCw, Layers, Eye } from 'lucide-react';
import { CAR } from '../lib/ascii.js';
import { useLanguage } from '../lib/language.jsx';

const view = (p, t) => ({ position: new THREE.Vector3(...p), target: new THREE.Vector3(...t) });
const CAMERA_VIEWS = {
  quarter: view([4.35, 2.6, 3.85], [0, 0.62, 0.35]),
  top: view([0, 9.2, 0.01], [0, 0, 0]),
  side: view([7.6, 1.0, 0], [0, 0.55, 0]),
  engine: view([2.2, 2.1, 3.4], [0, 0.6, 1.2]),
};
const powerPath = ['engine', 'transmission', 'driveshaft', 'differential', 'wheels'];

// Each part gets a camera angle that frames it.
const PART_VIEWS = {
  engine: view([3.0, 2.6, 4.2], [0, 0.55, 1.1]),
  transmission: view([3.6, 3.4, 2.2], [0, 0.45, 0.4]),
  driveshaft: view([4.6, 1.5, -0.6], [0, 0.4, -0.5]),
  differential: view([2.8, 1.9, -4.8], [0, 0.4, -1.2]),
  wheels: view([4.7, 1.9, -3.5], [0, 0.4, -1.15]),
  structure: view([3.4, 5.4, 2.8], [0, 0.3, 0]),
  suspension: view([4.4, 1.6, 4.0], [0.3, 0.45, 0.6]),
  brakes: view([4.0, 1.1, 3.4], [0.5, 0.35, 1.0]),
  exhaust: view([3.8, 0.9, -4.8], [0.2, 0.3, -0.9]),
};

// The mechanical parts are drawn to IS300 dimensions; this lines them up with the wheels of the white body model.
const MECH_SCALE = new THREE.Vector3(1.09, 1, 1.025);
const MECH_OFFSET = new THREE.Vector3(0, 0, 0.045);
const toCar = (x, y, z) => new THREE.Vector3(x, y, z).multiply(MECH_SCALE).add(MECH_OFFSET);
const seg = (a, b, r) => ({ a: toCar(...a), b: toCar(...b), r });
const corners = fn => [1.40, -1.27].flatMap(z => [-1, 1].map(side => fn(side, z)));

// Where each part sits, as capsules in car space. The body opens an x-ray window over them.
const PART_ZONES = {
  engine: [seg([0, 0.6, 0.86], [0, 0.6, 1.44], 0.42)],
  transmission: [seg([0, 0.5, 0.7], [0, 0.45, 0.1], 0.27)],
  driveshaft: [seg([0, 0.45, 0], [0, 0.34, -1.13], 0.16)],
  differential: [seg([-0.6, 0.31, -1.27], [0.6, 0.31, -1.27], 0.2)],
  suspension: corners((s, z) => seg([s * 0.62, 0.2, z], [s * 0.5, 0.72, z], 0.24)),
  brakes: corners((s, z) => seg([s * 0.68, 0.32, z], [s * 0.76, 0.32, z], 0.22)),
  wheels: corners((s, z) => seg([s * 0.83, 0.35, z], [s * 0.83, 0.53, z], 0.16)),
  structure: [-1, 1].map(s => seg([s * 0.6, 0.22, -1.9], [s * 0.6, 0.24, 1.9], 0.09)),
  exhaust: [seg([0.25, 0.66, 1.36], [0.24, 0.22, 0.6], 0.18), seg([0.22, 0.2, 0.6], [0.38, 0.24, -2.2], 0.2)],
};
// Which zone the callout points at (the near side when a part repeats at every wheel) and how far along it.
const CALLOUT_AT = { suspension: [1, 0.5], brakes: [1, 0.5], wheels: [3, 0.5], structure: [1, 0.5], exhaust: [1, 0.85] };

const clamp01 = t => Math.min(1, Math.max(0, t));
const easeOut = t => 1 - Math.pow(1 - t, 3);

export default function ChassisViewer3D() {
  const { zh, t } = useLanguage();
  const mountRef = useRef(null);
  const calloutRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const carRootRef = useRef(null);
  const tweenRef = useRef(null);
  const explodedRef = useRef(false);
  const bodyVisibleRef = useRef(true);
  const highlightRef = useRef('engine');
  const locateRef = useRef(() => {});
  const selectRef = useRef(() => {});
  const wakeRef = useRef(() => {});
  const reduceMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;

  const [activeHighlight, setActiveHighlight] = useState('engine');
  const [isRotating, setIsRotating] = useState(false);
  const [pathIndex, setPathIndex] = useState(0);
  const rotationRef = useRef(isRotating);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [explodedView, setExplodedView] = useState(false);
  const [bodyVisible, setBodyVisible] = useState(true);
  const [cameraPreset, setCameraPreset] = useState('quarter');

  useEffect(() => {
    rotationRef.current = isRotating;
    if (isRotating) wakeRef.current();
  }, [isRotating]);

  // A translated callout may need to switch sides even when the camera is idle.
  useEffect(() => { wakeRef.current(300); }, [zh]);

  const partDetails = {
    engine: {
      label: t('Engine', '发动机'),
      where: t('Under the bonnet, between the front wheels', '发动机盖下方，两个前轮之间'),
      tag: '2JZ-GE',
      bullets: [
        t('Burns fuel and air to turn the crankshaft. Its six cylinders take turns supplying that push.', '燃油和空气混合后在气缸内燃烧，六个气缸轮流做功，带动曲轴旋转。'),
        t('The gearbox connects to the back of the engine and carries the rotation toward the wheels.', '变速箱连接在发动机后端，把旋转动力传向车轮。'),
      ],
      specs: [
        { label: t('Cylinder layout', '气缸排列'), val: t('Six in a row', '直列六缸') },
        { label: t('Engine size', '排量'), val: t('3.0 liters', '3.0 升') },
      ],
    },
    transmission: {
      label: t('Transmission', '变速箱'),
      name: t('Five-speed gearbox', '五挡变速箱'),
      where: t('Right behind the engine, under the gear lever', '紧靠发动机后方，换挡杆下方'),
      tag: t('W55 transmission', 'W55 变速箱'),
      bullets: [
        t('Changes the balance between wheel speed and turning force. A low gear helps the car start moving.', '变速箱通过换挡调节车轮的转速和扭矩。低挡能提供更大的扭矩，方便起步。'),
        t('Sits behind the engine and passes rotation to the driveshaft.', '变速箱位于发动机后方，把旋转动力传给传动轴。'),
      ],
      specs: [
        { label: t('Forward gears', '前进挡数量'), val: '5' },
        { label: t('First gear ratio', '一挡传动比'), val: '3.57:1' },
      ],
    },
    driveshaft: {
      label: t('Driveshaft', '传动轴'),
      where: t('Under the floor, down the middle of the car', '车厢地板下方，沿车身中线纵向布置'),
      tag: t('Connection to the rear axle', '连接后桥'),
      bullets: [
        t('A rotating shaft carries power from the gearbox to the rear differential.', '传动轴通过旋转把动力从变速箱传到后桥差速器。'),
        t('It runs along the centre of the car, underneath the passenger compartment.', '传动轴位于车厢下方，沿车身中线向后延伸。'),
      ],
      specs: [
        { label: t('Construction', '结构'), val: t('Two sections', '两段式') },
        { label: t('Material', '材料'), val: t('Steel', '钢') },
      ],
    },
    differential: {
      label: t('Differential', '差速器'),
      name: t('Rear differential', '后桥差速器'),
      where: t('Between the rear wheels', '两个后轮之间'),
      tag: t('Between the rear wheels', '两个后轮之间'),
      bullets: [
        t('Passes power to both rear wheels while allowing them to turn at different speeds on a bend.', '差速器把动力传给两个后轮，同时允许它们在转弯时以不同的速度旋转。'),
        t('The Torsen version can also send more turning force to the wheel with better grip.', '托森差速器还能把更多扭矩分配给抓地力更好的车轮。'),
      ],
      specs: [
        { label: t('Type shown', '图示类型'), val: t('Torsen limited-slip', '托森限滑差速器') },
        { label: t('Final drive ratio', '主减速比'), val: '3.73:1' },
      ],
    },
    suspension: {
      label: t('Suspension', '悬架'),
      where: t('At each of the four wheels', '四个车轮各有一套'),
      tag: t('Springs, dampers, and arms', '弹簧、减振器和控制臂'),
      bullets: [
        t('Lets the wheels move over bumps while supporting the body of the car.', '悬架支撑着车身，同时让车轮能随路面起伏上下移动。'),
        t('Springs allow movement, dampers reduce bouncing, and suspension arms guide the wheels.', '弹簧伸缩以适应路面起伏，减振器抑制反复弹跳，控制臂引导车轮沿设定的轨迹运动。'),
      ],
      specs: [
        { label: t('Arm arrangement', '控制臂布局'), val: t('Double wishbone', '双叉臂式') },
        { label: t('Springs', '弹簧类型'), val: t('Coil springs', '螺旋弹簧') },
      ],
    },
    brakes: {
      label: t('Brakes', '制动器'),
      name: t('Disc brakes', '盘式制动器'),
      where: t('Inside each wheel', '每个车轮内部'),
      tag: t('At the wheels', '安装在车轮处'),
      bullets: [
        t('Calipers squeeze brake pads against the rotating discs to slow the wheels.', '制动卡钳将刹车片压在旋转的刹车盘上，让车轮减速。'),
        t('Friction turns movement into heat. The discs release that heat into the air.', '摩擦把动能转化为热能，刹车盘再将热量散发到空气中。'),
      ],
      specs: [
        { label: t('Front disc diameter', '前刹车盘直径'), val: t('296 mm', '296 毫米') },
        { label: t('Rear disc diameter', '后刹车盘直径'), val: t('307 mm', '307 毫米') },
      ],
    },
    wheels: {
      label: t('Wheels', '车轮'),
      where: t('The rear wheels receive power from the differential.', '后轮接收差速器传来的动力。'),
      tag: t('Rim and tyre', '轮辋与轮胎'),
      bullets: [t('The rear axle shafts turn the rear wheels. The tyres push back on the road, and the road pushes the car forward.', '后半轴带动后轮旋转。轮胎向后推地面，地面向前推动车辆。')],
      specs: [{ label: t('Driven wheels', '驱动轮'), val: t('Both rear wheels', '左右后轮') }],
    },
    structure: {
      label: t('Structure', '车身骨架'),
      where: t('Along both sides of the floor', '底板两侧'),
      tag: t('Body rails', '车身纵梁'),
      bullets: [t('The rails and crossmembers support the powertrain and suspension. This simplified outline shows where the loads enter the body.', '纵梁与横梁支撑动力总成和悬架。这里用简化骨架表示载荷传入车身的位置。')],
      specs: [{ label: t('Construction', '结构'), val: t('Unibody', '承载式车身') }],
    },
    exhaust: {
      label: t('Exhaust', '排气系统'),
      where: t('From the engine, under the floor, out the back', '从发动机经车底延伸至车尾'),
      tag: t('Used gases leave the engine', '排出发动机废气'),
      bullets: [
        t('Carries gases away from the engine after combustion.', '排气系统将燃烧后产生的废气引出发动机。'),
        t('The catalytic converter reduces harmful emissions, and the muffler reduces noise.', '催化转化器减少有害气体排放，消声器降低排气噪声。'),
      ],
      specs: [
        { label: t('Starts at', '起点'), val: t('Engine exhaust ports', '发动机排气口') },
        { label: t('Ends at', '终点'), val: t('Tailpipe', '排气尾管') },
      ],
    },
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglUnavailable(true);
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const { scene } = createStage(renderer);
    scene.fog = new THREE.Fog(0x101010, 11, 26);
    // The mechanical parts are darker than the paint; a soft fill keeps them readable inside the x-ray window.
    const fill = new THREE.PointLight(0xd2d2d2, 4, 7, 1.6);
    fill.position.set(0, 2.2, 1.6);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(isMobile ? 40 : 32, 1, 0.05, 80);
    camera.position.copy(CAMERA_VIEWS.quarter.position).multiplyScalar(isMobile ? 1.32 : 1);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 2.4;
    controls.maxDistance = 12;
    controls.enablePan = false;
    controls.target.copy(CAMERA_VIEWS.quarter.target);
    controlsRef.current = controls;
    controls.addEventListener('start', () => { tweenRef.current = null; });

    const carRoot = new THREE.Group();
    scene.add(carRoot);
    carRootRef.current = carRoot;
    const mech = new THREE.Group();
    mech.scale.copy(MECH_SCALE);
    mech.position.copy(MECH_OFFSET);
    carRoot.add(mech);
    const { root, parts } = buildCar();
    mech.add(root);
    parts.body.visible = false;
    let fallback = false;
    // Parts sit inside the body, so they would always be in its shadow; light them directly instead.
    root.traverse(o => { if (o.isMesh) o.receiveShadow = false; });

    let disposed = false;
    let shell = null;
    let shellWheels = [];
    let uniforms = null;
    let revealStart = 0;
    loadCar(renderer, { ghost: ['tyre', 'rim', 'underbody', 'chassis'] }).then(res => {
      if (disposed) return;
      const { car, mats, wheels } = res;
      // Hide the body model's own brake and suspension pieces so the labelled parts are the ones you see.
      car.traverse(o => { if (o.isMesh && [mats.caliper, mats.chassis, mats.exhaust].includes(o.material)) o.visible = false; });
      car.visible = bodyVisibleRef.current;
      carRoot.add(car);
      shell = car;
      // Keep the shell separate from its wheels when lifting it off the chassis.
      shellWheels = wheels;
      uniforms = res.uniforms;
      uniforms.uReveal.value = reduceMotion ? 1 : 0;
      revealStart = performance.now();
      locateRef.current(highlightRef.current, { delay: reduceMotion ? 0 : 1.5 });
      wake(3500);
    }).catch(() => {
      // Without the body model, fall back to the simple glass shell so every part is still visible.
      if (disposed) return;
      fallback = true;
      parts.body.visible = bodyVisibleRef.current;
      wake();
    });

    const resize = () => {
      const w = container.clientWidth, h = container.clientHeight || (window.innerWidth < 768 ? 320 : 460);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wake(300);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); });
    io.observe(container);

    // Render only while something is changing: rotation, a camera move, parts easing,
    // the locate animation, or the user orbiting. Otherwise the canvas stays idle.
    let dirtyUntil = performance.now() + 1500;
    const wake = (ms = 1200) => { dirtyUntil = Math.max(dirtyUntil, performance.now() + ms); };
    wakeRef.current = wake;
    controls.addEventListener('change', () => wake(400));
    resize();

    // Locate animation: the window over the old part closes, the camera moves, a new window opens
    // over the selected part and a ripple runs out across the paint from it.
    const fx = { key: null, shown: null, t0: 0, openAt: 0, closeFrom: 0, lens: 0 };
    // Keep picking, labels and the x-ray window on the same moving geometry.
    const movingZones = Object.entries(PART_ZONES).map(([key, zones]) => ({
      key, zones: zones.map(({ a, b, r }) => ({ a: a.clone(), b: b.clone(), r })),
    }));
    const offset = new THREE.Vector3();
    const updateZones = () => {
      for (const { key, zones } of movingZones) {
        const part = parts[key];
        offset.subVectors(part.position, part.userData.home).multiply(MECH_SCALE);
        zones.forEach((zone, i) => {
          const base = PART_ZONES[key][i];
          zone.a.copy(base.a).add(offset);
          zone.b.copy(base.b).add(offset);
          if (key === 'wheels') {
            const dx = (part.children[i].position.x - part.children[i].userData.homeX) * MECH_SCALE.x;
            zone.a.x += dx;
            zone.b.x += dx;
          }
        });
      }
    };
    for (const wheel of parts.wheels.children) wheel.userData.homeX = wheel.position.x;
    const zonesFor = key => movingZones.find(part => part.key === key)?.zones;
    const setZones = key => {
      const zones = zonesFor(key) || [];
      for (let i = 0; i < MAX_ZONES; i++) {
        const z = zones[i];
        if (z) { uniforms.uZoneA.value[i].set(z.a.x, z.a.y, z.a.z, z.r); uniforms.uZoneB.value[i].set(z.b.x, z.b.y, z.b.z, 1); }
        else uniforms.uZoneB.value[i].w = 0;
      }
    };
    locateRef.current = (key, { delay = 0.3 } = {}) => {
      fx.key = key;
      fx.t0 = performance.now();
      fx.closeFrom = fx.lens;
      fx.delay = reduceMotion ? 0 : delay;
      callout.shown = false;
      calloutRef.current?.classList.remove('is-visible');
      wake(3000);
    };

    const callout = { at: new THREE.Vector3(), shown: false };
    const updateCallout = () => {
      const el = calloutRef.current;
      if (!el) return;
      const key = fallback ? highlightRef.current : fx.shown;
      const zones = zonesFor(key);
      const ready = zones && (fallback || (fx.lens > 0.6 && fx.shown === fx.key)) && !tweenRef.current;
      if (ready) {
        const [zi, along] = CALLOUT_AT[key] || [0, 0.5];
        const z = zones[zi];
        callout.at.copy(z.a).lerp(z.b, along).applyMatrix4(carRoot.matrixWorld).project(camera);
        const inView = callout.at.z < 1 && Math.abs(callout.at.x) < 1.05 && Math.abs(callout.at.y) < 1.05;
        const x = (callout.at.x * 0.5 + 0.5) * container.clientWidth;
        const y = (-callout.at.y * 0.5 + 0.5) * container.clientHeight;
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        // Put the label on whichever side has room for it.
        const labelWidth = el.lastElementChild?.offsetWidth || 200;
        el.dataset.side = x + 24 + labelWidth > container.clientWidth && x > container.clientWidth / 2 ? 'left' : 'right';
        if (inView !== callout.shown) { callout.shown = inView; el.classList.toggle('is-visible', inView); }
      } else if (callout.shown) {
        callout.shown = false;
        el.classList.remove('is-visible');
      }
    };

    // Tap the car to find out what is there.
    const raycaster = new THREE.Raycaster();
    const pointer = { x: 0, y: 0, down: false };
    const onDown = e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.down = true; };
    const onUp = e => {
      if (!pointer.down) return;
      pointer.down = false;
      if (Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera({ x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 }, camera);
      const inv = new THREE.Matrix4().copy(carRoot.matrixWorld).invert();
      const ray = raycaster.ray.clone().applyMatrix4(inv);
      let best = null, bestScore = 1.15;
      for (const { key, zones } of movingZones) {
        for (const z of zones) {
          // A direct hit can round to a tiny negative squared distance in the top view.
          const score = Math.sqrt(Math.max(0, ray.distanceSqToSegment(z.a, z.b))) / z.r;
          if (score < bestScore) { bestScore = score; best = key; }
        }
      }
      if (best) selectRef.current(best);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const clock = new THREE.Clock();
    const targetPosition = new THREE.Vector3();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible || document.hidden) return;
      const now = performance.now();
      const busy = rotationRef.current || tweenRef.current || now < dirtyUntil;
      if (!busy) return;
      if (rotationRef.current) carRoot.rotation.y += dt * 0.18;

      // Ease each part toward its exploded or assembled position; the body lifts away when exploded.
      const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 7);
      for (const [name, part] of Object.entries(parts)) {
        const offset = explodedRef.current && EXPLODE_OFFSETS[name];
        targetPosition.copy(part.userData.home);
        if (offset) targetPosition.add(offset);
        part.position.lerp(targetPosition, k);
      }
      const lifted = explodedRef.current;
      const covered = bodyVisibleRef.current && shell && !lifted;
      parts.body.visible = fallback && bodyVisibleRef.current;
      if (shell) {
        shell.visible = bodyVisibleRef.current;
        shell.position.y = parts.body.position.y;
        for (const wheel of shellWheels) wheel.visible = !lifted;
      }
      for (const wheel of parts.wheels.children) {
        const x = wheel.userData.homeX;
        wheel.position.x += (x + (lifted ? Math.sign(x) * 0.38 : 0) - wheel.position.x) * k;
      }
      updateZones();

      if (uniforms) {
        uniforms.uReveal.value = reduceMotion ? 1 : easeOut(clamp01((now - revealStart) / 1600));
        const t = (now - fx.t0) / 1000;
        if (fx.key && fx.shown !== fx.key) {
          // Close the current window quickly, then switch to the new part.
          const close = fx.closeFrom > 0.01 && !reduceMotion ? 0.16 : 0;
          fx.lens = close ? fx.closeFrom * (1 - clamp01(t / close)) : 0;
          if (t >= close) { fx.shown = fx.key; fx.openAt = now + Math.max(0, fx.delay - close) * 1000; }
        }
        if (fx.shown && fx.shown === fx.key) {
          const o = (now - fx.openAt) / 1000;
          fx.lens = reduceMotion ? 1 : o < 0 ? 0 : easeOut(clamp01(o / 0.55));
          uniforms.uWave.value = Math.max(0, o) * 1.9;
          uniforms.uWaveAmp.value = reduceMotion || o < 0 ? 0 : Math.pow(1 - clamp01(o / 1.3), 2);
        }
        // Wheels are already visible. Cutting through them also punches holes in the doors.
        setZones(fx.shown === 'wheels' ? null : fx.shown);
        uniforms.uLens.value = fx.lens;
      }

      // With the body on, only the selected part is drawn, so its window shows that part alone.
      for (const { key } of movingZones) {
        parts[key].visible = !covered || (key !== 'wheels' && key === (fx.shown || highlightRef.current));
      }

      // The selected part flashes briefly, then settles into a soft glow.
      const flash = fx.shown && !reduceMotion ? Math.max(0, 1 - Math.abs((now - fx.openAt) / 1000 - 0.35) / 0.45) : 0;
      for (const [name, part] of Object.entries(parts)) {
        if (!part.userData.materials) continue;
        const on = highlightRef.current === name;
        const target = on ? 0.22 + flash * 0.45 : 0;
        for (const m of part.userData.materials) {
          m.emissive.setHex(0xc9c9c9);
          m.emissiveIntensity += (target - m.emissiveIntensity) * (on ? 1 - Math.exp(-dt * 14) : k);
        }
      }

      const tween = tweenRef.current;
      if (tween) {
        tween.t = reduceMotion ? 1 : Math.min(1, (now - tween.start) / 650);
        const e = easeOut(tween.t);
        camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
        controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e);
        if (tween.t >= 1) { tweenRef.current = null; wake(); }
      }
      controls.update();
      if (uniforms) {
        carRoot.updateMatrixWorld();
        const inverse = uniforms.uCarInverse.value.copy(carRoot.matrixWorld).invert();
        uniforms.uCamLocal.value.copy(camera.position).applyMatrix4(inverse);
      }
      renderer.render(scene, camera);
      updateCallout();
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      const disposables = new Set();
      scene.traverse(object => {
        if (object.geometry) disposables.add(object.geometry);
        [object.material].flat().forEach(m => { if (!m) return; disposables.add(m); if (m.map) disposables.add(m.map); });
      });
      disposables.forEach(item => item.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => { explodedRef.current = explodedView; wakeRef.current(1500); }, [explodedView]);
  useEffect(() => {
    bodyVisibleRef.current = bodyVisible;
    wakeRef.current();
  }, [bodyVisible]);

  const flyTo = (target) => {
    wakeRef.current(1500);
    const camera = cameraRef.current, controls = controlsRef.current;
    if (!camera || !controls) return;
    const scale = window.innerWidth < 768 ? (target === CAMERA_VIEWS.quarter ? 1.32 : 1.18) : 1;
    tweenRef.current = {
      start: performance.now(), fromPos: camera.position.clone(), toPos: target.position.clone().multiplyScalar(scale),
      fromTarget: controls.target.clone(), toTarget: target.target.clone(),
    };
  };

  const setPresetAngle = (preset) => {
    setCameraPreset(preset);
    setIsRotating(false);
    if (carRootRef.current) carRootRef.current.rotation.y = 0;
    flyTo(CAMERA_VIEWS[preset]);
  };

  const selectPart = (key) => {
    setPathIndex(index => powerPath[index] === key ? index + 1 : index);
    setActiveHighlight(key);
    highlightRef.current = key;
    setIsRotating(false);
    setCameraPreset(null);
    if (carRootRef.current) carRootRef.current.rotation.y = 0;
    if (PART_VIEWS[key]) flyTo(PART_VIEWS[key]);
    locateRef.current(key);
  };
  selectRef.current = selectPart;

  const currentDetail = partDetails[activeHighlight];
  const nextPart = partDetails[powerPath[pathIndex]];

  return (
    <section className="chassis-viewer" aria-label={t('Interactive chassis explorer', '互动底盘探索')}>
      <div className="power-path">
        <span role="status">{nextPart
          ? `${pathIndex + 1} / ${powerPath.length} · ${pathIndex ? t('Next: ', '下一步：') : t('Start: ', '起点：')}${nextPart.label}`
          : t('Power reaches both rear wheels.', '动力已传到两个后轮。')}</span>
        <button onClick={() => {
          if (pathIndex === powerPath.length) {
            setPathIndex(0);
            setPresetAngle('quarter');
          } else selectPart(powerPath[pathIndex]);
        }}>{nextPart ? t('Show me →', '查看 →') : t('Replay', '重新演示')}</button>
      </div>
      <div className="chassis-stage">
        {webglUnavailable ? <div className="viewer-fallback" role="status">
          <pre className="viewer-fallback-ascii" aria-hidden="true">{CAR}</pre>
          <h3>{t('3D view unavailable', '3D 视图不可用')}</h3>
          <p>{t('Your browser could not start the 3D model. You can still read about every part below.', '浏览器无法加载 3D 模型。你仍可在下方查看各部件的介绍。')}</p>
        </div> : <>
          <div ref={mountRef} className="viewer-canvas" role="img" aria-label={t('Rotatable model of the Lexus IS300. The selected part is shown through the body.', '可旋转的雷克萨斯 IS300 模型。透过车身可以看到选中的部件。')} />
          <div ref={calloutRef} className="part-callout" aria-hidden="true">
            <span className="part-callout-dot" />
            <span className="part-callout-label" key={activeHighlight}><strong>{currentDetail.label}</strong>{currentDetail.where}</span>
          </div>
          {bodyVisible && !explodedView && <span className="viewer-caption">{t('Tap the car to find a part', '点按车身查找部件')}</span>}
        </>}
        <div className="viewer-dock viewer-dock-top">
          <div className="viewer-toggles" role="group" aria-label={t('Model controls', '模型控制')}>
            <button disabled={webglUnavailable} aria-pressed={isRotating} aria-label={t('Auto-rotate', '自动旋转')} title={t('Auto-rotate', '自动旋转')} onClick={() => setIsRotating(!isRotating)}><RotateCw size={18} aria-hidden="true" /></button>
            <button disabled={webglUnavailable} aria-pressed={explodedView} aria-label={t('Exploded view', '分解视图')} title={t('Exploded view', '分解视图')} onClick={() => setExplodedView(!explodedView)}><Layers size={18} aria-hidden="true" /></button>
            <button disabled={webglUnavailable} aria-pressed={bodyVisible} aria-label={t('Body', '车身')} title={t('Body', '车身')} onClick={() => setBodyVisible(!bodyVisible)}><Eye size={18} aria-hidden="true" /></button>
          </div>
        </div>
        {!webglUnavailable && <div className="viewer-dock viewer-dock-bottom">
          <Segmented size="sm" label={t('Camera angle', '观察角度')} value={cameraPreset} onChange={setPresetAngle}
            options={[{ value: 'quarter', label: t('Perspective', '透视') }, { value: 'top', label: t('Top', '俯视') }, { value: 'side', label: t('Side', '侧视') }, { value: 'engine', label: partDetails.engine.label }]} />
        </div>}
      </div>
      <div className="part-picker" role="group" aria-label={t('Explore chassis parts', '探索底盘部件')}>
        {Object.keys(partDetails).map(key => <button key={key} className="part-button" aria-pressed={activeHighlight === key} onClick={event => { selectPart(key); event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); }}>{partDetails[key].label}</button>)}
      </div>
      <div className="part-detail" aria-live="polite" aria-atomic="true">
        <div className="part-detail-heading"><h3>{currentDetail.name ?? currentDetail.label}</h3><span className="part-detail-tag">{currentDetail.tag}</span></div>
        <ul>{currentDetail.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
        <details className="part-spec-details" key={activeHighlight}><summary>{t('Model details', '车型参数')}</summary><dl className="part-specs">{currentDetail.specs.map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.val}</dd></div>)}</dl></details>
      </div>
    </section>
  );
}
