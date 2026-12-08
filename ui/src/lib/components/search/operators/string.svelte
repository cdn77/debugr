<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { StringOperator } from '#lib/common/search.ts';
  import type { RemoteFormField } from '$app/server';
  import type { SelectOption } from '../fields/index.ts';

  export type StringProps = {
    id?: string;
    field: RemoteFormField<StringOperator>;
    class?: ClassValue;
  };

  const options: SelectOption<StringOperator>[] = [
    { value: 'prefix', label: 'starts with' },
    { value: 'eq', label: 'is' },
    { value: 'regexp', label: 'matches' },
  ];
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { Select } from '../fields/index.ts';

  let { ...rest }: StringProps = $props();
</script>

<InputGroup.Addon>
  <Select {options} {...rest} />
</InputGroup.Addon>
