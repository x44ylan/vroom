import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, X, CarFront, Cog, Fan, Settings2, Split, Disc3, Navigation2, ArrowDownUp, Thermometer, Wind, Cpu, Zap, GraduationCap, Wrench, CircleDot, Check, RotateCcw, Keyboard } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { LessonVocabulary, Terminology, TermText, useTermLanguage } from './components/Terminology.jsx';
import Checkpoint from './components/Checkpoint.jsx';
import { lessons } from './data/lessons.js';
import { lessonsZh } from './data/lessonsZh.js';
import { useLanguage } from './lib/language.jsx';
import { useIsMobile } from './lib/useMediaQuery.js';
import { useProgress, markVisited, markCompleted, clearProgress } from './lib/progress.js';

const HeroCar = lazy(() => import('./components/HeroCar.jsx'));
const ChassisViewer3D = lazy(() => import('./components/ChassisViewer3D.jsx'));
const EngineSimulator = lazy(() => import('./components/EngineSimulator.jsx'));
const AudioEngineSynth = lazy(() => import('./components/AudioEngineSynth.jsx'));
const TransmissionSimulator = lazy(() => import('./components/TransmissionSimulator.jsx'));
const DifferentialSimulator = lazy(() => import('./components/DifferentialSimulator.jsx'));
const BrakeSimulator = lazy(() => import('./components/BrakeSimulator.jsx'));
const SteeringSimulator = lazy(() => import('./components/SteeringSimulator.jsx'));
const TurbochargerSimulator = lazy(() => import('./components/TurbochargerSimulator.jsx'));
const SuspensionSimulator = lazy(() => import('./components/SuspensionSimulator.jsx'));
const TyreGripSimulator = lazy(() => import('./components/TyreGripSimulator.jsx'));
const CoolingLubricationSimulator = lazy(() => import('./components/CoolingLubricationSimulator.jsx'));
const AerodynamicsSimulator = lazy(() => import('./components/AerodynamicsSimulator.jsx'));
const ElectricalEcuSimulator = lazy(() => import('./components/ElectricalEcuSimulator.jsx'));
const EvVsIceComparison = lazy(() => import('./components/EvVsIceComparison.jsx'));
const CarQuiz = lazy(() => import('./components/CarQuiz.jsx'));
const AddonGarage = lazy(() => import('./components/AddonGarage.jsx'));

const topics = [
  { id: 'chassis', group: 'Start here', component: ChassisViewer3D },
  { id: 'engine', group: 'Making power', component: EngineSimulator },
  { id: 'turbo', group: 'Making power', component: TurbochargerSimulator },
  { id: 'transmission', group: 'Making power', component: TransmissionSimulator },
  { id: 'differential', group: 'Making power', component: DifferentialSimulator },
  { id: 'brakes', group: 'On the road', component: BrakeSimulator },
  { id: 'steering', group: 'On the road', component: SteeringSimulator },
  { id: 'suspension', group: 'On the road', component: SuspensionSimulator },
  { id: 'grip', group: 'On the road', component: TyreGripSimulator },
  { id: 'cooling', group: 'Supporting systems', component: CoolingLubricationSimulator },
  { id: 'aero', group: 'Supporting systems', component: AerodynamicsSimulator },
  { id: 'electronics', group: 'Supporting systems', component: ElectricalEcuSimulator },
  { id: 'addons', group: 'Extensions', component: AddonGarage },
  { id: 'ev', group: 'Review', component: EvVsIceComparison },
  { id: 'quiz', group: 'Review', component: CarQuiz },
].map((topic, index) => ({ ...topic, ...lessons[topic.id], number: String(index + 1).padStart(2, '0') }));
const ICONS = { chassis: CarFront, engine: Cog, turbo: Fan, transmission: Settings2, differential: Split, brakes: Disc3, steering: Navigation2, suspension: ArrowDownUp, grip: CircleDot, cooling: Thermometer, aero: Wind, electronics: Cpu, addons: Wrench, ev: Zap, quiz: GraduationCap };
topics.forEach(topic => { topic.Icon = ICONS[topic.id]; });
const groupNames = { 'Start here': '从这里开始', 'Making power': '动力与传动', 'On the road': '行驶与操控', 'Supporting systems': '辅助系统', Extensions: '拓展', Review: '复习' };
const topicsZh = topics.map(topic => ({ ...topic, ...lessonsZh[topic.id], group: groupNames[topic.group] }));
function useCourse() {
  const language = useLanguage();
  const TOPICS = language.zh ? topicsZh : topics;
  return { ...language, TOPICS, GROUPS: [...new Set(TOPICS.map(topic => topic.group))] };
}
const HOME = 'home';
const POWER_ROUTE = [
  { id: 'engine', label: 'Engine', note: 'Burns fuel to turn a shaft' },
  { id: 'transmission', label: 'Gearbox', note: 'Trades speed for force' },
  { id: 'chassis', label: 'Driveshaft', note: 'Carries rotation to the rear' },
  { id: 'differential', label: 'Differential', note: 'Splits torque between wheels' },
  { id: 'grip', label: 'Tyres', note: 'Push against the road' },
];
const LAST_LESSON_KEY = 'vroom:lastLesson';
const readLastLesson = list => { try { return list.find(topic => topic.id === localStorage.getItem(LAST_LESSON_KEY)); } catch { return undefined; } };
const readTopic = () => topics.find(topic => `#${topic.id}` === window.location.hash)?.id || HOME;

function TopicNavigation({ active, onSelect, visited, completed, className = '' }) {
  const { TOPICS, GROUPS, t } = useCourse();
  return <nav aria-label={t('Topics', '课程')} className={`topic-navigation ${className}`}>
    {GROUPS.map(group => <div className="nav-group" key={group}>
      <p className="nav-group-label">{group}</p>
      <ul>
        {TOPICS.filter(topic => topic.group === group).map(topic => {
          const done = visited?.has(topic.id);
          return <li key={topic.id}>
          <a href={`#${topic.id}`} aria-label={`${topic.label}${completed.has(topic.id) ? t(', completed', '，已完成') : done ? t(', visited', '，已浏览') : ''}`} aria-current={active === topic.id ? 'page' : undefined}
            data-done={done || undefined} onClick={event => { event.preventDefault(); onSelect(topic.id); }} className="topic-link">
            <span className="topic-icon" aria-hidden="true"><topic.Icon size={18} strokeWidth={1.75} /></span>
            <span className="topic-text"><span className="topic-label">{topic.label}</span><span className="topic-title">{topic.title}</span></span>
            <span className="topic-number" aria-hidden="true">{completed.has(topic.id) ? <Check size={15} strokeWidth={2.5} /> : done ? '•' : topic.number}</span>
          </a>
        </li>;
        })}
      </ul>
    </div>)}
  </nav>;
}

const routeZh = [['发动机', '燃烧燃料，带动曲轴旋转'], ['变速箱', '调节转速和扭矩'], ['传动轴', '把动力传到后桥'], ['差速器', '把扭矩分配给左右车轮'], ['轮胎', '向后推地面，让车前进']];

function Landing({ onSelect, mobile, visited, completed }) {
  const { TOPICS, GROUPS, t } = useCourse();
  const doneCount = TOPICS.filter(topic => visited.has(topic.id)).length;
  const started = doneCount > 0;
  const complete = doneCount === TOPICS.length;
  const resume = started && !complete ? readLastLesson(TOPICS) || TOPICS[0] : null;
  const explored = t(`${doneCount} of ${TOPICS.length} lessons explored`, `已浏览 ${doneCount} / ${TOPICS.length} 课`);
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">{t(`${TOPICS.length} interactive lessons · Beginner friendly`, `${TOPICS.length} 节互动课 · 零基础入门`)}</p>
        <h1 id="hero-title" tabIndex={-1}>{t('How a car really works.', '汽车是怎么运转的？')}</h1>
        <p className="hero-lede">{t('Take apart a Lexus IS300, shift gears and test the brakes. Each lesson takes a few minutes.', '拆解一辆雷克萨斯 IS300，试着换挡、踩刹车。每节课只需几分钟。')}</p>
        {started && <div className="hero-progress-meter" aria-label={explored}>
          <div className="progress-bar" aria-hidden="true"><span style={{ transform: `scaleX(${doneCount / TOPICS.length})` }} /></div>
          <p>{explored}<span>{t(`${completed.size} completed`, `已完成 ${completed.size} 课`)}</span></p>
        </div>}
        {!mobile && <div className="hero-actions">
          <button className="button button-primary" title={resume?.label} onClick={() => onSelect(resume?.id || 'chassis')}>{resume ? t('Continue', '继续学习') : complete ? t('Review lessons', '复习课程') : t('Start learning', '开始学习')} <ArrowRight size={16} aria-hidden="true" /></button>
          <a className="button button-secondary" href="#lessons">{t('See all lessons', '查看全部课程')}</a>
        </div>}
      </div>
      <figure className="hero-visual">
        <Suspense fallback={<div className="hero-car" aria-busy="true" />}><HeroCar /></Suspense>
        <figcaption>
          <dl className="hero-spec">
            <div><dt>{t('Engine', '发动机')}</dt><dd>{t('3.0 L I6', '3.0 L 直六')}</dd></div>
            <div><dt>{t('Power', '功率')}</dt><dd>215 hp</dd></div>
            <div><dt>{t('Gearbox', '变速箱')}</dt><dd>{t('5-speed', '5 挡')}</dd></div>
            <div><dt>{t('Drive', '驱动方式')}</dt><dd>{t('Rear', '后驱')}</dd></div>
          </dl>
        </figcaption>
      </figure>
    </section>

    <section className="route" aria-labelledby="route-title">
      <p className="eyebrow">{t('The big idea', '动力传递路线')}</p>
      <h2 id="route-title">{t('Follow the power from fuel to road.', '从燃料到车轮，动力怎么传递？')}</h2>
      <ol className="route-steps">
        {POWER_ROUTE.map((step, index) => <li key={step.label}>
          <a href={`#${step.id}`} onClick={event => { event.preventDefault(); onSelect(step.id); }}>
            <span className="route-index">{index + 1}</span><ArrowUpRight size={15} aria-hidden="true" />
            <strong>{t(step.label, routeZh[index][0])}</strong>
            <span>{t(step.note, routeZh[index][1])}</span>
          </a>
        </li>)}
      </ol>
    </section>

    <section className="lesson-index" id="lessons" aria-labelledby="lessons-title">
      <p className="eyebrow">{t('Curriculum', '课程目录')}</p>
      <h2 id="lessons-title">{t('Pick any lesson, or start at one.', '从第一课开始，或任选一课。')}</h2>
      {started && <p className="progress-key">{t('• Explored　✓ Completed', '• 已浏览　✓ 已完成')}</p>}
      <nav aria-label={t('Topics', '课程')} className="lesson-grid">
        {GROUPS.map(group => <div className="lesson-group" key={group}>
          <h3>{group}</h3>
          <ul>
            {TOPICS.filter(topic => topic.group === group).map(topic => {
              const done = visited.has(topic.id);
              return <li key={topic.id}>
              <a href={`#${topic.id}`} className="lesson-row" data-done={done || undefined} aria-label={`${topic.label}: ${topic.title}${completed.has(topic.id) ? t(' (completed)', '（已完成）') : done ? t(' (visited)', '（已浏览）') : ''}`} onClick={event => { event.preventDefault(); onSelect(topic.id); }}>
                <span className="lesson-row-icon" aria-hidden="true"><topic.Icon size={18} strokeWidth={1.75} /></span>
                <span className="lesson-row-text"><span className="lesson-row-label">{topic.label}</span><span className="lesson-row-title">{topic.title}</span></span>
                <span className="lesson-row-number" aria-hidden="true">{completed.has(topic.id) ? <Check size={16} strokeWidth={2.5} /> : done ? '•' : topic.number}</span>
              </a>
            </li>;
            })}
          </ul>
        </div>)}
      </nav>
    </section>

    {(!mobile || started) && <section className="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">{complete ? t('You have explored every lesson.', '你已浏览全部课程。') : t('Ready to look under the hood?', '准备好打开引擎盖了吗？')}</h2>
      {!mobile && <button className="button button-primary" onClick={() => onSelect(resume?.id || 'chassis')}>{resume ? t('Continue where you left off', '继续上次的课程') : complete ? t('Review from lesson 01', '从第一课复习') : t('Start with lesson 01', '从第一课开始')} <ArrowRight size={16} aria-hidden="true" /></button>}
      {started && <button className="progress-reset" onClick={clearProgress}><RotateCcw size={14} aria-hidden="true" />{t('Reset progress', '重置学习进度')}</button>}
    </section>}
  </>;
}

// Lesson list. On a desktop it is a side panel opened from the header; on a phone it is a bottom sheet
// opened from the bottom bar, and the grabber at the top can be dragged down to close it.
function LessonsMenu({ open, onOpenChange, active, onSelect, focusAfterClose, mobile, trigger, visited, completed }) {
  const { t, TOPICS } = useCourse();
  const panelRef = useRef(null);
  const drag = useRef(null);
  const onGrab = event => {
    drag.current = { y: event.clientY, t: performance.now(), dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    panelRef.current.style.transition = 'none';
  };
  const onDrag = event => {
    const d = drag.current;
    if (!d) return;
    d.dy = Math.max(0, event.clientY - d.y);
    panelRef.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onRelease = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const panel = panelRef.current;
    panel.style.transition = '';
    // Close on a long drag or a quick flick; otherwise spring back.
    if (d.dy > 120 || d.dy / (performance.now() - d.t) > 0.5) onOpenChange(false);
    else panel.style.transform = '';
  };
  const grabber = mobile ? { onPointerDown: onGrab, onPointerMove: onDrag, onPointerUp: onRelease, onPointerCancel: onRelease } : {};
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    {trigger}
    <Dialog.Portal>
      <Dialog.Overlay className="menu-overlay" />
      <Dialog.Content ref={panelRef} className={mobile ? 'menu-panel menu-sheet' : 'menu-panel'} onCloseAutoFocus={event => {
        if (focusAfterClose.current) { event.preventDefault(); document.getElementById('topic-title')?.focus({ preventScroll: true }); focusAfterClose.current = false; }
      }}>
        <div className="menu-heading" {...grabber}>
          {mobile && <span className="sheet-grabber" aria-hidden="true" />}
          <Dialog.Title>{t('Lessons', '课程')}</Dialog.Title>
          <span className="menu-count">{completed.size} / {TOPICS.length} {t('completed', '已完成')}</span>
          <Dialog.Close className="icon-button" aria-label={t('Close navigation', '关闭导航')}><X size={18} /></Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{t('Choose a lesson to open it.', '选择一节课程。')}</Dialog.Description>
        <TopicNavigation active={active} onSelect={onSelect} visited={visited} completed={completed} />
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

// Phone bottom bar: previous, the lesson list, and next, always within thumb reach.
function MobileDock({ isHome, index, active, onSelect, menu, visited }) {
  const { TOPICS, t } = useCourse();
  if (isHome) {
    const last = visited.size ? readLastLesson(TOPICS) || TOPICS[0] : null;
    return <nav className="mobile-dock" aria-label={t('Lesson controls', '课程导航')}>
      {menu}
      <button className="dock-primary" onClick={() => onSelect(last?.id || 'chassis')}>
        {last ? <span><small>{t('Continue', '继续学习')}</small>{last.label}</span> : t('Start learning', '开始学习')}<ArrowRight size={18} aria-hidden="true" />
      </button>
    </nav>;
  }
  const prev = TOPICS[index - 1], next = TOPICS[index + 1];
  return <nav className="mobile-dock" aria-label={t('Topic sequence', '课程顺序')}>
    <button className="dock-step" aria-label={prev ? t(`Previous topic: ${prev.label}`, `上一课：${prev.label}`) : t('Back to home', '返回首页')} onClick={() => onSelect(prev?.id || HOME)}>
      <ArrowLeft size={20} aria-hidden="true" />
    </button>
    {menu}
    <button className="dock-step dock-next" aria-label={next ? t(`Next topic: ${next.label}`, `下一课：${next.label}`) : t('Back to overview', '返回总览')} onClick={() => onSelect(next?.id || HOME)}>
      <span>{next ? t('Next', '下一课') : t('Done', '完成')}</span><ArrowRight size={20} aria-hidden="true" />
    </button>
  </nav>;
}

const SHORTCUTS = [
  { keys: ['→', 'L'], label: 'Next lesson', cn: '下一课' },
  { keys: ['←', 'H'], label: 'Previous lesson', cn: '上一课' },
  { keys: ['Home'], label: 'Back to the overview', cn: '返回总览' },
  { keys: ['?'], label: 'Show this list', cn: '显示快捷键' },
  { keys: ['Esc'], label: 'Close a panel', cn: '关闭面板' },
];

// A quiet reference card for the keyboard shortcuts, opened with "?" or the
// header button. It is a modal dialog so Escape and focus handling come free.
function ShortcutsDialog({ open, onOpenChange }) {
  const { t } = useLanguage();
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="menu-overlay" />
      <Dialog.Content className="shortcuts-dialog">
        <div className="menu-heading">
          <Dialog.Title>{t('Keyboard shortcuts', '键盘快捷键')}</Dialog.Title>
          <Dialog.Close className="icon-button" aria-label={t('Close shortcuts', '关闭快捷键')}><X size={18} /></Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">{t('A list of keyboard shortcuts for moving between lessons.', '切换课程的键盘快捷键。')}</Dialog.Description>
        <dl className="shortcuts-list">
          {SHORTCUTS.map(row => <div key={row.label}>
            <dt>{t(row.label, row.cn)}</dt>
            <dd>{row.keys.map(k => <kbd key={k}>{k}</kbd>)}</dd>
          </div>)}
        </dl>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function Guide({ tip }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const steps = tip.split(/(?<=[.!?。？！])\s*/u).filter(Boolean);
  const current = Math.min(steps.length - 1, step);
  return <div className="lesson-tip">
    <strong>{t('Try this', '动手试试')} · {current + 1} / {steps.length}</strong>
    <p aria-live="polite">{steps[current]}</p>
    {steps.length > 1 && <div className="guide-controls">
      {current > 0 && <button onClick={() => setStep(current - 1)}>{t('Back', '上一步')}</button>}
      <button onClick={() => setStep((current + 1) % steps.length)}>{current === steps.length - 1 ? t('Repeat guide', '重新开始') : t('Next step →', '下一步 →')}</button>
    </div>}
  </div>;
}

export default function App() {
  const { TOPICS, t, zh, setZh } = useCourse();
  const [activeTab, setActiveTab] = useState(readTopic);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const headingRef = useRef(null);
  const focusAfterClose = useRef(false);
  const isHome = activeTab === HOME;
  const index = TOPICS.findIndex(topic => topic.id === activeTab);
  const active = TOPICS[index];
  const mobile = useIsMobile();
  const { visited, completed } = useProgress();
  const [lookup, setLookup] = useState(null);
  const termPreferences = useTermLanguage();

  useEffect(() => {
    const sync = () => setActiveTab(readTopic());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync); };
  }, []);

  useEffect(() => {
    document.title = 'Vroom';
    if (!isHome) {
      markVisited(active.id);
      try { localStorage.setItem(LAST_LESSON_KEY, active.id); } catch { /* private mode */ }
    }
  }, [isHome, active]);

  const selectTopic = id => {
    focusAfterClose.current = menuOpen;
    setActiveTab(id);
    setMenuOpen(false);
    if (id === HOME) {
      if (window.location.hash) window.history.pushState(null, '', window.location.pathname);
    } else if (window.location.hash !== `#${id}`) {
      window.location.hash = id;
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      (document.getElementById('topic-title') || document.getElementById('hero-title'))?.focus({ preventScroll: true });
    });
  };

  // Keyboard shortcuts for quick navigation. Left/right page between lessons,
  // and "?" opens the shortcut list. Typing in a field or dragging a slider is
  // left alone, and modifier combos stay with the browser.
  useEffect(() => {
    const onKey = event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.('.term-dialog')) return;
      const el = event.target;
      const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.getAttribute?.('role') === 'slider');
      if (typing) return;
      if (event.key === '?' || (event.key === '/' && event.shiftKey)) { event.preventDefault(); setShortcutsOpen(v => !v); return; }
      if (shortcutsOpen) return;
      if (event.key === 'ArrowRight' || event.key === 'l') {
        event.preventDefault();
        selectTopic(isHome ? TOPICS[0].id : (TOPICS[index + 1]?.id || HOME));
      } else if (event.key === 'ArrowLeft' || event.key === 'h') {
        event.preventDefault();
        if (!isHome) selectTopic(index > 0 ? TOPICS[index - 1].id : HOME);
      } else if (event.key === 'Home' && !isHome) {
        event.preventDefault();
        selectTopic(HOME);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isHome, index, shortcutsOpen, TOPICS]);

  const Simulator = active?.component;
  const lessonsMenu = <LessonsMenu open={menuOpen} onOpenChange={setMenuOpen} active={activeTab} onSelect={selectTopic} focusAfterClose={focusAfterClose} mobile={mobile} visited={visited} completed={completed}
    trigger={<Dialog.Trigger className={mobile ? 'dock-menu' : 'menu-button'} aria-label={t('Toggle Navigation Menu', '打开课程目录')}>
      <Menu size={mobile ? 18 : 16} aria-hidden="true" />
      {mobile && !isHome ? <span><small>{active.number} {t('of', '/')} {TOPICS.length}</small>{active.label}</span> : t('Lessons', '课程')}
    </Dialog.Trigger>} />;

  return <div className={`app-shell ${isHome ? 'is-home' : 'is-lesson'} ${mobile ? 'is-mobile' : 'is-desktop'}`}>
    <a href="#main-content" className="skip-link" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>{t('Skip to content', '跳到正文')}</a>
    <header className="app-header">
      <div className="app-header-inner">
        <a href="#" className="brand" aria-label={t('Vroom home', 'Vroom 首页')} onClick={event => { event.preventDefault(); selectTopic(HOME); }}>
          <img className="brand-mark" src="/vroom-mark.svg?v=4" width="32" height="32" alt="" aria-hidden="true" />Vroom
        </a>
        {!isHome && <span className="header-lesson" aria-hidden="true">{active.label}</span>}
        <div className="header-actions">
          {!isHome && <span className="header-progress" aria-label={t(`Lesson ${index + 1} of ${TOPICS.length}`, `第 ${index+1} 课，共 ${TOPICS.length} 课`)}>{active.number}<span> / {TOPICS.length}</span></span>}
          <Terminology preferences={termPreferences} mobile={mobile} lookup={lookup} setLookup={setLookup} />
          <button className="language-switch" lang={zh ? 'en' : 'zh-Hans'} aria-label={t('切换到中文', 'Switch to English')} onClick={() => setZh(!zh)}>{t('中文', 'EN')}</button>
          {!mobile && <button className="icon-button shortcuts-button" aria-label={t('Keyboard shortcuts', '键盘快捷键')} title={t('Keyboard shortcuts (?)', '键盘快捷键 (?)')} onClick={() => setShortcutsOpen(true)}><Keyboard size={16} aria-hidden="true" /></button>}
          {!mobile && lessonsMenu}
        </div>
      </div>
      {!isHome && <div className="progress-track" aria-hidden="true"><span style={{ transform: `scaleX(${(index + 1) / TOPICS.length})` }} /></div>}
    </header>

    <main id="main-content" tabIndex={-1}>
      {isHome ? <Landing onSelect={selectTopic} mobile={mobile} visited={visited} completed={completed} /> : <article className="lesson" key={activeTab}>
        <header className="lesson-header">
          <p className="eyebrow">{t(`Lesson ${active.number}`, `第 ${active.number} 课`)} · {active.label}</p>
          <h1 id="topic-title" ref={headingRef} tabIndex={-1}>{active.title}</h1>
          <p className="lesson-lede"><TermText text={active.description} onLookup={setLookup} /></p>
        </header>

        {active.tip && <Guide tip={active.tip} />}

        <div className="simulation-content">
          <Suspense fallback={<p role="status">{t('Loading model…', '正在加载模型…')}</p>}>
            <Simulator onComplete={() => markCompleted(activeTab)} />
            {activeTab === 'engine' && <AudioEngineSynth />}
          </Suspense>
        </div>

        {active.terms.length > 0 && <LessonVocabulary terms={active.terms} preferences={termPreferences} />}

        {active.takeaway && <section className="lesson-takeaway" aria-labelledby="takeaway-title">
          <h2 id="takeaway-title">{t('What to remember', '本课要点')}</h2>
          <p><TermText text={active.takeaway} onLookup={setLookup} /></p>
          {active.source && <a href={active.source.url} target="_blank" rel="noopener noreferrer">{active.sourceLabel || active.source.label} <ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only">{t(' (opens in a new tab)', '（在新标签页打开）')}</span></a>}
        </section>}

        <Checkpoint id={activeTab} completed={completed.has(activeTab)} onComplete={() => markCompleted(activeTab)} />

        {!mobile && <nav className="topic-pagination" aria-label={t('Topic sequence', '课程顺序')}>
          {index > 0
            ? <button className="pager pager-previous" aria-label={`${t('Previous topic: ', '上一课：')}${TOPICS[index - 1].label}`} onClick={() => selectTopic(TOPICS[index - 1].id)}><ArrowLeft size={18} aria-hidden="true" /><span><small>{t('Previous', '上一课')}</small>{TOPICS[index - 1].label}</span></button>
            : <button className="pager pager-previous" aria-label={t('Back to home', '返回首页')} onClick={() => selectTopic(HOME)}><ArrowLeft size={18} aria-hidden="true" /><span><small>{t('Back', '返回')}</small>{t('Home', '首页')}</span></button>}
          <button className="pager pager-next" aria-label={index === TOPICS.length - 1 ? t('Back to overview', '返回总览') : `${t('Next topic: ', '下一课：')}${TOPICS[index + 1].label}`} onClick={() => selectTopic(TOPICS[index + 1]?.id || HOME)}><span><small>{index === TOPICS.length - 1 ? t('Finished', '完成') : t('Next', '下一课')}</small>{TOPICS[index + 1]?.label || t('Back to overview', '返回总览')}</span><ArrowRight size={18} aria-hidden="true" /></button>
        </nav>}
      </article>}
    </main>
    {mobile && <MobileDock isHome={isHome} index={index} active={active} onSelect={selectTopic} menu={lessonsMenu} visited={visited} />}
    {!mobile && <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />}
    <footer className="app-footer"><span>Vroom</span><span>{t('Simplified learning models · Independent enthusiast guide · Car model “Toyota Altezza 2001” by ', '简化教学模型 · 独立车迷指南 · 车型“Toyota Altezza 2001”作者：')}<a href="https://sketchfab.com/3d-models/draft-request-toyota-altezza-2001-0396aafda6294dc4843250d979783656" target="_blank" rel="noopener noreferrer">Chai</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></span></footer>
  </div>;
}
