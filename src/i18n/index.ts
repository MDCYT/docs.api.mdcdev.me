import { en, type Dict } from './en';
import { es } from './es';

export function getDict(lang: 'en' | 'es'): Dict {
  return lang === 'es' ? es : en;
}
export type { Dict };
