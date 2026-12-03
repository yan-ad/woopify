<script lang="ts">
  import { tick } from 'svelte';
  import FieldShell from './FieldShell.svelte';
  import Button from '../actions/Button.svelte';
  import { resetControl, dateAllowed, type BaseProps } from './props';
  const generatedId = $props.id();
  /** Current month in the user's local time zone (YYYY-MM), per the docs' defaultView default. */
  function localMonth(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  let {
    id = generatedId,
    accessibilityLabel = 'Choose date',
    details,
    error,
    disabled = false,
    readOnly = false,
    name,
    defaultValue = '',
    value = $bindable(defaultValue),
    type = 'single',
    defaultView,
    view = $bindable(defaultView || localMonth()),
    allow = '',
    disallow = '',
    allowDays = '',
    disallowDays = '',
    visibleMonths = 1,
    onchange,
    oninput,
    onviewchange,
    onfocus,
    onblur,
  }: Omit<BaseProps, 'label' | 'labelAccessibilityVisibility'> & {
    value?: string;
    defaultValue?: string;
    /** `single` and `range` match Polaris. `multiple` is an extension Polaris doesn't have. */
    type?: 'single' | 'range' | 'multiple';
    view?: string;
    defaultView?: string;
    allow?: string;
    disallow?: string;
    allowDays?: string;
    disallowDays?: string;
    visibleMonths?: 1 | 2 | '1' | '2' | 'auto';
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
    onviewchange?: (e: CustomEvent<string>) => void;
    /** Fires when focus enters the picker (not when it moves between days). */
    onfocus?: (e: FocusEvent) => void;
    /** Fires when focus leaves the picker. */
    onblur?: (e: FocusEvent) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value,
    initialView = view;
  let rangeStart = $state('');
  let lastValue = '';
  $effect.pre(() => {
    // value changed by the parent (e.g. a preset button) while a range was half-picked
    if (value !== lastValue && rangeStart && value !== rangeStart) rangeStart = '';
    lastValue = value;
  });
  let calendar: HTMLDivElement;
  let focusedDay = $state('');
  const monthCount = $derived(
    visibleMonths === 'auto' || !Number.isFinite(Number(visibleMonths))
      ? 1
      : Math.max(1, Math.min(Math.floor(Number(visibleMonths)), 2)),
  );
  const enabledDays = $derived(
    Array.from({ length: monthCount }, (_, offset) => cells(offset))
      .flat()
      .filter((date): date is Date => !!date)
      .map(iso)
      .filter((day) => selectable(day)),
  );
  const tabDay = $derived(
    enabledDays.includes(focusedDay) ? focusedDay : (enabledDays.find(chosen) ?? enabledDays[0]),
  );
  const description = $derived(
    [details ? `${id}-details` : '', error ? `${id}-error` : '', `${id}-keyboard`]
      .filter(Boolean)
      .join(' '),
  );
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function monthDate(offset = 0) {
    const [y, m] = view.split('-').map(Number);
    return new Date(y, m - 1 + offset, 1, 12);
  }
  function iso(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function cells(offset: number) {
    const d = monthDate(offset);
    return Array.from(
      { length: d.getDay() + new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() },
      (_, i) =>
        i < d.getDay() ? null : new Date(d.getFullYear(), d.getMonth(), i - d.getDay() + 1, 12),
    );
  }
  function selectable(day: string) {
    return !disabled && !readOnly && dateAllowed(day, allow, disallow, allowDays, disallowDays);
  }
  function setView(next: string) {
    if (view === next) return;
    view = next;
    onviewchange?.(new CustomEvent('viewchange', { detail: view }));
  }
  function move(offset: number) {
    setView(iso(monthDate(offset)).slice(0, 7));
  }
  async function navigate(event: KeyboardEvent, day: string) {
    if (event.altKey || event.ctrlKey || event.metaKey || !selectable(day)) return;
    const date = new Date(day + 'T12:00:00');
    let direction = 1;
    switch (event.key) {
      case 'ArrowLeft':
        date.setDate(date.getDate() - 1);
        direction = -1;
        break;
      case 'ArrowRight':
        date.setDate(date.getDate() + 1);
        break;
      case 'ArrowUp':
        date.setDate(date.getDate() - 7);
        direction = -1;
        break;
      case 'ArrowDown':
        date.setDate(date.getDate() + 7);
        break;
      case 'Home':
        date.setDate(date.getDate() - date.getDay());
        break;
      case 'End':
        date.setDate(date.getDate() + 6 - date.getDay());
        direction = -1;
        break;
      case 'PageUp':
      case 'PageDown': {
        direction = event.key === 'PageUp' ? -1 : 1;
        const target = new Date(
          date.getFullYear(),
          date.getMonth() + direction * (event.shiftKey ? 12 : 1),
          1,
          12,
        );
        target.setDate(
          Math.min(
            date.getDate(),
            new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate(),
          ),
        );
        date.setTime(target.getTime());
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    // Bound restriction searching to the destination month; fully unavailable months never trap focus.
    const month = date.getMonth();
    while (!selectable(iso(date))) {
      date.setDate(date.getDate() + direction);
      if (date.getMonth() !== month) return;
    }
    focusedDay = iso(date);
    const lastMonth = iso(monthDate(monthCount - 1)).slice(0, 7);
    if (focusedDay.slice(0, 7) < view || focusedDay.slice(0, 7) > lastMonth)
      setView(focusedDay.slice(0, 7));
    await tick();
    calendar?.querySelector<HTMLButtonElement>(`[data-date="${focusedDay}"]`)?.focus();
  }
  function chosen(day: string) {
    if (type === 'range') {
      const [a, b] = value.split('--');
      return day >= a && day <= (b || a);
    }
    return value.split(',').includes(day);
  }
  function choose(day: string, event: Event) {
    if (!selectable(day)) return;
    if (type === 'range') {
      if (!rangeStart) {
        rangeStart = day;
        value = day;
      } else {
        value = [rangeStart, day].sort().join('--');
        rangeStart = '';
      }
    } else if (type === 'multiple') {
      const days = value ? value.split(',') : [];
      value = (days.includes(day) ? days.filter((d) => d !== day) : [...days, day])
        .sort()
        .join(',');
    } else value = day;
    oninput?.(event);
    onchange?.(event);
  }
</script>

<FieldShell {id} {details} {error} group>
  <div
    class="calendar"
    bind:this={calendar}
    role="group"
    {id}
    aria-label={accessibilityLabel}
    aria-describedby={description}
    onfocusin={(e) => {
      if (!calendar.contains(e.relatedTarget as Node | null)) onfocus?.(e);
    }}
    onfocusout={(e) => {
      if (!calendar.contains(e.relatedTarget as Node | null)) onblur?.(e);
    }}
    use:resetControl={() => {
      value = initial;
      view = initialView;
      rangeStart = '';
      focusedDay = '';
    }}
  >
    <span id={`${id}-keyboard`} class="keyboard-help"
      >Use arrow keys to move by day or week, Home and End for week boundaries, and Page Up or Page
      Down to change month. Hold Shift to change year. Press Enter or Space to select.</span
    >
    <input type="hidden" {name} {value} {disabled} />
    <div class="navigation">
      <Button
        variant="secondary"
        icon="chevron-left"
        accessibilityLabel="Previous month"
        {disabled}
        onclick={() => move(-1)}
      />
      <Button
        variant="secondary"
        icon="chevron-right"
        accessibilityLabel="Next month"
        {disabled}
        onclick={() => move(1)}
      />
    </div>
    <div class="months" style:--months={monthCount}>
      {#each Array.from({ length: monthCount }) as _, offset}
        <div class="month">
          <div class="month-heading" aria-live="polite">
            <span>{monthDate(offset).toLocaleDateString('en-US', { month: 'long' })}</span><span
              >{monthDate(offset).getFullYear()}</span
            >
          </div>
          <div class="days">
            {#each weekdays as day}<span class="weekday">{day}</span>{/each}
            {#each cells(offset) as date}
              {#if date}{@const day = iso(date)}
                {@const start = type === 'range' && day === value.split('--')[0]}
                {@const end =
                  type === 'range' && !!value.split('--')[1] && day === value.split('--')[1]}
                {@const band =
                  type === 'range' &&
                  chosen(day) &&
                  !!value.split('--')[1] &&
                  value.split('--')[0] !== value.split('--')[1]}
                <span
                  class="day-cell"
                  class:in-range={band}
                  class:range-start={start && band}
                  class:range-end={end && band}
                  ><button
                    type="button"
                    data-date={day}
                    tabindex={day === tabDay ? 0 : -1}
                    onfocus={() => (focusedDay = day)}
                    onkeydown={(e) => navigate(e, day)}
                    class:selected={chosen(day) && (type !== 'range' || start || end)}
                    class:range-between={band && !start && !end}
                    class:range-start={start && band}
                    class:range-end={end && band}
                    class:today={day === iso(new Date())}
                    aria-label={date.toLocaleDateString(undefined, {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                    aria-pressed={chosen(day)}
                    aria-current={day === iso(new Date()) ? 'date' : undefined}
                    disabled={!selectable(day)}
                    onclick={(e) => choose(day, e)}>{date.getDate()}</button
                  ></span
                >{:else}<span></span>{/if}
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
</FieldShell>

<style>
  @reference 'tailwindcss';
  .keyboard-help {
    @apply sr-only;
  }
  .calendar {
    position: relative;
    background: white;
    width: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    color: #101010;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
  }
  .months {
    display: grid;
    grid-template-columns: repeat(var(--months), minmax(0, 1fr));
  }
  .month {
    min-width: 0;
    padding-inline: 12px;
  }
  .month-heading {
    height: 34px;
    box-sizing: border-box;
    padding-bottom: 6px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }
  .navigation {
    position: absolute;
    inset: 0 12px auto;
    display: flex;
    align-items: start;
    justify-content: space-between;
    pointer-events: none;
    height: 28px;
    z-index: 2;
  }
  .calendar .day-cell > button[type='button'] {
    appearance: none;
    box-sizing: border-box;
    min-width: 0;
    min-inline-size: 0;
    max-inline-size: none;
    min-block-size: 0;
    margin: 0;
    border: 0;
    padding: 0;
    border-radius: 10px;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: center;
    text-indent: 0;
    box-shadow: none;
    cursor: pointer;
  }
  .navigation :global(.woopify-button) {
    pointer-events: auto;
  }
  .calendar .day-cell > button[type='button']:hover:not(:disabled) {
    background-color: #f7f7f7;
  }
  .calendar .day-cell > button[type='button']:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: -2px;
    position: relative;
    z-index: 3;
  }
  .calendar .day-cell > button[type='button']:disabled {
    color: #a6a6a6;
    cursor: default;
  }
  .days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    grid-auto-rows: 32px;
  }
  .weekday {
    display: grid;
    place-items: center;
    color: #606060;
    font-size: 11px;
    line-height: 14px;
  }
  .day-cell {
    display: block;
    position: relative;
    min-width: 0;
    height: 32px;
  }
  .calendar .day-cell > button[type='button'] {
    display: grid;
    place-items: center;
    width: 100%;
    height: 32px;
    inline-size: 100%;
    block-size: 32px;
  }
  .day-cell.in-range {
    background: #f2f2f2;
  }
  .day-cell.range-start {
    border-start-start-radius: 10px;
    border-end-start-radius: 10px;
  }
  .day-cell.range-end {
    border-start-end-radius: 10px;
    border-end-end-radius: 10px;
  }
  .calendar .day-cell > button[type='button'].range-between {
    border-radius: 0;
    background: #f2f2f2;
  }
  .calendar .day-cell > button[type='button'].selected {
    background: var(--woopify-primary, #101010);
    color: var(--woopify-primary-foreground, #fff);
    font-weight: 600;
  }
  .calendar .day-cell > button[type='button'].selected:hover:not(:disabled) {
    background: var(--woopify-primary-hover, #303030);
  }
  .calendar .day-cell > button[type='button'].range-start,
  .calendar .day-cell > button[type='button'].range-end {
    position: relative;
    z-index: 1;
  }
  .calendar .day-cell > button[type='button'].range-start {
    border-start-end-radius: 8px;
    border-end-end-radius: 8px;
  }
  .calendar .day-cell > button[type='button'].range-end {
    border-start-start-radius: 8px;
    border-end-start-radius: 8px;
  }
  .calendar .day-cell > button[type='button'].range-start::after,
  .calendar .day-cell > button[type='button'].range-end::before {
    content: '';
    position: absolute;
    top: 0;
    height: 32px;
    width: 12px;
    background: inherit;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 32'%3E%3Cpath d='M0 0H2C5 0 6 2 7 5L11.5 13Q12.5 16 11.5 19L7 27C6 30 5 32 2 32H0Z' fill='black'/%3E%3C/svg%3E")
      center / 100% 100% no-repeat;
    pointer-events: none;
  }
  .calendar .day-cell > button[type='button'].range-start::after {
    right: -3px;
  }
  .calendar .day-cell > button[type='button'].range-end::before {
    left: -3px;
    transform: scaleX(-1);
  }
  .calendar .day-cell > button[type='button'].today:not(.selected) {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  @media (forced-colors: active) {
    .calendar .day-cell > button[type='button'].selected {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
    .day-cell.in-range {
      outline: 1px solid GrayText;
    }
  }
</style>
