import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import AppRoot from '../src/lib/components/layout/AppRoot.svelte';
import { integrateWordPress } from '../src/lib/components/layout/app-root-wordpress';
afterEach(cleanup);
it('renders breadcrumbs and back navigation using Woopify buttons', () => {
  const { getByRole, container } = render(AppRoot, {
    title: 'Account Configuration',
    backHref: '#settings',
    breadcrumbs: [{ label: 'Settings', href: '#settings' }],
  });
  expect(getByRole('navigation', { name: 'Breadcrumbs' })).toBeInTheDocument();
  expect(container.querySelector('[aria-current="page"]')).toHaveAttribute('aria-current', 'page');
  expect(getByRole('link', { name: 'Back' })).toHaveClass('woopify-button');
});
it('integrates WordPress once per content root and restores existing styles after final cleanup', () => {
  const content = document.createElement('div');
  content.id = 'wpcontent';
  content.style.paddingLeft = '20px';
  const a = document.createElement('div'),
    b = document.createElement('div');
  content.append(a, b);
  document.body.append(content);
  const releaseA = integrateWordPress(a),
    releaseB = integrateWordPress(b);
  expect(content).toHaveAttribute('data-woopify-app-content');
  expect(document.querySelectorAll('[data-woopify-app-root-styles]')).toHaveLength(1);
  releaseA();
  expect(content).toHaveAttribute('data-woopify-app-content');
  releaseB();
  expect(content).not.toHaveAttribute('data-woopify-app-content');
  expect(content.style.paddingLeft).toBe('20px');
  expect(document.querySelector('[data-woopify-app-root-styles]')).toBeNull();
  content.remove();
});
it('normalizes page slugs in back and breadcrumb links', () => {
  const { getByRole } = render(AppRoot, {
    title: 'Pickup',
    backHref: 'kiriminaja-setting',
    breadcrumbs: [{ label: 'Requests', href: 'kiriminaja-request-pickup' }],
  });
  expect(getByRole('link', { name: 'Back' })).toHaveAttribute(
    'href',
    'admin.php?page=kiriminaja-setting',
  );
  expect(getByRole('link', { name: 'Requests' })).toHaveAttribute(
    'href',
    'admin.php?page=kiriminaja-request-pickup',
  );
});
it('delegates only allowed same-origin WordPress routes, including external sidebar markup', async () => {
  const { vi } = await import('vitest');
  const navigate = vi.fn();
  const { unmount } = render(AppRoot, {
    navigationPages: ['kiriminaja-request-pickup'],
    onnavigate: navigate,
  });
  const anchor = document.createElement('a');
  anchor.href = 'admin.php?page=kiriminaja-request-pickup';
  document.body.append(anchor);
  const click = (props = {}) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...props });
    anchor.dispatchEvent(event);
    return event;
  };
  expect(click().defaultPrevented).toBe(true);
  expect(navigate.mock.calls[0][0]).toBe('kiriminaja-request-pickup');
  expect(navigate.mock.calls[0][1]).toBeInstanceOf(URL);
  expect(click({ ctrlKey: true }).defaultPrevented).toBe(false);
  anchor.target = '_blank';
  expect(click().defaultPrevented).toBe(false);
  anchor.target = '';
  anchor.href = 'https://example.org/wp-admin/admin.php?page=kiriminaja-request-pickup';
  expect(click().defaultPrevented).toBe(false);
  anchor.href = 'admin.php?page=unrelated-plugin';
  expect(click().defaultPrevented).toBe(false);
  anchor.href = 'admin.php?page=kiriminaja-request-pickup';
  unmount();
  expect(click().defaultPrevented).toBe(false);
  expect(navigate).toHaveBeenCalledOnce();
  anchor.remove();
});
it('does not bypass an active Save Bar navigation guard', async () => {
  const { vi } = await import('vitest');
  const { registerSaveBarGuard } = await import('../src/lib/utilities/save-bar-navigation');
  const navigate = vi.fn(),
    jiggle = vi.fn();
  const release = registerSaveBarGuard({ showing: true, jiggle });
  const { getByRole } = render(AppRoot, {
    title: 'Pickup',
    backHref: 'kiriminaja-request-pickup',
    navigationPages: ['kiriminaja-request-pickup'],
    onnavigate: navigate,
  });
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  getByRole('link', { name: 'Back' }).dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(navigate).not.toHaveBeenCalled();
  expect(jiggle).toHaveBeenCalledOnce();
  release();
});
it('renders a supplied logo and configured overflow items', async () => {
  const { fireEvent } = await import('@testing-library/svelte');
  let clicks = 0;
  const { container, getByRole } = render(AppRoot, {
    title: 'Settings',
    logo: '/brand.svg',
    menuItems: [
      { label: 'Manage app', icon: 'apps', onClick: () => clicks++ },
      { label: 'Unpin from your navigation', icon: 'pin' },
      { label: 'Uninstall', icon: 'delete', tone: 'critical' },
    ],
  });
  expect(container.querySelector('.brand img')).toHaveAttribute('src', '/brand.svg');
  expect(getByRole('button', { name: 'More actions' })).toBeInTheDocument();
  const uninstall = getByRole('button', { name: 'Uninstall', hidden: true });
  expect(uninstall).toHaveAttribute('data-tone', 'critical');
  await fireEvent.click(getByRole('button', { name: 'Manage app', hidden: true }));
  expect(clicks).toBe(1);
});
it('derives primary tokens from the active WordPress menu without altering the menu', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  const menu = document.createElement('ul');
  menu.id = 'adminmenu';
  menu.innerHTML =
    '<li class="wp-has-current-submenu"><a class="wp-has-current-submenu" style="background-color: rgb(34, 113, 177)">Settings</a></li>';
  document.body.append(menu);
  const { container, rerender, unmount } = render(AppRoot, { title: 'Settings' });
  const root = container.querySelector('.woopify-app-root') as HTMLElement;
  expect(root.style.getPropertyValue('--woopify-primary')).toBe('#2271b1');
  expect(root.style.getPropertyValue('--woopify-primary-foreground')).toBe('#ffffff');
  (menu.querySelector('a') as HTMLElement).style.backgroundColor = 'rgb(0, 100, 80)';
  await waitFor(() => expect(root.style.getPropertyValue('--woopify-primary')).toBe('#006450'));
  await rerender({ primaryColor: '#101010' });
  expect(root.style.getPropertyValue('--woopify-primary')).toBe('#101010');
  expect((menu.querySelector('a') as HTMLElement).style.backgroundColor).toBe('rgb(0, 100, 80)');
  unmount();
  menu.remove();
});
it('automatically shows navigation loading until the router promise settles', async () => {
  const { fireEvent, waitFor } = await import('@testing-library/svelte');
  let complete!: () => void;
  const navigation = new Promise<void>((resolve) => (complete = resolve));
  const { getByRole } = render(AppRoot, {
    backHref: 'orders',
    navigationPages: ['orders'],
    onnavigate: () => navigation,
  });
  await fireEvent.click(getByRole('link', { name: 'Back' }));
  expect(document.querySelector('[data-woopify-loading-host]')).not.toBeNull();
  complete();
  await waitFor(() => expect(document.querySelector('[data-woopify-loading-host]')).toBeNull());
});
it('cleans navigation loading on AppRoot teardown even if navigation is pending', async () => {
  const { fireEvent } = await import('@testing-library/svelte');
  const { getByRole, unmount } = render(AppRoot, {
    backHref: 'orders',
    navigationPages: ['orders'],
    onnavigate: () => new Promise<void>(() => {}),
  });
  await fireEvent.click(getByRole('link', { name: 'Back' }));
  expect(document.querySelector('[data-woopify-loading-host]')).not.toBeNull();
  await unmount();
  expect(document.querySelector('[data-woopify-loading-host]')).toBeNull();
});
it('clears automatic loading when navigation fails', async () => {
  const { fireEvent, waitFor } = await import('@testing-library/svelte');
  const { vi } = await import('vitest');
  const report = vi.spyOn(console, 'error').mockImplementation(() => {});
  const failure = new Error('Route request failed');
  const { getByRole } = render(AppRoot, {
    backHref: 'orders',
    navigationPages: ['orders'],
    onnavigate: async () => {
      throw failure;
    },
  });
  await fireEvent.click(getByRole('link', { name: 'Back' }));
  await waitFor(() => expect(document.querySelector('[data-woopify-loading-host]')).toBeNull());
  expect(report).toHaveBeenCalledWith('Woopify navigation failed:', failure);
  report.mockRestore();
});
it('resets only the nearest wrapper and restores its inline margins after the last owner releases', () => {
  const outer = document.createElement('div');
  outer.className = 'wrap';
  outer.style.margin = '30px';
  const wrapper = document.createElement('div');
  wrapper.className = 'wrap kj-wrap kiriof-workspace-shell';
  wrapper.style.setProperty('margin', '12px 20px', 'important');
  wrapper.style.padding = '8px';
  const original = wrapper.style.cssText;
  const a = document.createElement('div'),
    b = document.createElement('div');
  wrapper.append(a, b);
  outer.append(wrapper);
  document.body.append(outer);
  const releaseA = integrateWordPress(a),
    releaseB = integrateWordPress(b);
  expect(wrapper.style.margin).toBe('0px');
  expect(wrapper.style.getPropertyPriority('margin')).toBe('important');
  expect(wrapper.style.padding).toBe('8px');
  expect(outer.style.margin).toBe('30px');
  releaseA();
  releaseA();
  expect(wrapper.style.margin).toBe('0px');
  releaseB();
  expect(wrapper.style.margin).toBe('12px 20px');
  expect(wrapper.style.getPropertyPriority('margin')).toBe('important');
  expect(wrapper.style.padding).toBe('8px');
  expect(original).toContain('12px 20px');
  outer.remove();
});
it('extends the WordPress background through the footer with one rem of bottom spacing', () => {
  const shell = document.createElement('div');
  shell.id = 'wpwrap';
  const content = document.createElement('div');
  content.id = 'wpcontent';
  const body = document.createElement('div');
  body.id = 'wpbody-content';
  const root = document.createElement('div');
  body.append(root);
  content.append(body);
  const footer = document.createElement('div');
  footer.id = 'wpfooter';
  footer.textContent = 'Thank you for creating with WordPress.';
  shell.append(content, footer);
  document.body.append(shell);
  const release = integrateWordPress(root);
  expect(shell).toHaveAttribute('data-woopify-app-shell');
  expect(getComputedStyle(shell).backgroundColor).toBe('rgb(255, 255, 255)');
  expect(getComputedStyle(body).paddingBottom).toBe('16px');
  expect(footer).toHaveTextContent('Thank you for creating with WordPress.');
  release();
  expect(shell).not.toHaveAttribute('data-woopify-app-shell');
  expect(document.querySelector('[data-woopify-app-root-styles]')).toBeNull();
  shell.remove();
});
it('links the logo to home and adds a slash without an automatic back control', async () => {
  const { getByRole, queryByRole, container, rerender } = render(AppRoot, {
    logo: '/brand.svg',
    homeHref: 'plugin-home',
    homeLabel: 'Plugin home',
    title: 'Transactions',
  });
  expect(getByRole('link', { name: 'Plugin home' })).toHaveAttribute(
    'href',
    'admin.php?page=plugin-home',
  );
  expect(container.querySelector('.brand-separator')).toHaveTextContent('/');
  expect(container.querySelector('.brand-separator')).toHaveAttribute('aria-hidden', 'true');
  expect(queryByRole('link', { name: 'Back' })).toBeNull();
  await rerender({ homeHref: undefined, homeLabel: 'Home' });
  expect(getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await rerender({ wordpress: false });
  expect(getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
});
it('keeps the current page non-clickable and updates swapping breadcrumb labels and separators', async () => {
  const { container, queryByRole, getByRole, rerender } = render(AppRoot, {
    title: 'Order #128',
    titleHref: '/orders/128',
    breadcrumbs: [{ label: 'Orders', href: '/orders' }],
  });
  expect(queryByRole('link', { name: 'Order #128' })).toBeNull();
  expect(getByRole('link', { name: 'Orders' })).toHaveAttribute('href', '/orders');
  expect(container.querySelector('[aria-current="page"]')).toHaveTextContent('Order #128');
  expect(container.querySelectorAll('.brand-separator .glyph')).toHaveLength(2);
  await rerender({ title: 'Order #129' });
  expect(container.querySelector('[aria-current="page"]')).toHaveTextContent('Order #129');
  expect(container.querySelector('[aria-current="page"] .swap')).not.toBeNull();
});

it('routes home and breadcrumb clicks through the app router without native navigation', async () => {
  const { vi } = await import('vitest');
  const navigate = vi.fn();
  const { getByRole } = render(AppRoot, {
    navigationPages: ['plugin-transactions'],
    onnavigate: navigate,
    title: '#627',
    breadcrumbs: [{ label: 'Transactions', href: '/transactions' }],
  });
  const home = getByRole('link', { name: 'Home' });
  expect(home).toHaveAttribute('href', 'admin.php?page=plugin-transactions');
  for (const link of [home, getByRole('link', { name: 'Transactions' })]) {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  }
  expect(navigate.mock.calls[0][0]).toBe('plugin-transactions');
  expect(navigate.mock.calls[1][0]).toBe('/transactions');
});
it('hides external WordPress notices only while enabled and restores them on teardown', async () => {
  const content = document.createElement('div');
  content.id = 'wpcontent';
  const notice = document.createElement('div');
  notice.className = 'notice update-nag';
  notice.textContent = 'WordPress update available';
  content.append(notice);
  document.body.append(content);
  const { container, rerender, unmount } = render(AppRoot, {
    target: content,
    props: { title: 'Settings' },
  });
  expect(getComputedStyle(notice).display).toBe('none');
  const appNotice = document.createElement('div');
  appNotice.className = 'notice';
  container.querySelector('.app-content')!.append(appNotice);
  expect(getComputedStyle(appNotice).display).not.toBe('none');
  const late = document.createElement('div');
  late.className = 'error';
  content.prepend(late);
  expect(getComputedStyle(late).display).toBe('none');
  await rerender({ hideAdminNotices: false });
  expect(getComputedStyle(notice).display).not.toBe('none');
  await rerender({ hideAdminNotices: true });
  expect(getComputedStyle(notice).display).toBe('none');
  await unmount();
  expect(document.querySelector('[data-woopify-notice-styles]')).toBeNull();
  expect(notice.isConnected).toBe(true);
  content.remove();
});
