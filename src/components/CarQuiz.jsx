import React, { useEffect, useState } from 'react';
import { QUIZ_KEY } from '../lib/progress.js';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/carSystems.js';
import { lessonsZh } from '../data/lessonsZh.js';
import { useLanguage } from '../lib/language.jsx';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card.jsx';
import { Button } from './ui/button.jsx';
import { Badge } from './ui/badge.jsx';
import confetti from 'canvas-confetti';

const questionsZh = {
  1: {
    question: '在哪个冲程里，燃油燃烧会推动活塞？',
    options: [
      '进气冲程：活塞下移，吸入空气和燃油。',
      '做功冲程：气体膨胀，推动活塞向下运动。',
      '排气冲程：活塞把废气推出气缸。',
    ],
    explanation: '在做功冲程，混合气燃烧后膨胀，推动活塞向下运动。活塞通过连杆带动曲轴旋转。进气和排气则为气缸的下一轮工作做准备。',
  },
  2: {
    question: '保持发动机转速不变，从一挡换到五挡，会发生什么变化？',
    options: [
      '车轮转得更慢，扭矩更大。',
      '变速箱让发动机产生了额外的功率。',
      '车轮转得更快，扭矩更小。',
    ],
    explanation: '发动机转速相同时，挡位越高，车轮转得越快，但传到车轮的扭矩越小。一挡能提供较大的扭矩，让汽车更容易起步。',
  },
  3: {
    question: '汽车左转时，为什么右后轮转得更快？',
    options: [
      '右后轮在弯道外侧，要走的路更长。',
      '右后轮离弯道的圆心更近。',
      '差速器把两个后轮锁在一起。',
    ],
    explanation: '左转时，右轮在弯道外侧。它要在相同的时间里走更长的路，所以必须转得更快。差速器允许左右车轮以不同的转速转动。',
  },
  4: {
    question: '汽车驶过凸起的路面后，什么能让车身停止弹跳？',
    options: [
      '差速器通过改变车轮转速来减少弹跳。',
      '减振器给悬架的上下运动施加阻力。',
      '只靠弹簧就够了，因为它回弹时不会损失能量。',
    ],
    explanation: '弹簧受压后会回弹。减振器给这种运动施加阻力，消耗振动的能量，让车身的弹跳逐渐平息。',
  },
  5: {
    question: '车身形状和空气条件不变时，车速变为原来的 2 倍，风阻会怎样变化？',
    options: ['保持不变。', '变为原来的 2 倍。', '变为原来的约 4 倍。'],
    explanation: '风阻与车速的平方成正比。车速变为原来的 2 倍，风阻就变为原来的 2 × 2，也就是 4 倍。以两倍的速度克服这样的风阻，所需的功率约为原来的 8 倍。',
  },
};

const PASS_SCORE = 4;

function readAttempt() {
  const attempt = { currentIdx: 0, selectedAnswers: {}, isSubmitted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(QUIZ_KEY));
    if (Number.isInteger(saved?.currentIdx) && QUIZ_QUESTIONS[saved.currentIdx]) attempt.currentIdx = saved.currentIdx;
    QUIZ_QUESTIONS.forEach(({ options }, idx) => {
      const answer = saved?.selectedAnswers?.[idx];
      if (Number.isInteger(answer) && options[answer]) attempt.selectedAnswers[idx] = answer;
    });
    attempt.isSubmitted = saved?.isSubmitted === true && Object.keys(attempt.selectedAnswers).length === QUIZ_QUESTIONS.length;
  } catch { /* Start fresh if storage is blocked or corrupted. */ }
  return attempt;
}

export default function CarQuiz({ onComplete }) {
  const { zh, t } = useLanguage();
  const [attempt, setAttempt] = useState(readAttempt);
  const { currentIdx, selectedAnswers, isSubmitted } = attempt;
  const setCurrentIdx = index => setAttempt({ ...attempt, currentIdx: index });

  useEffect(() => {
    try { localStorage.setItem(QUIZ_KEY, JSON.stringify(attempt)); } catch { /* In-memory only. */ }
  }, [attempt]);

  const question = QUIZ_QUESTIONS[currentIdx];
  const translation = questionsZh[question.id];
  const lessonLabel = (item) => t(item.lessonLabel, lessonsZh[item.lessonId].label);
  const newTabHint = t(' (opens in a new tab)', '（在新标签页中打开）');
  const userChoice = selectedAnswers[currentIdx];

  const handleSelect = (optionIdx) => {
    if (selectedAnswers[currentIdx] !== undefined) return;
    setAttempt({ ...attempt, selectedAnswers: { ...selectedAnswers, [currentIdx]: optionIdx } });
  };

  const score = QUIZ_QUESTIONS.filter((q, idx) => q.options[selectedAnswers[idx]]?.isCorrect).length;

  const handleFinish = () => {
    setAttempt({ ...attempt, isSubmitted: true });
    if (score < PASS_SCORE) return;
    onComplete?.();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleReset = () => {
    setAttempt({ currentIdx: 0, selectedAnswers: {}, isSubmitted: false });
  };

  const totalAnswered = Object.keys(selectedAnswers).length;
  const isAllAnswered = totalAnswered === QUIZ_QUESTIONS.length;

  return (
    <Card className="w-full">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>{t('Five questions about how cars work', '汽车原理五问')}</CardTitle>
              <Badge variant="secondary" className="hidden sm:inline-flex">{t('Review', '复习')}</Badge>
            </div>
            <CardDescription>{t(`Choose an answer to see the explanation. Get at least ${PASS_SCORE} right to pass.`, `选择答案即可查看解析。答对至少 ${PASS_SCORE} 题即可通过。`)}</CardDescription>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs font-mono text-slate-400">
            {isSubmitted ? t('Results', '成绩') : t(`Question ${currentIdx + 1} of ${QUIZ_QUESTIONS.length}`, `第 ${currentIdx + 1} 题，共 ${QUIZ_QUESTIONS.length} 题`)}
          </span>
          <Button size="icon" variant="secondary" onClick={handleReset} aria-label={t('Reset Quiz', '重新开始答题')} title={t('Reset Quiz', '重新开始答题')}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {!isSubmitted ? (
          <div className="space-y-6">
            <h4 className="text-sm sm:text-base font-semibold text-white leading-relaxed">
              {t(question.question, translation.question)}
            </h4>

            <div className="quiz-options space-y-2.5">
              {question.options.map((opt, optIdx) => {
                const isSelected = userChoice === optIdx;
                const hasAnswered = userChoice !== undefined;
                let btnStyle = 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/80 text-slate-200';

                if (hasAnswered) {
                  if (opt.isCorrect) {
                    btnStyle = 'quiz-correct';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'quiz-wrong';
                  } else {
                    btnStyle = 'bg-slate-950/30 border-slate-800/50 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    disabled={hasAnswered}
                    onClick={() => handleSelect(optIdx)}
                    className={`w-full p-3.5 sm:p-4 rounded-xl text-left border transition-[background-color,color,transform] duration-150 text-xs sm:text-sm flex items-start justify-between gap-3 ${btnStyle}`}
                  >
                    <span className="leading-relaxed">{t(opt.text, translation.options[optIdx])}</span>
                    {hasAnswered && opt.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-label={t('Correct answer', '正确答案')} />
                    )}
                    {hasAnswered && isSelected && !opt.isCorrect && (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-label={t('Your answer', '你的答案')} />
                    )}
                  </button>
                );
              })}
            </div>

            {userChoice !== undefined && (
              <div role="status" className="quiz-explanation p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {question.options[userChoice].isCorrect
                    ? t('Correct. Here is why:', '答对了！解析如下：')
                    : t('Not quite. Here is why:', '这题没答对，看看原因：')}
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {t(question.explanation, translation.explanation)}
                </p>
                <a className="lesson-review-link" href={`#${question.lessonId}`} target="_blank" rel="noopener noreferrer">
                  {t('Review: ', '复习：')}{lessonLabel(question)}<span className="sr-only">{newTabHint}</span>
                </a>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label={t('Quiz questions', '选择题号')}>
                {QUIZ_QUESTIONS.map((_, idx) => (
                  <button
                    key={idx}
                    aria-label={t(`Question ${idx + 1}`, `第 ${idx + 1} 题`) + (selectedAnswers[idx] !== undefined ? t(', answered', '，已作答') : '')}
                    aria-current={currentIdx === idx ? "step" : undefined}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-[background-color,color,transform] duration-150 ${
                      currentIdx === idx
                        ? 'bg-(--accent) text-(--accent-ink)'
                        : selectedAnswers[idx] !== undefined
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-slate-800/50 text-slate-500 hover:bg-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              {currentIdx === QUIZ_QUESTIONS.length - 1 && !isAllAnswered && (
                <p className="text-slate-300">{t('Answer all five questions to see your score. Use the numbered buttons to return to any you skipped.', '答完五道题就能查看成绩。点击题号可以回到跳过的题目。')}</p>
              )}
              <div className="flex gap-2 w-full sm:w-auto">
                {!isAllAnswered && currentIdx < QUIZ_QUESTIONS.length - 1 ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={userChoice === undefined}
                    onClick={() => setCurrentIdx(currentIdx + 1)}
                    className="flex-1 sm:flex-none"
                  >
                    {t('Next question →', '下一题 →')}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant={isAllAnswered ? "success" : "secondary"}
                    disabled={!isAllAnswered}
                    onClick={handleFinish}
                    className="flex-1 sm:flex-none"
                  >
                    {t('See my score', '查看成绩')}
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 sm:py-8 space-y-4 max-w-md mx-auto">
            <div className="inline-flex p-3 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mb-2">
              <Award className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h4 className="quiz-result-title font-bold text-white">{t('You have finished the quiz', '你已完成小测！')}</h4>
            <p className="text-xs sm:text-sm text-slate-400">
              {zh ? `共 ${QUIZ_QUESTIONS.length} 题，你答对了 ` : 'You scored '}
              <span className="quiz-result-score text-amber-400 font-bold">{score}</span>
              {t(` out of ${QUIZ_QUESTIONS.length}`, ' 题')}
            </p>

            <p role="status">{score >= PASS_SCORE ? t('Passed · Lesson complete', '已通过 · 本课已完成') : t(`Review the missed questions and try again. You need ${PASS_SCORE} correct to pass.`, `请复习错题后再试一次。答对 ${PASS_SCORE} 题即可通过。`)}</p>
            <div className="quiz-review">
              <h3>{t('Review the lessons', '复习课程')}</h3>
              {QUIZ_QUESTIONS.map((item, idx) => <a className="lesson-review-link" key={item.id} href={`#${item.lessonId}`} target="_blank" rel="noopener noreferrer">
                <span>{lessonLabel(item)}<span className="sr-only">{newTabHint}</span></span>
                <span>{item.options[selectedAnswers[idx]]?.isCorrect ? t('Correct', '答对了') : t('Review this idea', '复习这个知识点')}</span>
              </a>)}
            </div>
            <Button onClick={handleReset} variant="default" className="mt-2">
              {t('Try again', '再试一次')}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
