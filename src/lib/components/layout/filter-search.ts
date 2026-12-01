const normalize = (text: string) =>
  text
    .toLocaleLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
/** Lower is better; short queries remain literal to avoid overly broad fuzzy results. */
export function filterSearchScore(text: string, raw: string): number {
  const value = normalize(text),
    query = normalize(raw);
  if (!query || value === query) return 0;
  if (value.startsWith(query)) return 1;
  if (value.includes(query)) return 2;
  if (query.length < 4 || query.length > 64) return Infinity;
  let best = Infinity;
  for (const word of [value, ...value.split(/[^\p{L}\p{N}]+/u)]) {
    if (!word || word[0] !== query[0] || Math.abs(word.length - query.length) > 3) continue;
    let position = 0;
    for (const character of word) if (character === query[position]) position++;
    if (position === query.length && query.length / word.length >= 0.65)
      best = Math.min(best, 3 + (word.length - query.length) / word.length);
    const limit = query.length >= 7 ? 2 : 1;
    if (Math.abs(word.length - query.length) > limit) continue;
    let previous = Array.from({ length: word.length + 1 }, (_, i) => i);
    for (let i = 1; i <= query.length; i++) {
      const row = [i];
      for (let j = 1; j <= word.length; j++)
        row[j] = Math.min(
          row[j - 1] + 1,
          previous[j] + 1,
          previous[j - 1] + Number(query[i - 1] !== word[j - 1]),
        );
      previous = row;
    }
    if (previous[word.length] <= limit) best = Math.min(best, 4 + previous[word.length]);
  }
  return best;
}
