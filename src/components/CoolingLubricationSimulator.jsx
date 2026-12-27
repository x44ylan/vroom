import React, { useState } from 'react';
import { useLanguage } from '../lib/language.jsx';
import Guide from './Guide.jsx';
import { Thermometer, Droplet, ShieldCheck, Flame } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Switch, Segmented } from './controls/Controls.jsx';
import { Stage, Pipe, Flow, Callout, heatColor, useClock } from './diagram/kit.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';

export default function CoolingLubricationSimulator() {
  const { zh, t } = useLanguage();
  const [engineLoad, setEngineLoad] = useState(50);
  const [thermostatOpen, setThermostatOpen] = useState(true);
  const [oilGrade, setOilGrade] = useState('5W-30'); // 5W-30 is factory Lexus 2JZ recommendation

  const heatGeneratedKw = Math.round(18 + engineLoad * 1.1);
  const coolantTempC = thermostatOpen
    ? Math.round(88 + (engineLoad / 100) * 12)
    : Math.round(98 + (engineLoad / 100) * 45);

  const oilPressurePsi = Math.round(25 + (engineLoad / 100) * 50);
  const filmExamples = { '5W-30': 2.9, '10W-40': 3.5, '15W-50': 4.1 };

  const time = useClock();
  const thermostatLabel = thermostatOpen ? t('Thermostat open', '节温器开启') : t('Thermostat closed', '节温器关闭');
  const heat = Math.min(1, Math.max(0, (coolantTempC - 70) / 70));
  const hot = heatColor(heat), cool = heatColor(Math.max(0, heat - 0.45));
  const loop = 'M150 236 V198 H196';
  const engineOut = 'M392 120 V68 H160 Q140 68 140 88 V96';
  const radiatorFeed = 'M120 96 H90';
  const radiatorReturn = 'M90 236 H128';
  const bypass = 'M140 96 V196';

  return (
    <>
    <Guide steps={[
      [!thermostatOpen, t('Close the thermostat. Watch the coolant temperature.', '关闭节温器，观察冷却液温度。')],
      [thermostatOpen, t('Open the thermostat again and compare the temperature.', '重新打开节温器，对比冷却液温度。')],
    ]} result={t('With the thermostat open, coolant can carry heat to the radiator.', '节温器打开后，冷却液可以把热量带到散热器。')} />
    <Card className="w-full">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
            <Thermometer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t('Compare cooling and lubrication', '对比冷却与润滑')}</CardTitle>
              <Badge variant="info" className="hidden sm:inline-flex">{t('Coolant and oil', '冷却液与机油')}</Badge>
            </div>
            <CardDescription>{t('Change the load or thermostat position and watch the example temperature.', '调节发动机负荷或开关节温器，观察模拟温度的变化。')}</CardDescription>
          </div>
        </div>

        <Switch label={t('Thermostat open', '节温器开启')} checked={thermostatOpen} onChange={setThermostatOpen} />
      </CardHeader>

      <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="diagram-frame relative w-full aspect-[25/16]">
            <Stage viewBox="0 0 500 320" label={zh ? `${thermostatLabel}时的冷却系统` : `Cooling system with the thermostat ${thermostatOpen ? 'open' : 'closed'}`}>
              <ellipse cx="260" cy="306" rx="220" ry="12" fill="url(#k-floor)" />
              {/* Radiator */}
              <rect x="22" y="70" width="70" height="190" rx="8" fill="#272727" stroke="#686868" strokeWidth="2" />
              {Array.from({ length: 16 }, (_, i) => <line key={i} x1="28" y1={80 + i * 11} x2="86" y2={80 + i * 11} stroke={thermostatOpen ? '#848484' : '#474747'} strokeWidth="2" />)}
              {thermostatOpen && [0, 1, 2].map(i => <path key={i} d={`M18 ${110 + i * 50} q -10 -8 0 -16`} fill="none" stroke="#d6d6d6" strokeWidth="2" opacity={0.3 + 0.3 * Math.sin(time * 3 + i)} />)}
              <text x="57" y="56" fill="#d6d6d6" fontSize="12" fontWeight="600" textAnchor="middle">{t('RADIATOR', '散热器')}</text>
              {/* Engine block with cylinders and water jacket */}
              <rect x="196" y="96" width="220" height="150" rx="14" fill="url(#k-iron)" stroke="#202020" />
              <rect x="208" y="108" width="196" height="126" rx="10" fill={hot} opacity={0.18 + heat * 0.3} />
              {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={218 + i * 31} y="120" width="24" height="96" rx="6" fill="#171717" stroke="#555555" />)}
              <text x="306" y="264" fill="#a5a5a5" fontSize="12" fontWeight="600" textAnchor="middle">{zh ? `发动机 · 发热功率 ${heatGeneratedKw} kW` : `ENGINE · ${heatGeneratedKw} kW of heat`}</text>
              {/* Pipes */}
              <Pipe d={engineOut} w={12} color={hot} />
              <Flow d={engineOut} t={time} speed={30 + engineLoad} color="#ffffff" width={3} opacity={0.6} />
              <Pipe d={radiatorFeed} w={12} color={thermostatOpen ? hot : '#444444'} />
              <Pipe d={radiatorReturn} w={12} color={thermostatOpen ? cool : '#444444'} />
              {thermostatOpen && <Flow d={radiatorReturn} t={time} speed={30 + engineLoad} color="#ffffff" width={3} opacity={0.6} />}
              {!thermostatOpen && <Pipe d={bypass} w={8} color={hot} />}
              <Pipe d={loop} w={12} color={thermostatOpen ? cool : hot} />
              <Flow d={loop} t={time} speed={30 + engineLoad} color="#ffffff" width={3} opacity={0.6} />
              {/* Thermostat valve */}
              <circle cx="130" cy="96" r="16" fill="#272727" stroke={thermostatOpen ? '#c9c9c9' : '#c0c0c0'} strokeWidth="3" />
              <line x1="130" y1="96" x2={thermostatOpen ? 130 : 118} y2={thermostatOpen ? 84 : 96} stroke="#efefef" strokeWidth="4" strokeLinecap="round" transform={thermostatOpen ? '' : 'rotate(0)'} />
              <Callout x={130} y={80} tx={150} ty={36} color={thermostatOpen ? '#d6d6d6' : '#c5c5c5'}>{thermostatLabel}</Callout>
              {/* Pump */}
              <circle cx="150" cy="248" r="20" fill="#272727" stroke="#c9c9c9" strokeWidth="2" />
              <g transform={`translate(150 248) rotate(${time * 240})`}>{[0, 90, 180, 270].map(a => <path key={a} d="M0 0 L12 -4 L12 4 Z" fill="#d6d6d6" transform={`rotate(${a})`} />)}</g>
              <Callout x={170} y={256} tx={196} ty={290} color="#a5a5a5">{t('Pump', '水泵')}</Callout>
              {/* Oil sump */}
              <path d="M220 246 H392 L380 284 H232 Z" fill="#313131" stroke="#696969" />
              <path d={`M226 ${262 + Math.sin(time * 2) * 1.5} Q306 ${258 + Math.sin(time * 2 + 1) * 2} 386 ${262 + Math.sin(time * 2) * 1.5} L380 284 H232 Z`} fill="#bfbfbf" opacity=".75" />
              <text x="306" y="300" fill="#c2c2c2" fontSize="11" textAnchor="middle">{t('Oil', '机油')} · {oilGrade}</text>
            </Stage>

            <div className="absolute diagram-footer">
              {coolantTempC > 115 ? (
                <span className="text-red-400 font-bold flex items-center gap-1.5 truncate">
                  <Flame className="w-4 h-4" /> {t('Temperature is too high', '冷却液温度过高')}
                </span>
              ) : (
                <span className="text-emerald-400 font-medium flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-4 h-4" /> {t('Coolant temperature', '冷却液温度')}
                </span>
              )}
              <span className="font-mono text-amber-400 font-bold shrink-0">{coolantTempC}°C</span>
            </div>
          </div>

          <div className="w-full mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-400">{t('Engine load:', '发动机负荷：')}</span>
              <span className="text-blue-400 font-mono font-bold">{engineLoad}% ({heatGeneratedKw} kW)</span>
            </div>
            <input
              type="range" aria-label={t('Engine thermal load', '发动机热负荷')}
              min="10"
              max="100"
              value={engineLoad}
              onChange={(e) => setEngineLoad(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5" />
                {t('Oil between moving parts', '运动部件间的油膜')}
              </h4>
              <Segmented size="sm" label={t('Oil grade', '机油黏度等级')} value={oilGrade} onChange={setOilGrade} options={Object.keys(filmExamples).map(g => ({ value: g, label: g }))} />
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Example oil film:', '油膜厚度示例：')}</span>
                <span className="font-mono text-amber-400 font-bold">{filmExamples[oilGrade]} µm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('Oil pressure:', '机油压力：')}</span>
                <span className="font-mono text-white font-bold">{oilPressurePsi} PSI</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              {t('The oil pump supplies oil to the bearings that support the crankshaft. A thin film helps keep the moving metal surfaces apart. The thickness shown here is a simplified example, not a measurement or an oil recommendation.', '机油泵向支撑曲轴的轴承供油。机油形成一层薄膜，帮助隔开相对运动的金属表面。这里的油膜厚度仅为简化示例，并非实测值，也不作为选用机油的依据。')}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
}
