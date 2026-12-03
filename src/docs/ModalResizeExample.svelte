<script lang="ts">
  import { Modal, Button, Select, TextField } from '../lib';
  import ExampleCard from './ExampleCard.svelte';
  let open = $state(false);
  let size = $state<'small-100' | 'small' | 'base' | 'large' | 'large-100'>('base');
  let note = $state('');
  const options = ['small-100', 'small', 'base', 'large', 'large-100'].map((value) => ({
    value,
    label: value,
  }));
  const source = `<scr${'ipt'} lang="ts">\n  import { Modal, Button, Select, TextField } from '@yan-ad/woopify';\n  let open = $state(false);\n  let size = $state<'small-100' | 'small' | 'base' | 'large' | 'large-100'>('base');\n  let note = $state('');\n  const options = ['small-100', 'small', 'base', 'large', 'large-100'].map(value => ({ value, label: value }));\n</scr${'ipt'}>\n\n<Button onclick={() => open = true}>Open resizable dialog</Button>\n<Modal heading="Resize this dialog" bind:open {size}>\n  <Select label="Dialog size" bind:value={size} {options} />\n  <TextField label="Your note" bind:value={note} />\n  {#snippet secondaryActions()}<Button onclick={() => size = 'small'}>Small</Button>{/snippet}\n  {#snippet primaryAction()}<Button variant="primary" onclick={() => size = 'large'}>Large</Button>{/snippet}\n</Modal>`;
</script>

<ExampleCard
  index={100}
  example={{
    title: 'Animate dialog size changes',
    description:
      'Change the size while the dialog stays open. Your note remains intact; reduced motion disables resizing animation.',
    nodes: [],
    warnings: [],
    source: '',
  }}
  sourceCode={source}
>
  {#snippet preview()}
    <Button onclick={() => (open = true)}>Open resizable dialog</Button>
    <Modal heading="Resize this dialog" bind:open {size}>
      <div class="resize-fields">
        <Select label="Dialog size" bind:value={size} {options} /><TextField
          label="Your note"
          bind:value={note}
        />
      </div>
      {#snippet secondaryActions()}<Button onclick={() => (size = 'small')}>Small</Button>{/snippet}
      {#snippet primaryAction()}<Button variant="primary" onclick={() => (size = 'large')}
          >Large</Button
        >{/snippet}
    </Modal>
  {/snippet}
</ExampleCard>

<style>
  .resize-fields {
    display: grid;
    gap: 16px;
  }
</style>
