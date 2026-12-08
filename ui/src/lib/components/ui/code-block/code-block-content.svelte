<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements';
  import { ProperlyScrollable } from '#lib/components/ui/properly-scrollable/index.ts';
  import { cn, type WithElementRef } from '#lib/utils.js';
  import CodeBlockLine from './code-block-line.svelte';

  let {
    ref = $bindable(null),
    class: className,
    style,
    code,
    wrap = false,
    lineNumbers = false,
    startLine = 1,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLPreElement>> & {
    /** Plain text to render. Split into lines when `lineNumbers` is set. */
    code?: string;
    wrap?: boolean;
    lineNumbers?: boolean;
    startLine?: number;
  } = $props();

  // A `code` string is split into lines so each one can be numbered.
  const lines = $derived(
    code !== undefined && lineNumbers ? code.replace(/\n$/, '').split('\n') : null,
  );
</script>

{#snippet content()}
  <code
    data-slot="code-block-code"
    class="grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
  >
    {#if lines}
      {#each lines as line, index (index)}
        <CodeBlockLine code={line} />
      {/each}
    {:else if code !== undefined}
      {code}
    {:else}
      {@render children?.()}
    {/if}
  </code>
{/snippet}

<ProperlyScrollable>
  <!-- Whitespace inside a <pre> is rendered, so its content is a snippet defined outside it, where Svelte trims whitespace as usual. -->
  <pre
    bind:this={ref}
    data-slot="code-block-content"
    data-wrap={wrap || undefined}
    data-numbered={lineNumbers || undefined}
    dir="ltr"
    style="counter-reset: line {startLine - 1};{style ?? ''}"
    class={cn(
      'min-h-0 min-w-0 px-3 py-3 text-start font-mono leading-relaxed outline-none group-has-data-[slot=code-block-footer]/code-block:pb-2 group-has-data-[slot=code-block-header]/code-block:pt-2 group-data-[size=sm]/code-block:px-2 group-data-[size=sm]/code-block:py-2 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5 data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap',
      className,
    )}
    {...restProps}>{@render content()}</pre>
</ProperlyScrollable>
