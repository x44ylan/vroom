import React, { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { BookOpen, Search, X } from 'lucide-react';
import { glossary, translateTerm } from '../data/terminology.js';
import { useLanguage } from '../lib/language.jsx';

const modes = { en: 'English', both: 'EN + 中文', zh: '中文' };
const storageKey = 'vroom:termLanguage';

export function useTermLanguage() {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (Object.hasOwn(modes, saved)) return saved;
    } catch { /* Keep the selection in memory when storage is blocked. */ }
    return 'both';
  });
  function changeLanguage(value) {
    setLanguage(value);
    try { localStorage.setItem(storageKey, value); } catch { /* Session only. */ }
  }
  return { language, changeLanguage };
}

function LanguagePicker({ language, changeLanguage }) {
  return <div className="term-languages" role="group" aria-label="Terminology language / 术语语言">
    {Object.entries(modes).map(([value, label]) => <button key={value} lang={value === 'zh' ? 'zh-Hans' : 'en'}
      aria-pressed={language === value} onClick={() => changeLanguage(value)}>{label}</button>)}
  </div>;
}

function Definitions({ entries, language }) {
  return <dl className={`term-list term-list-${language}`}>
    {entries.map(({ term, meaning, name, definition, pinyin }) => <div key={term}>
      <dt>
        {language !== 'zh' && <span lang="en">{term}</span>}
        {language !== 'en' && <span lang="zh-Hans">{name}{language === 'both' && <small lang="zh-Latn">{pinyin}</small>}</span>}
      </dt>
      <dd>
        {language !== 'zh' && <span lang="en">{meaning}</span>}
        {language !== 'en' && <span lang="zh-Hans">{definition}</span>}
      </dd>
    </div>)}
  </dl>;
}

export function LessonVocabulary({ terms, preferences }) {
  const { t } = useLanguage();
  return <details className="lesson-vocabulary">
    <summary>{t('What do these words mean?', '这些术语是什么意思？')}</summary>
    <LanguagePicker {...preferences} />
    <Definitions entries={terms.map(translateTerm)} language={preferences.language} />
  </details>;
}

const aliases = new Map();
for (const { term, name } of glossary) {
  const [word] = term.split(/ \(| \/ /);
  aliases.set(word.toLowerCase(), term);
  aliases.set(word.toLowerCase() + 's', term);
  for (const translation of name.split(' / ')) aliases.set(translation, term);
}
for (const [term, alternatives] of Object.entries({
  Gearbox: ['transmission', 'transmissions', 'gearboxes', '变速器'],
  'Brake disc': ['brake rotor', 'brake rotors', '制动盘'], 'Brake pad': ['制动片', '制动衬块'],
  Caliper: ['刹车卡钳', '卡钳'], Torque: ['扭力'], Drag: ['风阻'], Tyre: ['tire', 'tires'],
  Suspension: ['悬挂'], Misfire: ['缺火'], 'ECU / ECM': ['ecm'], 'Grip (traction)': ['traction'],
  'Limited-slip differential (LSD)': ['lsd'], 'Drag coefficient (Cd)': ['cd'],
})) for (const alias of alternatives) aliases.set(alias, term);
const longestFirst = (a, b) => b.length - a.length;
const words = [...aliases.keys()].sort(longestFirst);
const matchTerm = new RegExp(`(\\b(?:${words.filter(w => /^[a-z]/.test(w)).join('|')})\\b|${words.filter(w => !/^[a-z]/.test(w)).join('|')})`, 'gi');

export function TermText({ text, onLookup }) {
  const seen = new Set();
  return text.split(matchTerm).map((word, index) => {
    const term = aliases.get(word.toLowerCase());
    if (!term || seen.has(term)) return word;
    seen.add(term);
    return <button key={index} className="inline-term" aria-haspopup="dialog" onClick={event => onLookup({ query: term, source: event.currentTarget })}>{word}</button>;
  });
}

const simplify = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[\s-]/g, '');
const searchIndex = glossary.map(entry => ({
  entry,
  keys: [entry.term, entry.name, entry.pinyin, ...words.filter(word => aliases.get(word) === entry.term)].map(simplify),
}));

export function Terminology({ preferences, mobile, lookup, setLookup }) {
  const { zh } = useLanguage();
  const query = lookup?.query || '';
  const setQuery = value => setLookup({ ...lookup, query: value });
  const heading = useRef(null);
  const search = useRef(null);
  const { language } = preferences;
  const needle = simplify(query);
  const matches = searchIndex.filter(({ keys }) => keys.some(value => value.includes(needle))).map(({ entry }) => entry);
  const origin = useRef(null);

  return <Dialog.Root open={!!lookup} onOpenChange={open => setLookup(open ? { query: '' } : null)}>
    <Dialog.Trigger className="icon-button term-trigger" aria-label="Terminology / 汽车术语" title={zh ? '术语' : 'Terminology'}>
      <BookOpen size={18} aria-hidden="true" />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="menu-overlay" />
      <Dialog.Content className="term-dialog" onCloseAutoFocus={event => {
        if (origin.current?.isConnected) { event.preventDefault(); origin.current.focus({ preventScroll: true }); }
      }} onOpenAutoFocus={event => {
        origin.current = lookup?.source;
        event.preventDefault();
        (mobile ? heading : search).current?.focus();
        if (!mobile) search.current?.select();
      }}>
        <div className="term-controls">
          <div className="menu-heading">
            <Dialog.Title ref={heading} tabIndex={-1}>Terminology <span lang="zh-Hans">汽车术语</span></Dialog.Title>
            <Dialog.Close className="icon-button" aria-label="Close terminology / 关闭"><X size={18} /></Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Search in English or Chinese. 支持中英文搜索。</Dialog.Description>
          <label className="term-search"><Search size={18} aria-hidden="true" />
            <input ref={search} type="search" value={query} onChange={event => setQuery(event.target.value)}
              aria-label="Search terms / 搜索术语" placeholder="Search terms · 搜索术语" />
          </label>
          <LanguagePicker {...preferences} />
          <p role="status">{zh ? `共 ${matches.length} 个术语` : `${matches.length} ${matches.length === 1 ? 'term' : 'terms'}`}</p>
        </div>
        <div className="term-results" key={needle} tabIndex={0}>
          {matches.length ? <Definitions entries={matches} language={language} /> : <div className="term-empty">
            <p>{zh ? '没有找到相关术语，请试试“扭矩”或“ABS”。' : 'No matches. Try “torque” or “扭矩”.'}</p>
            <button className="button button-secondary" onClick={() => setQuery('')}>{zh ? '清除搜索' : 'Clear search'}</button>
          </div>}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
