import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/svelte';
import PinInputDemo from '../src/docs/PinInputDemo.svelte';
afterEach(cleanup);
it('includes playground, properties and examples sections with synchronized controls', async () => {
  const { container, getByRole } = render(PinInputDemo);
  const playground = container.querySelector('#docs-playground')!;
  expect(container.querySelector('#docs-properties')).not.toBeNull();
  expect(container.querySelector('#docs-examples')).not.toBeNull();
  const editor = within(playground.querySelector('aside')!);
  await fireEvent.input(editor.getByLabelText('label'), { target: { value: 'Delivery code' } });
  expect(within(playground as HTMLElement).getByLabelText('Delivery code')).toBeInTheDocument();
  expect(playground.querySelector('.code-panel')).toHaveTextContent('Delivery code');
  await fireEvent.click(editor.getByLabelText('masked'));
  expect(within(playground as HTMLElement).getByLabelText('Delivery code')).toHaveAttribute(
    'type',
    'password',
  );
  await fireEvent.click(editor.getByRole('button', { name: 'Reset' }));
  expect(within(playground as HTMLElement).getByLabelText('Verification code')).toHaveAttribute(
    'type',
    'text',
  );
  await fireEvent.input(getByRole('textbox', { name: 'Filter properties' }), {
    target: { value: 'oncomplete' },
  });
  expect(
    within(getByRole('table', { name: 'PinInput properties' })).getByText('oncomplete'),
  ).toBeInTheDocument();
  expect(
    within(getByRole('table', { name: 'PinInput properties' })).queryByText('groupSize'),
  ).toBeNull();
});
