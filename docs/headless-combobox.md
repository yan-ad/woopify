# Combobox

A dependency-free single-select combobox for buyer/checkout interfaces. Import the isolated entry to avoid styled Woopify components:

```svelte
<script lang="ts">
  import { Combobox } from '@yan-ad/woopify/headless';
  let value = $state('');
  let query = $state('');
  const options = [
    { value: 'jne', label: 'JNE', price: 18000 },
    { value: 'jnt', label: 'J&T', price: 20000 },
  ];
</script>

<Combobox
  {options}
  bind:value
  bind:query
  label="Courier"
  name="shipping_service"
  classes={{
    trigger: 'buyer-trigger',
    content: 'buyer-popup',
    input: 'buyer-search',
    option: 'buyer-option',
  }}
  onChoose={(value, reselected) => console.log(value, reselected)}
>
  {#snippet trigger({ selected, open })}
    <span>{selected?.label ?? 'Choose courier'}</span><span aria-hidden="true"
      >{open ? '−' : '+'}</span
    >
  {/snippet}
  {#snippet option({ option, selected, active })}
    <span>{option.label}</span><span>{option.price}</span>
    {#if selected}<span aria-hidden="true">✓</span>{/if}
  {/snippet}
</Combobox>
```

No visual stylesheet, icons, fonts, network client, or bits-ui dependency is included. The application owns classes, snippets, colors, padding, input/trigger sizing, and loading/error messages. The component owns button/input/listbox semantics, portal, fixed viewport-aware positioning, and keyboard/pointer interaction. Its inline popup styles are functional geometry only; normal browser button/input/popover defaults still apply unless the app styles them.

## Props

- `options`: generic objects with `value: string`, `label: string`, optional `disabled`; extra fields remain available in snippets. Values must be unique. Empty-string placeholder options are excluded from the result list.
- `value`, `query`, `open`: bindable. `disabled` blocks opening and closes an existing popup.
- `filter`: true by default for local case-insensitive filtering. Use false when options are already filtered by your server.
- `loading`: exposes `aria-busy`; fetching, debouncing, abort/race handling stay with your application.
- `label`, `labelledBy`, `describedBy`, `invalid`, `required`: accessibility metadata. `required` is ARIA metadata, not native form constraint validation; the host must validate the selection. `name` adds a hidden form input; disabled values do not submit. Native form reset restores the initial value.
- `placeholder`, `emptyText`, `status`: app-owned strings. Status is announced politely.
- `onChoose(value, reselected)`: fires once for each option activation, including same-value reselects. Disabled options never activate. Pointer and keyboard use the same path.
- `onSearch(query)`: invoked on typing and with an empty string when closing. `onOpenChange(open)` reports user-driven open/close requests. Binding or assigning open programmatically does not invoke this callback.
- Snippets: `trigger({ selected, open })`, `option({ option, selected, active })`, `empty()`, `footer()` (e.g. retry button).
- `classes`: root, trigger, content, input, listbox, option, empty, status. Headless is intentionally an exception to the styled components' no-class API. Options expose `data-active`, `data-selected`, and `data-disabled` for app-owned CSS.

Arrow keys open/navigate and skip disabled options; Enter activates; Escape closes/restores the trigger; Tab returns to the host form's focus sequence. Ctrl+Home/End jumps through results without overriding normal input caret Home/End behavior. IME Enter is ignored. A native manual popover top layer is used when supported, with a body-portal fixed-position fallback. Popup geometry flips above/below, follows scroll/resize, and closes if the trigger leaves the viewport.

## BuyerCombobox migration pattern

Keep `SelectorState`, `CourierOption`, logos, and domain callbacks in the WordPress app. Replace the bits-ui Root/Trigger/Portal/Content/Input/Item composition with one headless primitive:

```svelte
<Combobox
  options={model.options}
  bind:value={model.value}
  bind:query={model.term}
  bind:open
  disabled={model.disabled}
  filter={!district}
  loading={model.loading}
  label={model.label}
  labelledBy={model.labelId}
  describedBy={model.describedBy}
  invalid={model.invalid === true || model.invalid === 'true'}
  required={model.required === true || model.required === 'true'}
  status={model.status}
  placeholder={strings.search || 'Search'}
  {onSearch}
  onChoose={(value, reselected) => onChoose(value, reselected)}
  classes={{
    root: 'kiriof-buyer-combobox',
    trigger: 'kiriof-buyer-combobox-trigger',
    content: 'kiriof-buyer-combobox-content',
    input: 'kiriof-buyer-combobox-input',
    listbox: 'kiriof-buyer-combobox-results',
    option: 'kiriof-buyer-combobox-option',
    empty: 'kiriof-buyer-combobox-empty',
    status: 'kiriof-buyer-combobox-status',
  }}
>
  {#snippet trigger({ selected })}
    {#if shipping && selected}<CourierOption option={selected} {logos} />{:else}{selected?.label ||
        strings.selectOption ||
        'Select Option'}{/if}
  {/snippet}
  {#snippet option({ option })}
    {#if shipping}<CourierOption {option} {logos} />{:else}{option.label}{/if}
  {/snippet}
  {#snippet empty()}{model.status || strings.noResults || 'No results found'}{/snippet}
  {#snippet footer()}
    {#if model.error}<button
        type="button"
        class="kiriof-buyer-combobox-retry"
        onclick={() => onSearch(model.term)}>{strings.retry || 'Try again'}</button
      >{/if}
  {/snippet}
</Combobox>
```

Replace bits-ui's `data-highlighted` selectors with `[data-active="true"]` as needed. The old manual input focus, Escape restoration, pointer/touch reselect workaround, and active-descendant DOM query are unnecessary. Review any remaining bits-ui imports before removing that package. This change adds the primitive in Woopify only; it does not modify or uninstall dependencies in the WordPress repository.
