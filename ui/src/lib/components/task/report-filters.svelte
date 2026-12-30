<script module lang="ts">
  import type { ClassValue } from 'cn';
  import { SvelteSet } from 'svelte/reactivity';
  import { builtinEntryTypes } from '#lib/common/builtins.ts';
  import type { EntryTypeDefinition } from '#lib/common/config.ts';
  import type { LogEntry } from '#lib/common/types.ts';
  import type { BackendContext } from '#lib/components/backend/index.ts';

  export class ReportFilter {
    readonly excludeTypes: Set<string> = new SvelteSet();
    readonly excludeLevels: Set<number> = new SvelteSet();

    apply(entries: LogEntry[]): LogEntry[] {
      if (this.excludeTypes.size && this.excludeLevels.size) {
        return entries.filter(
          (entry) => !this.excludeTypes.has(entry.type) && !this.excludeLevels.has(entry.level),
        );
      }

      if (this.excludeTypes.size) {
        return entries.filter((entry) => !this.excludeTypes.has(entry.type));
      }

      if (this.excludeLevels.size) {
        return entries.filter((entry) => !this.excludeLevels.has(entry.level));
      }

      return entries;
    }
  }

  export type ReportFiltersProps = {
    entries: LogEntry[];
    filter: ReportFilter;
    class?: ClassValue;
  };

  function analyzeEntries(
    entries: LogEntry[],
    backend: BackendContext,
  ): [types: Map<string, string>, levels: Map<number, string>] {
    const usedTypes: Set<string> = new Set();
    const usedLevels: Set<number> = new Set();

    for (const entry of entries) {
      usedTypes.add(entry.type);
      usedLevels.add(entry.level);
    }

    const typeMap = new Map([
      ...(Object.entries(builtinEntryTypes) as [string, EntryTypeDefinition][]),
      ...(Object.entries(backend.entryTypes) as [string, EntryTypeDefinition][]),
    ]);

    const levelMap = new Map(
      Iterator.from(backend.levels as Iterable<[string, number]>).map(([label, level]) => [
        level,
        label,
      ]),
    );

    const types = new Map(
      [...usedTypes].sort().map((type) => [type, typeMap.get(type)?.label ?? type]),
    );

    const levels = new Map(
      [...usedLevels].sort().map((level) => [level, levelMap.get(level) ?? String(level)]),
    );

    return [types, levels];
  }
</script>

<script lang="ts">
  import CheckIcon from '@lucide/svelte/icons/check';
  import FunnelIcon from '@lucide/svelte/icons/funnel';
  import { getCurrentBackend } from '#lib/components/backend/index.ts';
  import { levelClass } from '#lib/components/task/index.ts';
  import { badgeVariants } from '#lib/components/ui/badge/index.ts';
  import { cn } from '#lib/utils.ts';

  const backend = getCurrentBackend();
  let { entries, filter, class: className }: ReportFiltersProps = $props();
  let [types, levels] = $derived(analyzeEntries(entries, backend));

  function toggle<T>(set: Set<T>, value: T): void {
    if (!set.delete(value)) {
      set.add(value);
    }
  }
</script>

<div class={cn('flex items-center gap-4 px-2 text-xs', className)}>
  <FunnelIcon class="size-3.5" />
  <div class="flex items-center gap-2">
    <strong>Levels:</strong>
    {#each levels as [level, label] (level)}
      {@render badge(filter.excludeLevels, level, label, levelClass(level))}
    {/each}
  </div>
  <span class="text-muted-foreground">|</span>
  <div class="flex items-center gap-2">
    <strong>Entry types:</strong>
    {#each types as [type, label] (type)}
      {@render badge(filter.excludeTypes, type, label)}
    {/each}
  </div>
</div>

{#snippet badge<T>(set: Set<T>, value: T, label?: string, className?: string)}
  <button
    type="button"
    class={cn(
      badgeVariants({ variant: 'outline' }),
      'cursor-pointer pl-1.5 hover:border-input',
      set.has(value) && 'opacity-60',
      className,
    )}
    onclick={() => toggle(set, value)}
  >
    <CheckIcon class={cn(set.has(value) && 'opacity-0')} />
    {label ?? value}
  </button>
{/snippet}
