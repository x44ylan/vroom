import React, { useId, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { checkpoints } from '../data/checkpoints.js';
import { useLanguage } from '../lib/language.jsx';
import './checkpoint.css';

export default function Checkpoint({ id, completed, onComplete }) {
  const item = checkpoints[id];
  if (!item) return null;
  return <Question key={id} item={item} completed={completed} onComplete={onComplete} />;
}

function Question({ item, completed, onComplete }) {
  const { zh, t } = useLanguage();
  const [choice, setChoice] = useState(completed ? item.correct : null);
  const firstOption = useRef(null);
  const questionId = useId();
  const solved = choice === item.correct;

  function answer(index) {
    if (solved) return;
    setChoice(index);
    if (index === item.correct) onComplete();
  }

  function retry() {
    setChoice(null);
    firstOption.current.focus();
  }

  return (
    <section className="lesson-checkpoint" lang={zh ? 'zh-Hans' : 'en'} aria-label={t('Lesson checkpoint', '本课自测')}>
      <div className="checkpoint-top">
        <h2>{t('Lesson checkpoint', '本课自测')}</h2>
        {(completed || solved) && <span><Check size={15} aria-hidden="true" />{t('Completed', '已完成')}</span>}
      </div>
      <p className="checkpoint-question" id={questionId}>{t(...item.question)}</p>
      <div className="checkpoint-options" role="group" aria-labelledby={questionId}>
        {item.options.map((option, index) => {
          const selected = choice === index;
          const Result = solved ? Check : X;
          return (
            <button
              type="button"
              key={index}
              ref={index === 0 ? firstOption : null}
              aria-pressed={selected}
              aria-disabled={solved}
              tabIndex={solved && !selected ? -1 : 0}
              onClick={() => answer(index)}
            >
              <span className="checkpoint-letter" aria-hidden="true">{'ABC'[index]}</span>
              <span>{t(...option)}</span>
              {selected && <Result size={18} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className="checkpoint-feedback" aria-live="polite" aria-atomic="true">
        {choice !== null && <p>
          <strong>{solved ? t('Correct.', '答对了。') : t('Not quite. Pick another answer.', '还不对，换个答案试试。')}</strong>{' '}
          {solved ? t(...item.explanation) : t(...item.hint)}
        </p>}
      </div>
      {solved && <button className="checkpoint-retry" type="button" onClick={retry}>
        <RotateCcw size={14} aria-hidden="true" />{t('Retake checkpoint', '重新自测')}
      </button>}
    </section>
  );
}
