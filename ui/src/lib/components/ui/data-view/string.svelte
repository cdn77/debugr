<script module lang="ts">
  export type StringProps = {
    value: string;
  };
</script>

<script lang="ts">
  import Token from './token.svelte';

  let { value }: StringProps = $props();
</script>

<Token kind="string" class="whitespace-pre">{value}</Token>
