<script module lang="ts">
  import type { TextRenderOptions } from '#lib/common/config.ts';

  export type TextBlockProps = Omit<TextRenderOptions, 'type'> & {
    data: unknown;
  };
</script>

<script lang="ts">
  import { CodeBlock } from '#lib/components/ui/code-block/index.ts';
  import { InlineDataView } from '#lib/components/ui/data-view/index.ts';
  import ErrorBlock from '../error-block.svelte';
  import { formatContent } from './utils.ts';

  let { style, content, lang, data }: TextBlockProps = $props();
  let formatted = $derived(formatContent(content, data));
</script>

{#if style === 'plain'}
  <p>{formatted}</p>
{:else if style === 'error'}
  <ErrorBlock message={formatted} />
{:else if style === 'code'}
  <InlineDataView data={formatted} />
{:else if style === 'code-block'}
  <CodeBlock content={formatted} parse lang={lang ?? undefined} />
{/if}
