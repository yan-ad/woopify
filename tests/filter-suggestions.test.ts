import { expect, it } from 'vitest';
import {
  parseFilterDates,
  filterSuggestions,
} from '../src/lib/components/layout/filter-suggestions';
it.each([
  '2025-01-31',
  '2025/01/31',
  '2025 01 31',
  '31.01.2025',
  '31 January 2025',
  'Jan 31, 2025',
])('parses explicit date %s', (text) => {
  expect(parseFilterDates(text)).toEqual(['2025-01-31']);
});
it('normalizes ranges with flexible separators and rejects invalid dates', () => {
  expect(parseFilterDates('31/01/2025 to 01/01/2025')).toEqual(['2025-01-01', '2025-01-31']);
  expect(parseFilterDates('2025-01-01 2025-01-31')).toEqual(['2025-01-01', '2025-01-31']);
  expect(parseFilterDates('02/29/2024', 'MDY')).toEqual(['2024-02-29']);
  for (const text of [
    '31/02/2025',
    '2025-02-29',
    '1234',
    '2025-01-01 nonsense',
    '01/01/2025 02/02/2025 03/03/2025',
  ])
    expect(parseFilterDates(text)).toEqual([]);
});
it('suggests matching option labels/keywords and date field values', () => {
  expect(
    filterSuggestions(
      [
        {
          key: 'courier',
          label: 'Courier',
          type: 'options',
          options: [
            { value: 'jne', label: 'JNE Express', keywords: ['Indonesia'] },
            { value: 'jt', label: 'J&T Express' },
          ],
        },
      ],
      'JNE',
    )[0],
  ).toMatchObject({ key: 'courier', list: ['jne'], kind: 'option' });
  expect(
    filterSuggestions([{ key: 'period', label: 'Period', type: 'dateRange' }], '2025/01/31')[0]
      .list,
  ).toEqual(['2025-01-31', '2025-01-31']);
  expect(
    filterSuggestions([{ key: 'date', label: 'Date', type: 'date' }], '2025-01-01 to 2025-01-31'),
  ).toEqual([]);
  expect(
    filterSuggestions(
      [{ key: 'period', label: 'Period', type: 'dateRange', allow: '2026' }],
      '2025/01/31',
    ),
  ).toEqual([]);
});
it('matches omitted letters conservatively and ranks literal matches first', () => {
  const fields = [
    {
      key: 'status',
      label: 'Status',
      type: 'options' as const,
      options: [
        { value: 'delivered', label: 'Delivered' },
        { value: 'literal', label: 'dlvred' },
        { value: 'pending', label: 'Pending' },
      ],
    },
  ];
  expect(filterSuggestions(fields, 'dlvred').map((item) => item.list[0])).toEqual([
    'literal',
    'delivered',
  ]);
  expect(filterSuggestions(fields, 'dlv').map((item) => item.list[0])).toEqual(['literal']);
  expect(filterSuggestions(fields, 'zzzzzz')).toEqual([]);
});
