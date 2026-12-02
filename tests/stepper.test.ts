import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Stepper from '../src/lib/components/feedback/Stepper.svelte';
import StepperDemo from '../src/docs/StepperDemo.svelte';
import type { StepperStep } from '../src/lib/components/feedback/Stepper.svelte';
afterEach(cleanup);
const steps: StepperStep[] = [
  { id: 'created', label: 'Created', description: '29 November 2026', status: 'complete' },
  { id: 'shipping', label: 'Shipping', status: 'current' },
  { id: 'delivered', label: 'Delivered', description: 'Pending', status: 'pending' },
];
it('renders ordered milestones with explicit accessible states', () => {
  const { getByRole, container } = render(Stepper, {
    steps,
    accessibilityLabel: 'Shipment progress',
  });
  expect(getByRole('list', { name: 'Shipment progress' })).toBeInTheDocument();
  expect(container.querySelectorAll('li')).toHaveLength(3);
  expect(container.querySelector('[aria-current="step"]')).toHaveTextContent('Shipping');
  expect(container.querySelector('[data-status="complete"]')).toHaveTextContent('Completed');
  expect(container.querySelectorAll('.connector')).toHaveLength(2);
  expect(container.querySelectorAll('.connector.progressing')).toHaveLength(1);
  expect(container.querySelectorAll('button')).toHaveLength(0);
});
it('uses solid connectors between completed milestones and supports custom icons', async () => {
  const { container, rerender } = render(Stepper, {
    steps: steps.map((step) => ({ ...step, status: 'complete' as const, icon: 'check' })),
  });
  expect(container.querySelectorAll('.connector.complete')).toHaveLength(2);
  expect(container.querySelectorAll('.marker svg')).toHaveLength(3);
  await rerender({ steps: [], responsive: false });
  expect(container.querySelectorAll('li')).toHaveLength(0);
  expect(container.querySelector('.stepper')).not.toHaveClass('responsive');
});
it('provides playground, properties and shipment example documentation', () => {
  const { container, getByRole } = render(StepperDemo);
  for (const id of ['docs-playground', 'docs-properties', 'docs-examples'])
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  expect(getByRole('heading', { name: 'Shipment milestones' })).toBeInTheDocument();
  expect(container.querySelector('code')).toHaveTextContent(
    "import { Stepper, type StepperStep } from '@yan-ad/woopify'",
  );
});

it('animates only the first unfinished transition and leaves later pending connectors plain', () => {
  const { container } = render(Stepper, {
    steps: [...steps, { id: 'received', label: 'Received', status: 'pending' }],
  });
  const connectors = container.querySelectorAll('.connector');
  expect(connectors[0]).toHaveClass('progressing');
  expect(connectors[1]).not.toHaveClass('progressing', 'complete');
  expect(connectors[2]).not.toHaveClass('progressing', 'complete');
  expect(container.querySelectorAll('.connector.progressing')).toHaveLength(1);
});
