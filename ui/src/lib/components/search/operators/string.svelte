<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { StringOperator } from '#lib/common/search.ts';
  import { type MaybeWrapped, type SelectOption, SingleSelectFieldState } from '../fields/index.ts';

  export type StringProps = {
    id?: string;
    field: StringOperatorFieldState;
    class?: ClassValue;
  };

  const options: SelectOption<StringOperator>[] = [
    { value: 'prefix', label: 'starts with' },
    { value: 'eq', label: 'is' },
    { value: 'regexp', label: 'matches' },
  ];

  export class StringOperatorFieldState extends SingleSelectFieldState<
    StringOperator,
    StringOperator
  > {
    constructor(initialValue: MaybeWrapped<StringOperator>) {
      super(options, undefined, undefined, initialValue);
    }
  }
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { Select } from '../fields/index.ts';

  let { ...rest }: StringProps = $props();
</script>

<InputGroup.Addon class="ml-0! pl-0">
  <Select {...rest} />
</InputGroup.Addon>
