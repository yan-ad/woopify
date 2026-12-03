const scripts = new Map<string, Promise<void>>();
export function loadMapScript(url: string, nonce?: string): Promise<void> {
  const existing = scripts.get(url);
  if (existing) return existing;
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    if (nonce) script.nonce = nonce;
    const timeout = setTimeout(() => {
      script.remove();
      reject(new Error('Map SDK load timed out.'));
    }, 30000);
    script.onload = () => {
      clearTimeout(timeout);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timeout);
      script.remove();
      reject(new Error('Map SDK could not be loaded.'));
    };
    document.head.append(script);
  });
  scripts.set(url, promise);
  void promise.catch(() => scripts.delete(url));
  return promise;
}
let leafletCss: Promise<void> | undefined;
export function loadLeafletCss(nonce?: string): Promise<void> {
  return (leafletCss ??= new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@2.0.0-beta.5/dist/leaflet.css';
    if (nonce) link.nonce = nonce;
    const timeout = setTimeout(() => {
      link.remove();
      leafletCss = undefined;
      reject(new Error('Map stylesheet load timed out.'));
    }, 30000);
    link.onload = () => {
      clearTimeout(timeout);
      resolve();
    };
    link.onerror = () => {
      clearTimeout(timeout);
      link.remove();
      leafletCss = undefined;
      reject(new Error('Map stylesheet could not be loaded.'));
    };
    document.head.append(link);
  }));
}
let googleConfiguration: string | undefined;
export function claimGoogleConfiguration(configuration: string) {
  if (googleConfiguration && googleConfiguration !== configuration)
    throw new Error('Google Maps is already configured differently on this page.');
  googleConfiguration = configuration;
}

let leafletRuntime: Promise<any> | undefined;
/** Keep the loaded beta SDK private; preserve any existing WordPress Leaflet global. */
export function loadLeafletRuntime(nonce?: string): Promise<any> {
  if (leafletRuntime) return leafletRuntime;
  const globals = window as unknown as { L?: any };
  if (globals.L?.version === '2.0.0-beta.5') return Promise.resolve(globals.L);
  const previous = globals.L;
  leafletRuntime = loadMapScript(
    'https://unpkg.com/leaflet@2.0.0-beta.5/dist/leaflet-global.js',
    nonce,
  )
    .then(() => {
      const runtime = globals.L;
      globals.L = previous;
      if (runtime?.version !== '2.0.0-beta.5')
        throw new Error('Unexpected Leaflet runtime version.');
      return runtime;
    })
    .catch((error) => {
      leafletRuntime = undefined;
      throw error;
    });
  return leafletRuntime;
}
