<script lang="ts">
  import Icon from '../lib/components/content/Icon.svelte';
  import pages from './reference-pages.json';
  import { sectionId } from './doc-sections';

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

{#snippet inlineText(text: string = '')}
  {@const event = text.match(/^Learn more about the ([a-z]+) event\.$/i)}
  {#if event}Learn more about the <a
      href={`https://developer.mozilla.org/en-US/docs/Web/API/Element/${event[1]}_event`}
      target="_blank"
      rel="noreferrer">{event[1]} event <Icon type="external" size="small" /></a
    >.
  {:else if text.includes('Learn more about handling events.')}{text.replace(
      'Learn more about handling events.',
      '',
    )}Learn more about
    <a href="https://svelte.dev/docs/svelte/basic-markup#Events">handling events</a>.
  {:else}{text}{/if}
{/snippet}
{#snippet declaration(type: string)}
  {#if type.startsWith('CallbackEventListener')}<a
      href="https://svelte.dev/docs/svelte/typescript#Typing-component-props"
      target="_blank"
      rel="noreferrer">CallbackEventListener</a
    >{type.slice('CallbackEventListener'.length)}{:else}{type}{/if}
{/snippet}

{#snippet prose(content: Block[])}
  {#each content as block}
    {#if block.kind === 'paragraph'}<p>{@render inlineText(block.text)}</p>
    {:else if block.kind === 'heading'}<h3>{block.text}</h3>
    {:else if block.kind === 'list'}<ul>
        {#each block.items ?? [] as item}<li>
            {#if item.includes(':')}<strong>{item.slice(0, item.indexOf(':') + 1)}</strong
              >{item.slice(item.indexOf(':') + 1)}{:else}{item}{/if}
          </li>{/each}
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
              {#each page.useCases as item}<li>
                  {#if item.includes(':')}<strong>{item.slice(0, item.indexOf(':') + 1)}</strong
                    >{item.slice(item.indexOf(':') + 1)}{:else}{item}{/if}
                </li>{/each}
            </ul>
          </aside>
        {/if}
      </div>
    {/if}

    {#if section === 'properties'}
      {#if page.properties.length || page.content.length}
        <section class="content-section">
          <div class="section-heading">
            <h2>{page.propertiesTitle ?? 'Properties'}</h2>
          </div>
          <div class="property-list">
            <div class="prose">{@render prose(page.content)}</div>
            {#each page.properties as property}
              <article class="property">
                <div class="property-title">
                  <h3>{property.name}</h3>
                  {#if property.type}<code>{@render declaration(property.type)}</code>{/if}
                  {#if property.defaultValue !== null}<span class="default"
                      >Default: {property.defaultValue}</span
                    >{/if}
                </div>
                <div class="prose">
                  {#each property.description as block}{#if block.kind === 'paragraph'}<p>
                        {@render inlineText(block.text)}
                      </p>{:else if block.kind === 'list'}<ul>
                        {#each block.items ?? [] as item}<li>
                            {#if item.includes(':')}<strong
                                >{item.slice(0, item.indexOf(':') + 1)}</strong
                              >{item.slice(item.indexOf(':') + 1)}{:else}{item}{/if}
                          </li>{/each}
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
                      {#if property.type}<code>{@render declaration(property.type)}</code>{/if}
                      {#if property.defaultValue !== null}<span class="default"
                          >Default: {property.defaultValue}</span
                        >{/if}
                    </div>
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
        <section class="content-section guidance" id={sectionId(item.title)} tabindex="-1">
          <div class="section-heading">
            <h2>{item.title}</h2>
          </div>
          <div class="prose">
            {#each item.content as block}{#if block.kind === 'paragraph'}<p>
                  {block.text}
                </p>{:else if block.kind === 'list'}<ul>
                  {#each block.items ?? [] as entry}<li>
                      {#if entry.includes(':')}<strong
                          >{entry.slice(0, entry.indexOf(':') + 1)}</strong
                        >{entry.slice(entry.indexOf(':') + 1)}{:else}{entry}{/if}
                    </li>{/each}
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
    width: 100%;
    margin: 0;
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
    overflow-wrap: anywhere;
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
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px;
    align-items: start;
    margin: 0 0 32px;
  }
  .prose {
    color: #4a4a4a;
    font-size: 15px;
    line-height: 1.45;
  }
  .prose p {
    font-size: 15px;
    line-height: 1.5;
    margin: 0 0 16px;
  }
  .prose ul,
  .use-cases ul {
    margin: 12px 0 20px;
    padding-left: 32px;
    list-style-type: square;
  }
  .prose li,
  .use-cases li {
    margin: 8px 0;
  }
  .use-cases {
    padding: 16px;
    border: 0;
    border-radius: 8px;
    background: #f9fafb;
    color: #4a4a4a;
    font-size: 15px;
    line-height: 1.5;
  }
  .use-cases ul {
    margin-bottom: 0;
    list-style-type: square;
  }
  .use-cases h2 {
    margin: 0;
    font-size: 17px;
    line-height: 24px;
    font-weight: 600;
    color: #303030;
    text-transform: none;
    letter-spacing: normal;
  }
  .content-section {
    display: block;
    padding: 40px 0;
    max-inline-size: 100%;
  }
  .section-heading {
    margin-bottom: 16px;
  }
  .property-list {
    display: grid;
    gap: 0;
  }
  .property {
    padding: 16px 4px;
    border-top: 1px solid #d8dadd;
  }
  .property:last-child {
    margin-bottom: 0;
    border-bottom: 1px solid #d8dadd;
  }
  .property-title h3 {
    color: var(--woopify-property-name, #21738a);
    font:
      600 14px/22px 'JetBrains Mono',
      ui-monospace,
      monospace;
  }
  .property-title h3::after {
    content: ' •';
    color: #d2d5d8;
  }
  .property-title {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: baseline;
    margin-bottom: 2px;
  }
  .property-title code {
    background: transparent;
    padding: 0;
    margin: 0;
    border: 0;
    box-shadow: none;
    max-width: 100%;
    overflow-wrap: anywhere;
    color: #4a4a4a;
    font:
      13px/1.5 'JetBrains Mono',
      ui-monospace,
      SFMono-Regular,
      Menlo,
      monospace;
    text-align: left;
  }
  .prose a,
  .property-title code a {
    color: #4767a1;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .prose a :global(span) {
    display: inline-flex;
    vertical-align: -2px;
    color: inherit !important;
  }
  .property-title code a {
    color: inherit;
  }
  .prose a:focus-visible,
  .property-title code a:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  .default {
    margin: 0;
    color: #4a4a4a;
    font:
      13px/1.5 'JetBrains Mono',
      ui-monospace,
      monospace;
  }
  .guidance .prose li {
    margin-block: 0 20px;
  }
  .property .prose p:last-child,
  .property .prose ul:last-child {
    margin-bottom: 0;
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
      display: flex;
    }
    .property-title code {
      max-width: 100%;
      margin-top: 0;
      text-align: left;
    }
  }
</style>
