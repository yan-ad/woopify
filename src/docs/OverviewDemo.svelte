<script lang="ts">
  import {
    Box,
    Stack,
    Grid,
    Section,
    Heading,
    Paragraph,
    Text,
    Badge,
    TextField,
    Button,
    ButtonGroup,
    Icon,
  } from '../lib/index';
  let title = $state('Everyday tote');
  let saved = $state(false);
  let published = $state(false);
  let archived = $state(false);
  let duplicated = $state(false);
  function reset() {
    title = 'Everyday tote';
    saved = false;
    published = false;
    archived = false;
    duplicated = false;
  }
</script>

<Box
  border="base"
  borderRadius="large"
  overflow="hidden"
  accessibilityLabel="Woopify component demo"
>
  <Box background="subdued" paddingBlock="small" paddingInline="base">
    <Stack direction="inline" justifyContent="space-between" alignItems="center">
      <Text color="subdued" fontSize="small">your-app.svelte</Text>
      <Text color="subdued" fontSize="small">Native Svelte</Text>
    </Stack>
  </Box>
  <Box background="subdued" padding="large">
    <Stack gap="base" alignItems="stretch">
      <Stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
        <Stack gap="small-100">
          <Heading>Summer collection</Heading>
          <Paragraph color="subdued">A few good things for brighter days.</Paragraph>
        </Stack>
        <ButtonGroup accessibilityLabel="Collection actions">
          {#snippet secondaryActions()}
            <Button onclick={() => (duplicated = true)}
              >{duplicated ? 'Duplicated' : 'Duplicate'}</Button
            >
            <Button onclick={() => (archived = !archived)}
              >{archived ? 'Unarchive' : 'Archive'}</Button
            >
          {/snippet}
          {#snippet primaryAction()}<Button onclick={() => (published = !published)}
              >{published ? 'Published' : 'Publish'}</Button
            >{/snippet}
        </ButtonGroup>
      </Stack>
      <Grid
        gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 300px), 1fr))"
        gap="base"
        alignItems="stretch"
      >
        <Section heading="Product details">
          {#snippet graphic()}<Icon type="product" />{/snippet}
          {#snippet accessory()}<Badge tone={archived ? 'auto' : 'success'}
              >{archived ? 'Archived' : 'Active'}</Badge
            >{/snippet}
          {#snippet secondaryActions()}<Button onclick={() => (saved = !saved)}
              >{saved ? 'Changes saved' : 'Save changes'}</Button
            >{/snippet}
          <Stack gap="base" alignItems="stretch">
            <Paragraph>A soft, everyday essential made from organic cotton.</Paragraph>
            <Section heading="Materials"
              ><Paragraph>100% organic cotton, machine washable.</Paragraph></Section
            >
          </Stack>
        </Section>
        <Section>
          <Stack gap="base" alignItems="stretch">
            <TextField
              label="Product title"
              bind:value={title}
              details="A clear title helps customers find your product."
              oninput={() => (saved = false)}
            />
            <Text color="subdued"
              >{title ? `Current title: ${title}` : 'Your input will appear here'}</Text
            >
            <Button onclick={reset}>Reset demo</Button>
          </Stack>
        </Section>
      </Grid>
    </Stack>
  </Box>
</Box>
