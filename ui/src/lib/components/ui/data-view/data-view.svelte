<script module lang="ts">
  export type DataViewProps = {
    data: unknown;
  };
</script>

<script lang="ts">
  import { ProperlyScrollable } from '#lib/components/ui/properly-scrollable/index.ts';
  import Render from './render.svelte';

  let { data }: DataViewProps = $props();
</script>

<div class="relative rounded-md border border-input bg-input/20 text-foreground dark:bg-input/30">
  <ProperlyScrollable class="max-h-54 rounded-md font-mono text-xs leading-relaxed outline-none">
    <div class="rounded-md p-2">
      <Render value={data} />
    </div>
  </ProperlyScrollable>
</div>
