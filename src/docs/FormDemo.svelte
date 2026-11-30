<script lang="ts">
  import Checkbox from '../lib/components/forms/Checkbox.svelte';
  import ChoiceList from '../lib/components/forms/ChoiceList.svelte';
  import ColorField from '../lib/components/forms/ColorField.svelte';
  import ColorPicker from '../lib/components/forms/ColorPicker.svelte';
  import DateField from '../lib/components/forms/DateField.svelte';
  import DatePicker from '../lib/components/forms/DatePicker.svelte';
  import DropZone from '../lib/components/forms/DropZone.svelte';
  import EmailField from '../lib/components/forms/EmailField.svelte';
  import MoneyField from '../lib/components/forms/MoneyField.svelte';
  import NumberField from '../lib/components/forms/NumberField.svelte';
  import PasswordField from '../lib/components/forms/PasswordField.svelte';
  import SearchField from '../lib/components/forms/SearchField.svelte';
  import Select from '../lib/components/forms/Select.svelte';
  import Option from '../lib/components/forms/Option.svelte';
  import OptionGroup from '../lib/components/forms/OptionGroup.svelte';
  import Switch from '../lib/components/forms/Switch.svelte';
  import TextArea from '../lib/components/forms/TextArea.svelte';
  import TextField from '../lib/components/forms/TextField.svelte';
  import URLField from '../lib/components/forms/URLField.svelte';
  let { name }: { name: string } = $props();
  let text = $state(''),
    checked = $state(false),
    color = $state('#008060'),
    date = $state(''),
    selection = $state('draft'),
    choices = $state<string[]>(['standard']),
    files = $state<File[]>([]);
  const key = $derived(
    name
      .replace(/^s-/, '')
      .replace(/[^a-z]/gi, '')
      .toLowerCase(),
  );
</script>

<form onsubmit={(e) => e.preventDefault()}>
  {#if key === 'checkbox'}<Checkbox
      label="Send order updates"
      details="Customers receive an email when their order ships."
      bind:checked
    />
  {:else if key === 'switch'}<Switch
      label="Enable automatic fulfillment"
      details="Changes apply immediately."
      bind:checked
    />
  {:else if key === 'choicelist' || key === 'choice'}<ChoiceList
      label="Delivery method"
      bind:values={choices}
      options={[
        { value: 'standard', label: 'Standard delivery', details: 'Arrives in 3–5 business days' },
        { value: 'express', label: 'Express delivery', details: 'Arrives tomorrow' },
        { value: 'pickup', label: 'Store pickup' },
      ]}
    />
  {:else if key === 'colorpicker'}<ColorPicker label="Brand color" alpha bind:value={color} />
  {:else if key === 'colorfield'}<ColorField
      label="Button background color"
      bind:value={color}
      details="Choose a color or enter its hexadecimal code."
    />
  {:else if key === 'datefield'}<DateField label="Launch date" bind:value={date} />
  {:else if key === 'datepicker'}<DatePicker
      accessibilityLabel="Promotion dates"
      type="range"
      bind:value={date}
      details="Choose a start date, then an end date. Use arrow keys to navigate, Home/End for week boundaries, and Page Up/Down to change month."
    />
  {:else if key === 'dropzone'}<DropZone
      label="Product images"
      accept="image/*"
      multiple
      bind:files
    />
  {:else if key === 'emailfield'}<EmailField
      label="Contact email"
      autocomplete="email"
      placeholder="you@example.com"
      bind:value={text}
    />
  {:else if key === 'moneyfield'}<MoneyField
      label="Product price"
      currencyCode="USD"
      min={0}
      placeholder="0.00"
      bind:value={text}
    />
  {:else if key === 'numberfield'}<NumberField
      label="Inventory quantity"
      min={0}
      step={1}
      bind:value={text}
    />
  {:else if key === 'passwordfield'}<PasswordField
      label="Account password"
      autocomplete="new-password"
      details="Use at least 12 characters."
      minLength={12}
      bind:value={text}
    />
  {:else if key === 'searchfield'}<SearchField
      label="Search products"
      placeholder="Search by title or SKU"
      bind:value={text}
    />
  {:else if key === 'select' || key === 'option' || key === 'optiongroup'}<Select
      label="Product status"
      bind:value={selection}
      ><OptionGroup label="Availability"
        ><Option value="draft">Draft</Option><Option value="active">Active</Option><Option
          value="archived">Archived</Option
        ></OptionGroup
      ></Select
    >
  {:else if key === 'textarea'}<TextArea
      label="Product description"
      rows={4}
      placeholder="Tell customers what makes this product special."
      bind:value={text}
    />
  {:else if key === 'urlfield'}<URLField
      label="Store website"
      autocomplete="url"
      placeholder="https://example.com"
      bind:value={text}
    />
  {:else}<TextField
      label="Product title"
      placeholder="Everyday tote"
      details="A clear title helps customers find your product."
      bind:value={text}
    />{/if}
  <output aria-live="polite"
    >{#if key === 'checkbox' || key === 'switch'}{checked
        ? 'Enabled'
        : 'Disabled'}{:else if key.includes('color')}{color}{:else if key.includes('date')}{date ||
        'No dates selected'}{:else if key === 'choicelist' || key === 'choice'}{choices.join(
        ', ',
      )}{:else if key === 'dropzone'}{files.length} file(s) selected{:else if ['select', 'option', 'optiongroup'].includes(key)}{selection}{:else if key === 'passwordfield'}{text.length}
      characters{:else}{text || 'Your input will appear here'}{/if}</output
  >
  <button type="reset">Reset demo</button>
</form>

<style>
  @reference 'tailwindcss';
  form {
    @apply grid gap-5 max-w-lg;
  }
  output {
    @apply text-xs text-zinc-500 break-words;
  }
  button {
    @apply justify-self-start rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-xs cursor-pointer hover:bg-zinc-50;
  }
  button:focus-visible {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
</style>
