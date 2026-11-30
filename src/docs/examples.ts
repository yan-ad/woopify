export const defaults: Record<string, Record<string, unknown>> = {
  Button: {},
  ButtonGroup: {},
  Clickable: { padding: 'base', border: 'base', borderRadius: 'base' },
  ClickableChip: { removable: true },
  Link: { href: 'https://shopify.dev', target: '_blank' },
  Menu: { label: 'Product actions' },
  Badge: { tone: 'success' },
  Banner: { heading: 'Your products are ready', tone: 'success', dismissible: true },
  EmptyState: { heading: 'Add your first product' },
  Progress: { value: 0.6, accessibilityLabel: 'Product import' },
  Spinner: { size: 'large', accessibilityLabel: 'Loading products' },
  Checkbox: { label: 'Send order updates', checked: true },
  ChoiceList: {
    label: 'Delivery method',
    options: [
      { label: 'Standard', value: 'standard' },
      { label: 'Express', value: 'express' },
    ],
    values: ['standard'],
  },
  ColorField: { label: 'Brand color', value: '#008060' },
  ColorPicker: { label: 'Brand color', value: '#008060' },
  DateField: { label: 'Launch date', value: '2026-11-30' },
  DatePicker: { label: 'Promotion dates', value: '2026-11-30' },
  DropZone: { label: 'Product images', accept: 'image/*', multiple: true },
  EmailField: { label: 'Contact email', placeholder: 'you@example.com' },
  MoneyField: { label: 'Product price', currencyCode: 'USD', value: '24.00' },
  NumberField: { label: 'Inventory quantity', value: '128', min: 0 },
  PasswordField: { label: 'Account password', autocomplete: 'new-password' },
  SearchField: { label: 'Search products', placeholder: 'Search by title or SKU' },
  Select: {
    label: 'Product status',
    options: [
      { label: 'Draft', value: 'draft' },
      { label: 'Active', value: 'active' },
    ],
    value: 'active',
  },
  Switch: { label: 'Automatic fulfillment', checked: true },
  TextArea: {
    label: 'Product description',
    value: 'A soft everyday essential made with organic cotton.',
    rows: 3,
  },
  TextField: {
    label: 'Product title',
    value: 'Everyday tote',
    details: 'A clear title helps customers find your product.',
  },
  URLField: { label: 'Store website', placeholder: 'https://example.com' },
  Box: { background: 'subdued', padding: 'large', borderRadius: 'base' },
  Divider: {},
  Grid: { gridTemplateColumns: '1fr 1fr', gap: 'base' },
  OrderedList: {},
  Page: { heading: 'Summer collection' },
  QueryContainer: {},
  Section: { heading: 'Product details' },
  Stack: { direction: 'inline', gap: 'base' },
  Table: { caption: 'Products' },
  UnorderedList: {},
  Avatar: { initials: 'JC', alt: 'Jamie Chen', size: 'large' },
  Icon: { type: 'product', size: 'base', accessibilityLabel: 'Product' },
  Image: {
    src: '/product.svg',
    alt: 'Cotton tee',
    inlineSize: '240px',
    aspectRatio: '1',
    objectFit: 'cover',
    borderRadius: 'large',
  },
  Thumbnail: { src: '/product.svg', alt: 'Cotton tee', size: 'large' },
  Chip: { removable: true },
  Heading: { level: 2 },
  Number: { fontSize: 'large-100', fontWeight: 'bold' },
  Paragraph: {},
  Text: { type: 'strong' },
  Modal: { heading: 'Archive product?', open: true },
  Popover: { open: true },
  Tooltip: { content: 'Products are visible when active.' },
};
export const labels: Record<string, string> = {
  Button: 'Button',
  Clickable: 'Summer collection',
  ClickableChip: 'Active products',
  Link: 'Read the documentation',
  Badge: 'Active',
  Banner: 'All the required product details have been added.',
  EmptyState: 'Start building your catalog. Products you add will appear here.',
  Box: 'Free shipping on orders over $50.',
  Chip: 'Summer collection',
  Heading: 'Thoughtfully made essentials',
  Number: '$12,450.00',
  Paragraph:
    'A little care goes a long way. Give your customers a shopping experience that feels considered.',
  Text: 'Made with care.',
  Modal: 'This product will no longer appear in your storefront.',
  Popover: 'Sales this week: $12,840.00',
  Section: 'A soft everyday essential made from organic cotton.',
  Page: 'Curate your collection before publishing.',
  QueryContainer: 'Content responds to the space available.',
};
const voidComponents = [
  'Progress',
  'Spinner',
  'Checkbox',
  'ChoiceList',
  'ColorField',
  'ColorPicker',
  'DateField',
  'DatePicker',
  'DropZone',
  'EmailField',
  'MoneyField',
  'NumberField',
  'PasswordField',
  'SearchField',
  'Select',
  'Switch',
  'TextArea',
  'TextField',
  'URLField',
  'Avatar',
  'Icon',
  'Image',
  'Thumbnail',
  'Divider',
];
export function usage(
  name: string,
  props = defaults[name] ?? {},
  content = labels[name] ?? 'Preview content',
) {
  const attrs = Object.entries(props)
    .filter(([k]) => !['open'].includes(k))
    .map(([k, v]) =>
      typeof v === 'boolean'
        ? v
          ? k
          : `${k}={false}`
        : typeof v === 'string'
          ? `${k}=${JSON.stringify(v)}`
          : `${k}={${JSON.stringify(v)}}`,
    )
    .join('\n  ');
  const start = `<${name}${attrs ? '\n  ' + attrs + '\n' : ''}`;
  let body = content;
  if (['Grid', 'Stack'].includes(name))
    body =
      '\n  <Box padding="base" background="subdued">First item</Box>\n  <Box padding="base" background="subdued">Second item</Box>\n';
  if (name === 'ButtonGroup')
    body = '\n  <Button>Cancel</Button>\n  <Button variant="primary">Save changes</Button>\n';
  if (name === 'Menu')
    body =
      '\n  <Button variant="tertiary">Duplicate product</Button>\n  <Button variant="tertiary">Archive product</Button>\n';
  if (['UnorderedList', 'OrderedList'].includes(name))
    body = '\n  <ListItem>Organic cotton</ListItem>\n  <ListItem>Responsibly made</ListItem>\n';
  if (name === 'Table')
    body =
      '\n  <TableHeaderRow><TableHeader>Product</TableHeader><TableHeader>Stock</TableHeader></TableHeaderRow>\n  <TableBody><TableRow><TableCell>Cotton tee</TableCell><TableCell>128</TableCell></TableRow></TableBody>\n';
  if (name === 'Tooltip')
    body = '\n  {#snippet trigger()}<Button>What does active mean?</Button>{/snippet}\n';
  const imports = [
    name,
    ...(['Grid', 'Stack'].includes(name)
      ? ['Box']
      : name === 'ButtonGroup' || name === 'Menu' || name === 'Tooltip'
        ? ['Button']
        : ['OrderedList', 'UnorderedList'].includes(name)
          ? ['ListItem']
          : name === 'Table'
            ? ['TableHeaderRow', 'TableHeader', 'TableBody', 'TableRow', 'TableCell']
            : []),
  ];
  let code = `<script lang="ts">\n  import { ${imports.join(', ')} } from '@volaris/svelte';\n</script>\n\n`;
  if (['Modal', 'Popover'].includes(name))
    code += `<Button commandFor="example-${name.toLowerCase()}">Open ${name.toLowerCase()}</Button>\n`;
  const overlay = ['Modal', 'Popover'].includes(name) ? ` id="example-${name.toLowerCase()}"` : '';
  code += start + overlay + (voidComponents.includes(name) ? ' />' : `>${body}</${name}>`);
  if (['Modal', 'Popover'].includes(name))
    code = code.replace(`{ ${name} }`, `{ ${name}, Button }`);
  return code;
}
