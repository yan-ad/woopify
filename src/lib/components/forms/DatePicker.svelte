<script lang="ts">
  import { tick } from 'svelte';
  import FieldShell from './FieldShell.svelte';
  import { resetControl, dateAllowed, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label = 'Choose date',
    details,
    error,
    disabled = false,
    readOnly = false,
    name,
    defaultValue = '',
    value = $bindable(defaultValue),
    type = 'single',
    defaultView,
    view = $bindable(defaultView || new Date().toISOString().slice(0, 7)),
    allow = '',
    disallow = '',
    allowDays = '',
    disallowDays = '',
    visibleMonths = 1,
    onchange,
    oninput,
    onviewchange,
  }: BaseProps & {
    value?: string;
    defaultValue?: string;
    type?: 'single' | 'range' | 'multiple';
    view?: string;
    defaultView?: string;
    allow?: string;
    disallow?: string;
    allowDays?: string;
    disallowDays?: string;
    visibleMonths?: number;
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
    onviewchange?: (e: CustomEvent<string>) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value,
    initialView = view;
  let rangeStart = $state('');
  let calendar: HTMLDivElement;
  let focusedDay = $state('');
  const monthCount = $derived(Math.max(1, Math.min(visibleMonths, 3)));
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
    if (readOnly) return;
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

<FieldShell {id} {label} {details} {error} group>
  <div
    class="calendar"
    bind:this={calendar}
    role="group"
    {id}
    aria-label={label ? undefined : 'Choose date'}
    aria-labelledby={label ? `${id}-label` : undefined}
    aria-describedby={description}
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
      <button type="button" aria-label="Previous month" {disabled} onclick={() => move(-1)}
        >‹</button
      ><span aria-live="polite"
        >{monthDate().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span
      ><button type="button" aria-label="Next month" {disabled} onclick={() => move(1)}>›</button>
    </div>
    <div class="months">
      {#each Array.from({ length: monthCount }) as _, offset}
        <div class="month">
          {#if offset > 0}<p>
              {monthDate(offset).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </p>{/if}
          <div class="days">
            {#each weekdays as day}<span class="weekday">{day}</span>{/each}
            {#each cells(offset) as date}
              {#if date}{@const day = iso(date)}<button
                  type="button"
                  data-date={day}
                  tabindex={day === tabDay ? 0 : -1}
                  onfocus={() => (focusedDay = day)}
                  onkeydown={(e) => navigate(e, day)}
                  class:selected={chosen(day)}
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
    @apply bg-white max-w-full;
    width: 320px;
    padding-inline: 12px;
    box-sizing: border-box;
    color: #101010;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
  }
  .navigation {
    @apply flex items-center justify-between;
    height: 28px;
    padding-bottom: 6px;
    box-sizing: content-box;
  }
  button {
    @apply h-8 cursor-pointer hover:bg-zinc-100;
    min-width: 0;
    border: 0;
    padding: 0;
    border-radius: 10px;
    background-color: transparent;
    color: inherit;
    font: inherit;
  }
  .navigation button {
    width: 28px;
    height: 28px;
    border-radius: 9999px;
    color: #606060;
  }
  button:focus-visible {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  button:disabled {
    @apply opacity-30 cursor-not-allowed;
  }
  .months {
    @apply flex flex-wrap gap-4;
  }
  .month {
    width: 296px;
    max-width: 100%;
  }
  .month p {
    @apply text-center text-sm mb-2;
  }
  .days {
    @apply grid grid-cols-7;
  }
  .weekday {
    @apply text-center;
    height: 32px;
    color: #707070;
    display: grid;
    place-items: center;
  }
  button.selected {
    @apply text-white hover:bg-zinc-700;
    background-color: #101010;
    font-weight: 600;
  }
  button.today {
    @apply underline underline-offset-4;
  }
</style>
