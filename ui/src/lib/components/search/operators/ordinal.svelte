<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { OrdinalOperator } from '#lib/common/search.ts';
  import { type MaybeWrapped, type SelectOption, SingleSelectFieldState } from '../fields/index.ts';

  export type OrdinalProps = {
    id?: string;
    field: OrdinalOperatorFieldState;
    class?: ClassValue;
  };

  const options: SelectOption<OrdinalOperator>[] = [
    { value: 'lt', label: '<' },
    { value: 'lte', label: '<=' },
    { value: 'eq', label: '=' },
    { value: 'gte', label: '>=' },
    { value: 'gt', label: '>' },
  ];

  export class OrdinalOperatorFieldState extends SingleSelectFieldState<
    OrdinalOperator,
    OrdinalOperator
  > {
    constructor(initialValue?: MaybeWrapped<OrdinalOperator>) {
      super(options, undefined, undefined, initialValue);
    }
  }
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { Select } from '../fields/index.ts';

  let { class: className, ...rest }: OrdinalProps = $props();
</script>

<InputGroup.Addon class="ml-0! pl-0">
  <Select class={cn('w-8 [&>svg]:hidden', className)} itemClass="font-mono font-bold" {...rest} />
</InputGroup.Addon>
