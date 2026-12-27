import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Segmented } from './controls/Controls.jsx';
import { Button } from './ui/button.jsx';
import { Stage, Gear, Callout, useClock } from './diagram/kit.jsx';
import { useLanguage } from '../lib/language.jsx';
import Guide from './Guide.jsx';

export default function TransmissionSimulator() {
  const { zh, t } = useLanguage();
  const [selectedGear, setSelectedGear] = useState(1);
  const [engineRpm, setEngineRpm] = useState(3000);

  const GEAR_CONFIG = {
    1: {
      ratio: 3.57, label: t('1st Gear', '一挡'), name: t('Starting from a stop', '起步'),
      desc: t('The gearbox input turns 3.57 times for each output turn. This increases turning force at the output.', '变速箱输入轴每转 3.57 圈，输出轴才转一圈。这样就能增大输出扭矩。'),
    },
    2: {
      ratio: 1.90, label: t('2nd Gear', '二挡'), name: t('Building speed', '加速'),
      desc: t('Second gear gives more road speed than first at the same engine RPM, with less turning force.', '在发动机转速相同的情况下，二挡比一挡车速更高，但输出扭矩更小。'),
    },
    3: {
      ratio: 1.38, label: t('3rd Gear', '三挡'), name: t('A middle gear', '中间挡位'),
      desc: t('Third gear is between the strong turning force of first and the higher road speed of fifth.', '一挡扭矩大，五挡车速高，三挡则在扭矩和车速之间取得平衡。'),
    },
    4: {
      ratio: 1.00, label: t('4th Gear', '四挡'), name: t('Direct 1:1 Drive', '1:1 直接传动'),
      desc: t('The gearbox input and output turn at the same speed. The rear differential still changes the speed before it reaches the wheels.', '变速箱输入轴和输出轴的转速相同。动力传到车轮之前，后桥差速器总成还会改变转速。'),
    },
    5: {
      ratio: 0.78, label: t('5th / Overdrive', '五挡（超速挡）'), name: t('Cruising in fifth', '巡航'),
      desc: t('The gearbox output turns faster than the engine. At a given road speed, this lets the engine turn more slowly.', '变速箱输出轴转得比发动机快。这样，在保持相同车速时，发动机就能以更低的转速运转。'),
    },
  };

  const current = GEAR_CONFIG[selectedGear];
  const outputRpm = Math.round(engineRpm / current.ratio);
  const finalDriveRatio = 3.73;
  const wheelRpm = Math.round(outputRpm / finalDriveRatio);
  const vehicleSpeed = Math.round((wheelRpm * 2.042 * 60) / 1000);
  const engineTorque = 296;
  const wheelTorque = Math.round(engineTorque * current.ratio * finalDriveRatio);
  const time = useClock();
  // Gear sizes follow the ratio: centre distance fixed, radii split by ratio.
  const centre = 150;
  const rIn = centre / (1 + current.ratio), rOut = centre - rIn;
  const toothPitch = 13;
  const teethIn = Math.max(9, Math.round((2 * Math.PI * rIn) / toothPitch)), teethOut = Math.max(9, Math.round((2 * Math.PI * rOut) / toothPitch));
  const inAngle = (time * engineRpm * 0.012) % 360;
  const outAngle = -(inAngle * teethIn) / teethOut + 180 / teethOut;
  const inX = 250 - centre / 2 - 0, gy = 150;
  const gearDescription = rIn === rOut
    ? t('the input and output gears are the same size', '输入齿轮与输出齿轮大小相同')
    : rIn > rOut
      ? t('a large input gear driving a smaller output gear', '大输入齿轮带动小输出齿轮')
      : t('a small input gear driving a larger output gear', '小输入齿轮带动大输出齿轮');
  const rpmUnit = t('RPM', '转/分');

  return (
    <>
    <Guide steps={[
      [selectedGear === 5 && engineRpm === 3000, t('At 3,000 RPM, select Gear 5. Note the road speed.', '保持每分钟 3,000 转，选择五挡，记下车速。')],
      [selectedGear === 1 && engineRpm === 3000, t('Select Gear 1 at 3,000 RPM. Compare wheel torque.', '保持每分钟 3,000 转，换回一挡。比较车轮扭矩。')],
    ]} result={t('At the same engine speed, first gear gives more wheel torque and less road speed.', '发动机转速相同时，一挡的车轮扭矩更大，车速更低。')} />
    <Card className="w-full">
      <CardHeader className="flex-row items-center justify-between gap-3 p-4 sm:p-5">
        <div>
          <CardTitle>{t('Try the five gears', '试试五个挡位')}</CardTitle>
          <CardDescription>{t('Change gears while keeping engine speed steady. Compare the speed and turning force below.', '保持发动机转速不变，切换挡位，比较下方的车速和扭矩。')}</CardDescription>
        </div>

        <Segmented label={t('Gear', '挡位')} value={selectedGear} onChange={setSelectedGear}
          options={[1, 2, 3, 4, 5].map(g => ({ value: g, label: zh ? <>{g}<span className="sr-only">挡</span></> : <><span className="sr-only">Gear </span>{g}</> }))} />
      </CardHeader>

      <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center p-4 sm:p-5">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="diagram-frame relative w-full aspect-[5/3]">
            <Stage viewBox="0 0 500 300" label={zh ? `${current.label}：${gearDescription}` : `Gear ${selectedGear}: ${gearDescription}`}>
              <ellipse cx="250" cy="290" rx="220" ry="16" fill="url(#k-floor)" />
              {/* Shafts */}
              <rect x="0" y={gy - 9} width={175 - rIn * 0} height="18" rx="9" fill="url(#k-steel)" transform={`translate(0 0)`} />
              <rect x={175 + centre - 10} y={gy - 9} width={500} height="18" rx="9" fill="url(#k-steel)" />
              <circle cx="100" cy="150" r="80" fill="url(#k-glow)" opacity={Math.min(1, engineRpm / 6500) * 0.6} />
              <g transform={`translate(175 ${gy})`}>
                <Gear r={rIn} teeth={teethIn} angle={inAngle} spokes={rIn > 50 ? 5 : 0} fill="url(#k-blue)" />
              </g>
              <g transform={`translate(${175 + centre} ${gy})`}>
                <Gear r={rOut} teeth={teethOut} angle={outAngle} spokes={rOut > 50 ? 6 : 0} />
              </g>
              <Callout x={175} y={gy - rIn} tx={24} ty={28} color="#d6d6d6">{t('From engine', '发动机输入')} · {engineRpm} {rpmUnit}</Callout>
              <Callout x={175 + centre} y={gy - rOut} tx={zh ? 445 : 476} ty={28} anchor="end" color="#d5d5d5">{t('To wheels', '传向车轮')} · {outputRpm} {rpmUnit}</Callout>
            </Stage>

            <div className="absolute diagram-footer">
              <span className="text-slate-300 font-medium truncate">{current.label}{t(': ', '：')}{current.name}</span>
              <span className="font-mono text-slate-100 shrink-0 font-medium">{t('Ratio: ', '传动比：')}{current.ratio}:1</span>
            </div>
          </div>

          <div className="w-full mt-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-400">{t('Engine speed:', '发动机转速：')}</span>
              <span className="text-slate-100 font-mono font-medium">{engineRpm} {rpmUnit}</span>
            </div>
            <input
              type="range" aria-label={t('Engine speed', '发动机转速')}
              min="800"
              max="6500"
              step="50"
              value={engineRpm}
              onChange={(e) => setEngineRpm(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
            <span className="font-medium text-slate-200 block">{t('What changes with the gear', '换挡后有哪些变化？')}</span>

            <div className="space-y-1.5 font-mono">
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">{t('Gearbox output:', '变速箱输出转速：')}</span>
                <span className="text-slate-100">{outputRpm} {rpmUnit}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">{t('Road speed:', '车速：')}</span>
                <span className="text-slate-100 font-bold">{vehicleSpeed} {t('km/h', '公里/小时')}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400">{t('Wheel torque:', '车轮扭矩：')}</span>
                <span className="text-slate-100 font-bold">{wheelTorque} {t('Nm', '牛·米')}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-[#272727]">
              {current.desc}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
}
