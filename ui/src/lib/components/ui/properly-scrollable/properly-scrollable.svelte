<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';

  export type ProperlyScrollableProps = {
    class?: ClassValue;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '#lib/utils.ts';

  let { class: className, children }: ProperlyScrollableProps = $props();
  let offsetHeight = $state(0);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class={cn(
    'relative h-[calc(var(--height)*1px)] scroll-fade scrollbar-thin overflow-auto',
    className,
  )}
  data-slot="properly-scrollable"
  tabindex={0}
  style:--height={offsetHeight}
>
  <div class="absolute top-0 left-0 min-w-full" bind:offsetHeight>
    {@render children?.()}
  </div>
</div>
