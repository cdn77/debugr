<script module lang="ts">
  import type { ClassValue } from 'cn';
  import { buttonVariants } from '#lib/components/ui/button/index.ts';
  import { cn } from '#lib/utils.ts';
  import type { RemoteFormField } from '$app/server';

  export const selectClasses = cn(
    buttonVariants({ variant: 'ghost', size: 'sm' }),
    'rounded-none shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0',
  );

  export type SelectOption<T> = {
    value: T;
    label: string;
  };

  export type SelectBaseProps<T> = {
    id?: string;
    options: SelectOption<T>[];
    class?: ClassValue;
    itemClass?: ClassValue;
  };

  export type SelectSingleProps<T extends string | number> = SelectBaseProps<T> & {
    multiple?: false;
    field: RemoteFormField<T>;
  };

  export type SelectMultipleProps<T extends string> = SelectBaseProps<T> & {
    multiple: true;
    field: RemoteFormField<T[]>;
  };

  export type SelectProps<T extends string | number> =
    | SelectSingleProps<T>
    | SelectMultipleProps<Exclude<T, number>>;

  type SelectItem = {
    value: string;
    label: string;
  };

  type ItemMapping<T> = {
    key: string;
    value: T;
  };

  function convertOptions<T extends string | number>(
    options: SelectOption<T>[],
  ): [SelectItem[], ItemMapping<T>[]] {
    const items: SelectItem[] = [];
    const mapping: ItemMapping<T>[] = [];

    for (const { value, label } of options) {
      const key = value.toString();
      items.push({ value: key, label });
      mapping.push({ key, value });
    }

    return [items, mapping];
  }
</script>

<script lang="ts" generics="T extends string | number">
  import * as Select from '#lib/components/ui/select/index.ts';
  import { createIssueTarget } from './issues.svelte';

  const defaultId = $props.id();
  let {
    id = defaultId,
    options,
    multiple,
    field,
    class: className,
    itemClass,
  }: SelectProps<T> = $props();

  const issues = createIssueTarget(() => field.issues());
  let [items, mapping] = $derived(convertOptions(options));
  let { 'aria-invalid': ariaInvalid } = $derived((field as RemoteFormField<string>).as('select'));

  const single = {
    get(): string | undefined {
      const value = field.value() as T | undefined;
      return value !== undefined ? mapping.find((item) => item.value === value)?.key : undefined;
    },
    set(key: string | undefined): void {
      const value = key !== undefined ? mapping.find((item) => item.key === key)?.value : undefined;
      (field as RemoteFormField<T>).set(value ?? (null as any));
    },
  };

  const multi = {
    get(): string[] {
      const values = (field.value() as T[]) ?? [];
      return mapping.filter((item) => values.includes(item.value)).map((item) => item.key);
    },
    set(keys: string[]): void {
      const values = mapping.filter((item) => keys.includes(item.key)).map((item) => item.value);
      (field as RemoteFormField<any[]>).set(values);
    },
  };
</script>

{#if multiple}
  <Select.Root type="multiple" {items} bind:value={multi.get, multi.set}>
    {@render content()}
    {#each multi.get() as value, i (i)}
      <input {...(field as any)[i].as('hidden', value)} />
    {/each}
  </Select.Root>
{:else}
  <Select.Root type="single" {items} bind:value={single.get, single.set}>
    {@render content()}
    {#if single.get()}
      <input {...(field as any).as('hidden', single.get()!)} />
    {/if}
  </Select.Root>
{/if}

{#snippet content()}
  <Select.Trigger {id} aria-invalid={ariaInvalid} class={cn(selectClasses, className)} {...issues}>
    <Select.Value placeholder="select..." />
  </Select.Trigger>
  <Select.Content class="min-w-max">
    {#each items as item (item.value)}
      <Select.Item {...item} class={cn('pr-8', itemClass)} />
    {/each}
  </Select.Content>
{/snippet}
