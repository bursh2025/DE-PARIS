"use client";

import { createContext, useContext } from "react";

const LocaleContext = createContext("ru");
export const useLocale = () => useContext(LocaleContext);

export function LocaleProvider({ lang, children }) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}
