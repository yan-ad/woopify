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

<div class="drop-zone-field">
  <FieldShell
    {id}
    {label}
    {labelAccessibilityVisibility}
    {details}
    error={error || rejection}
    {required}
    {disabled}
  >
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
      ondragleave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) dragging = false;
      }}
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
      <span class="action">Add {multiple ? 'files' : 'file'}</span>
      <span class="hint"
        >{accept.startsWith('image/')
          ? 'Accepts image files'
          : accept
            ? `Accepts ${accept}`
            : 'Accepts all files'}</span
      >
      {#if dragging && !disabled}<span class="drag-overlay" aria-live="polite"
          >Drop files to upload</span
        >{/if}
    </div>
    {#if files.length}<ul>
        {#each files as file}<li>
            {file.name} <span>({Math.ceil(file.size / 1024)} KB)</span>
          </li>{/each}
      </ul>{/if}
  </FieldShell>
</div>

<style>
  @reference 'tailwindcss';
  .drop-zone-field :global(.field) {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-family:
      Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    color: #101010;
  }
  .zone {
    @apply relative flex flex-col items-center justify-center gap-2 text-center;
    box-sizing: border-box;
    padding: 32px;
    border: 1px dashed #b5b5b5;
    border-radius: 12px;
    background: #fff;
    color: #101010;
  }
  .zone:focus-within {
    outline: none;
  }
  .zone:hover:not(.disabled),
  .zone.dragging:not(.disabled) {
    border-color: #606060;
    background: #f7f7f7;
  }
  .drag-overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    border-radius: inherit;
    background: #f7f7f7;
    color: #101010;
    font-size: 13px;
    line-height: 20px;
    pointer-events: none;
  }
  .zone input[type='file']:focus {
    outline: none;
    box-shadow: none;
  }
  .zone input[type='file'] {
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    @apply absolute inset-0 w-full h-full opacity-0 cursor-pointer;
    z-index: 1;
  }
  .disabled {
    @apply opacity-50;
  }
  .disabled input {
    cursor: default;
  }
  .action {
    padding: 6px 12px;
    border-radius: 9999px;
    background: #ebebeb;
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    letter-spacing: -0.12px;
  }
  .hint {
    font-size: 13px;
    line-height: 20px;
    color: #4a4a4a;
  }
  ul {
    @apply list-none p-0 m-0 grid gap-1 text-sm;
  }
  li span {
    @apply text-zinc-500;
  }
</style>
