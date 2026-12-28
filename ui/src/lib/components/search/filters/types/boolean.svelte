<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import type { BooleanFilter, BooleanFilterParams } from '#lib/common/search.ts';
  import {
    BooleanFieldState,
    type FieldError,
    type MaybeWrapped,
    unwrap,
  } from '../../fields/index.ts';

  export type BooleanFilterProps = {
    id?: string;
    filter: BooleanFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  export class BooleanFilterState {
    readonly type = 'boolean';
    readonly params: {
      value: BooleanFieldState;
    };

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<BooleanFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        value: new BooleanFieldState(() => init?.value ?? false),
      };
    }

    get filter(): BooleanFilter {
      return {
        type: 'boolean',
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
  import { BooleanField } from '#lib/components/search/index.ts';
  import Container from './container.svelte';

  let { filter, ...rest }: BooleanFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <BooleanField {id} field={filter.params.value} />
  {/snippet}
</Container>
