<script module lang="ts">
  import type { ValueInfo } from './utils.ts';

  export type RenderProps = {
    value: unknown;
    info?: ValueInfo;
    depth?: number;
  };
</script>

<script lang="ts">
  import ArrayView from './array.svelte';
  import LiteralView from './literal.svelte';
  import ObjectView from './object.svelte';
  import StringView from './string.svelte';
  import { getValueInfo } from './utils.ts';

  let { value, info: info_, depth = 0 }: RenderProps = $props();
  let info = $derived(info_ ?? getValueInfo(value));
</script>

{#if info.type === 'empty' || info.type === 'boolean' || info.type === 'number'}
  <LiteralView value={info.value} />
{:else if info.type === 'string'}
  <StringView value={info.value} />
{:else if info.type === 'array'}
  <ArrayView value={info.value} {depth} />
{:else if info.type === 'object'}
  <ObjectView value={info.value} {depth} />
{/if}
