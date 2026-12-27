import React, { useState } from 'react';
import { useLanguage } from '../lib/language.jsx';
import Guide from './Guide.jsx';
import { Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Segmented } from './controls/Controls.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';

export default function EvVsIceComparison() {
  const { zh, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('efficiency');

  return (
    <>
    <Guide steps={[
      [activeTab === 'powertrain', t('Select Turning force and compare torque at a standstill.', '选择“扭矩”，比较两者在起步时的扭矩。')],
      [activeTab === 'efficiency', t('Return to Energy use. Which system loses less energy as heat?', '回到“能量利用”。哪种系统以热量形式损失的能量更少？')],
    ]} result={t('The electric motor delivers torque from rest and wastes less energy as heat.', '电动机从静止开始就能输出扭矩，热损失也更少。')} />
    <Card className="w-full">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t('Compare gasoline and electric power', '对比汽油车与电动汽车')}</CardTitle>
              <Badge variant="success" className="hidden sm:inline-flex">{t('Two powertrains', '两种动力系统')}</Badge>
            </div>
            <CardDescription>{t('Look at energy use, turning force, and where the main parts sit.', '了解两种车的能量利用、扭矩和主要部件布局。')}</CardDescription>
          </div>
        </div>

        <Segmented label={t('Comparison', '对比项目')} value={activeTab} onChange={setActiveTab}
          options={[
            { value: 'efficiency', label: t('Energy use', '能量利用') },
            { value: 'powertrain', label: t('Turning force', '扭矩') },
            { value: 'architecture', label: t('Layout', '布局') },
          ]} />
      </CardHeader>

      <CardContent>
        {activeTab === 'efficiency' && <p className="comparison-note">{t('Imagine starting with 100 units of energy in the fuel tank or battery. These example splits show how much reaches the wheels. Real values depend on the vehicle and driving conditions; electricity generation and charging are not included.', '假设油箱或电池中最初储存了 100 份能量。下面的示例展示了其中有多少能量最终传到车轮。实际比例取决于车型和行驶条件。这里未计入发电和充电过程中的损耗。')}</p>}
        {activeTab === 'efficiency' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
              <h4 className="text-sm sm:text-base font-bold text-white">{t('Gasoline car', '汽油车')}</h4>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{t('Heat carried away by coolant:', '冷却液带走的热量：')}</span>
                    <span className="text-red-400 font-mono font-bold">{t('~35% (Waste)', '约 35%（损耗）')}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{t('Heat leaving in the exhaust:', '尾气带走的热量：')}</span>
                    <span className="text-orange-400 font-mono font-bold">{t('~35% (Waste)', '约 35%（损耗）')}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>

                <div className="flex justify-between text-xs"><span className="text-slate-300">{t('Other mechanical losses:', '其他机械损耗：')}</span><span className="text-slate-300">{t('~5%', '约 5%')}</span></div>
                <div className="pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-emerald-300 font-bold">{t('Energy reaching the wheels:', '传到车轮的能量：')}</span>
                    <span className="text-emerald-400 font-mono font-bold">{t('~25%', '约 25%')}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '25%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
              <h4 className="text-sm sm:text-base font-bold text-white">{t('Electric car', '电动汽车')}</h4>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{t('Battery and electronics losses:', '电池和电子元件损耗：')}</span>
                    <span className="text-blue-400 font-mono font-bold">{t('~5%', '约 5%')}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '5%' }} />
                  </div>
                </div>

                <div className="flex justify-between text-xs"><span className="text-slate-300">{t('Motor and drivetrain losses:', '电机和传动系统损耗：')}</span><span className="text-slate-300">{t('~7%', '约 7%')}</span></div>
                <div className="pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-emerald-300 font-bold">{t('Energy reaching the wheels:', '传到车轮的能量：')}</span>
                    <span className="text-emerald-400 font-mono font-bold">{t('~88%', '约 88%')}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '88%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'powertrain' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <div className="relative w-full aspect-[16/10] bg-slate-950/80 rounded-2xl border border-slate-800 p-4">
                <svg viewBox="0 0 450 250" className="w-full h-full select-none">
                  <line x1="50" y1="210" x2="430" y2="210" stroke="#3c3c3c" strokeWidth="1.5" />
                  <line x1="50" y1="30" x2="50" y2="210" stroke="#3c3c3c" strokeWidth="1.5" />

                  <text x="50" y="225" fill="#7f7f7f" fontSize="10" textAnchor="middle">{t('0 RPM', '0 转/分')}</text>
                  <text x="145" y="225" fill="#7f7f7f" fontSize="10" textAnchor="middle">2,000</text>
                  <text x="240" y="225" fill="#7f7f7f" fontSize="10" textAnchor="middle">4,000</text>
                  <text x="335" y="225" fill="#7f7f7f" fontSize="10" textAnchor="middle">6,000</text>
                  <text x="430" y="225" fill="#7f7f7f" fontSize="10" textAnchor={zh ? 'end' : 'middle'}>{t('12,000+ EV', '12,000+ 电机')}</text>

                  <path d="M 50 195 Q 120 180, 200 90 T 310 100 T 360 170" fill="none" stroke="#c9c9c9" strokeWidth="3.5" />
                  <circle cx="240" cy="95" r="5" fill="#c9c9c9" />
                  <text x="245" y="85" fill="#c9c9c9" fontSize="10" fontWeight="bold">{t('Gasoline: peak at higher RPM', '汽油机：转速较高时扭矩达到峰值')}</text>

                  <path d="M 50 60 L 220 60 Q 300 70, 420 160" fill="none" stroke="#c8c8c8" strokeWidth="3.5" />
                  <circle cx="50" cy="60" r="5" fill="#c8c8c8" />
                  <text x="65" y="50" fill="#d3d3d3" fontSize="10" fontWeight="bold">{t('Electric: strong torque at low RPM', '电机：低转速时就能输出大扭矩')}</text>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="font-bold text-emerald-400">{t('Turning force from a standstill', '起步时的扭矩')}</h4>
                <p className="text-slate-300 leading-relaxed">
                  {t('An electric motor can produce strong turning force as soon as it starts moving. A gasoline engine needs to keep turning to run, and its turning force changes with engine speed. This diagram shows the general shapes of the curves, not measurements from specific cars.', '电机刚开始转动就能输出很大的扭矩。汽油机必须持续转动才能维持运转，输出的扭矩也随转速变化。图中曲线仅展示大致趋势，并非特定车型的实测数据。')}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <h4 className="font-bold text-amber-400">{t('Engine at the front', '发动机前置')}</h4>
              <p className="text-slate-300 leading-relaxed">
                {t('In the IS300, the engine sits at the front and a driveshaft carries power to the rear wheels. That shaft runs through a raised tunnel in the floor.', 'IS300 的发动机位于车头，动力通过传动轴传到后轮。传动轴从车厢地板中间隆起的通道内穿过。')}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <h4 className="font-bold text-emerald-400">{t('Battery under the floor', '电池位于地板下方')}</h4>
              <p className="text-slate-300 leading-relaxed">
                {t('Many electric cars place a large, flat battery under the floor. This puts much of the battery weight low in the car and leaves different options for positioning the motor and passenger space.', '许多电动汽车把大而扁平的电池组装在地板下方。这样能将电池的大部分重量集中在车身低处，也让电机和乘坐空间的布局更加灵活。')}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    </>
  );
}
