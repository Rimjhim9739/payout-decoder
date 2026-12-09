import { createContext, useContext, useState } from 'react';
import translations from '../translations/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(localStorage.getItem('payout-language') || 'en');
  const t = (key) => translations[language]?.[key] || translations.en[key] || key;
  const changeLanguage = (next) => {
    setLanguage(next);
    localStorage.setItem('payout-language', next);
  };
  return <LanguageContext.Provider value={{ language, changeLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
