import React, { useState } from 'react';
import { useLanguage } from '../lib/language.jsx';
import Guide from './Guide.jsx';
import { CircleDot } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Stage, Callout, C } from './diagram/kit.jsx';
import { Badge } from './ui/badge.jsx';

// A tyre has one grip budget. It is shared between cornering and
// braking/accelerating. The friction circle shows that budget: as long as the
// combined demand stays inside the circle the tyre holds; cross the edge and it
// slides. A grippier road (dry) gives a bigger circle; ice gives a tiny one.
const SURFACES = {
  dry: {
    label: 'Dry road', labelZh: '干燥路面', mu: 1.0,
    note: 'Warm, dry tarmac. The most grip a street tyre usually sees.',
    noteZh: '在温暖干燥的柏油路面上，普通公路轮胎通常能发挥出最大的抓地力。',
  },
  wet: {
    label: 'Wet road', labelZh: '湿滑路面', mu: 0.6,
    note: 'A film of water cuts grip by roughly a third. Brake and turn earlier.',
    noteZh: '路面上的一层水膜会让抓地力减少约三分之一。刹车和转向都要提前。',
  },
  ice: {
    label: 'Ice', labelZh: '冰面', mu: 0.15,
    note: 'Almost no grip. Even gentle inputs can break the tyre loose.',
    noteZh: '冰面上几乎没有抓地力。即使轻踩踏板或稍微打方向，轮胎也可能打滑。',
  },
};

export default function TyreGripSimulator() {
  const { zh, t } = useLanguage();
  const [surface, setSurface] = useState('dry');
  const [corner, setCorner] = useState(40); // lateral demand, -100..100 (left..right)
  const [drive, setDrive] = useState(30);   // longitudinal demand, -100 brake .. 100 accelerate

  const mu = SURFACES[surface].mu;
  // Demand as a fraction of a full dry-grip budget, then measured against this
  // surface's smaller budget. magnitude > 1 means the tyre has run out of grip.
  const demand = Math.hypot(corner / 100, drive / 100);
  const used = demand / mu;
  const sliding = used > 1.001;
  const headroom = Math.max(0, Math.round((1 - Math.min(1, used)) * 100));

  // Diagram geometry: a circle whose radius scales with the surface grip.
  const cx = 150, cy = 150, rMax = 118;
  const r = rMax * mu;
  const px = cx + (corner / 100) * rMax;
  const py = cy - (drive / 100) * rMax;
  const driveLabel = drive >= 0 ? t('Accelerating', '加速') : t('Braking', '制动');
  const cornerLabel = corner === 0 ? t('Straight', '直行') : corner > 0 ? t('Turning right', '右转') : t('Turning left', '左转');

  return (
    <>
    <Guide steps={[
      [surface === 'dry' && Math.abs(corner) >= 80, t('On a dry road, turn at least 80% to either side.', '选择干燥路面，向任意一侧转弯，侧向力达到 80% 或以上。')],
      [surface === 'dry' && Math.abs(corner) >= 80 && drive <= -80, t('Hold the turn and brake at 80% or more. Watch the dot.', '保持转弯，把制动力调至至少 80%，观察圆点。')],
      [surface !== 'dry', t('Switch to Wet road or Ice. What happens to the circle?', '切换到湿滑路面或冰面。摩擦圆有什么变化？')],
    ]} result={t('A smaller circle leaves less grip for both braking and turning.', '摩擦圆变小，制动和转弯可用的抓地力都会减少。')} />
    <Card className="w-full">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <CircleDot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t("Spend the tyre's grip", '分配轮胎的抓地力')}</CardTitle>
              <Badge variant="info" className="hidden sm:inline-flex">{t('Friction circle', '摩擦圆')}</Badge>
            </div>
            <CardDescription>{t('Share one grip budget between turning and braking, then change the road surface.', '把有限的抓地力分给转向和制动，再换一种路面试试。')}</CardDescription>
          </div>
        </div>

        <div className="action-chips" role="group" aria-label={t('Road surface', '路面类型')}>
          {Object.entries(SURFACES).map(([key, s]) => (
            <button
              key={key}
              type="button"
              className="action-chip"
              aria-pressed={surface === key}
              onClick={() => setSurface(key)}
            >
              {t(s.label, s.labelZh)}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="diagram-frame relative w-full aspect-[25/16]">
            <Stage viewBox="0 0 300 300" label={t("Friction circle: how much of the tyre's grip the current inputs use", '摩擦圆：当前操作占用了多少轮胎抓地力')}>
              {/* Grip budget ring for this surface */}
              <circle cx={cx} cy={cy} r={rMax} fill="none" stroke="#333333" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx={cx} cy={cy} r={r} fill={sliding ? '#2a2a2a' : '#222222'} stroke={sliding ? '#e3e3e3' : '#6a6a6a'} strokeWidth="2" />
              {/* Axes */}
              <line x1={cx} y1={cy - rMax} x2={cx} y2={cy + rMax} stroke="#3c3c3c" strokeWidth="1" />
              <line x1={cx - rMax} y1={cy} x2={cx + rMax} y2={cy} stroke="#3c3c3c" strokeWidth="1" />
              <text x={cx} y={cy - rMax - 6} fill={C.muted} fontSize="10" textAnchor="middle">{t('Accelerate', '加速')}</text>
              <text x={cx} y={cy + rMax + 14} fill={C.muted} fontSize="10" textAnchor="middle">{t('Brake', '制动')}</text>
              <text x={cx - rMax - 6} y={cy + 3} fill={C.muted} fontSize="10" textAnchor="end">{t('Left', '左转')}</text>
              <text x={cx + rMax + 6} y={cy + 3} fill={C.muted} fontSize="10" textAnchor="start">{t('Right', '右转')}</text>
              {/* Demand vector from the centre to the current point */}
              <line x1={cx} y1={cy} x2={px} y2={py} stroke={sliding ? '#e3e3e3' : '#c9c9c9'} strokeWidth="2" />
              <circle cx={px} cy={py} r="7" fill={sliding ? '#ffffff' : '#c9c9c9'} stroke="#111111" strokeWidth="1.5" />
              {sliding && <circle cx={px} cy={py} r="12" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity=".5" />}
              <Callout x={cx} y={cy} tx={cx + 8} ty={cy + 40} color={C.muted}>{t('Grip limit', '抓地力极限')}</Callout>
            </Stage>

            <div className="absolute diagram-footer">
              <span className="text-slate-300 font-medium truncate">
                {sliding ? t('Past the limit: the tyre slides', '超出极限，轮胎打滑') : `${t('Grip in reserve: ', '剩余抓地力：')}${headroom}%`}
              </span>
              <span className="font-mono text-emerald-400 font-bold shrink-0">{zh ? `已用 ${Math.round(used * 100)}%` : `${Math.round(used * 100)}% used`}</span>
            </div>
          </div>

          <div className="w-full mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">{t('Cornering:', '转向：')}</span>
                <span className="text-amber-400 font-mono font-bold">{cornerLabel}</span>
              </div>
              <input
                type="range" aria-label={t('Cornering force', '转弯时的侧向力')}
                min="-100" max="100" value={corner}
                onChange={(e) => setCorner(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">{t('Pedal:', '踏板：')}</span>
                <span className="text-cyan-400 font-mono font-bold">{driveLabel}</span>
              </div>
              <input
                type="range" aria-label={t('Braking or accelerating', '制动或加速')}
                min="-100" max="100" value={drive}
                onChange={(e) => setDrive(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {t('One budget, shared every moment', '转向、制动和加速共用一份抓地力')}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('A tyre can only grip the road so hard. That grip is spent on turning, on braking, and on accelerating all at once. Ask for a hard turn and hard braking together and the arrow reaches past the circle, so the tyre lets go.', '轮胎的抓地力有限，转弯、刹车和加速都要用到它。如果在急转弯的同时猛踩刹车，图中的箭头就会伸到圆外，表示轮胎已经抓不住路面，开始打滑。')}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t(SURFACES[surface].note, SURFACES[surface].noteZh)}{t(' The dashed ring is full dry grip; the solid ring is what this surface actually offers.', '虚线圆表示干燥路面上的最大抓地力，实线圆表示当前路面实际能提供的抓地力。')}
            </p>
            <p className="garage-catch text-xs text-slate-300 leading-relaxed">
              <strong>{t('Why drivers brake in a straight line', '为什么要在直线行驶时先刹车？')}</strong>
              {t('Braking first, then turning, keeps each demand smaller than doing both at once, so the tyre stays inside its circle.', '先刹车减速，再转弯，比同时刹车和转弯需要的抓地力更少，这样就更容易让箭头留在摩擦圆内。')}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
}
