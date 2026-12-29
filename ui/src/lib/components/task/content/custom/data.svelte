<script module lang="ts">
  import type { DataRenderOptions } from '#lib/common/config.ts';

  export type DataBlockProps = Omit<DataRenderOptions, 'type'> & {
    data: unknown;
  };
</script>

<script lang="ts">
  import * as Collapsible from '#lib/components/ui/collapsible/index.ts';
  import { DataView } from '#lib/components/ui/data-view/index.ts';
  import { resolvePath } from '#lib/expression-parser/index.ts';

  let { title, expand, properties, data: src }: DataBlockProps = $props();
  let data = $derived(
    Object.fromEntries(
      Array.isArray(properties)
        ? properties.map((path) => [path, resolvePath(src, path)])
        : Object.entries(properties).map(([key, path]) => [key, resolvePath(src, path)]),
    ),
  );
  let items = $derived((Array.isArray(data) ? data : Object.keys(data)).length);
</script>

{#if title?.length}
  <Collapsible.Root open={expand ?? items < 5}>
    <Collapsible.Trigger>
      {title}
      <Collapsible.Icon />
    </Collapsible.Trigger>
    <Collapsible.Content class="mt-2">
      <DataView {data} />
    </Collapsible.Content>
  </Collapsible.Root>
{:else}
  <DataView {data} />
{/if}
