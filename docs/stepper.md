# Stepper

Feedback → Stepper (`/stepper`) provides a playground, properties, and a shipment example.

```svelte
<script lang="ts">
  import { Stepper, type StepperStep } from '@yan-ad/woopify';
  const steps: StepperStep[] = [
    { id: 'created', label: 'Created', description: '29 November 2026, 09:45', status: 'complete' },
    {
      id: 'requested',
      label: 'Shipment Request',
      description: '30 November 2026, 10:00',
      status: 'complete',
    },
    {
      id: 'shipping',
      label: 'Shipping',
      description: '30 November 2026, 15:36',
      status: 'complete',
    },
    { id: 'delivered', label: 'Delivered', description: 'Pending', status: 'pending' },
  ];
</script>

<Stepper {steps} accessibilityLabel="Shipment progress" />
```

Steps accept stable `id`, `label`, `status` (`complete`, `current`, `pending`), optional `description` and optional application-supplied `icon` name/component. Dates are strings formatted by your application. The ordered list communicates each state through accessible text; a current step uses `aria-current="step"`. This is feedback, not clickable navigation.

Completed connectors are solid; only the connector leading into the first unfinished milestone has continuously animated stripes. Later pending connectors stay plain. If the first milestone is current, its outgoing connector animates instead. Remaining connectors are neutral. Colors inherit the primary theme and its contrast-adjusted foreground. The stripes stay static when reduced motion is requested. Optional icons use the application's registry; the default checkmark is built into the component.

`responsive` defaults to true and switches to vertical milestones below a 520px container width. Set false to retain horizontal layout. Compose with Section, Stack and Badge for surrounding status/payment metadata. No arbitrary class/style props, runtime dependency, font, or icon-provider assets are added.
