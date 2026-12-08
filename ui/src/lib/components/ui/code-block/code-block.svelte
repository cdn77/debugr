<script module lang="ts">
  import type { ClassValue } from 'cn';

  export type CodeBlockParser = (content: string) => unknown;

  export type CodeBlockProps = {
    content?: string;
    lang?: string;
    class?: ClassValue;
    wrap?: boolean;
    parse?: boolean;
    parser?: CodeBlockParser;
    format?: boolean;
  };
</script>

<script lang="ts">
  import { Render } from '#lib/components/ui/data-view/index.ts';
  import { canFormat, useFormattedContent } from '#lib/hooks/use-formatted-content.svelte.ts';
  import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';
  import { useParsedContent } from '#lib/hooks/use-parsed-content.svelte.ts';
  import { cn } from '#lib/utils.ts';
  import CodeBlockActions from './code-block-actions.svelte';
  import CodeBlockContent from './code-block-content.svelte';
  import CodeBlockCopyButton from './code-block-copy-button.svelte';
  import CodeBlockFormatButton from './code-block-format-button.svelte';
  import CodeBlockLine from './code-block-line.svelte';
  import CodeBlockParseButton from './code-block-parse-button.svelte';
  import CodeBlockRoot from './code-block-root.svelte';
  import CodeBlockWrapButton from './code-block-wrap-button.svelte';

  let {
    content = '',
    lang = 'text',
    wrap = $bindable(false),
    parse = $bindable(false),
    parser,
    format = $bindable(false),
    class: className,
  }: CodeBlockProps = $props();
  const parsed = useParsedContent(
    () => parse,
    () => content,
    () => parser,
  );
  const formatted = useFormattedContent(
    () => format,
    () => content,
    () => lang,
  );
  const lines = useHighlightedCode(
    () => (!parse ? formatted.content : ''),
    () => lang,
  );
</script>

<CodeBlockRoot size="sm" class={cn('[&_[data-slot=properly-scrollable]]:max-h-54', className)}>
  <CodeBlockActions>
    {#if parser}
      <CodeBlockParseButton bind:parse />
    {/if}
    <CodeBlockFormatButton bind:format disabled={parsed.ok || !canFormat(lang)} />
    <CodeBlockWrapButton bind:wrap disabled={parsed.ok} />
    <CodeBlockCopyButton value={formatted.content} />
  </CodeBlockActions>
  <CodeBlockContent
    wrap={!parsed.ok && wrap}
    class="data-parsed:whitespace-normal"
    data-parsed={parsed.ok ? true : undefined}
  >
    {#if parsed.ok}
      <Render value={parsed.result} />
    {:else}
      {#each lines.current as code, index (index)}
        <CodeBlockLine {code} />
      {/each}
    {/if}
  </CodeBlockContent>
</CodeBlockRoot>
