<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { ButtonSize, ButtonVariant } from './button.svelte';

  export type PageLinkProps = {
    size?: ButtonSize;
    variant?: ButtonVariant;
    class?: ClassValue;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import CheckIcon from '@lucide/svelte/icons/check';
  import LinkIcon from '@lucide/svelte/icons/link';
  import * as Tooltip from '#lib/components/ui/tooltip/index.ts';
  import { cn } from '#lib/utils.ts';
  import { page } from '$app/state';
  import Button from './button.svelte';

  let { variant = 'outline', size = 'icon', class: className, children }: PageLinkProps = $props();
  let copied = $state(false);

  $effect(() => {
    if (!copied) {
      return;
    }

    const tmr = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(tmr);
  });

  async function onclick(): Promise<void> {
    await navigator.clipboard.writeText(page.url.href);
    copied = true;
  }
</script>

<Button {variant} {size} class={cn(className)} {onclick}>
  {#if copied}
    <CheckIcon />
  {:else}
    <LinkIcon />
  {/if}

  {#snippet tooltip()}
    {#if copied}
      Copied!
    {:else if children}
      {@render children()}
    {:else}
      Click to copy page URL
    {/if}
  {/snippet}
</Button>
