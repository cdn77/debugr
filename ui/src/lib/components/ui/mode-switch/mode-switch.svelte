<script module lang="ts">
  import type { ClassValue } from 'cn';

  export type ModeSwitchProps = {
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import MoonIcon from '@lucide/svelte/icons/moon';
  import SunIcon from '@lucide/svelte/icons/sun';
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';
  import { isDark, toggleDark } from './mode-switch.svelte.ts';

  let { class: className }: ModeSwitchProps = $props();
</script>

<Button variant="ghost" size="icon" onclick={toggleDark} class={cn(className)}>
  {#if isDark()}
    <SunIcon />
  {:else}
    <MoonIcon />
  {/if}
</Button>
