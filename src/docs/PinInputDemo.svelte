<script lang="ts">
  import PinInput from '../lib/components/forms/PinInput.svelte';
  import ExampleCard from './ExampleCard.svelte';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import TextField from '../lib/components/forms/TextField.svelte';
  import NumberField from '../lib/components/forms/NumberField.svelte';
  import Select from '../lib/components/forms/Select.svelte';
  import Switch from '../lib/components/forms/Switch.svelte';
  import Table from '../lib/components/layout/Table.svelte';
  import TableHeaderRow from '../lib/components/layout/TableHeaderRow.svelte';
  import TableHeader from '../lib/components/layout/TableHeader.svelte';
  import TableBody from '../lib/components/layout/TableBody.svelte';
  import TableRow from '../lib/components/layout/TableRow.svelte';
  import TableCell from '../lib/components/layout/TableCell.svelte';
  let settings = $state({
    mode: 'otp' as 'otp' | 'pin',
    value: '',
    length: '6',
    groupSize: '3',
    gap: 'none' as 'none' | 'base',
    label: 'Verification code',
    name: 'code',
    details: 'Enter your verification code.',
    error: '',
    characterSet: 'numeric' as 'numeric' | 'alphanumeric',
    masked: false,
    disabled: false,
    readOnly: false,
    required: false,
  });
  let propertySearch = $state('');
  const properties = [
    ['mode', "'otp' | 'pin'", "'otp'", 'OTP autofill or masked PIN defaults.'],
    ['value', 'string (bindable)', "''", 'Current code; preserves leading zeros.'],
    ['defaultValue', 'string', "''", 'Initial value restored by form reset.'],
    ['length', 'number', '6', 'Required number of characters, from 1 to 32.'],
    ['gap', "'none' | 'base'", "'none'", 'Joined slots or 8px spacing between rounded slots.'],
    ['groupSize', 'number', '3', 'Slots per group; zero disables separators.'],
    ['masked', 'boolean', 'mode === pin', 'Show bullets instead of characters.'],
    [
      'characterSet',
      "'numeric' | 'alphanumeric'",
      "'numeric'",
      'Allowed characters and mobile keyboard.',
    ],
    ['autocomplete', 'string', 'one-time-code / off', 'Native browser autofill hint.'],
    ['label', 'string | Snippet', '—', 'Visible field label.'],
    ['details', 'string | Snippet', '—', 'Supporting instructions.'],
    ['error', 'string | Snippet', '—', 'Accessible error message.'],
    ['name', 'string', '—', 'Native form submission key.'],
    ['disabled', 'boolean', 'false', 'Disables editing and form submission.'],
    ['readOnly', 'boolean', 'false', 'Prevents editing but retains submission.'],
    ['required', 'boolean', 'false', 'Requires a complete code.'],
    ['id', 'string', 'generated', 'Input and label association.'],
    [
      'accessibilityLabel',
      'string',
      'mode-based',
      'Accessible name when no visible label is provided.',
    ],
    [
      'labelAccessibilityVisibility',
      "'visible' | 'exclusive'",
      "'visible'",
      'Visually show or hide the label.',
    ],
    ['oninput / onchange', '(event: Event) => void', '—', 'Native input/change notifications.'],
    [
      'oncomplete',
      '(value: string) => void',
      '—',
      'Called for a new complete code; does not submit.',
    ],
    ['onfocus / onblur', '(event: FocusEvent) => void', '—', 'Native focus notifications.'],
  ];
  const source = $derived(
    `<scr${'ipt'} lang="ts">\n  import { PinInput } from '@yan-ad/woopify';\n  let code = $state(${JSON.stringify(settings.value)});\n</scr${'ipt'}>\n\n<PinInput bind:value={code} ` +
      Object.entries(settings)
        .filter(([key]) => key !== 'value')
        .map(([key, value]) =>
          typeof value === 'boolean'
            ? `${key}={${value}}`
            : key === 'length' || key === 'groupSize'
              ? `${key}={${Number(value)}}`
              : `${key}={${JSON.stringify(value)}}`,
        )
        .join(' ') +
      ' />',
  );
  let otp = $state('');
  let pin = $state('');
  let completed = $state(false);
</script>

<p>
  One native input with segmented slots for verification codes and masked PINs. Supports paste,
  autofill, leading zeros, selection, and standard form submission.
</p>
<section id="docs-playground" tabindex="-1" aria-label="PinInput playground">
  <PlaygroundFrame
    code={source}
    onreset={() =>
      (settings = {
        mode: 'otp',
        value: '',
        length: '6',
        groupSize: '3',
        gap: 'none' as 'none' | 'base',
        label: 'Verification code',
        name: 'code',
        details: 'Enter your verification code.',
        error: '',
        characterSet: 'numeric',
        masked: false,
        disabled: false,
        readOnly: false,
        required: false,
      })}
  >
    <PinInput
      {...settings}
      length={Number(settings.length)}
      groupSize={Number(settings.groupSize)}
      bind:value={settings.value}
    />
    {#snippet properties()}
      <Select
        label="mode"
        value={settings.mode}
        options={[
          { value: 'otp', label: 'OTP' },
          { value: 'pin', label: 'PIN' },
        ]}
        onchange={(event) => {
          settings.mode = (event.target as HTMLSelectElement).value as 'otp' | 'pin';
          settings.masked = settings.mode === 'pin';
        }}
      />
      <TextField label="value" bind:value={settings.value} />
      <NumberField label="length" min={1} max={32} bind:value={settings.length} />
      <NumberField label="groupSize" min={0} max={32} bind:value={settings.groupSize} />
      <Select
        label="gap"
        value={settings.gap}
        options={[
          { value: 'none', label: 'None' },
          { value: 'base', label: 'Base' },
        ]}
        onchange={(event) =>
          (settings.gap = (event.target as HTMLSelectElement).value as 'none' | 'base')}
      />
      <Select
        label="characterSet"
        value={settings.characterSet}
        options={[
          { value: 'numeric', label: 'Numeric' },
          { value: 'alphanumeric', label: 'Alphanumeric' },
        ]}
        onchange={(event) =>
          (settings.characterSet = (event.target as HTMLSelectElement).value as
            'numeric' | 'alphanumeric')}
      />
      <TextField label="label" bind:value={settings.label} />
      <TextField label="name" bind:value={settings.name} />
      <TextField label="details" bind:value={settings.details} />
      <TextField label="error" bind:value={settings.error} />
      <Switch label="masked" bind:checked={settings.masked} />
      <Switch label="disabled" bind:checked={settings.disabled} />
      <Switch label="readOnly" bind:checked={settings.readOnly} />
      <Switch label="required" bind:checked={settings.required} />
    {/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1" aria-labelledby="pin-properties-heading">
  <h2 id="pin-properties-heading">Properties</h2>
  <TextField
    accessibilityLabel="Filter properties"
    placeholder="Filter properties…"
    bind:value={propertySearch}
  />
  <Table accessibilityLabel="PinInput properties">
    <TableHeaderRow
      ><TableHeader>Property</TableHeader><TableHeader>Type</TableHeader><TableHeader
        >Default</TableHeader
      ><TableHeader>Description</TableHeader></TableHeaderRow
    >
    <TableBody
      >{#each properties.filter((property) => property
          .join(' ')
          .toLowerCase()
          .includes(propertySearch.toLowerCase())) as property}<TableRow
          >{#each property as cell}<TableCell>{cell}</TableCell>{/each}</TableRow
        >{/each}</TableBody
    >
  </Table>
</section>
<section id="docs-examples" tabindex="-1" aria-labelledby="pin-examples-heading">
  <h2 id="pin-examples-heading">Examples</h2>
  <ExampleCard
    index={0}
    example={{
      title: 'One-time password',
      description: 'Six digits in two groups. Paste a complete code or use mobile autofill.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={`<scr${'ipt'} lang="ts">\n  import { PinInput } from '@yan-ad/woopify';\n  let code = $state('');\n</scr${'ipt'}>\n\n<PinInput label="Verification code" name="otp" bind:value={code} length={6} groupSize={3} />`}
  >
    {#snippet preview()}<PinInput
        label="Verification code"
        name="otp"
        bind:value={otp}
        details="Enter the six-digit verification code."
        oninput={() => (completed = false)}
        oncomplete={() => (completed = true)}
      />
      <p aria-live="polite">
        {completed ? 'Code complete — ready to verify.' : 'Waiting for a complete code.'}
      </p>{/snippet}
  </ExampleCard>
  <ExampleCard
    index={1}
    example={{
      title: 'Masked PIN',
      description: 'The same component masks PINs and disables OTP autofill by default.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={`<scr${'ipt'} lang="ts">\n  import { PinInput } from '@yan-ad/woopify';\n  let pin = $state('');\n</scr${'ipt'}>\n\n<PinInput mode="pin" label="Security PIN" name="pin" length={4} groupSize={0} bind:value={pin} />`}
  >
    {#snippet preview()}<PinInput
        mode="pin"
        label="Security PIN"
        name="pin"
        length={4}
        groupSize={0}
        bind:value={pin}
      />{/snippet}
  </ExampleCard>
  <p>
    Use characterSet="alphanumeric" for letter-and-digit codes. Verification, expiration, retry
    limits, and secure storage belong on your server; masking is only a display feature. oncomplete
    does not automatically submit or send a request.
  </p>
</section>

<style>
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
    margin-block: 24px 16px;
  }
</style>
