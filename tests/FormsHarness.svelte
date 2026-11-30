<script lang="ts">
  import TextField from '../src/lib/components/forms/TextField.svelte';
  import Checkbox from '../src/lib/components/forms/Checkbox.svelte';
  import Switch from '../src/lib/components/forms/Switch.svelte';
  import Select from '../src/lib/components/forms/Select.svelte';
  import DatePicker from '../src/lib/components/forms/DatePicker.svelte';
  import DropZone from '../src/lib/components/forms/DropZone.svelte';
  let text = $state('Original');
  let checked = $state(false);
  let enabled = $state(true);
  let choice = $state('first');
  let date = $state('');
  let files = $state<File[]>([]);
  let upload = $state('');
  let rejected = $state('');
</script>

<form>
  <TextField label="Product title" name="title" bind:value={text} icon="search" />
  <span data-testid="text-value">{text}</span>
  <Checkbox label="Publish product" bind:checked />
  <span data-testid="checked-value">{String(checked)}</span>
  <Switch label="Enable notifications" bind:checked={enabled} />
  <span data-testid="switch-value">{String(enabled)}</span>
  <Select
    label="Category"
    icon="search"
    options={[
      { value: 'first', label: 'First' },
      { value: 'second', label: 'Second' },
    ]}
    bind:value={choice}
  />
  <span data-testid="choice-value">{choice}</span>
  <DatePicker
    accessibilityLabel="Launch date"
    name="launch"
    defaultView="2026-11"
    disallow="2026-11-15"
    bind:value={date}
  />
  <span data-testid="date-value">{date}</span>
  <DropZone
    label="Product images"
    accept="image/*"
    name="images"
    bind:files
    bind:value={upload}
    ondroprejected={(event) => (rejected = event.detail.files.map((file) => file.name).join(', '))}
  />
  <span data-testid="upload-value">{upload}</span>
  <span data-testid="file-count">{files.length}</span>
  <span data-testid="rejected-value">{rejected}</span>
  <button type="reset">Reset</button>
</form>
