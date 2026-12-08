<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { OrdinalOperator } from '#lib/common/search.ts';
  import type { RemoteFormField } from '$app/server';
  import type { SelectOption } from '../fields/index.ts';

  export type OrdinalProps = {
    id?: string;
    field: RemoteFormField<OrdinalOperator>;
    class?: ClassValue;
  };

  const options: SelectOption<OrdinalOperator>[] = [
    { value: 'lt', label: '<' },
    { value: 'lte', label: '<=' },
    { value: 'eq', label: '=' },
    { value: 'gte', label: '>=' },
    { value: 'gt', label: '>' },
  ];
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { Select } from '../fields/index.ts';

  let { class: className, ...rest }: OrdinalProps = $props();
</script>

<InputGroup.Addon>
  <Select
    {options}
    class={cn('w-8 [&>svg]:hidden', className)}
    itemClass="font-mono font-bold"
    {...rest}
  />
</InputGroup.Addon>
