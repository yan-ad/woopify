<script lang="ts">
  import { Button, Section, Stack, TextField, useToast } from '../lib';
  import CodePanel from './CodePanel.svelte';
  const toast = useToast();
  const basic =
    `<script lang="ts">\n  import { AppRoot, Page, Section, TextField, Button } from '@yan-ad/woopify';\n  let account = $state('');\n<` +
    `/script>\n\n<AppRoot title="Settings" logo="/assets/logo.svg">\n  <Page heading="Account configuration" inlineSize="large">\n    {#snippet breadcrumbActions()}\n      <Button href="#settings">Settings</Button>\n    {/snippet}\n    {#snippet secondaryActions()}\n      <Button onclick={() => location.reload()}>Refresh</Button>\n    {/snippet}\n    {#snippet primaryAction()}\n      <Button variant="primary" onclick={() => console.log(account)}>Save</Button>\n    {/snippet}\n    <Section heading="Account">\n      <TextField label="Account name" bind:value={account} />\n    </Section>\n  </Page>\n</AppRoot>`;
  const menu =
    `<script lang="ts">\n  import { AppRoot, Page } from '@yan-ad/woopify';\n  import { Settings, Pin, Trash2 } from '@lucide/svelte';\n<` +
    `/script>\n\n<AppRoot\n  logo="/assets/logo.svg"\n  breadcrumbs={[{ label: 'Settings', href: '#settings' }]}\n  menuItems={[\n    { label: 'Manage app', icon: Settings, onClick: () => console.log('Manage') },\n    { label: 'Unpin', icon: Pin, onClick: () => console.log('Unpin') },\n    { label: 'Uninstall', icon: Trash2, tone: 'critical', onClick: () => console.log('Confirm uninstall') },\n  ]}\n>\n  <Page heading="Account configuration">Your content</Page>\n</AppRoot>`;
  const navigation = `<AppRoot\n  navigationPages={['kiriminaja-setting', 'kiriminaja-request-pickup']}\n  onnavigate={(page, url) => {\n    // Delegate to your router, updating rendered state and the URL together.\n    navigate(url.pathname + url.search + url.hash);\n  }}\n>\n  <Page heading="Request pickup">Your content</Page>\n</AppRoot>`;
</script>

<div class="app-root-docs">
  <p>
    AppRoot is the app shell around Page. It renders the sticky app header, integrates with
    WordPress, and scopes theme colors to your app.
  </p>
  <h2>AppHeader: configure it through AppRoot and Page</h2>
  <p>
    <strong>AppHeader is AppRoot’s built-in header, not a separately exported component.</strong> Render
    one AppRoot around your routed Page. Page supplies the heading, breadcrumbActions, secondaryActions,
    and primaryAction snippets; AppRoot renders them in its sticky header without duplicating them inside
    the page.
  </p>
  <CodePanel code={basic} />
  <Section heading="Page content example"
    ><Stack gap="base"
      ><TextField label="Account name" placeholder="Your account" /><Button
        onclick={() => toast.show('Example action — no account was saved')}>Try an action</Button
      ></Stack
    ></Section
  >
  <h2>Header anatomy</h2>
  <ul>
    <li>
      <code>logo</code> renders a 20px image; <code>brand</code> replaces it with a custom snippet.
    </li>
    <li>
      <code>breadcrumbs</code> supplies ancestor links. Page’s <code>breadcrumbActions</code> supplies
      custom navigation controls.
    </li>
    <li>Page’s <code>heading</code> overrides AppRoot’s fallback <code>title</code>.</li>
    <li>
      <code>secondaryActions</code> renders before <code>primaryAction</code>. AppRoot’s own
      <code>actions</code> snippet can add app-wide actions.
    </li>
    <li>
      <code>menuItems</code> configures the three-dot menu; <code>moreActions</code> replaces its contents
      with a custom snippet.
    </li>
    <li>
      <code>backHref</code>, <code>backLabel</code>, and <code>onback</code> enable optional back navigation.
    </li>
  </ul>
  <h2>Logo and overflow actions</h2>
  <CodePanel code={menu} />
  <h2>WordPress integration and theme</h2>
  <p>
    Inside <code>#wpcontent</code>, AppRoot removes WordPress’s outer content padding and uses a
    white background. Content gets 1rem padding on all sides. The 52px header stays below the
    visible WordPress toolbar and shows its subtle bottom border only after scrolling. Styles and
    observers are cleaned up when the component unmounts.
  </p>
  <p>
    <code>primaryColor="auto"</code> reads the active admin-menu background and derives readable
    primary colors. Pass a hex color to override it. <code>wordpress={false}</code> disables the WordPress
    integration and automatic theme detection.
  </p>
  <h2>Client-side admin navigation</h2>
  <p>
    Provide allowed WordPress page IDs and your router callback. <code>navigate</code> below is your application’s
    function, not a Svelte built-in. Import AppRoot and Page as in the first example.
  </p>
  <CodePanel code={navigation} />
  <p>
    Only matching same-origin admin.php pages are intercepted, including sidebar links. Modified
    clicks, downloads, external URLs, and unlisted pages keep native behavior. SaveBar navigation
    guards remain respected.
  </p>
  <h2>Lifecycle and composition</h2>
  <p>
    Page registers header snippets with its nearest AppRoot and unregisters them on teardown. Keep
    one active routed Page per AppRoot. Nested Page examples retain their own headers; standalone
    Page also works without AppRoot. AppRoot does not inject another main landmark or require a
    router. No browser integration runs during SSR.
  </p>
</div>

<style>
  .app-root-docs {
    display: grid;
    gap: 16px;
    min-width: 0;
  }
  h2 {
    margin: 12px 0 0;
    font-size: 20px;
    line-height: 28px;
  }
  p,
  li {
    font-size: 14px;
    line-height: 1.7;
    color: #4a4a4a;
  }
  p,
  ul {
    margin: 0;
  }
  ul {
    padding-inline-start: 20px;
    list-style: disc;
  }
</style>
