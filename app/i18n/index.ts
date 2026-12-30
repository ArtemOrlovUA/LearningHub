import { en } from './en';
import { uk } from './uk';

export type { Dict } from './uk';
export type Lang = 'uk' | 'en';

export const LANG_COOKIE = 'lh-lang';
export const dict = { uk, en };

export const isLang = (value: unknown): value is Lang => value === 'uk' || value === 'en';

/** The first language the browser asks for that the site can speak. */
export function pickLang(header: string | null | undefined): Lang {
  for (const part of (header ?? '').toLowerCase().split(',')) {
    const code = part.trim().slice(0, 2);
    if (code === 'uk' || code === 'ru') return 'uk';
    if (code === 'en') return 'en';
  }
  return 'en';
}
