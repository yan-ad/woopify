<script module lang="ts">
  export type {
    MapPickerProps,
    MapPoint,
    MapPickerOptions,
    MapPickerAdapter,
    MapAdapterConfig,
  } from './map-picker-types';
</script>

<script lang="ts">
  import { onMount, onDestroy, untrack } from 'svelte';
  import FieldShell from './FieldShell.svelte';
  import { resetControl } from './props';
  import Button from '../actions/Button.svelte';
  import ButtonGroup from '../actions/ButtonGroup.svelte';
  import Tooltip from '../overlays/Tooltip.svelte';
  import Spinner from '../feedback/Spinner.svelte';
  import { validateMapBoundary, withinMapBoundary } from './map-boundary';
  import { resolveMapPolyline } from './map-polyline';
  import { loadMapAdapter } from './map-picker-adapters';
  import {
    validMapPoint,
    type MapPickerProps,
    type MapPickerAdapter,
    type MapPoint,
  } from './map-picker-types';
  const uid = $props.id();
  let {
    id = uid,
    label,
    labelAccessibilityVisibility,
    accessibilityLabel = 'Map location',
    details,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    options,
    boundary,
    mode = 'editable',
    value = $bindable(),
    center = { lat: -6.2, lng: 106.816666 },
    zoom = 13,
    polyline = [],
    polylinePrecision = 5,
    height = 320,
    onchange,
    onready,
    onerror,
    loadAdapter = loadMapAdapter,
    loadingLabel = 'Loading map…',
    errorLabel = 'Map could not be loaded. Check provider configuration and network access.',
    zoomInLabel = 'Zoom in',
    zoomOutLabel = 'Zoom out',
    recenterLabel = 'Center on pin',
    fitLabel = 'Fit route',
  }: MapPickerProps = $props();
  // svelte-ignore state_referenced_locally
  const initial = value ? { ...value } : undefined;
  let target: HTMLDivElement;
  let root: HTMLDivElement;
  let mounted = $state(false);
  let adapter = $state.raw<MapPickerAdapter>();
  let loading = $state(true);
  let failed = $state(false);
  let retry = $state(0);
  const editable = $derived(mode === 'editable' && !readOnly && !disabled);
  const area = $derived(boundary ? validateMapBoundary(boundary) : undefined);
  const outside = $derived(!!value && validMapPoint(value) && !withinMapBoundary(value, area));
  const validValue = $derived(value && withinMapBoundary(value, area) ? value : undefined);
  const centerPin = $derived(mode === 'editable' && !readOnly);
  const path = $derived(centerPin ? [] : resolveMapPolyline(polyline, polylinePrecision));
  let color = $state('#101010');
  let validation: HTMLInputElement;
  $effect(() => {
    validation?.setCustomValidity(
      outside
        ? 'Choose a location inside the allowed area.'
        : required && !validValue
          ? 'Choose a map location.'
          : '',
    );
  });
  onMount(() => {
    mounted = true;
    const updateTheme = () => {
      color = getComputedStyle(root).getPropertyValue('--woopify-primary').trim() || '#101010';
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    for (let node: HTMLElement | null = root; node; node = node.parentElement)
      observer.observe(node, { attributes: true, attributeFilter: ['style', 'class'] });
    return () => observer.disconnect();
  });
  let releaseSession: (() => void) | undefined;
  let sessionKey = '';
  let sessionLoader: typeof loadAdapter | undefined;
  let sessionRetry = -1;
  onDestroy(() => releaseSession?.());
  const configurationKey = $derived(JSON.stringify(options));
  $effect(() => {
    if (!mounted) return;
    const key = configurationKey;
    const configuration = untrack(() => options);
    const loader = loadAdapter;
    const attempt = retry;
    untrack(() => {
      if (sessionKey === key && sessionLoader === loader && sessionRetry === attempt) return;
      releaseSession?.();
      sessionKey = key;
      sessionLoader = loader;
      sessionRetry = attempt;
      let disposed = false;
      let instance: MapPickerAdapter | undefined;
      loading = true;
      failed = false;
      const snapshot = untrack(() => ({
        center: validValue ?? area?.center ?? (validMapPoint(center) ? center : { lat: 0, lng: 0 }),
        zoom: Math.min(22, Math.max(0, zoom)),
        value: validValue,
        polyline: path,
        editable,
        disabled,
        centerPin,
        boundary: area,
        color,
      }));
      const session = document.createElement('div');
      session.style.cssText = 'width:100%;height:100%;';
      target.replaceChildren(session);
      void Promise.resolve()
        .then(() =>
          loader({
            target: session,
            options: configuration,
            ...snapshot,
            onpick(point: MapPoint) {
              if (disposed || !editable || !validMapPoint(point)) return;
              if (!withinMapBoundary(point, area)) {
                const fallback = validValue ?? area?.center;
                if (fallback) (instance ?? adapter)?.setView(fallback, zoom);
                return;
              }
              value = { lat: point.lat, lng: point.lng };
              onchange?.(value);
            },
          }),
        )
        .then((map) => {
          instance = map;
          if (disposed) {
            map.destroy();
            return;
          }
          adapter = map;
          loading = false;
          onready?.();
        })
        .catch(() => {
          if (disposed) return;
          loading = false;
          failed = true;
          onerror?.(new Error(errorLabel));
        });
      releaseSession = () => {
        disposed = true;
        instance?.destroy();
        session.remove();
        if (adapter === instance) adapter = undefined;
      };
    });
  });

  $effect(() => {
    const map = adapter;
    const selection = validValue,
      points = path,
      enabled = editable,
      primary = color,
      fixed = centerPin;
    untrack(() => map?.update(selection, points, enabled, primary, fixed));
  });
  $effect(() => {
    const map = adapter,
      locked = disabled;
    untrack(() => map?.setDisabled?.(locked));
  });
  $effect(() => {
    const map = adapter,
      boundary = area,
      primary = color;
    untrack(() => map?.setBoundary?.(boundary, primary));
  });
  $effect(() => {
    const map = adapter,
      point = area && !withinMapBoundary(center, area) ? (validValue ?? area.center) : center,
      level = Math.min(22, Math.max(0, zoom));
    if (map && validMapPoint(point)) untrack(() => map.setView(point, level));
  });
  $effect(() => {
    if (!adapter) return;
    const map = adapter;
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => map.resize());
    observer?.observe(target);
    return () => observer?.disconnect();
  });
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {required} group>
  <div
    bind:this={root}
    class="woopify-map-picker"
    style:block-size={`${Math.max(160, height)}px`}
    use:resetControl={() => {
      value = initial ? { ...initial } : undefined;
    }}
  >
    <div
      bind:this={target}
      class="map-canvas"
      role="region"
      aria-label={accessibilityLabel}
      aria-busy={loading}
      aria-describedby={error ? `${id}-error` : details ? `${id}-details` : undefined}
    ></div>
    {#if loading}<div class="status" role="status">
        <Spinner />{loadingLabel}
      </div>{:else if failed}<div class="status" role="alert">
        <span>{errorLabel}</span><Button onclick={() => (retry += 1)}>Retry</Button>
      </div>{/if}
    {#if centerPin && !loading && !failed}<span class="center-pin" aria-hidden="true"></span>{/if}
    <div class="map-controls">
      <ButtonGroup gap="none" accessibilityLabel="Map controls">
        <Button
          icon="plus"
          interestFor={`${id}-zoom-in`}
          accessibilityLabel={zoomInLabel}
          disabled={loading || failed}
          onclick={() => adapter?.zoomBy(1)}
        />
        <Button
          icon="minus"
          interestFor={`${id}-zoom-out`}
          accessibilityLabel={zoomOutLabel}
          disabled={loading || failed}
          onclick={() => adapter?.zoomBy(-1)}
        />
        <Button
          icon="locate"
          accessibilityLabel={recenterLabel}
          interestFor={`${id}-recenter`}
          disabled={disabled || loading || failed || !validValue}
          onclick={() => validValue && adapter?.setView(validValue, zoom)}
        />
        {#if path.length > 1}<Button
            icon="expand"
            accessibilityLabel={fitLabel}
            interestFor={`${id}-fit`}
            disabled={loading || failed}
            onclick={() => adapter?.fit()}
          />{/if}
      </ButtonGroup>
    </div>
    <Tooltip id={`${id}-zoom-in`}>{zoomInLabel}</Tooltip>
    <Tooltip id={`${id}-zoom-out`}>{zoomOutLabel}</Tooltip>
    <Tooltip id={`${id}-recenter`}>{recenterLabel}</Tooltip>
    <Tooltip id={`${id}-fit`}>{fitLabel}</Tooltip>
    <input
      bind:this={validation}
      class="validation"
      tabindex="-1"
      aria-label={accessibilityLabel}
      aria-hidden="true"
      value={validValue ? 'selected' : ''}
      {required}
      {disabled}
      oninvalid={() => target.querySelector<HTMLElement>('[tabindex]')?.focus()}
    />
    <input type="hidden" {name} value={validValue ? JSON.stringify(validValue) : ''} {disabled} />
  </div>
</FieldShell>

<style>
  .woopify-map-picker {
    position: relative;
    min-inline-size: 0;
    inline-size: 100%;
    border-radius: 12px;
    border: 1px solid #dedede;
    box-sizing: border-box;
    isolation: isolate;
    overflow: clip;
    background: #f7f7f7;
    color: #101010;
  }
  .map-canvas {
    inline-size: 100%;
    block-size: 100%;
  }
  .center-pin {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    inline-size: 24px;
    block-size: 24px;
    border: 3px solid white;
    border-radius: 50%;
    box-sizing: border-box;
    background: var(--woopify-primary, #101010);
    box-shadow: 0 1px 6px #0006;
    pointer-events: none;
    z-index: 800;
  }
  .map-controls {
    position: absolute;
    inset-block-start: 12px;
    inset-inline-start: 12px;
    z-index: 1000;
    max-inline-size: calc(100% - 24px);
  }
  .map-controls :global([role='group']) {
    background: white;
    border-radius: 999px;
    box-shadow: 0 1px 6px #0003;
  }
  .status {
    position: absolute;
    inset: 0;
    z-index: 900;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 48px 16px;
    text-align: center;
    background: #ffffffed;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .validation {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    opacity: 0;
    pointer-events: none;
    inset-block-end: 0;
  }
</style>
