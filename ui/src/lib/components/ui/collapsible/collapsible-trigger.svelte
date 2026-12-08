<script lang="ts">
  import { Collapsible as CollapsiblePrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.ts';
  import CollapsibleIcon from './collapsible-icon.svelte';

  let {
    ref = $bindable(null),
    class: className,
    child,
    children,
    ...restProps
  }: CollapsiblePrimitive.TriggerProps = $props();
</script>

<CollapsiblePrimitive.Trigger
  bind:ref
  data-slot="collapsible-trigger"
  class={cn('group/collapsible-trigger cursor-pointer text-start', className)}
  {child}
  {...restProps}
>
  {#if children}
    {@render children()}
  {:else}
    <CollapsibleIcon />
  {/if}
</CollapsiblePrimitive.Trigger>
