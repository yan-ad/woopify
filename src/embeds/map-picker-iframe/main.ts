import { mount, unmount } from 'svelte';
import MapPicker from '../../lib/components/forms/MapPicker.svelte';
import { configureIcons } from '../../lib/components/content/icon-registry';
import {
  mapIframeChannel,
  parseMapIframeConfig,
  sameOrigin,
} from '../../lib/embeds/map-picker-iframe-protocol';
import { writable } from 'svelte/store';
import Frame from './Frame.svelte';
import Plus from './Plus.svelte';
import Minus from './Minus.svelte';
import Locate from './Locate.svelte';
import Expand from './Expand.svelte';
import './style.css';

const params = new URLSearchParams(location.hash.slice(1));
const id = params.get('channel');
const parentOrigin = params.get('parentOrigin');
// Never announce/connect when opened as a top-level page or from an opaque origin.
if (id && parentOrigin && sameOrigin(parentOrigin, parentOrigin) && window.parent !== window) {
  configureIcons({ plus: Plus, minus: Minus, locate: Locate, expand: Expand });
  const config = writable<ReturnType<typeof parseMapIframeConfig> | undefined>();
  const send = (type: string, value?: unknown) =>
    window.parent.postMessage({ channel: mapIframeChannel, id, type, value }, parentOrigin);
  const app = mount(Frame, {
    target: document.getElementById('map')!,
    props: { config, send, component: MapPicker },
  });
  const receive = (event: MessageEvent) => {
    if (event.source !== window.parent || !sameOrigin(event.origin, parentOrigin)) return;
    const data = event.data;
    if (!data || data.channel !== mapIframeChannel || data.id !== id || data.type !== 'configure')
      return;
    try {
      config.set(parseMapIframeConfig(data.config));
    } catch {
      send('error');
    }
  };
  window.addEventListener('message', receive);
  window.addEventListener(
    'pagehide',
    () => {
      window.removeEventListener('message', receive);
      void unmount(app);
    },
    { once: true },
  );
  send('connect');
}
