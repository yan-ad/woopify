<script lang="ts">
  import FieldShell from './FieldShell.svelte';
  import { resetControl, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label = 'Upload files',
    labelAccessibilityVisibility,
    accessibilityLabel,
    details,
    error,
    disabled = false,
    required = false,
    name,
    accept = '',
    multiple = false,
    files = $bindable([]),
    value = $bindable(''),
    onchange,
    oninput,
    ondroprejected,
    onfiles,
  }: BaseProps & {
    accept?: string;
    multiple?: boolean;
    files?: File[];
    value?: string;
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
    ondroprejected?: (e: CustomEvent<{ files: File[] }>) => void;
    onfiles?: (files: File[]) => void;
  } = $props();
  let input: HTMLInputElement;
  let dragging = $state(false);
  let rejection = $state('');
  function allowed(file: File) {
    return (
      !accept ||
      accept
        .toLowerCase()
        .split(',')
        .some((p) => {
          const s = p.trim();
          return s.startsWith('.')
            ? file.name.toLowerCase().endsWith(s)
            : s.endsWith('/*')
              ? file.type.startsWith(s.slice(0, -1))
              : file.type === s;
        })
    );
  }
  function receive(incoming: File[], event: Event) {
    if (disabled) return;
    const rejected = incoming.filter((f) => !allowed(f));
    let valid = incoming.filter(allowed);
    if (!multiple && valid.length > 1) {
      rejected.push(...valid.slice(1));
      valid = valid.slice(0, 1);
    }
    rejection = rejected.length ? `${rejected.length} file(s) were not accepted.` : '';
    if (rejected.length)
      ondroprejected?.(new CustomEvent('droprejected', { detail: { files: rejected } }));
    files = valid;
    value = valid.map((f) => f.name).join(', ');
    const transfer = new DataTransfer();
    for (const f of valid) transfer.items.add(f);
    input.files = transfer.files;
    onfiles?.(files);
    oninput?.(event);
    onchange?.(event);
  }
  $effect(() => {
    if (value === '' && files.length) {
      files = [];
      if (input) input.value = '';
    }
  });
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} error={error || rejection}>
  <div
    class="zone"
    class:dragging
    class:disabled
    role="group"
    aria-label={accessibilityLabel || 'File upload'}
    use:resetControl={() => {
      files = [];
      value = '';
      rejection = '';
      input.value = '';
    }}
    ondragover={(e) => {
      e.preventDefault();
      if (!disabled) dragging = true;
    }}
    ondragleave={() => (dragging = false)}
    ondrop={(e) => {
      e.preventDefault();
      dragging = false;
      receive(Array.from(e.dataTransfer?.files || []), e);
    }}
  >
    <input
      bind:this={input}
      {id}
      type="file"
      {name}
      {accept}
      {multiple}
      {disabled}
      {required}
      aria-label={accessibilityLabel}
      aria-describedby={[details ? `${id}-details` : '', error || rejection ? `${id}-error` : '']
        .filter(Boolean)
        .join(' ') || undefined}
      aria-invalid={error || rejection ? 'true' : undefined}
      onchange={(e) => receive(Array.from(e.currentTarget.files || []), e)}
    />
    <span class="upload" aria-hidden="true">↑</span><span class="action"
      >Add {multiple ? 'files' : 'file'}</span
    ><span class="hint"
      >or drop {multiple ? 'files' : 'a file'} here{accept ? ` (${accept})` : ''}</span
    >
  </div>
  {#if files.length}<ul>
      {#each files as file}<li>
          {file.name} <span>({Math.ceil(file.size / 1024)} KB)</span>
        </li>{/each}
    </ul>{/if}
</FieldShell>

<style>
  @reference 'tailwindcss';
  .zone {
    @apply relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-6 min-h-40 text-center;
  }
  .zone:focus-within {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  .zone:hover,
  .dragging {
    @apply border-zinc-700 bg-zinc-100;
  }
  input {
    @apply absolute inset-0 w-full h-full opacity-0 cursor-pointer;
  }
  .disabled {
    @apply opacity-50;
  }
  .upload {
    @apply text-2xl text-zinc-500;
  }
  .action {
    @apply rounded-lg bg-white border border-zinc-300 px-3 py-1.5 text-sm font-medium shadow-xs;
  }
  .hint {
    @apply text-xs text-zinc-500;
  }
  ul {
    @apply list-none p-0 m-0 grid gap-1 text-sm;
  }
  li span {
    @apply text-zinc-500;
  }
</style>
