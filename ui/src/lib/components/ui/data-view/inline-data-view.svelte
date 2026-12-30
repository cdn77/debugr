<script module lang="ts">
  import { count, type ValueInfo } from './utils.ts';

  export type InlineDataViewProps = {
    data: unknown;
  };

  function getMultilinePlaceholder(info: ValueInfo): [string, string, string] {
    switch (info.type) {
      case 'array':
        return ['[', count(info.value, 'item'), ']'];
      case 'object':
        return ['{', count(Object.keys(info.value), 'key'), '}'];
      case 'string':
        return ['<', count(info.value, 'chars'), '>'];
      default:
        throw new Error('never');
    }
  }
</script>

<script lang="ts">
  import { Popover, PopoverContent, PopoverTrigger } from '#lib/components/ui/popover/index.ts';
  import DataView from './data-view.svelte';
  import Render from './render.svelte';
  import Token from './token.svelte';
  import { getValueInfo } from './utils.ts';

  let { data }: InlineDataViewProps = $props();
  let info = $derived(getValueInfo(data));
</script>

<div
  class="relative inline-block rounded-sm border border-input bg-input/20 px-1 font-mono text-xs leading-relaxed text-foreground dark:bg-input/30"
>
  {#if info.multiline}
    <Popover>
      <PopoverTrigger>
        {let [ob, comment, cb] = $derived(getMultilinePlaceholder(info))}
        <Token kind="default">{ob}</Token>
        <Token kind="comment">{comment}</Token>
        <Token kind="default">{cb}</Token>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-lg">
        <DataView {data} />
      </PopoverContent>
    </Popover>
  {:else}
    <Render value={data} />
  {/if}
</div>
