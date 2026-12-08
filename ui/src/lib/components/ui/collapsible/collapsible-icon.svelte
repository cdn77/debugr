<script module lang="ts">
  import type { ClassValue } from 'cn';

  export type CollapsibleIconProps = {
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { cn } from '#lib/utils.ts';

  let { class: className }: CollapsibleIconProps = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  stroke="currentColor"
  fill="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  class={cn(
    'inline-block size-2.5 translate-y-px align-baseline text-gray-400 transition-transform group-hover/collapsible-trigger:text-gray-900 group-data-[state=open]/collapsible-trigger:rotate-90 dark:group-hover/collapsible-trigger:text-gray-100',
    className,
  )}
>
  <path d="M 4 2 L 21 12 L 4 22 Z" />
</svg>
