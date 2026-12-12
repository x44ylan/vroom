import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Segmented } from './controls/Controls.jsx';
import { Button } from './ui/button.jsx';
import { useLanguage } from '../lib/language.jsx';

export default function AudioEngineSynth() {
  const { zh, t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [rpm, setRpm] = useState(1500);
  const [engineType, setEngineType] = useState('2jz');

  const audioCtxRef = useRef(null);
  const osc1Ref = useRef(null);
  const osc2Ref = useRef(null);
  const gainNodeRef = useRef(null);

  const cylindersPerRev = engineType === '3sge' ? 2 : engineType === '2jz' ? 3 : 4;
  const fundamentalFreqHz = (rpm / 60) * cylindersPerRev;

  useEffect(() => {
    if (!isPlaying) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    audioCtxRef.current = ctx;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    osc1.frequency.setValueAtTime(fundamentalFreqHz, ctx.currentTime);
    osc2.frequency.setValueAtTime(fundamentalFreqHz * 0.5, ctx.currentTime);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();

    osc1Ref.current = osc1;
    osc2Ref.current = osc2;
    gainNodeRef.current = gain;

    return () => {
      try {
        osc1.stop();
        osc2.stop();
        ctx.close();
      } catch (e) {}
    };
  }, [isPlaying, engineType]);

  useEffect(() => {
    if (audioCtxRef.current && osc1Ref.current && osc2Ref.current) {
      const now = audioCtxRef.current.currentTime;
      osc1Ref.current.frequency.setTargetAtTime(fundamentalFreqHz, now, 0.05);
      osc2Ref.current.frequency.setTargetAtTime(fundamentalFreqHz * 0.5, now, 0.05);
    }
  }, [rpm, engineType, fundamentalFreqHz]);

  return (
    <Card className="w-full">
      <CardHeader className="flex-row items-center justify-between gap-3 p-4 sm:p-5">
        <div>
          <CardTitle>{t('Hear how engine speed changes the sound', '听听发动机的声音如何随转速变化')}</CardTitle>
          <CardDescription>{t('Turn the sound on, then move the speed slider. This is a synthesized example, not a recording.', '打开声音，然后拖动转速滑块。这里播放的是合成音，并非实车录音。')}</CardDescription>
        </div>

        <Button
          size="sm"
          variant={isPlaying ? "destructive" : "secondary"}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{isPlaying ? t('Mute', '静音') : t('Play engine sound', '播放发动机声音')}</span>
        </Button>
      </CardHeader>

      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 sm:p-5">
        <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1.5">
          <span className="text-xs text-slate-400">{t('Engine type:', '发动机类型：')}</span>
          <Segmented key={zh} size="sm" label={t('Engine type', '发动机类型')} value={engineType} onChange={setEngineType}
            options={[{ value: '2jz', label: t('2JZ I6', '2JZ 直六') }, { value: '3sge', label: t('3S-GE I4', '3S-GE 直四') }, { value: '1uz', label: '1UZ V8' }]} />
        </div>

        <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">{t('Engine speed:', '发动机转速：')}</span>
            <span className="text-slate-100 font-mono font-medium">{rpm} {t('RPM', '转/分')}</span>
          </div>
          <input
            type="range" aria-label={t('Audio engine speed', '模拟声效的发动机转速')}
            min="700"
            max="6500"
            step="100"
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1 text-xs">
          <span className="text-slate-400">{t('Firing frequency:', '点火频率：')}</span>
          <div className="text-sm font-mono font-medium text-slate-100">
            {fundamentalFreqHz.toFixed(1)} Hz
          </div>
          <p className="text-[11px] text-slate-500">
            {t('Each cylinder fires once every two crankshaft turns. More cylinders or a higher engine speed create more firing pulses each second, changing the pitch of the sound.', '曲轴每转两圈，每个气缸点火一次。气缸越多或转速越高，每秒点火的次数就越多，音调也就越高。')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
