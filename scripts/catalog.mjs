import fs from 'node:fs';
const families = {
  actions: ['Actions', 'actions', 'Button ButtonGroup Clickable ClickableChip Link Menu'],
  feedback: [
    'Feedback',
    'feedback-and-status-indicators',
    'Badge Banner EmptyState Progress Spinner',
  ],
  forms: [
    'Forms',
    'forms',
    'Checkbox ChoiceList ColorField ColorPicker DateField DatePicker DropZone EmailField MoneyField NumberField PasswordField SearchField Select Switch TextArea TextField URLField',
  ],
  layout: [
    'Layout',
    'layout-and-structure',
    'Box Divider Grid OrderedList Page QueryContainer Section Stack Table UnorderedList',
  ],
  content: ['Media', '', 'Avatar Icon Image Thumbnail Chip Heading Number Paragraph Text'],
  overlays: ['Overlays', 'overlays', 'Modal Popover Tooltip'],
};
const descriptions = {
  Button: 'Trigger an action, submit a form, or navigate to another page.',
  ButtonGroup: 'Arrange related actions with consistent spacing and hierarchy.',
  Clickable: 'Make a custom surface interactive without losing native button semantics.',
  ClickableChip: 'Apply filters and perform compact, contextual actions.',
  Link: 'Navigate between pages or trigger an inline action.',
  Menu: 'Keep resource actions together in a contextual overlay.',
  Badge: 'Communicate the status of a resource at a glance.',
  Banner: 'Bring important information and next steps into focus.',
  EmptyState: 'Explain what comes next when there is nothing to show.',
  Progress: 'Show how far a measurable task has advanced.',
  Spinner: 'Indicate that an action or content is loading.',
  Checkbox: 'Let people select one or more independent options.',
  ChoiceList: 'Present a set of choices for single or multiple selection.',
  ColorField: 'Choose a color visually or enter its hexadecimal value.',
  ColorPicker: 'Explore a color palette and adjust opacity.',
  DateField: 'Collect a date with a native, accessible input.',
  DatePicker: 'Select a day, multiple days, or a date range from a calendar.',
  DropZone: 'Upload files by browsing or dragging them into a target.',
  EmailField: 'Collect an email address with the right keyboard and autofill.',
  MoneyField: 'Collect a decimal monetary value with currency context.',
  NumberField: 'Collect a number with minimum, maximum, and step constraints.',
  PasswordField: 'Collect sensitive information with an optional visibility toggle.',
  SearchField: 'Enter a query to find and filter resources.',
  Select: 'Choose one option from a compact native dropdown.',
  Switch: 'Turn a setting on or off.',
  TextArea: 'Collect longer, multi-line text.',
  TextField: 'Collect short text, titles, and identifiers.',
  URLField: 'Collect a website address with native URL validation.',
  Box: 'Build a surface with explicit, constrained layout props.',
  Divider: 'Separate related content without adding visual noise.',
  Grid: 'Arrange content in responsive rows and columns.',
  OrderedList: 'Present related steps in a meaningful sequence.',
  Page: 'Give a page a heading, actions, and a consistent content layout.',
  QueryContainer: 'Respond to available container space rather than viewport size.',
  Section: 'Group related information with a heading and optional actions.',
  Stack: 'Arrange content horizontally or vertically with consistent gaps.',
  Table: 'Compare structured information with a semantic data table.',
  UnorderedList: 'Present a group of related, unordered items.',
  Avatar: 'Represent a person with a profile image or initials.',
  Icon: 'Communicate actions and concepts with Lucide or custom icon components.',
  Image: 'Display an image with explicit sizing and presentation.',
  Thumbnail: 'Show a compact product or media preview.',
  Chip: 'Label, categorize, and remove user-supplied keywords.',
  Heading: 'Create a clear and accessible content hierarchy.',
  Number: 'Align numeric values using tabular numerals.',
  Paragraph: 'Display a block of readable, consistent body text.',
  Text: 'Apply emphasis and semantic tones to inline text.',
  Modal: 'Focus attention on a workflow in a native modal dialog.',
  Popover: 'Show contextual content beside a trigger without blocking the page.',
  Tooltip: 'Provide a brief explanation on hover or keyboard focus.',
};
const slug = (s) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/^URL/, 'Url')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
let exports = [];
let catalog = [];
for (const [family, [category, base, names]] of Object.entries(families))
  for (const name of names.split(' ')) {
    const file = `src/lib/components/${family}/${name}.svelte`;
    const source = fs.readFileSync(file, 'utf8');
    const actual = [
      ...source.matchAll(/\blet\s*\{([\s\S]*?)\}\s*:\s*[\w<>]+\s*=\s*\$props\(/g),
    ].flatMap((m) =>
      m[1]
        .split(',')
        .map((x) => x.trim().split(/[=:\s]/)[0])
        .filter((x) => x && !x.startsWith('...')),
    );
    let section = base;
    if (family === 'content')
      section = ['Avatar', 'Icon', 'Image', 'Thumbnail'].includes(name)
        ? 'media-and-visuals'
        : 'typography-and-content';
    if (name === 'Tooltip') section = 'typography-and-content';
    const s = slug(name);
    let refPath = `docs/reference/${section}-${s}.md`;
    if (!fs.existsSync(refPath)) {
      const temp = family === 'forms' ? `/tmp/woopify-${s}.md` : `/tmp/woopify-layout-refs/${s}.md`;
      if (fs.existsSync(temp)) fs.copyFileSync(temp, refPath);
    }
    let reference = fs.existsSync(refPath) ? fs.readFileSync(refPath, 'utf8') : '';
    const props = [
      ...reference.matchAll(
        /^\* \*\*([\w]+)\*\*\n\n\s+\*\*([^\n]+)\*\*([\s\S]*?)(?=\n\* \*\*|\n###|\n##|$)/gm,
      ),
    ].map((m) => ({
      name: m[1],
      type: m[2].replaceAll('\\', ''),
      description: m[3]
        .replace(/\*\*Default:.*?\*\*/s, '')
        .trim()
        .split('\n\n')[0]
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replaceAll('`', ''),
      defaultValue: m[3].match(/\*\*Default:\s*(.*?)\*\*/)?.[1] ?? '',
      supported: actual.includes(m[1]),
    }));
    catalog.push({
      name,
      slug: s,
      category,
      family,
      description: descriptions[name],
      source: `https://shopify.dev/docs/api/app-home/latest/web-components/${section}/${s}`,
      props,
      actual,
    });
  }
for (const [family] of Object.entries(families))
  for (const file of fs
    .readdirSync(`src/lib/components/${family}`)
    .filter((f) => f.endsWith('.svelte') && !['Field.svelte', 'FieldShell.svelte'].includes(f))) {
    const name = file.replace('.svelte', '');
    exports.push(`export { default as ${name} } from './components/${family}/${file}';`);
  }
fs.writeFileSync(
  'src/lib/index.ts',
  exports.join('\n') +
    "\nexport type { LockedProps, ChildrenProps, Tone, Size, Spacing } from './types';\nexport type { FieldProps } from './components/forms/props';\nexport type { ButtonProps } from './components/actions/Button.svelte';\n",
);
const local = JSON.parse(fs.readFileSync('src/docs/catalog.json', 'utf8')).filter((entry) =>
  entry.source?.startsWith('#'),
);
fs.writeFileSync('src/docs/catalog.json', JSON.stringify([...catalog, ...local], null, 2) + '\n');
console.log(`Catalog: ${catalog.length} components; ${exports.length} exports.`);
