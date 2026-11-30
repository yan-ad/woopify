<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { primaryTheme } from '../lib/theme';
  import Button from '../lib/components/actions/Button.svelte';
  import ColorField from '../lib/components/forms/ColorField.svelte';
  import Switch from '../lib/components/forms/Switch.svelte';
  import Checkbox from '../lib/components/forms/Checkbox.svelte';
  import ChoiceList from '../lib/components/forms/ChoiceList.svelte';
  import Choice from '../lib/components/forms/Choice.svelte';

  const defaultPrimary = '#101010';
  const tokens = [
    '--woopify-primary',
    '--woopify-primary-foreground',
    '--woopify-primary-hover',
    '--woopify-primary-pressed',
  ] as const;
  let primary = $state(defaultPrimary);
  let mounted = $state(false);
  let customized = $state(false);
  let original: { token: string; value: string; priority: string }[] = [];

  onMount(() => {
    const style = document.documentElement.style;
    original = tokens.map((token) => ({
      token,
      value: style.getPropertyValue(token),
      priority: style.getPropertyPriority(token),
    }));
    mounted = true;
  });

  onDestroy(() => {
    if (!mounted) return;
    const style = document.documentElement.style;
    for (const { token, value, priority } of original) {
      if (value) style.setProperty(token, value, priority);
      else style.removeProperty(token);
    }
  });

  $effect(() => {
    if (!mounted || !customized || !/^#[0-9a-f]{6}$/i.test(primary)) return;
    const theme = primaryTheme(primary);
    const style = document.documentElement.style;
    style.setProperty('--woopify-primary', theme.primary);
    style.setProperty('--woopify-primary-foreground', theme.foreground);
    style.setProperty('--woopify-primary-hover', theme.hover);
    style.setProperty('--woopify-primary-pressed', theme.pressed);
  });

  function reset() {
    primary = defaultPrimary;
    customized = false;
    if (mounted) {
      for (const token of tokens) document.documentElement.style.removeProperty(token);
    }
  }
</script>

<details class="theme-customizer">
  <summary>Theme color</summary>
  <div class="content">
    <p class="hint">Buttons, switches, checkboxes and radios</p>
    <ColorField label="Primary color" bind:value={primary} oninput={() => (customized = true)} />
    {#if customized && /^#[0-9a-f]{6}$/i.test(primary) && primaryTheme(primary).adjusted}<p
        class="hint"
        role="status"
      >
        Rendered as {primaryTheme(primary).primary.toUpperCase()} to keep white text readable (4.5:1 contrast).
      </p>{/if}
    <div class="preview">
      <Button variant="primary">Primary button</Button>
      <Switch label="Switch" checked />
      <Checkbox label="Checkbox" checked />
      <ChoiceList label="Radio preview" labelAccessibilityVisibility="exclusive" value="preview">
        <Choice value="preview" label="Radio" />
      </ChoiceList>
    </div>
    <Button variant="tertiary" onclick={reset}>Reset theme</Button>
  </div>
</details>

<style>
  .theme-customizer {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--woopify-border, #e3e3e3);
    font-size: 13px;
  }

  summary {
    cursor: pointer;
    font-weight: 600;
  }

  .content {
    display: grid;
    gap: 12px;
    padding-top: 12px;
    min-width: 0;
  }

  .hint {
    margin: 0;
    color: var(--woopify-text-secondary, #616161);
    font-size: 12px;
    line-height: 1.5;
  }

  .preview {
    display: grid;
    justify-items: start;
    gap: 10px;
  }
</style>
