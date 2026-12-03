import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Demo from '../src/docs/CreditDebitFieldDemo.svelte';
import { validCardNumber } from '../src/lib/components/forms/credit-debit';
afterEach(cleanup);
it('prefills public test cards for every supported vendor with an app-owned SVG logo', () => {
  const { getByLabelText } = render(Demo);
  for (const brand of ['Visa', 'Mastercard', 'American Express', 'Discover', 'JCB']) {
    const input = getByLabelText(`${brand} — test card`) as HTMLInputElement;
    expect(validCardNumber(input.value)).toBe(true);
    expect(input.closest('.credit-debit-control')?.querySelector('.brand svg')).not.toBeNull();
  }
});
