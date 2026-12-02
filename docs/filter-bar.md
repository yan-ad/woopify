# FilterBar

A reusable Layout component composed from Popover, Checkbox, TextField, Chip, Button, Icon and DatePicker. Custom markup is limited to the compound field/value chips and the filter picker.

```svelte
<script lang="ts">
  import { FilterBar, type FilterField, type FilterValues } from '@yan-ad/woopify';
  let values = $state<FilterValues>({});
  const fields: FilterField[] = [
    {
      key: 'status',
      label: 'Status',
      type: 'options',
      options: [
        { value: 'delivered', label: 'Delivered' },
        { value: 'pending', label: 'Pending' },
      ],
    },
    { key: 'awb', label: 'Tracking number', type: 'values', match: (raw) => /^JT/i.test(raw) },
    { key: 'customer', label: 'Customer', type: 'values', spaced: true },
    { key: 'period', label: 'Period', type: 'dateRange' },
  ];
</script>

<FilterBar {fields} bind:values onchange={(next, key) => console.log(next, key)} />
```

Option filters store option values, text filters store deduplicated strings, and date ranges store `[start, end]` ISO dates. Changes preserve insertion order; removing the last value removes the field. `onchange(values, changedKey)` fires for committed edits; Clear uses `changedKey: null` and then calls `onclear`. Typing in the main bar does not change filter values until a suggestion is picked.

Use `leading` and `actions` snippets for additional controls. `formatValue(field, values)` overrides chip summaries. Other props: `id`, `label`, `placeholder`, `placeholderMore`, `shortcut` (default true), and `clearable` (default true). Field keys must be unique. Options support `keywords`; `searchable` defaults to true above six options. Values fields support `spaced` and `match`; dateRange supports DatePicker's `allow`.

## Keyboard

- `/` focuses the bar outside editable controls and native dialogs.
- Bar: arrows loop suggestions; Enter selects; Tab accepts a typed suggestion. Escape closes, then clears text, then blurs. Left at the beginning or Backspace when empty focuses the last chip.
- Chips: Left/Right/Home/End navigate; Enter/Down edit; Backspace/Delete remove; Escape returns to the bar.
- Options: arrows navigate checkboxes; Space or Enter toggles; Escape or clicking outside closes. Search filters labels, values and keywords.
- Values: Enter/comma/space add tokens; spaced fields preserve spaces. Paste splits lists; empty Backspace removes the last value; empty Enter or Escape finishes.
- Date ranges: DatePicker commits after the end date is selected.

Pickers use the library's viewport-aware popovers and keyboard focus stays with the appropriate editor. Small screens wrap chips and trailing controls. The component does not fetch transaction records itself; use its values in your own filtering/query integration.

## Compact scope and view controls

The default bar includes an `All` scope selector, search icon, and trailing view-options button. Configure `scopeOptions`, `bind:scope`, `scopeLabel`, and `onscopechange(value)` to connect the selector to your data. `viewLabel` labels the trailing button; `onviewchange(expanded)` receives its toggled state so your application can show its view settings. The component does not change the dataset or open a view-settings panel automatically. `leading` and `actions` snippets replace these defaults when custom controls are needed.

## View-options panel (opt-in)

`viewOptions` defaults to `false` and the built-in view button is hidden. Set it to true to open the right-aligned configuration panel:

```svelte
<FilterBar
  {fields}
  viewOptions
  columns={[
    { key: 'date', label: 'Date' },
    { key: 'customer', label: 'Customer' },
    { key: 'destination', label: 'Destination', visible: false },
  ]}
  oncolumnschange={(columns) => console.log(columns)}
  sortOptions={[
    { value: 'date', label: 'Date' },
    { value: 'total', label: 'Total' },
  ]}
  sortBy="date"
  onsortchange={(value) => console.log(value)}
  viewToggles={[
    { key: 'batch', label: 'Group by batch', checked: true },
    { key: 'archived', label: 'Hide archived', icon: 'archive' },
  ]}
  onviewtogglechange={(key, checked) => console.log(key, checked)}
/>
```

`columns`, `sortBy`, and `viewToggles` support bindings. Column entries accept `key`, `label`, `visible` (default true), and `locked` (prevents changing its visibility or moving it). Eye buttons toggle visibility. Drag handles reorder columns; keyboard users can focus a handle and use Up/Down/Home/End. `columnsLabel`, `sortLabel`, and `viewLabel` customize the panel labels. Sort uses our Select; view switches use our Switch. These controls emit settings only—your table/data integration applies the order, visibility, sort, and grouping behavior.

## Automatic suggestions

Typing matches option labels, values, and `keywords`, so `JNE` suggests `Courier: JNE Express` directly. Up to eight direct matches appear above generic Search by suggestions. Selecting an option adds it without duplicates.

Date filters recognize explicit year-first numeric dates (`2025-01-31`, `2025/01/31`, `2025 01 31`), day/month numeric dates, and English month names (`31 January 2025`, `Jan 31, 2025`). Two complete dates form a range, separated by spaces, punctuation, or `to`/`until`/`through`. Dates must be real calendar dates; malformed or incomplete input is not suggested. Four-digit years are required. Numeric ambiguity uses `dateOrder: 'DMY'` by default; set `'MDY'` for month-first input. No browser-dependent Date.parse guessing occurs.

A single date in `type: 'dateRange'` becomes `[date, date]`; a range replaces the current endpoints in chronological order. Use `type: 'date'` for a single-date field stored as `[date]`. The existing `allow` rule applies to suggested endpoints. For other languages or date formats, provide `parseDates(raw)` returning one or two ISO dates (or undefined); those results are still validated. Arbitrary natural-language input is not guaranteed to parse.

### Rows per page

`rowsPerPageOptions={[25, 50, 100, 200]}` adds an optional segmented selector above Columns. Omitted/empty options keep it hidden. At most five unique positive integers are displayed. Bind `rowsPerPage` and/or use `onrowsperpagechange(size)` to apply it to your own table; `rowsPerPageLabel` defaults to “Rows per page”. DataTable wires these settings to its pagination automatically.
