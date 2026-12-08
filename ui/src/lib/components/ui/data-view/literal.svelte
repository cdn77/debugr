<script module lang="ts">
  export type LiteralProps = {
    value: number | boolean | null | undefined;
  };
</script>

<script lang="ts">
  import Token from './token.svelte';

  let { value }: LiteralProps = $props();
</script>

<Token kind="literal">
  {value === undefined ? 'undefined' : JSON.stringify(value)}
</Token>
