<script module lang="ts">
  import type { ButtonProps } from '#lib/components/ui/button/index.ts';

  export type CodeBlockWrapButtonProps = Omit<ButtonProps, 'onclick'> & {
    wrap: boolean;
  };
</script>

<script lang="ts">
  import TextWrapIcon from '@lucide/svelte/icons/text-wrap';
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  let {
    ref = $bindable(null),
    wrap = $bindable(),
    variant = 'ghost',
    size = 'icon-xs',
    class: className,
    ...restProps
  }: CodeBlockWrapButtonProps = $props();

  function onclick(): void {
    wrap = !wrap;
  }
</script>

<Button
  bind:ref
  data-slot="code-block-wrap-button"
  data-active={wrap}
  {variant}
  {size}
  aria-label={wrap ? 'Do not wrap lines' : 'Wrap lines'}
  {onclick}
  class={cn('data-active:border-green-600 data-active:text-green-600', className)}
  {...restProps}
>
  <TextWrapIcon />
</Button>
