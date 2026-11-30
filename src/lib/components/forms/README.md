# Form components

## DatePicker keyboard interaction

```svelte
<script lang="ts">
  import { DatePicker } from '@volaris/svelte';
  let dates = $state('');
</script>

<DatePicker
  label="Promotion dates"
  type="range"
  bind:value={dates}
  details="Choose a start date, then an end date."
/>
```

- Tab reaches the month navigation buttons and one selectable date across all visible months. The selected date is preferred; otherwise the first available date is used.
- Left/Right moves one day; Up/Down moves one week.
- Home/End moves to the first/last available day in the Sunday–Saturday week.
- Page Up/Down moves one month, clamping the date to the destination month's length. Shift + Page Up/Down moves one year.
- Enter/Space uses native button activation to select a date. Moving focus does not change the selected value or fire input/change callbacks.
- Navigation skips unavailable dates in the destination month. If no available date remains in the search direction, focus stays in place. Month navigation buttons remain available for browsing other months.
- Crossing the visible month boundary updates `view` and fires `onviewchange`. Moving between already visible months does not.
- Disabled and read-only calendars have no selectable date tab stop. Form reset restores the initial value and view and clears the pending range selection.

The calendar is a named group of native buttons. Its visible label, details, errors, and keyboard instructions are programmatically associated with that group. It does not claim the ARIA grid interaction pattern or complete upstream behavioral parity.
