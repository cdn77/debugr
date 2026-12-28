<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { Snippet } from 'svelte';
  import { z } from 'zod';
  import type { IpFilter, IpFilterParams } from '#lib/common/search.ts';
  import {
    type FieldError,
    type MaybeWrapped,
    refine,
    string,
    StringFieldState,
    unwrap,
  } from '../../fields/index.ts';

  export type IpFilterProps = {
    id?: string;
    filter: IpFilterState;
    class?: ClassValue;
    addon?: Snippet;
  };

  const ip = z.union([z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()]);
  const mapper = refine(string().required(), (input) => {
    try {
      return ip.parse(input);
    } catch {
      throw new Error('Please enter a valid IPv4 or IPv6 address or CIDR');
    }
  });

  export class IpFilterState {
    readonly type = 'ip';
    readonly params: {
      value: StringFieldState;
    };

    constructor(
      readonly field: string,
      params?: MaybeWrapped<Partial<IpFilterParams>>,
    ) {
      const init = $derived(unwrap(params));

      this.params = {
        value: new StringFieldState(mapper, () => init?.value),
      };
    }

    get filter(): IpFilter {
      return {
        type: 'ip',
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

  let { filter, ...rest }: IpFilterProps = $props();
</script>

<Container errors={filter.errors} {...rest}>
  {#snippet children({ id })}
    <StringField id={`${id}__value`} field={filter.params.value} />
  {/snippet}
</Container>
