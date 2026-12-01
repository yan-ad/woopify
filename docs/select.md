# Select

Select uses a custom popover instead of the browser option menu. Single selection keeps `bind:value`; multiple selection uses `multiple` and `bind:values`.

```svelte
<script lang="ts">
  import { Select } from '@yan-ad/woopify';
  let service = $state('standard');
  let services = $state(['standard']);
  const options = [
    { value: 'standard', label: 'Standard delivery' },
    { value: 'express', label: 'Express delivery' },
    { value: 'pickup', label: 'Store pickup', disabled: true },
  ];
</script>

<Select label="Service" {options} bind:value={service} />
<Select label="Services" name="services" {options} multiple bind:values={services} />
```

Multiple options render Woopify checkboxes on the left. Clicking a checkbox does not close the popup; Escape closes and restores trigger focus. Single options support arrows and Enter while focus stays on the combobox trigger. Disabled options cannot be selected. `readOnly`, `disabled`, `error`, `details`, `required`, optional `icon` and `placeholder` are supported. Options accept `group` labels. Defaults use `defaultValue` or `defaultValues`; native form reset restores initial selections.

A hidden select preserves standard form serialization (including repeated names for multiple values) and the existing change/input event target. It never opens a native picker. An `options` array is preferred; legacy `<Option>` children are read when the component mounts. Changing legacy children after mount is not supported; use the reactive `options` prop. Multi-select uses a dialog of actual checkboxes rather than nesting interactive controls inside ARIA listbox options.
