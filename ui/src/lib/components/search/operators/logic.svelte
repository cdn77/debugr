<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { LogicOperator } from '#lib/common/search.ts';
  import type { RemoteFormField } from '$app/server';

  export type LogicOperatorProps = {
    id?: string;
    field: RemoteFormField<LogicOperator>;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: LogicOperatorProps = $props();

  function onclick(): void {
    field.set(field.value() === 'or' ? 'and' : 'or');
  }
</script>

<div {id} class={cn('flex items-center gap-2', className)}>
  <strong class="text-xs text-muted-foreground">Match:</strong>
  <Button variant="ghost" class="w-10 border-input" {onclick}>
    {field.value() === 'or' ? 'any' : 'all'}
  </Button>
  <input {...field.as('hidden', field.value() ?? 'and')} />
</div>
