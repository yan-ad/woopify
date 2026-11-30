<script lang="ts">
  import Box from '../lib/components/layout/Box.svelte';
  import Divider from '../lib/components/layout/Divider.svelte';
  import Grid from '../lib/components/layout/Grid.svelte';
  import GridItem from '../lib/components/layout/GridItem.svelte';
  import OrderedList from '../lib/components/layout/OrderedList.svelte';
  import UnorderedList from '../lib/components/layout/UnorderedList.svelte';
  import ListItem from '../lib/components/layout/ListItem.svelte';
  import Page from '../lib/components/layout/Page.svelte';
  import QueryContainer from '../lib/components/layout/QueryContainer.svelte';
  import Section from '../lib/components/layout/Section.svelte';
  import Stack from '../lib/components/layout/Stack.svelte';
  import Table from '../lib/components/layout/Table.svelte';
  import TableHeaderRow from '../lib/components/layout/TableHeaderRow.svelte';
  import TableHeader from '../lib/components/layout/TableHeader.svelte';
  import TableBody from '../lib/components/layout/TableBody.svelte';
  import TableRow from '../lib/components/layout/TableRow.svelte';
  import TableCell from '../lib/components/layout/TableCell.svelte';
  import Avatar from '../lib/components/content/Avatar.svelte';
  import Icon from '../lib/components/content/Icon.svelte';
  import Image from '../lib/components/content/Image.svelte';
  import Thumbnail from '../lib/components/content/Thumbnail.svelte';
  import Chip from '../lib/components/content/Chip.svelte';
  import Heading from '../lib/components/content/Heading.svelte';
  import Number from '../lib/components/content/Number.svelte';
  import Paragraph from '../lib/components/content/Paragraph.svelte';
  import Text from '../lib/components/content/Text.svelte';
  let { name }: { name: string } = $props();
  const key = $derived(name.toLowerCase().replace(/[^a-z]/g, ''));
  let tags = $state(['Summer collection', 'Organic cotton']);
  let page = $state(1);
  let saved = $state(false);
  const product = '/product.svg';
</script>

{#snippet action()}<button type="button" onclick={() => (saved = !saved)}
    >{saved ? 'Changes saved' : 'Save changes'}</button
  >{/snippet}
{#snippet inventory()}<Table
    caption="Summer collection inventory"
    variant="list"
    paginate
    hasPreviousPage={page > 1}
    hasNextPage={page < 3}
    onnextpage={() => page++}
    onpreviouspage={() => page--}
  >
    <TableHeaderRow
      ><TableHeader listSlot="primary">Product</TableHeader><TableHeader>Availability</TableHeader
      ><TableHeader format="numeric">Stock</TableHeader><TableHeader format="currency"
        >Price</TableHeader
      ></TableHeaderRow
    >
    <TableBody
      >{#each page === 1 ? [['Essential cotton tee', 'Active', '128', '$24.00'], ['Everyday tote', 'Active', '42', '$18.00']] : page === 2 ? [['Linen shirt', 'Draft', '36', '$48.00'], ['Canvas cap', 'Active', '85', '$22.00']] : [['Weekend sweatshirt', 'Active', '24', '$64.00']] as row}<TableRow
          >{#each row as value}<TableCell>{value}</TableCell>{/each}</TableRow
        >{/each}</TableBody
    >
  </Table><Text color="subdued">Page {page} of 3</Text>{/snippet}
{#if key === 'box'}
  <Box background="subdued" border="base" borderRadius="large" padding="large"
    ><Stack gap="small"
      ><Heading>Shipping offer</Heading><Paragraph>Free shipping on orders over $50.</Paragraph
      ></Stack
    ></Box
  >
{:else if key === 'divider'}
  <Stack gap="base"
    ><Heading>Store details</Heading><Paragraph>Northstar Supply · San Francisco</Paragraph><Divider
    /><Stack direction="inline" gap="base"
      ><Text>Privacy policy</Text><Divider direction="block" color="strong" /><Text
        >Terms of service</Text
      ></Stack
    ></Stack
  >
{:else if key === 'grid' || key === 'griditem'}
  <QueryContainer
    ><Grid gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 160px), 1fr))" gap="base"
      >{#each ['Total sales', 'Orders', 'Conversion rate'] as label, i}<GridItem
          ><Box background="subdued" padding="base" borderRadius="base"
            ><Stack gap="small"
              ><Text color="subdued">{label}</Text><Heading fontSize="large-300"
                >{['$12,450', '248', '3.8%'][i]}</Heading
              ></Stack
            ></Box
          ></GridItem
        >{/each}</Grid
    ></QueryContainer
  >
{:else if key === 'orderedlist'}
  <OrderedList
    ><ListItem>Add your first product.</ListItem><ListItem>Set up payment methods.</ListItem
    ><ListItem>Publish your online store.</ListItem></OrderedList
  >
{:else if key === 'unorderedlist' || key === 'listitem'}
  <UnorderedList
    ><ListItem>100% organic cotton</ListItem><ListItem>Responsibly made</ListItem><ListItem
      >Free returns within 30 days</ListItem
    ></UnorderedList
  >
{:else if key === 'page'}
  <Page heading="Summer collection" primaryAction={action}
    >{#snippet accessory()}<Chip>Draft</Chip>{/snippet}{#snippet secondaryActions()}<button
        type="button"
        onclick={() => window.print()}>Print</button
      >{/snippet}{#snippet aside()}<Section heading="Publishing"
        ><Paragraph>This collection will be available on your online store.</Paragraph></Section
      >{/snippet}<Section heading="Collection details"
      ><Paragraph
        >Lightweight essentials for brighter days. Curate your collection before publishing.</Paragraph
      ></Section
    ></Page
  >
{:else if key === 'querycontainer'}
  <div class="resizable">
    <QueryContainer containerName="product-card"
      ><Grid gridTemplateColumns="@container (inline-size > 400px) 1fr 1fr 1fr, 1fr" gap="small"
        >{#each ['Products', 'Customers', 'Orders'] as label}<Box
            background="subdued"
            borderRadius="base"
            padding="base">{label}</Box
          >{/each}</Grid
      ></QueryContainer
    >
  </div>
  <Paragraph color="subdued"
    >Resize the panel from its lower corner to see the grid respond to its container.</Paragraph
  >
{:else if key === 'section'}
  <Section
    heading="Product details"
    subheading="The information customers see in your store."
    primaryAction={action}
    >{#snippet graphic()}<Icon type="product" />{/snippet}{#snippet accessory()}<Chip>Active</Chip
      >{/snippet}<Stack gap="base"
      ><Paragraph>A soft, everyday essential made from organic cotton.</Paragraph><Section
        heading="Materials"><Paragraph>100% organic cotton, machine washable.</Paragraph></Section
      ></Stack
    ></Section
  >
{:else if key === 'stack'}
  <Stack direction="inline" gap="base" alignItems="center" justifyContent="space-between"
    ><Stack direction="inline" gap="small" alignItems="center"
      ><Avatar initials="JC" alt="Jamie Chen" /><Stack gap="none"
        ><Text type="strong">Jamie Chen</Text><Text color="subdued">Store owner</Text></Stack
      ></Stack
    ><Chip>Online</Chip></Stack
  >
{:else if key.startsWith('table')}
  {@render inventory()}
{:else if key === 'avatar'}
  <Stack direction="inline" gap="base" alignItems="center"
    ><Avatar size="small" initials="JL" alt="Jordan Lee" /><Avatar
      initials="AC"
      alt="Alex Chen"
    /><Avatar size="large" alt="Staff member" /><Avatar
      size="large-100"
      src="/avatar.svg"
      alt="Customer portrait"
    /></Stack
  >
{:else if key === 'icon'}
  <Stack direction="inline" gap="large" alignItems="center"
    >{#each ['search', 'product', 'cart', 'delivery', 'settings', 'check-circle', 'alert-triangle', 'delete'] as type}<Stack
        gap="small"
        alignItems="center"
        ><Icon
          {type}
          tone={type === 'check-circle'
            ? 'success'
            : type === 'alert-triangle'
              ? 'warning'
              : 'auto'}
          accessibilityLabel={type}
        /><Text fontSize="small" color="subdued">{type}</Text></Stack
      >{/each}</Stack
  >
{:else if key === 'image'}
  <Image
    src={product}
    alt="White cotton T-shirt on a hanger"
    inlineSize="280px"
    aspectRatio="4 / 3"
    objectFit="cover"
    borderRadius="large"
  />
{:else if key === 'thumbnail'}
  <Stack direction="inline" gap="base" alignItems="center"
    ><Thumbnail src={product} alt="White cotton T-shirt" size="large-100" /><Stack gap="small"
      ><Text type="strong">Essential cotton tee</Text><Text color="subdued">White / Medium</Text
      ></Stack
    ><Thumbnail alt="Product image unavailable" /></Stack
  >
{:else if key === 'chip'}
  <Stack gap="small"
    ><Stack direction="inline" gap="small"
      >{#each tags as tag}<Chip
          removable
          accessibilityLabel={tag}
          onremove={() => (tags = tags.filter((t) => t !== tag))}
          >{#snippet graphic()}<Icon type="tag" size="small" />{/snippet}{tag}</Chip
        >{/each}<Chip color="subdued">Featured</Chip></Stack
    >{#if tags.length < 2}<button
        type="button"
        onclick={() => (tags = ['Summer collection', 'Organic cotton'])}>Reset tags</button
      >{/if}</Stack
  >
{:else if key === 'heading'}
  <Stack gap="base"
    ><Heading level={2} fontSize="large-400">Build something memorable</Heading><Heading
      level={3}
      fontSize="large-200">Thoughtfully made essentials</Heading
    ><Heading level={4}>Product details</Heading></Stack
  >
{:else if key === 'number'}
  <Stack gap="small"
    ><Text color="subdued">Total sales this month</Text><Number
      fontSize="large-100"
      fontWeight="bold">$12,450.00</Number
    ><Number tone="success">+18.6%</Number><Divider /><Stack
      direction="inline"
      justifyContent="space-between"><Text>Orders</Text><Number>248</Number></Stack
    ></Stack
  >
{:else if key === 'paragraph'}
  <Stack gap="base"
    ><Paragraph
      >Welcome to your store. Everything you need to create a remarkable shopping experience is
      right here.</Paragraph
    ><Paragraph color="subdued"
      >Start by adding products, customizing your storefront, and connecting a payment provider.</Paragraph
    ><Paragraph tone="success">Your store is ready to accept orders.</Paragraph></Stack
  >
{:else if key === 'text'}
  <Stack gap="small"
    ><Text>Comfortable essentials for every day.</Text><Text type="strong">Made with care.</Text
    ><Text color="subdued" fontSize="small">Designed in California · Ships worldwide</Text><Text
      tone="critical">Only 2 items left in stock.</Text
    ></Stack
  >
{:else}<Paragraph>Select a layout or content component to explore its live example.</Paragraph>{/if}

<style>
  @reference 'tailwindcss';
  button {
    @apply rounded-lg border border-solid border-[#c9c9c9] bg-white px-3 py-2 text-[#303030];
    font: inherit;
    font-size: 0.8125rem;
    cursor: pointer;
  }
  button:hover {
    background: #f7f7f7;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  .resizable {
    resize: horizontal;
    overflow: auto;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 180px;
    box-sizing: border-box;
    border: 1px dashed #b5b5b5;
    padding: 16px;
    border-radius: 8px;
    margin-block-end: 12px;
  }
</style>
