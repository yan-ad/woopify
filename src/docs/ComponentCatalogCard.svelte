<script lang="ts">
  import { docsHref } from './router';
  import { Clickable, Icon, Heading, Paragraph, Stack } from '../lib';
  import { catalogIcons } from './catalog-icons';
  let {
    component,
  }: { component: { name: string; slug: string; family: string; description: string } } = $props();
</script>

<Clickable
  href={docsHref(component.slug)}
  accessibilityLabel={component.name}
  padding="base"
  border="base"
  borderRadius="base"
  background="base"
  inlineSize="fill"
  blockSize="100%"
>
  <Stack gap="small" alignItems="stretch">
    <Stack direction="inline" alignItems="center" justifyContent="space-between">
      <Icon type={catalogIcons[component.family] ?? 'text'} color="subdued" />
      <Icon type="external" size="small" color="subdued" />
    </Stack>
    <Heading>{component.name}</Heading>
    <Paragraph color="subdued">{component.description}</Paragraph>
  </Stack>
</Clickable>
