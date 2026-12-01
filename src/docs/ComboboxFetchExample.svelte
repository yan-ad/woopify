<script lang="ts">
  import { Combobox, type ComboboxOption } from '../lib';
  import ExampleCard from './ExampleCard.svelte';
  let selected = $state('');
  async function loadUsers(
    query: string,
    { signal }: { signal: AbortSignal },
  ): Promise<ComboboxOption[]> {
    const url = new URL('https://jsonplaceholder.typicode.com/users');
    if (query.trim()) url.searchParams.set('q', query.trim());
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`Could not load users (${response.status})`);
    const users: { id: number; name: string; email: string }[] = await response.json();
    return users.map((user) => ({ value: String(user.id), label: `${user.name} (${user.email})` }));
  }
  const source =
    `<script lang="ts">\n  import { Combobox, type ComboboxOption } from '@yan-ad/woopify';\n  let selected = $state('');\n\n  async function loadUsers(query: string, { signal }: { signal: AbortSignal }): Promise<ComboboxOption[]> {\n    const url = new URL('https://jsonplaceholder.typicode.com/users');\n    if (query.trim()) url.searchParams.set('q', query.trim());\n    const response = await fetch(url, { signal });\n    if (!response.ok) throw new Error(\`Could not load users (\${response.status})\`);\n    const users: { id: number; name: string; email: string }[] = await response.json();\n    return users.map(user => ({ value: String(user.id), label: \`\${user.name} (\${user.email})\` }));\n  }\n<` +
    `/script>\n\n<Combobox label="Assign to user" placeholder="Search JSONPlaceholder users"\n  loadOptions={loadUsers} debounce={300} bind:value={selected} />`;
</script>

<ExampleCard
  index={4}
  sourceCode={source}
  example={{
    title: 'Fetch options with AJAX',
    description:
      'Search JSONPlaceholder users over HTTP. Requests are debounced and aborted when superseded or closed. Requires an internet connection; network failures are displayed in the picker.',
    nodes: [],
    warnings: [],
    source: 'https://jsonplaceholder.typicode.com/',
  }}
>
  {#snippet preview()}<Combobox
      label="Assign to user"
      placeholder="Search JSONPlaceholder users"
      loadOptions={loadUsers}
      debounce={300}
      bind:value={selected}
    />{/snippet}
</ExampleCard>
