import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SjAisleKey } from '../data/sjGalleryData';

export type Lang = 'zh' | 'en';

const STORAGE_KEY = 'freellm_lang_v1';

export const AISLE_LABELS_EN: Record<SjAisleKey, string> = {
  featured: 'Featured',
  'northeast-agri': 'Northeast Agri',
  'local-livelihood': 'Local Livelihood',
  'life-personal': 'Personal & Workspaces',
  'student-career': 'Student Careers',
  'family-k9': 'Family & K-9',
  business: 'Business & Dining',
  ecommerce: 'E-Commerce',
  medical: 'Healthcare',
  dashboard: 'Dashboards',
  industrial: 'Industrial & B2B',
  '3d-event': '3D & Events',
};

export const STYLE_LABELS_EN: Record<string, string> = {
  '瑞士极简': 'Swiss Minimal',
  '苹果 Bento': 'Apple Bento',
  '暖调杂志': 'Warm Editorial',
  '暗夜电影': 'Dark Cinema',
  '赛博高科': 'Cyber Tech',
  '野性新野兽派': 'Neo-Brutalist',
  '涂鸦街头': 'Street Graffiti',
  '东方宋韵': 'Song Dynasty',
  '日系绘本': 'Picture Book',
  '像素复古': 'Retro Pixel',
  '极简数据': 'Data Minimal',
  '工业仪表': 'Industrial HUD',
  '拍立得手账': 'Polaroid Journal',
  '电商质感': 'DTC Craft',
};

export const K9_STAGE_LABELS_EN: Record<string, string> = {
  all: 'All Stages',
  '幼儿园': 'Preschool',
  '幼小衔接': 'Pre-K',
  '小学': 'Elementary',
  '初中': 'Middle School',
};

export interface I18nContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  t: (zh: string, en: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'zh',
  setLang: () => {},
  toggleLang: () => {},
  t: (zh) => zh,
});

function readInitialLang(): Lang {
  if (typeof window === 'undefined') return 'zh';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'zh';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === 'zh' ? 'en' : 'zh';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    }
  }, [lang]);

  const t = useCallback(
    (zh: string, en: string) => (lang === 'en' ? en : zh),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
