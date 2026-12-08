<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';

  type Color = {
    dark: string;
    light: string;
  };

  const colorMap = {
    default: { light: '#24292E', dark: '#E1E4E8' },
    property: { light: '#22863A', dark: '#85E89D' },
    literal: { light: '#005CC5', dark: '#79B8FF' },
    string: { light: '#032F62', dark: '#9ECBFF' },
    marker: { light: '#D73A49', dark: '#F97583' },
    comment: { light: '#6A737D', dark: '#6A737D' },
  } satisfies Record<string, Color>;

  export type TokenKind = keyof typeof colorMap;

  export type TokenProps = {
    kind: TokenKind;
    class?: ClassValue;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import { cn } from '#lib/utils.ts';

  let { kind, class: className, children }: TokenProps = $props();
</script>

<span
  class={cn('text-(--token-light) dark:text-(--token-dark)', className)}
  style:--token-light={colorMap[kind].light}
  style:--token-dark={colorMap[kind].dark}
>
  {@render children?.()}
</span>
