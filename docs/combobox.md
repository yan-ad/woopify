# Combobox translations

Every user-facing string can be supplied by the application, including accessible popup names and browser validation text. Options use developer-provided labels. Props update reactively, so they can come from your i18n library.

```svelte
<script lang="ts">
  import { Combobox } from '@yan-ad/woopify';
  let user = $state('');
</script>

<Combobox
  label="Pengguna"
  placeholder="Cari pengguna"
  details="Pilih pengguna yang ditugaskan."
  emptyMessage="Tidak ada hasil"
  loadingMessage="Memuat pilihan…"
  loadErrorMessage={() => 'Gagal memuat pilihan. Silakan coba lagi.'}
  requiredMessage="Silakan pilih pengguna."
  optionsAccessibilityLabel="Pilihan pengguna"
  required
  options={[{ value: '1', label: 'Pengguna pertama' }]}
  bind:value={user}
/>
```

`loadErrorMessage` accepts either a string or `(error: unknown) => string`. Its default preserves an Error's message; use a custom formatter for translated, safe user-facing errors. `label`, `accessibilityLabel`, `details`, `error`, `placeholder`, `emptyMessage`, `loadingMessage`, `requiredMessage`, and `optionsAccessibilityLabel` are all configurable. No translation library is required.
