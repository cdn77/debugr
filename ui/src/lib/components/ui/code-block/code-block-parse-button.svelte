<script module lang="ts">
  import type { ButtonProps } from '#lib/components/ui/button/index.ts';

  export type CodeBlockParseButtonProps = Omit<ButtonProps, 'onclick'> & {
    parse: boolean;
  };
</script>

<script lang="ts">
  import FolderTreeIcon from '@lucide/svelte/icons/folder-tree';
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  let {
    ref = $bindable(null),
    parse = $bindable(),
    variant = 'ghost',
    size = 'icon-xs',
    class: className,
    ...restProps
  }: CodeBlockParseButtonProps = $props();

  function onclick(): void {
    parse = !parse;
  }
</script>

<Button
  bind:ref
  data-slot="code-block-parse-button"
  data-active={parse}
  {variant}
  {size}
  aria-label={parse ? 'Show original' : 'Parse'}
  {onclick}
  class={cn('data-active:border-green-600 data-active:text-green-600', className)}
  {...restProps}
>
  <FolderTreeIcon />
</Button>
