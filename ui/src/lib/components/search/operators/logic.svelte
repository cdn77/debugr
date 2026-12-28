<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { LogicOperator } from '#lib/common/search.ts';
  import { type MaybeWrapped, type SelectOption, SingleSelectFieldState } from '../fields/index.ts';

  export type LogicOperatorProps = {
    id?: string;
    field: LogicOperatorFieldState;
    class?: ClassValue;
  };

  const options: SelectOption<LogicOperator>[] = [
    { value: 'or', label: 'or' },
    { value: 'and', label: 'and' },
  ];

  export class LogicOperatorFieldState extends SingleSelectFieldState<
    LogicOperator,
    LogicOperator
  > {
    constructor(initialValue?: MaybeWrapped<LogicOperator>) {
      super(options, undefined, undefined, initialValue);
    }
  }
</script>

<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: LogicOperatorProps = $props();

  function onclick(): void {
    field.value = field.value === 'or' ? 'and' : 'or';
  }
</script>

<div {id} class={cn('flex items-center gap-2', className)}>
  <strong class="text-xs text-muted-foreground">Match:</strong>
  <Button variant="ghost" class="w-10 border-input" {onclick}>
    {field.value === 'or' ? 'any' : 'all'}
  </Button>
</div>
