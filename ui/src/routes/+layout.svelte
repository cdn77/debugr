<script lang="ts">
  import './layout.css';
  import favicon from '#lib/assets/favicon.svg';
  import { TooltipProvider } from '#lib/components/ui/tooltip/index.ts';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <title>Debugr log viewer</title>
  <link rel="icon" href={favicon} />
</svelte:head>

<TooltipProvider>
  {@render children()}
</TooltipProvider>
