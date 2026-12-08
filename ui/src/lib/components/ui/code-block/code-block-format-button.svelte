<script module lang="ts">
  import type { ButtonProps } from '#lib/components/ui/button/index.ts';

  export type CodeBlockFormatButtonProps = Omit<ButtonProps, 'onclick'> & {
    format: boolean;
  };
</script>

<script lang="ts">
  import CurlyBracesIcon from '@lucide/svelte/icons/curly-braces';
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  let {
    ref = $bindable(null),
    format = $bindable(),
    variant = 'ghost',
    size = 'icon-xs',
    class: className,
    ...restProps
  }: CodeBlockFormatButtonProps = $props();

  function onclick(): void {
    format = !format;
  }
</script>

<Button
  bind:ref
  data-slot="code-block-format-button"
  data-active={format}
  {variant}
  {size}
  aria-label={format ? 'Show original' : 'Pretty print'}
  {onclick}
  class={cn('data-active:border-green-600 data-active:text-green-600', className)}
  {...restProps}
>
  <CurlyBracesIcon />
</Button>
