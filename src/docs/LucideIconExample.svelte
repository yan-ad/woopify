<script lang="ts">
  import { Search, Tag, Package, Pencil, Trash2, Info } from '@lucide/svelte';
  import {
    Icon,
    Button,
    Badge,
    Banner,
    Chip,
    ClickableChip,
    TextField,
    EmailField,
    PasswordField,
    NumberField,
    MoneyField,
    Select,
    EmptyState,
    Section,
    AppRoot,
    Menu,
    Stack,
    Tooltip,
    Clickable,
  } from '../lib';
  import ExampleCard from './ExampleCard.svelte';
  let { name }: { name: string } = $props();
  const uid = $props.id();
  const fields = { TextField, EmailField, PasswordField, NumberField, MoneyField };
  const snippets: Record<string, string> = {
    Icon: '<Icon accessibilityLabel="Search" type={Search} />\n<Icon size="small"><Tag /></Icon>',
    Button:
      '<Button icon={Search}>Search</Button>\n<Button icon={Search} accessibilityLabel="Search products" />',
    Banner:
      '<Banner tone="purple" icon={Package} heading="Delivery update">Your package is ready.</Banner>',
    Badge: '<Badge icon={Tag}>Featured</Badge>',
    Chip: '<Chip>{#snippet graphic()}<Icon><Tag /></Icon>{/snippet}Electronics</Chip>',
    ClickableChip:
      '<ClickableChip>{#snippet graphic()}<Icon><Tag /></Icon>{/snippet}Category</ClickableChip>',
    Select:
      '<Select label="Product" icon={Package} options={[{ value: "tote", label: "Everyday tote" }]} value="tote" />',
    EmptyState:
      '<EmptyState heading="No products yet">\n  {#snippet graphic()}<Icon><Package /></Icon>{/snippet}\n  {#snippet primaryAction()}<Button variant="primary" icon={Package}>Add product</Button>{/snippet}\n  Create your first product.\n</EmptyState>',
    Section:
      '<Section heading="Product details">\n  {#snippet graphic()}<Icon><Package /></Icon>{/snippet}\n  Product information\n</Section>',
    AppRoot:
      '<AppRoot title="Products" menuItems={[{ label: "Edit", icon: Pencil }, { label: "Delete", icon: Trash2, tone: "critical" }]} />',
    Menu: '<Button commandFor="lucide-menu">Product actions</Button>\n<Menu id="lucide-menu">\n  <Button icon={Pencil}>Edit product</Button>\n  <Button icon={Trash2} tone="critical">Delete product</Button>\n</Menu>',
    ButtonGroup:
      '<ButtonGroup>\n  {#snippet secondaryActions()}<Button icon={Pencil}>Edit</Button>{/snippet}\n  {#snippet primaryAction()}<Button icon={Package}>Publish</Button>{/snippet}\n</ButtonGroup>',
    Tooltip:
      '<Tooltip id="lucide-info">Product information</Tooltip>\n<Button icon={Info} interestFor="lucide-info" accessibilityLabel="Product information" />',
    Clickable: '<Clickable href="#products"><Icon><Package /></Icon> Products</Clickable>',
  };
  const markup = $derived(snippets[name] ?? `<${name} label="Product" icon={Package} />`);
  const imported = $derived(
    [
      ...new Set([
        'Icon',
        ...[...markup.matchAll(/<([A-Z]\w*)/g)]
          .map((m) => m[1])
          .filter(
            (name) => !['Search', 'Tag', 'Package', 'Pencil', 'Trash2', 'Info'].includes(name),
          ),
      ]),
    ].join(', '),
  );
  const code = $derived(
    `<script lang="ts">\n  import { ${imported} } from '@yan-ad/woopify';\n  import { Search, Tag, Package, Pencil, Trash2, Info } from '@lucide/svelte';\n<` +
      `/script>\n\n${markup}`,
  );
</script>

<ExampleCard
  index={90}
  sourceCode={code}
  example={{
    title: 'Use custom Lucide icons',
    description:
      name === 'Button'
        ? 'Pass an icon component directly. Omit the button content and provide an accessibilityLabel for a correctly sized icon-only button.'
        : 'Use a Lucide component as the icon prop, or wrap it in Icon inside a graphic snippet. Woopify preserves contextual dimensions and inherited colors.',
    nodes: [],
    warnings: [],
    source: '#icon',
  }}
>
  {#snippet preview()}
    <Stack
      direction="inline"
      gap="base"
      alignItems="center"
      inlineSize={name === 'Section' ? '100%' : undefined}
    >
      {#if name === 'Icon'}<Icon type={Search} accessibilityLabel="Search" /><Icon size="small"
          ><Tag /></Icon
        >
      {:else if name === 'Button' || name === 'ButtonGroup'}<Button icon={Search}>Search</Button
        ><Button icon={Search} accessibilityLabel="Search products" />
      {:else if name === 'Banner'}<Banner tone="purple" icon={Package} heading="Delivery update"
          >Your package is ready.</Banner
        >{:else if name === 'Badge'}<Badge icon={Tag}>Featured</Badge>
      {:else if name === 'Chip'}<Chip
          >{#snippet graphic()}<Icon><Tag /></Icon>{/snippet}Electronics</Chip
        >
      {:else if name === 'ClickableChip'}<ClickableChip
          >{#snippet graphic()}<Icon><Tag /></Icon>{/snippet}Category</ClickableChip
        >
      {:else if name === 'Select'}<Select
          label="Product"
          icon={Package}
          options={[{ value: 'tote', label: 'Everyday tote' }]}
          value="tote"
        />
      {:else if name === 'Section'}<Section heading="Product details"
          >{#snippet graphic()}<Icon><Package /></Icon>{/snippet}Product information</Section
        >
      {:else if name === 'EmptyState'}<EmptyState heading="No products yet"
          >{#snippet graphic()}<Icon><Package /></Icon>{/snippet}{#snippet primaryAction()}<Button
              variant="primary"
              icon={Package}>Add product</Button
            >{/snippet}Create your first product.</EmptyState
        >
      {:else if name === 'Menu' || name === 'AppRoot'}<Button commandFor={`${uid}-menu`}
          >Product actions</Button
        ><Menu id={`${uid}-menu`}
          ><Button icon={Pencil}>Edit product</Button><Button icon={Trash2} tone="critical"
            >Delete product</Button
          ></Menu
        >
      {:else if name === 'Tooltip'}<Tooltip id={`${uid}-tooltip`}>Product information</Tooltip
        ><Button
          icon={Info}
          interestFor={`${uid}-tooltip`}
          accessibilityLabel="Product information"
        />
      {:else if name === 'Clickable'}<Clickable href="#overview"
          ><Icon><Package /></Icon> Products</Clickable
        >
      {:else if Object.hasOwn(fields, name)}{@const Field =
          fields[name as keyof typeof fields]}<Field label="Product" icon={Package} />
      {/if}
    </Stack>
  {/snippet}
</ExampleCard>
