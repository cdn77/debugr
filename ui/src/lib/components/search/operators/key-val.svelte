<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { KeyValOperator } from '#lib/common/search.ts';
  import type { RemoteFormField } from '$app/server';
  import type { SelectOption } from '../fields/index.ts';

  export type KeyValProps = {
    id?: string;
    field: RemoteFormField<KeyValOperator>;
    class?: ClassValue;
  };

  const options: SelectOption<KeyValOperator>[] = [
    { value: 'exists', label: 'exists' },
    { value: 'prefix', label: 'starts with' },
    { value: 'eq', label: 'is' },
    //{ value: 'regexp', label: 'matches' }, // currently unsupported by Elastic
  ];
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { Select } from '../fields/index.ts';

  let { ...rest }: KeyValProps = $props();
</script>

<InputGroup.Addon>
  <Select {options} {...rest} />
</InputGroup.Addon>
