<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { RegexpFlag } from '#lib/common/search.ts';
  import type { RemoteFormField } from '$app/server';

  export type StringFlagsProps = {
    id?: string;
    flags: RemoteFormField<string>;
    showFlags?: boolean;
    caseInsensitive: RemoteFormField<boolean>;
    class?: ClassValue;
  };

  const allFlags: RegexpFlag[] = ['COMPLEMENT', 'EMPTY', 'INTERVAL', 'INTERSECTION', 'ANYSTRING'];

  function parseFlags(flags?: string): RegexpFlag[] {
    return flags === undefined || !flags.length || /(^|\|)ALL(\||$)/i.test(flags)
      ? allFlags
      : /(^|\|)NONE(\||$)/i.test(flags)
        ? []
        : (flags
            .toUpperCase()
            .replace(/^\|+|\|+$/g, '')
            .split(/\|/g) as RegexpFlag[]);
  }
</script>

<script lang="ts">
  import CircleQuestionMarkIcon from '@lucide/svelte/icons/circle-question-mark';
  import FlagIcon from '@lucide/svelte/icons/flag';
  import { Button } from '#lib/components/ui/button/index.ts';
  import * as Dropdown from '#lib/components/ui/dropdown-menu/index.ts';
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';

  const defaultId = $props.id();
  let {
    id = defaultId,
    flags: flagsField,
    showFlags,
    caseInsensitive,
    class: className,
  }: StringFlagsProps = $props();

  let flags = $derived(new Set(parseFlags(flagsField.value())));

  function toggleFlag(flag: RegexpFlag, on: boolean): void {
    if (on) {
      flags.add(flag);
    } else {
      flags.delete(flag);
    }

    flagsField.set(
      flags.size >= allFlags.length ? undefined : flags.size < 1 ? 'NONE' : [...flags].join('|'),
    );
  }
</script>

<InputGroup.Addon align="inline-end">
  <Dropdown.Root>
    <Dropdown.Trigger {id}>
      {#snippet child({ props })}
        <InputGroup.Button variant="ghost" size="icon-sm" class={cn(className)} {...props}>
          <FlagIcon />
        </InputGroup.Button>
      {/snippet}
    </Dropdown.Trigger>
    <Dropdown.Content class="w-44" align="end">
      {#if showFlags}
        <Dropdown.Group class="grid grid-cols-[min-content_1fr]">
          <Dropdown.Label class="col-span-full flex items-center pr-1.5">
            <span>Flags</span>
            <Button
              variant="ghost"
              size="icon-xs"
              href="https://www.elastic.co/docs/reference/query-languages/query-dsl/regexp-syntax#regexp-optional-operators"
              target="_blank"
              class="ml-auto"
            >
              <CircleQuestionMarkIcon />
            </Button>
          </Dropdown.Label>
          <Dropdown.CheckboxItem
            bind:checked={() => flags.size >= allFlags.length, () => flagsField.set(undefined)}
            class="col-span-full"
          >
            <code>ALL</code>
          </Dropdown.CheckboxItem>
          {@render flag('COMPLEMENT', '~')}
          {@render flag('EMPTY', '#')}
          {@render flag('INTERVAL', '<>')}
          {@render flag('INTERSECTION', '&')}
          {@render flag('ANYSTRING', '@')}
          <Dropdown.CheckboxItem
            bind:checked={() => flags.size < 1, () => flagsField.set('NONE')}
            value="NONE"
            class="col-span-full"
          >
            <code>NONE</code>
          </Dropdown.CheckboxItem>
        </Dropdown.Group>
        <Dropdown.Separator class="col-span-full" />
      {/if}
      <Dropdown.CheckboxItem
        bind:checked={() => caseInsensitive.value() ?? false, (on) => caseInsensitive.set(on)}
        class="grid grid-cols-[min-content_1fr]"
      >
        <Dropdown.Shortcut class="mr-auto">Aa</Dropdown.Shortcut>
        Case-Insensitive
      </Dropdown.CheckboxItem>
    </Dropdown.Content>
  </Dropdown.Root>
</InputGroup.Addon>

{#if flags.size < allFlags.length}
  <input {...flagsField.as('hidden', flagsField.value()!)} />
{/if}
{#if caseInsensitive.value()}
  <input {...caseInsensitive.as('hidden', true)} />
{/if}

{#snippet flag(value: RegexpFlag, symbol: string)}
  <Dropdown.CheckboxItem
    bind:checked={() => flags.has(value), (on) => toggleFlag(value, on)}
    class="col-span-full grid grid-cols-subgrid"
  >
    <Dropdown.Shortcut class="mx-0 text-center">{symbol}</Dropdown.Shortcut>
    <code>{value}</code>
  </Dropdown.CheckboxItem>
{/snippet}
