import { writable } from 'svelte/store';
export const wordpressAdminStatus = writable<'off' | 'loading' | 'ready' | 'error'>('off');

/** Always install the real WordPress admin environment for the documentation app. */
export function installWordPressSimulation() {
  const classes = ['wp-admin', 'wp-core-ui', 'js', 'admin-color-fresh'];
  const previous = new Map(classes.map((name) => [name, document.body.classList.contains(name)]));
  classes.forEach((name) => document.body.classList.add(name));
  const hadSimulation = document.body.classList.contains('woopify-wp-simulation');
  document.body.classList.add('woopify-wp-simulation');
  wordpressAdminStatus.set('loading');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `${import.meta.env.BASE_URL}wordpress-admin/7.1.5/admin.css`;
  link.dataset.wordpressAdminStyles = '';
  link.onload = () => wordpressAdminStatus.set('ready');
  link.onerror = () => {
    wordpressAdminStatus.set('error');
    console.error('WordPress admin CSS failed to load:', link.href);
  };
  document.head.append(link);
  return () => {
    link.onload = null;
    link.onerror = null;
    link.remove();
    classes.forEach((name) => document.body.classList.toggle(name, previous.get(name)!));
    if (!hadSimulation) document.body.classList.remove('woopify-wp-simulation');
    wordpressAdminStatus.set('off');
  };
}
