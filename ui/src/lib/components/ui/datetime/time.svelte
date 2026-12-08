<script module lang="ts">
  export type TimeProps = {
    value?: Date | string | number | null;
    showDate?: boolean;
  };
</script>

<script lang="ts">
  import { date, time } from '#lib/common/datetime.ts';

  let { value, showDate }: TimeProps = $props();
  let parts = $derived(time.toParts(value));
  let decSep = $derived(parts.findIndex((p) => p.type === 'literal' && p.value === '.'));
  let intPart = $derived(
    parts
      .slice(0, decSep)
      .map((p) => p.value)
      .join(''),
  );
  let fracPart = $derived(
    parts
      .slice(decSep)
      .map((p) => p.value)
      .join(''),
  );
</script>

<span class="text-nowrap tabular-nums">
  {#if showDate}
    <strong>{date(value)}</strong><br />
  {/if}
  {intPart}<small>{fracPart}</small>
</span>
