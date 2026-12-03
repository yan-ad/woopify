export type CardBrand = 'visa' | 'mastercard' | 'unknown';
export type CreditDebitMode = 'card-number' | 'expiration' | 'security-code';
export const cardDigits = (value: string) => value.replace(/\D/g, '');
export function detectCardBrand(value: string): CardBrand {
  const digits = cardDigits(value);
  if (digits.startsWith('4')) return 'visa';
  const prefix = Number(digits.slice(0, 2));
  const range = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && prefix >= 51 && prefix <= 55) ||
    (digits.length >= 4 && range >= 2221 && range <= 2720)
  )
    return 'mastercard';
  return 'unknown';
}
export function formatCardValue(value: string, mode: CreditDebitMode): string {
  const digits = cardDigits(value).slice(0, mode === 'card-number' ? 19 : 4);
  return mode === 'card-number'
    ? digits.replace(/(.{4})(?=.)/g, '$1 ')
    : mode === 'expiration' && digits.length > 2
      ? `${digits.slice(0, 2)} / ${digits.slice(2)}`
      : digits;
}
export function validCardNumber(value: string): boolean {
  const digits = cardDigits(value),
    brand = detectCardBrand(digits);
  if (
    brand === 'unknown' ||
    !(brand === 'visa' ? [13, 16, 18, 19].includes(digits.length) : digits.length === 16)
  )
    return false;
  let sum = 0;
  for (
    let index = digits.length - 1, alternate = false;
    index >= 0;
    index--, alternate = !alternate
  ) {
    let digit = Number(digits[index]);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}
export function validExpiration(value: string, now = new Date()): boolean {
  const digits = cardDigits(value);
  if (digits.length !== 4) return false;
  const month = Number(digits.slice(0, 2)),
    year = 2000 + Number(digits.slice(2));
  return (
    month >= 1 &&
    month <= 12 &&
    (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1))
  );
}
