import { filterSearchScore } from './filter-search';
import type { FilterField } from './filter-bar-types';
import { dateAllowed } from '../forms/props';
export type FilterDateOrder = 'DMY' | 'MDY';
export function validFilterDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  return (
    year > 0 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}
const months = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
/** Explicit dates only: ISO/year-first, locale-ordered numeric, or English month names. */
export function parseFilterDates(raw: string, order: FilterDateOrder = 'DMY'): string[] {
  const tokens = raw.toLowerCase().match(/\d{4}|\d{1,2}(?:st|nd|rd|th)?|[a-z]+/g) ?? [];
  const dates: string[] = [];
  const month = (s: string) => months.findIndex((m) => m === s || m.slice(0, 3) === s) + 1;
  const number = (s: string) => Number(s.replace(/(?:st|nd|rd|th)$/, ''));
  let consumed = 0;
  for (let i = 0; i < tokens.length;) {
    if (['to', 'until', 'through', 'and'].includes(tokens[i])) {
      i++;
      continue;
    }
    const [a, b, c] = tokens.slice(i, i + 3);
    if (!a || !b || !c) return [];
    let year: number, m: number, day: number;
    if (/^\d{4}$/.test(a)) {
      year = +a;
      m = month(b) || number(b);
      day = number(c);
    } else if (/^\d{4}$/.test(c)) {
      year = +c;
      if (month(a)) {
        m = month(a);
        day = number(b);
      } else if (month(b)) {
        m = month(b);
        day = number(a);
      } else {
        m = number(order === 'DMY' ? b : a);
        day = number(order === 'DMY' ? a : b);
      }
    } else return [];
    const iso = `${String(year).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (!validFilterDate(iso)) return [];
    dates.push(iso);
    consumed += 3;
    i += 3;
    if (dates.length > 2) return [];
  }
  return consumed && dates.length ? dates.sort() : [];
}
export interface FilterSuggestion {
  key: string;
  label: string;
  search: boolean;
  list: string[];
  kind: 'field' | 'option' | 'date' | 'search';
}
export function filterSuggestions(fields: FilterField[], raw: string): FilterSuggestion[] {
  const query = raw.trim().toLocaleLowerCase();
  if (!query) return [];
  return fields
    .flatMap<FilterSuggestion>((field) => {
      if (field.type === 'options')
        return field.options
          .map((option) => ({
            option,
            score: Math.min(
              ...[option.label, option.value, ...(option.keywords ?? [])].map((text) =>
                filterSearchScore(text, query),
              ),
            ),
          }))
          .filter((item) => Number.isFinite(item.score))
          .sort((a, b) => a.score - b.score)
          .map((item) => item.option)
          .map((o) => ({
            key: field.key,
            label: `${field.label}: ${o.label}`,
            search: true,
            list: [o.value],
            kind: 'option' as const,
          }));
      if (field.type !== 'dateRange' && field.type !== 'date') return [];
      const dates = field.parseDates
        ? field.parseDates(raw)
        : parseFilterDates(raw, field.dateOrder);
      if (
        !dates ||
        !dates.length ||
        dates.length > 2 ||
        dates.some((d) => !validFilterDate(d) || !dateAllowed(d, field.allow))
      )
        return [];
      if (field.type === 'date' && dates.length !== 1) return [];
      const list =
        field.type === 'dateRange' && dates.length === 1 ? [dates[0], dates[0]] : [...dates].sort();
      return [
        {
          key: field.key,
          label: `${field.label}: ${list[0] === list[1] ? list[0] : list.join(' – ')}`,
          search: true,
          list,
          kind: 'date' as const,
        },
      ];
    })
    .slice(0, 8);
}
