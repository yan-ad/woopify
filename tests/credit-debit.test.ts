import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import CreditDebitField from '../src/lib/components/forms/CreditDebitField.svelte';
import {
  detectCardBrand,
  formatCardValue,
  validCardNumber,
  validExpiration,
} from '../src/lib/components/forms/credit-debit';
afterEach(cleanup);
it('detects supported card prefixes including both Mastercard ranges', () => {
  expect(detectCardBrand('4111')).toBe('visa');
  for (const prefix of ['51', '55', '2221', '2720'])
    expect(detectCardBrand(prefix)).toBe('mastercard');
  for (const prefix of ['2220', '2721', '56']) expect(detectCardBrand(prefix)).toBe('unknown');
});
it('checks supported lengths and Luhn without server access', () => {
  expect(validCardNumber('4111111111111111')).toBe(true);
  expect(validCardNumber('5555555555554444')).toBe(true);
  expect(validCardNumber('4111111111111112')).toBe(false);
  expect(validCardNumber('0000000000000000')).toBe(false);
});
it('formats number/date values and checks expiration through the end of the month', () => {
  expect(formatCardValue('4111111111111111', 'card-number')).toBe('4111 1111 1111 1111');
  expect(formatCardValue('1230', 'expiration')).toBe('12 / 30');
  const now = new Date(2026, 11, 3);
  expect(validExpiration('1226', now)).toBe(true);
  expect(validExpiration('1126', now)).toBe(false);
  expect(validExpiration('1327', now)).toBe(false);
});
it('formats typed cards, shows local brand detection and delays visible errors until blur', async () => {
  const onbrandchange = vi.fn();
  const { getByLabelText, getByText, queryByText } = render(CreditDebitField, { onbrandchange });
  const input = getByLabelText('Card number') as HTMLInputElement;
  await fireEvent.input(input, { target: { value: '4111111111111111' } });
  expect(input).toHaveValue('4111 1111 1111 1111');
  expect(getByText('VISA')).toBeInTheDocument();
  expect(onbrandchange).toHaveBeenCalledWith('visa');
  expect(input.checkValidity()).toBe(true);
  await fireEvent.input(input, { target: { value: '4111111111111112' } });
  expect(
    queryByText('Enter a valid Visa, Mastercard, American Express, Discover or JCB number.'),
  ).toBeNull();
  await fireEvent.blur(input);
  expect(
    getByText('Enter a valid Visa, Mastercard, American Express, Discover or JCB number.'),
  ).toBeInTheDocument();
  expect(input.checkValidity()).toBe(false);
});
it('supports expiration and masked Visa/Mastercard security codes', async () => {
  const date = render(CreditDebitField, { mode: 'expiration' });
  await fireEvent.input(date.getByLabelText('Expiration date'), { target: { value: '1239' } });
  expect(date.getByLabelText('Expiration date')).toHaveValue('12 / 39');
  date.unmount();
  const cvc = render(CreditDebitField, { mode: 'security-code' });
  const input = cvc.getByLabelText('Security code') as HTMLInputElement;
  expect(input).toHaveAttribute('type', 'password');
  expect(input).toHaveAttribute('autocomplete', 'cc-csc');
  await fireEvent.input(input, { target: { value: '0123' } });
  expect(input).toHaveValue('012');
  expect(input.checkValidity()).toBe(true);
});
it('submits raw digits and resets without storing formatted values', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const { getByLabelText, unmount } = render(CreditDebitField, {
    target: form,
    props: { name: 'card', defaultValue: '4111111111111111' },
  });
  const input = getByLabelText('Card number');
  expect(input).toHaveValue('4111 1111 1111 1111');
  expect(new FormData(form).get('card')).toBe('4111111111111111');
  await fireEvent.input(input, { target: { value: '5555555555554444' } });
  form.reset();
  const { waitFor } = await import('@testing-library/svelte');
  await waitFor(() => expect(input).toHaveValue('4111 1111 1111 1111'));
  await unmount();
  form.remove();
});
it('deletes a digit rather than getting stuck on formatting separators', async () => {
  const { getByLabelText } = render(CreditDebitField, { mode: 'expiration', value: '1239' });
  const input = getByLabelText('Expiration date') as HTMLInputElement;
  input.setSelectionRange(5, 5);
  await fireEvent.keyDown(input, { key: 'Backspace' });
  expect(input).toHaveValue('13 / 9');
});

it('detects, formats and validates Amex and supports its four-digit security code', async () => {
  expect(detectCardBrand('3782')).toBe('amex');
  expect(validCardNumber('378282246310005')).toBe(true);
  expect(formatCardValue('378282246310005', 'card-number')).toBe('3782 822463 10005');
  const { getByLabelText } = render(CreditDebitField, {
    mode: 'security-code',
    securityCodeLength: 4,
  });
  const input = getByLabelText('Security code') as HTMLInputElement;
  await fireEvent.input(input, { target: { value: '0123' } });
  expect(input.checkValidity()).toBe(true);
});

it('detects Discover ranges, validates its numbers and renders the brand', async () => {
  for (const prefix of ['6011', '65', '644', '649', '622126', '622925'])
    expect(detectCardBrand(prefix)).toBe('discover');
  for (const prefix of ['6010', '643']) expect(detectCardBrand(prefix)).toBe('unknown');
  for (const prefix of ['622125', '622926']) expect(detectCardBrand(prefix)).toBe('unknown');
  expect(validCardNumber('6011111111111117')).toBe(true);
  expect(validCardNumber('6011111111111118')).toBe(false);
  expect(formatCardValue('6011111111111117', 'card-number')).toBe('6011 1111 1111 1117');
  const onbrandchange = vi.fn();
  const { getByLabelText, getByText } = render(CreditDebitField, { onbrandchange });
  await fireEvent.input(getByLabelText('Card number'), { target: { value: '6011111111111117' } });
  expect(getByText('Discover')).toBeInTheDocument();
  expect(onbrandchange).toHaveBeenCalledWith('discover');
});

it('detects JCB ranges, checks Luhn and displays its fallback brand', async () => {
  for (const prefix of ['3528', '3589', '2131', '1800'])
    expect(detectCardBrand(prefix)).toBe('jcb');
  for (const prefix of ['3527', '3590']) expect(detectCardBrand(prefix)).toBe('unknown');
  expect(validCardNumber('3530111333300000')).toBe(true);
  expect(validCardNumber('3530111333300001')).toBe(false);
  const { getByLabelText, getByText } = render(CreditDebitField, {
    defaultValue: '3530111333300000',
  });
  expect(getByLabelText('Card number')).toHaveValue('3530 1113 3330 0000');
  expect(getByText('JCB')).toBeInTheDocument();
});
