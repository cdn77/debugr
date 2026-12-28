<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { FulltextFilter, FulltextFilterParams } from '#lib/common/search.ts';
  import {
    type FieldError,
    type MaybeWrapped,
    StringFieldState,
    unwrap,
  } from '../../fields/index.ts';

  export type FulltextFilterProps = {
    id?: string;
    filter: FulltextFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class FulltextFilterState {
    readonly type = 'fulltext';
    readonly params: {
      value: StringFieldState;
    };

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<FulltextFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        value: StringFieldState.required(() => init?.value),
      };
    }

    get filter(): FulltextFilter {
      return {
        type: 'fulltext',
        field: this.field,
        params: {
          value: this.params.value.value,
        },
      };
    }

    get errors(): FieldError[] {
      return this.params.value.errors;
    }

    validate(): boolean {
      return this.params.value.validate();
    }
  }
</script>

<script lang="ts">
  import { StringField } from '../../fields/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: FulltextFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <StringField id={`${id}__value`} field={filter.params.value} placeholder="Fulltext" />
  {/snippet}
</Container>
