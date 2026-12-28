<script module lang="ts">
  import type { ClassValue } from 'cn';
  import { flattenBox } from '#lib/utils.ts';
  import { bool, type MaybeWrapped } from './field-mapper.ts';
  import { type CommonFieldProps, FieldState } from './field-state.svelte.ts';

  export type BooleanFieldProps = {
    id?: string;
    field: BooleanFieldState;
    class?: ClassValue;
  };

  export class BooleanFieldState extends FieldState<boolean, boolean> {
    readonly props: CommonFieldProps;

    constructor(initialValue?: MaybeWrapped<boolean>) {
      super(bool(), initialValue);
      this.props = flattenBox(this.commonProps);
    }

    get checked(): boolean {
      return this.input ?? false;
    }

    set checked(checked: boolean | undefined) {
      this.input = checked ?? false;
    }

    readonly toggle = (): void => {
      this.input = !this.input;
    };
  }
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { invalidClasses } from './utils.ts';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: BooleanFieldProps = $props();
</script>

<InputGroup.Addon class={cn(className)}>
  <InputGroup.Button
    {id}
    variant="ghost"
    size="sm"
    class={invalidClasses}
    data-slot="input-group-control"
    onclick={field.toggle}
    {...field.props}
  >
    {field.input ? 'True' : 'False'}
  </InputGroup.Button>
</InputGroup.Addon>
