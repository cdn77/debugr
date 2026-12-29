<script module lang="ts">
  import type { ErrorRenderOptions } from '#lib/common/config.ts';
  import { resolvePath } from '#lib/expression-parser/index.ts';

  export type ErrorBlockProps = Omit<ErrorRenderOptions, 'type'> & {
    data?: unknown;
  };

  function resolve(data: unknown, path?: string | null): string[] | undefined {
    if (!path?.length) {
      return undefined;
    }

    const value = resolvePath(data, path);

    if (typeof value === 'string') {
      return [value];
    }

    if (Array.isArray(value)) {
      const strings = value.filter((v) => typeof v === 'string');
      return strings.length > 0 ? strings : undefined;
    }

    return undefined;
  }
</script>

<script lang="ts">
  import ErrorBlock from '../error-block.svelte';

  let { data, paths }: ErrorBlockProps = $props();
  let message = $derived(resolve(data, paths.message));
  let stack = $derived(resolve(data, paths.stack));
  let code = $derived(paths.code?.length ? resolvePath(data, paths.code) : undefined);
</script>

{#if message || stack || code}
  <ErrorBlock {message} {stack} {code} />
{/if}
