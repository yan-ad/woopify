<script lang="ts">
  import Button from '../src/lib/components/actions/Button.svelte';
  import Link from '../src/lib/components/actions/Link.svelte';
  import Banner from '../src/lib/components/feedback/Banner.svelte';
  import Modal from '../src/lib/components/overlays/Modal.svelte';
  import Popover from '../src/lib/components/overlays/Popover.svelte';
  let {
    onclick,
    ondismiss,
    onafterhide,
    onshow,
    onhide,
    onaftertoggle,
  }: {
    onclick?: (event: MouseEvent) => void;
    ondismiss?: (event: Event) => void;
    onafterhide?: () => void;
    onshow?: () => void;
    onhide?: () => void;
    onaftertoggle?: () => void;
  } = $props();
</script>

<Button {onclick}>Save changes</Button>
<Button disabled {onclick}>Disabled action</Button>
<Button loading {onclick}>Loading action</Button>
<Button href="/products" target="_blank">Products</Button>
<Button href="javascript:alert(1)">Unsafe button</Button>
<Link href="data:text/html,bad">Unsafe link</Link>
<Link href="/orders" target="_blank">Orders</Link>
<Banner heading="Saved" dismissible {ondismiss} {onafterhide}>Your changes were saved.</Banner>
<Button commandFor="test-modal" command="--show">Open modal</Button>
<Button commandFor="test-modal" command="--show" onclick={(event) => event.preventDefault()}
  >Prevent modal</Button
>
<Modal id="test-modal" heading="Edit product" {onshow} {onhide}>
  <Button commandFor="test-modal" command="--hide">Finish editing</Button>
</Modal>
<Button commandFor="test-popover" command="--toggle">Toggle actions</Button>
<Popover id="test-popover" accessibilityLabel="Product actions" {onshow} {onhide} {onaftertoggle}>
  <Button commandFor="test-popover" command="--hide">Hide actions</Button>
</Popover>
