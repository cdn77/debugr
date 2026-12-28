<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { KeyValOperator } from '#lib/common/search.ts';
  import { SingleSelectFieldState, type SelectOption, type MaybeWrapped } from '../fields/index.ts';

  export type KeyValProps = {
    id?: string;
    field: KeyValOperatorFieldState;
    class?: ClassValue;
  };

  const options: SelectOption<KeyValOperator>[] = [
    { value: 'exists', label: 'exists' },
    { value: 'prefix', label: 'starts with' },
    { value: 'eq', label: 'is' },
    //{ value: 'regexp', label: 'matches' }, // currently unsupported by Elastic
  ];

  export class KeyValOperatorFieldState extends SingleSelectFieldState<
    KeyValOperator,
    KeyValOperator
  > {
    constructor(initialValue?: MaybeWrapped<KeyValOperator>) {
      super(options, undefined, undefined, initialValue);
    }
  }
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { Select } from '../fields/index.ts';

  let { ...rest }: KeyValProps = $props();
</script>

<InputGroup.Addon class="ml-0! pl-0">
  <Select {...rest} />
</InputGroup.Addon>
