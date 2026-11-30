<script lang="ts">
  import pages from './reference-pages.json';

  type Block = { kind: 'paragraph' | 'heading' | 'list'; text?: string; items?: string[] };
  type Property = {
    name: string;
    type: string;
    defaultValue: string | null;
    description: Block[];
    paragraphs: string[];
  };
  type Page = {
    name: string;
    title: string;
    intro: Block[];
    useCases: string[];
    propertiesTitle: string | null;
    properties: Property[];
    content: Block[];
    subsections: { title: string; content: Block[]; properties: Property[] }[];
    guidance: { title: string; content: Block[] }[];
  };

  let {
    name,
    section = 'properties',
  }: { name: string; section?: 'intro' | 'properties' | 'guidance' } = $props();
  const page = $derived((pages.pages as unknown as Record<string, Page>)[name]);
</script>

{#snippet prose(content: Block[])}
  {#each content as block}
    {#if block.kind === 'paragraph'}<p>{block.text}</p>
    {:else if block.kind === 'heading'}<h3>{block.text}</h3>
    {:else if block.kind === 'list'}<ul>
        {#each block.items ?? [] as item}<li>{item}</li>{/each}
      </ul>{/if}
  {/each}
{/snippet}

{#if page}
  <div class="reference-page">
    {#if section === 'intro'}
      <div class="intro-grid">
        <div class="prose">{@render prose(page.intro)}</div>
        {#if page.useCases.length}
          <aside class="use-cases" aria-label="Use cases">
            <h2 class="eyebrow">Use cases</h2>
            <ul>
              {#each page.useCases as item}<li>{item}</li>{/each}
            </ul>
          </aside>
        {/if}
      </div>
    {/if}

    {#if section === 'properties'}
      {#if page.properties.length || page.content.length}
        <section class="content-section">
          <div class="section-heading">
            <p class="eyebrow">API surface</p>
            <h2>{page.propertiesTitle ?? 'Properties'}</h2>
          </div>
          <div class="property-list">
            <div class="prose">{@render prose(page.content)}</div>
            {#each page.properties as property}
              <article class="property">
                <div class="property-title">
                  <h3>{property.name}</h3>
                  {#if property.type}<code>{property.type}</code>{/if}
                </div>
                {#if property.defaultValue !== null}<p class="default">
                    Default: {property.defaultValue}
                  </p>{/if}
                <div class="prose">
                  {#each property.description as block}{#if block.kind === 'paragraph'}<p>
                        {block.text}
                      </p>{:else if block.kind === 'list'}<ul>
                        {#each block.items ?? [] as item}<li>{item}</li>{/each}
                      </ul>{/if}{/each}
                </div>
              </article>
            {/each}
          </div>
        </section>
      {/if}
      {#each page.subsections as subsection}
        {#if subsection.properties.length || subsection.content.length}
          <section class="content-section nested-section">
            <div class="section-heading"><h2>{subsection.title}</h2></div>
            <div>
              <div class="prose">{@render prose(subsection.content)}</div>
              <div class="property-list">
                {#each subsection.properties as property}
                  <article class="property">
                    <div class="property-title">
                      <h3>{property.name}</h3>
                      {#if property.type}<code>{property.type}</code>{/if}
                    </div>
                    {#if property.defaultValue !== null}<p class="default">
                        Default: {property.defaultValue}
                      </p>{/if}
                    <div class="prose">{@render prose(property.description)}</div>
                  </article>
                {/each}
              </div>
            </div>
          </section>
        {/if}
      {/each}
    {:else if section === 'guidance'}
      {#each page.guidance as item}
        <section class="content-section guidance">
          <div class="section-heading">
            <p class="eyebrow">Guidance</p>
            <h2>{item.title}</h2>
          </div>
          <div class="prose">
            {#each item.content as block}{#if block.kind === 'paragraph'}<p>
                  {block.text}
                </p>{:else if block.kind === 'list'}<ul>
                  {#each block.items ?? [] as entry}<li>{entry}</li>{/each}
                </ul>{:else if block.kind === 'heading'}<h3>{block.text}</h3>{/if}{/each}
          </div>
        </section>
      {/each}
    {/if}
  </div>
{:else}
  <p class="missing">Reference content unavailable.</p>
{/if}

<style>
  .reference-page,
  .reference-page :global(*) {
    box-sizing: border-box;
  }
  .reference-page {
    max-width: 1080px;
    margin: 0 auto;
    padding: 0;
    color: #202223;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  }
  .eyebrow {
    margin: 0 0 12px;
    color: #6d7175;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }
  h2 {
    margin: 0;
    font-size: 28px;
    letter-spacing: -0.025em;
    line-height: 1.2;
  }
  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }
  .intro-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(240px, 0.55fr);
    gap: 64px;
    align-items: start;
    margin-top: 0;
  }
  .prose {
    color: #5c6065;
    font-size: 15px;
    line-height: 1.65;
  }
  .prose p {
    margin: 0 0 16px;
  }
  .prose ul,
  .use-cases ul {
    margin: 12px 0 20px;
    padding-left: 21px;
  }
  .prose li,
  .use-cases li {
    margin: 8px 0;
  }
  .use-cases {
    padding: 22px 24px;
    border: 1px solid #e1e3e5;
    border-radius: 12px;
    background: #f6f6f7;
    color: #42474c;
    font-size: 14px;
    line-height: 1.5;
  }
  .use-cases ul {
    margin-bottom: 0;
  }
  .content-section {
    display: grid;
    grid-template-columns: 210px minmax(0, 1fr);
    gap: 56px;
    padding: 56px 0;
    border-bottom: 1px solid #e1e3e5;
  }
  .section-heading {
    padding-top: 3px;
  }
  .property-list {
    display: grid;
    gap: 0;
  }
  .property {
    padding: 0 0 30px;
    margin-bottom: 30px;
    border-bottom: 1px solid #eceeef;
  }
  .property:last-child {
    margin-bottom: 0;
    border-bottom: 0;
  }
  .property-title {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    align-items: baseline;
    margin-bottom: 10px;
  }
  code {
    max-width: 55%;
    overflow-wrap: anywhere;
    color: #006e52;
    font:
      12px/1.45 ui-monospace,
      SFMono-Regular,
      Menlo,
      monospace;
    text-align: right;
  }
  .default {
    margin: 0 0 10px;
    color: #8a6116;
    font-size: 12px;
  }
  .nested-section {
    padding-top: 48px;
  }
  .missing {
    padding: 32px;
    color: #6d7175;
  }
  @media (max-width: 720px) {
    .reference-page {
      padding: 0;
    }
    .intro-grid,
    .content-section {
      grid-template-columns: 1fr;
      gap: 24px;
    }
    .content-section {
      padding: 40px 0;
    }
    .property-title {
      display: block;
    }
    code {
      display: block;
      max-width: none;
      margin-top: 8px;
      text-align: left;
    }
  }
</style>
