import React, { createContext, useContext, useEffect, useState } from 'react';

const Language = createContext(null);
const key = 'vroom:language';

export function LanguageProvider({ children }) {
  const [zh, setZh] = useState(() => {
    try { return localStorage.getItem(key) === 'zh'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-Hans' : 'en';
    try { localStorage.setItem(key, zh ? 'zh' : 'en'); } catch { /* In-memory only. */ }
  }, [zh]);
  return <Language.Provider value={{ zh, setZh, t: zh ? chinese : english }}>{children}</Language.Provider>;
}

const english = en => en;
const chinese = (en, cn) => cn;
export const useLanguage = () => useContext(Language);
