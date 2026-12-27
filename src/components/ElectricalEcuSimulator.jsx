import React, { useState } from 'react';
import { useLanguage } from '../lib/language.jsx';
import Guide from './Guide.jsx';
import { Cpu, AlertTriangle, ShieldCheck, Radio } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Segmented } from './controls/Controls.jsx';
import { Stage, Callout, Flow, useClock } from './diagram/kit.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';

export default function ElectricalEcuSimulator() {
  const { zh, t } = useLanguage();
  const [activeFault, setActiveFault] = useState('none');
  const [batteryVoltage] = useState(14.2);

  const FAULTS = {
    none: {
      code: t('No fault detected in this example', '此示例中未检测到故障'),
      mil: false,
      desc: t('The sensors are reporting normal engine operation.', '传感器数据显示发动机运转正常。'),
      action: t('The engine computer uses sensor readings to adjust fuel delivery and valve timing.', '发动机控制单元根据传感器读数调节供油量和气门正时。')
    },
    'vvti-solenoid': {
      code: t('P1349: valve timing problem', 'P1349：气门正时异常'),
      mil: true,
      desc: t('The system that adjusts when the intake valves open is not responding as expected.', '负责调节进气门开启时机的系统未按预期响应。'),
      action: t('The engine may lose some performance. The code points to the valve-timing system; it does not identify a single failed part.', '发动机动力可能下降。故障码指向气门正时系统，但无法据此确定具体哪个部件出了故障。')
    },
    'wheel-speed': {
      code: t('C0200: right front wheel-speed signal problem', 'C0200：右前轮轮速信号异常'),
      mil: true,
      desc: t('The brake computer cannot read a reliable speed signal from the right front wheel.', '制动控制单元无法读取可靠的右前轮轮速信号。'),
      action: t('Without reliable wheel-speed information, ABS and traction control may be unavailable. A technician would check the sensor signal and wiring.', '缺少可靠的轮速信息时，防抱死制动系统（ABS）和牵引力控制系统可能无法工作。维修技师会检查传感器信号和线路。')
    },
    'misfire': {
      code: t('P0302: cylinder 2 misfire', 'P0302：2 缸失火'),
      mil: true,
      desc: t('Cylinder 2 is not burning its mixture properly. Ignition, fuel delivery, or compression could be involved.', '2 号气缸内的混合气未能正常燃烧，可能与点火、供油或气缸压缩有关。'),
      action: t('The engine may run unevenly. The code identifies the cylinder to investigate, but further checks are needed to find the cause.', '发动机运转时可能会抖动。故障码指出了需要排查的气缸，但还需进一步检查才能确定原因。')
    }
  };

  const fault = FAULTS[activeFault];

  const time = useClock();
  const faultNode = activeFault === 'wheel-speed' ? 'brake' : activeFault === 'none' ? null : 'engine';
  const NODES = [
    { id: 'engine', x: 18, y: 30, title: t('Engine computer', '发动机控制单元'), sub: t('Fuel and ignition', '供油与点火') },
    { id: 'gearbox', x: 176, y: 30, title: t('Gearbox control', '变速箱控制单元'), sub: t('Gear selection', '挡位选择') },
    { id: 'brake', x: 334, y: 30, title: t('Brake control', '制动控制单元'), sub: t('Wheel sensors', '轮速传感器') },
    { id: 'dash', x: 96, y: 196, title: t('Dashboard', '仪表盘'), sub: t('Gauges and warnings', '仪表与警示灯') },
    { id: 'port', x: 256, y: 196, title: t('Diagnostic port', '诊断接口'), sub: t('Connect a scan tool', '连接故障诊断仪') },
  ];
  const bus = 'M20 156 H480';

  return (
    <>
    <Guide steps={[
      [activeFault === 'misfire', t('Select Misfire. Which cylinder does the code identify?', '选择“失火”。故障码指向哪个气缸？')],
      [activeFault === 'none', t('P0302 points to cylinder 2. Select No fault to reset the example.', 'P0302 指向 2 缸。选择“无故障”以重置示例。')],
    ]} result={t('The code identifies a misfire. Finding the cause takes further checks.', '故障码表明发生了失火。要确定原因，还需进一步检查。')} />
    <Card className="w-full">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t('Try a fault example', '模拟车辆故障')}</CardTitle>
              <Badge variant="secondary" className="hidden sm:inline-flex">{t('Onboard diagnostics', '车载诊断')}</Badge>
            </div>
            <CardDescription>{t('Choose a fault to see what the computer reports and what it can mean.', '选择一种故障，查看控制单元报告的信息及其可能的含义。')}</CardDescription>
          </div>
        </div>

        <Segmented label={t('Fault example', '故障示例')} value={activeFault} onChange={setActiveFault}
          options={[
            { value: 'none', label: t('No fault', '无故障') },
            { value: 'vvti-solenoid', label: t('Valve timing', '气门正时') },
            { value: 'wheel-speed', label: t('Wheel sensor', '轮速传感器') },
            { value: 'misfire', label: t('Misfire', '失火') },
          ]} />
      </CardHeader>

      <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="diagram-frame relative w-full aspect-[5/3]">
            <Stage viewBox="0 0 500 280" label={t('Car computers sharing messages on one network', '各车载控制单元通过同一网络交换信息')}>
              {/* Twisted-pair data bus */}
              <path d={bus} stroke="#424242" strokeWidth="14" strokeLinecap="round" />
              <path d="M20 152 Q32 160 44 152 T68 152 T92 152 T116 152 T140 152 T164 152 T188 152 T212 152 T236 152 T260 152 T284 152 T308 152 T332 152 T356 152 T380 152 T404 152 T428 152 T452 152 T476 152" fill="none" stroke="#c9c9c9" strokeWidth="2" />
              <path d="M20 160 Q32 152 44 160 T68 160 T92 160 T116 160 T140 160 T164 160 T188 160 T212 160 T236 160 T260 160 T284 160 T308 160 T332 160 T356 160 T380 160 T404 160 T428 160 T452 160 T476 160" fill="none" stroke="#969696" strokeWidth="2" />
              <Flow d={bus} t={time} speed={90} color="#e4e4e4" width={5} gap={40} />
              <text x="480" y="182" fill="#777777" fontSize="11" textAnchor="end">{t('Shared network', '共享网络')}</text>
              {NODES.map(n => {
                const bad = faultNode === n.id;
                const top = n.y < 150;
                const stubY1 = top ? n.y + 64 : n.y, stubY2 = top ? 152 : 160;
                return (
                  <g key={n.id}>
                    <line x1={n.x + 74} y1={stubY1} x2={n.x + 74} y2={stubY2} stroke={bad ? '#c0c0c0' : '#686868'} strokeWidth="3" />
                    <rect x={n.x} y={n.y} width="148" height="64" rx="12" fill="#272727" stroke={bad ? '#c0c0c0' : n.id === 'port' ? '#d8d8d8' : '#686868'} strokeWidth={bad ? 2.5 : 1.5} filter="url(#k-shadow)" />
                    <circle cx={n.x + 16} cy={n.y + 18} r="4" fill={bad ? '#c0c0c0' : '#d8d8d8'} opacity={bad ? 0.5 + 0.5 * Math.sin(time * 8) : 0.9} />
                    <text x={n.x + 26} y={n.y + 22} fill="#efefef" fontSize="12" fontWeight="600">{n.title}</text>
                    <text x={n.x + 14} y={n.y + 44} fill="#a5a5a5" fontSize="11">{n.sub}</text>
                  </g>
                );
              })}
            </Stage>

            <div className="absolute diagram-footer">
              {fault.mil ? (
                <span className="text-amber-400 font-bold flex items-center gap-1.5 truncate">
                  <AlertTriangle className="w-4 h-4 shrink-0" /> {t('Fault code:', '故障码：')} {fault.code.split(' - ')[0]}
                </span>
              ) : (
                <span className="text-emerald-400 font-medium flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-4 h-4 shrink-0" /> {t('No fault selected', '未选择故障')}
                </span>
              )}
              <span className="font-mono text-cyan-400 font-bold shrink-0">{zh ? `发电机 ${batteryVoltage} V` : `${batteryVoltage}V Alternator`}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              {t('What the code means', '故障码的含义')}
            </h4>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs space-y-1.5">
              <div className="text-amber-300 font-bold">{fault.code}</div>
              <p className="text-slate-400 leading-relaxed pt-1">{fault.desc}</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs space-y-1">
              <span className="text-slate-400 font-medium">{t('What you might notice', '可能出现的现象')}</span>
              <p className="text-slate-200 leading-relaxed text-[11px]">{fault.action}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
}
