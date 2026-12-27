import React, { useEffect, useState } from 'react';
import { useLanguage } from '../lib/language.jsx';

// The simulator supplies the live condition for each step. Keep earlier successes
// when a later step reverses a control, e.g. switching ABS back on.
export default function Guide({ steps, result }) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const current = steps[index];
  const reached = current?.[0];
  useEffect(() => {
    if (reached) setIndex(index + 1);
  }, [index, reached]);

  return <div className="lesson-tip guide">
    <div role="status" aria-atomic="true">
      <strong>{current ? `${t('Try this', '动手试试')} · ${index + 1} / ${steps.length}` : t('✓ Exercise complete', '✓ 练习完成')}</strong>
      <p>{current ? current[1] : result}</p>
    </div>
    {!current && <button onClick={() => setIndex(0)}>{t('Repeat guide', '重新练习')}</button>}
  </div>;
}
