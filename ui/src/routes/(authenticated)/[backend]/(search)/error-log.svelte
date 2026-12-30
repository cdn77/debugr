<script module lang="ts">
  import type { LogEntry } from '#lib/server/logger.ts';

  export type ErrorProps = {
    log: LogEntry[];
  };
</script>

<script lang="ts">
  import { str } from '#lib/components/task/content/utils.ts';
  import { Button } from '#lib/components/ui/button/index.ts';
  import * as Collapsible from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';

  let { log }: ErrorProps = $props();
  let copied = $state(false);

  $effect(() => {
    if (!copied) {
      return;
    }

    const tmr = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(tmr);
  });

  async function onclick(): Promise<void> {
    await navigator.clipboard.writeText(JSON.stringify(log, null, 2));
    copied = true;
  }
</script>

<div class="flex items-center gap-4">
  <h3 class="px-1 text-destructive">An internal error was encountered during search</h3>
  <Button variant="outline" {onclick}>
    {#if copied}
      Copied!
    {:else}
      Copy diagnostic report
    {/if}
  </Button>
</div>

<div class="flex flex-col">
  {#each log as err}
    <div class="py-4 not-first:border-t">
      {#if typeof err.message === 'string'}
        <p class={err.stack && 'text-destructive'}>{err.message}</p>
      {:else}
        <DataView data={err.message} />
      {/if}
      {#if err.stack}
        <Collapsible.Root>
          <Collapsible.Trigger class="text-sm text-muted-foreground">
            Stack trace <Collapsible.Icon />
          </Collapsible.Trigger>
          <Collapsible.Content
            class="py-1 pl-2 text-xs whitespace-pre-line text-gray-500 dark:text-gray-400"
          >
            {str(err.stack, '\n\n')}
          </Collapsible.Content>
        </Collapsible.Root>
      {/if}
    </div>
  {/each}
</div>
