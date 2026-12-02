<script lang="ts">
  import { Stepper, Badge, Section, Stack, Select, Switch, type StepperStep } from '../lib';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import ExampleCard from './ExampleCard.svelte';
  import Table from '../lib/components/layout/Table.svelte';
  import TableHeaderRow from '../lib/components/layout/TableHeaderRow.svelte';
  import TableHeader from '../lib/components/layout/TableHeader.svelte';
  import TableBody from '../lib/components/layout/TableBody.svelte';
  import TableRow from '../lib/components/layout/TableRow.svelte';
  import TableCell from '../lib/components/layout/TableCell.svelte';
  let completed = $state('3');
  let responsive = $state(true);
  const shipment: StepperStep[] = [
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
  const steps = $derived(
    shipment.map((step, index): StepperStep => ({
      ...step,
      status:
        index < Number(completed)
          ? 'complete'
          : index === Number(completed) && index < 3
            ? 'current'
            : 'pending',
      description: index < Number(completed) ? step.description : 'Pending',
    })),
  );
  const code = $derived(
    `<scr${'ipt'} lang="ts">\nimport { Stepper, type StepperStep } from '@yan-ad/woopify';\n\nconst steps: StepperStep[] = ${JSON.stringify(steps, null, 2)};\n</scr${'ipt'}>\n\n<Stepper {steps} responsive={${responsive}} accessibilityLabel="Shipment progress" />`,
  );
  const properties = [
    [
      'steps',
      'StepperStep[]',
      'required',
      'Ordered milestones with stable id, label, status, optional description/icon.',
    ],
    [
      'steps[].status',
      "'complete' | 'current' | 'pending'",
      'required',
      'Explicit progress state; current receives aria-current="step".',
    ],
    [
      'steps[].icon',
      'IconSource',
      'status marker',
      'Optional app-registered name or icon component.',
    ],
    [
      'accessibilityLabel',
      'string',
      'Progress steps',
      'Accessible label for the ordered milestone list.',
    ],
    ['responsive', 'boolean', 'true', 'Use vertical milestones in containers narrower than 520px.'],
    ['id', 'string', '—', 'Optional root identifier.'],
  ];
</script>

<p>
  A compact milestone tracker for shipment, payment, or workflow progress. Completed markers and
  solid connectors follow the primary theme; striped connectors show the next unfinished transition.
</p>
<section id="docs-playground" tabindex="-1" aria-label="Stepper playground">
  <PlaygroundFrame
    {code}
    previewWidth="100%"
    onreset={() => {
      completed = '3';
      responsive = true;
    }}
  >
    <Stepper {steps} {responsive} accessibilityLabel="Shipment progress" />
    {#snippet properties()}
      <Select
        label="Completed steps"
        bind:value={completed}
        options={[0, 1, 2, 3, 4].map((value) => ({ value: String(value), label: String(value) }))}
      />
      <Switch label="Responsive vertical layout" bind:checked={responsive} />
    {/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1">
  <h2>Properties</h2>
  <Table accessibilityLabel="Stepper properties"
    ><TableHeaderRow
      ><TableHeader>Property</TableHeader><TableHeader>Type</TableHeader><TableHeader
        >Default</TableHeader
      ><TableHeader>Description</TableHeader></TableHeaderRow
    ><TableBody
      >{#each properties as property}<TableRow
          >{#each property as value}<TableCell>{value}</TableCell>{/each}</TableRow
        >{/each}</TableBody
    ></Table
  >
</section>
<section id="docs-examples" tabindex="-1">
  <h2>Examples</h2>
  <ExampleCard
    index={0}
    example={{
      title: 'Shipment milestones',
      description:
        'Compose Stepper with Section and Badge for a shipment summary. Supply dates as app-formatted strings.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={'<Section>\n  <Stack direction="inline"><Badge tone="purple" icon="delivery">On Delivery</Badge><Badge tone="green" icon="print">Printed</Badge></Stack>\n  <Stepper steps={shipment} accessibilityLabel="Shipment progress" />\n</Section>'}
  >
    {#snippet preview()}<div class="shipment-example">
        <Section
          ><Stack gap="base"
            ><Stack direction="inline" gap="small"
              ><Badge tone="purple" icon="delivery">On Delivery</Badge><Badge
                tone="green"
                icon="print">Printed</Badge
              ></Stack
            ><Stepper steps={shipment} accessibilityLabel="Shipment example" /></Stack
          ></Section
        >
      </div>{/snippet}
  </ExampleCard>
</section>
<p>
  Stepper is feedback, not navigation: milestones are not buttons. Status is conveyed through text
  and marker shapes as well as color. No automatic requests, date parsing, icons providers, or
  animations are required.
</p>

<style>
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
    margin-block: 24px 16px;
  }
  .shipment-example {
    inline-size: 100%;
  }
</style>
