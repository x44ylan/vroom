import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, MoveHorizontal, Pause, Play } from 'lucide-react';
import * as THREE from 'three';
import { loadCar, createStage } from '../three/heroCar.js';
import { CAR } from '../lib/ascii.js';
import { useLanguage } from '../lib/language.jsx';
import { readGarage } from '../data/addons.js';
import { attachBody, buildAddons, RIDE_DROP } from '../three/addons.js';

const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = t => Math.min(1, Math.max(0, t));
const span = (t, a, b) => clamp01((t - a) / (b - a));

// Intro timeline (seconds). Plays once per session; reduced motion jumps to the end.
const INTRO = { grid: [0, 0.8], reveal: [0.15, 1.55], lamps: [1.4, 1.8], camera: [0, 2.2], end: 2.2 };
const CAM_FROM = { pos: new THREE.Vector3(3.4, 0.7, 6.0), target: new THREE.Vector3(0, 0.5, 0.9) };
const CAM_TO = { pos: new THREE.Vector3(7.0, 2.3, 6.6), target: new THREE.Vector3(0, 0.55, 0) };

export default function HeroCar() {
  const { t } = useLanguage();
  const [fitted] = useState(readGarage);
  const mountRef = useRef(null);
  const [state, setState] = useState('loading'); // loading | ready | failed
  const [rotating, setRotating] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [lights, setLights] = useState(true);
  const controls = useRef({ rotating, lights });

  useEffect(() => {
    Object.assign(controls.current, { rotating, lights });
    controls.current.wake?.();
  }, [rotating, lights]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setState('failed');
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const { scene, gridUniforms, contact } = createStage(renderer);
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
    let disposed = false, raf = 0, car, mats, uniforms;
    let visible = true;
    function wake() {
      if (car && visible && !disposed && !raf) raf = requestAnimationFrame(loop);
    }
    controls.current.wake = wake;
    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Preserve horizontal framing when the viewer changes shape.
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(0.294 / camera.aspect));
      camera.updateProjectionMatrix();
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let playIntro = false;
    try { playIntro = !reduceMotion && !sessionStorage.getItem('vroom:heroIntroPlayed'); } catch { /* storage disabled */ }
    let t0 = 0;
    const spin = { angle: 0, velocity: 0, dragging: false, lastX: 0, lastT: 0 };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    io.observe(mount);

    // Drag to spin, with momentum. Vertical scrolling stays with the page.
    const el = renderer.domElement;
    el.style.touchAction = 'pan-y';
    const down = e => { spin.dragging = true; spin.lastX = e.clientX; spin.lastT = performance.now(); spin.velocity = 0; el.setPointerCapture(e.pointerId); };
    const move = e => {
      if (!spin.dragging) return;
      const now = performance.now(), dx = e.clientX - spin.lastX, dt = Math.max(1, now - spin.lastT);
      if (!dx) return;
      if (controls.current.rotating) setRotating(false);
      playIntro = false;
      spin.angle += dx * 0.008;
      spin.velocity = reduceMotion ? 0 : THREE.MathUtils.clamp(dx * 8 / dt, -4, 4);
      spin.lastX = e.clientX; spin.lastT = now;
      wake();
    };
    const up = () => {
      spin.dragging = false;
      if (performance.now() - spin.lastT > 80) spin.velocity = 0;
      wake();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    loadCar(renderer).then(res => {
      if (disposed) return;
      ({ car, mats, uniforms } = res);
      if (fitted.length) {
        const { root, items } = buildAddons();
        for (const id of fitted) if (items[id]) items[id].group.visible = true;
        if (fitted.includes('tint')) {
          mats.glass.color.setHex(0x020202);
          mats.glass.opacity = 0.98;
        }
        if (fitted.includes('lowering')) {
          const body = attachBody(car, res.wheels, root);
          body.position.y = -RIDE_DROP;
        } else car.add(root);
      }
      scene.add(car);
      car.rotation.y = spin.angle;
      setState('ready');
      t0 = performance.now();
      if (playIntro) try { sessionStorage.setItem('vroom:heroIntroPlayed', '1'); } catch { /* storage disabled */ }
      wake();
    }).catch(() => !disposed && setState('failed'));

    const clock = new THREE.Clock();
    const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();

    function loop() {
      raf = 0;
      const now = performance.now();
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      const { rotating, lights } = controls.current;
      if (!rotating) playIntro = false;
      const t = playIntro ? (now - t0) / 1000 : INTRO.end + 1;

      // Floor grid ring, paint scan, lamps.
      gridUniforms.uGrow.value = easeOut(span(t, ...INTRO.grid));
      contact.material.opacity = span(t, ...INTRO.reveal);
      uniforms.uReveal.value = easeInOut(span(t, ...INTRO.reveal));
      const lampT = lights ? easeOut(span(t, ...INTRO.lamps)) : 0;
      mats.lamp.emissiveIntensity = 1.4 * lampT;
      mats.tailLamp.emissiveIntensity = 2.2 * lampT;

      // Camera: a low, close sweep from the front corner out to the hero three-quarter view.
      const c = easeInOut(span(t, ...INTRO.camera));
      camPos.lerpVectors(CAM_FROM.pos, CAM_TO.pos, c);
      camTarget.lerpVectors(CAM_FROM.target, CAM_TO.target, c);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);

      // Turntable: slow idle rotation after the intro; drag overrides with momentum.
      if (!spin.dragging) {
        spin.velocity *= Math.pow(0.04, dt);
        const idle = t > INTRO.end && rotating ? 0.12 : 0;
        spin.angle += (spin.velocity + idle) * dt;
      }
      car.rotation.y = spin.angle;
      car.updateMatrixWorld();
      uniforms.uCarInverse.value.copy(car.matrixWorld).invert();

      renderer.render(scene, camera);
      if (!spin.dragging && (rotating || Math.abs(spin.velocity) > 0.005)) wake();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      scene.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => { if (!m) return; m.map?.dispose(); m.dispose(); }); });
      scene.environment?.dispose();
      renderer.dispose();
      el.remove();
    };
  }, [fitted]);

  return (
    <div className={`hero-car hero-car-${state}`}>
      <pre className="hero-car-ascii" aria-hidden="true">{CAR}</pre>
      <div ref={mountRef} className="hero-car-canvas" aria-hidden="true" />
      <div className="hero-toolbar">
        <span>Lexus IS300{fitted.length > 0 && t(' · My build', ' · 我的改装')}</span>
        {state === 'ready' && <>
          <button aria-label={t('Car lights', '车灯')} title={lights ? t('Turn lights off', '关闭车灯') : t('Turn lights on', '打开车灯')} aria-pressed={lights} onClick={() => setLights(!lights)}>
            <Lightbulb size={18} aria-hidden="true" />
          </button>
          <button aria-label={rotating ? t('Pause rotation', '暂停旋转') : t('Start rotation', '开始旋转')} title={rotating ? t('Pause rotation', '暂停旋转') : t('Start rotation', '开始旋转')} onClick={() => setRotating(!rotating)}>
            {rotating ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
        </>}
      </div>
      {state === 'ready' && <span className="hero-drag-hint"><MoveHorizontal size={16} aria-hidden="true" /> {t('Drag to rotate', '拖动旋转')}</span>}
    </div>
  );
}
