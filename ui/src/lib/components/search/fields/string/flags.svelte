<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { RegexpFlag } from '#lib/common/search.ts';
  import { BooleanFieldState } from '../boolean.svelte';
  import { StringFieldState } from './string-state.svelte.ts';

  export type StringFlagsProps = {
    id?: string;
    flags: StringFieldState<string | undefined>;
    showFlags?: boolean;
    caseInsensitive: BooleanFieldState;
    class?: ClassValue;
  };

  const allFlags: RegexpFlag[] = ['COMPLEMENT', 'EMPTY', 'INTERVAL', 'INTERSECTION', 'ANYSTRING'];

  function parseFlags(flags: string | null): RegexpFlag[] {
    return !flags?.length || /(^|\|)ALL(\||$)/i.test(flags)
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
  import { invalidClasses } from '../utils.ts';

  const defaultId = $props.id();
  let {
    id = defaultId,
    flags,
    showFlags,
    caseInsensitive,
    class: className,
  }: StringFlagsProps = $props();

  let flagSet = $derived(new Set(parseFlags(flags.input)));

  function toggleFlag(flag: RegexpFlag, on: boolean): void {
    if (on) {
      flagSet.add(flag);
    } else {
      flagSet.delete(flag);
    }

    flags.input =
      flagSet.size >= allFlags.length ? null : flagSet.size < 1 ? 'NONE' : [...flagSet].join('|');
  }
</script>

<InputGroup.Addon align="inline-end">
  <Dropdown.Root>
    <Dropdown.Trigger {id}>
      {#snippet child({ props })}
        <InputGroup.Button
          variant="ghost"
          size="icon-sm"
          class={cn(invalidClasses, className)}
          aria-invalid={flags.props['aria-invalid'] ?? caseInsensitive.props['aria-invalid']}
          {...props}
        >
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
            bind:checked={() => flagSet.size >= allFlags.length, () => (flags.input = null)}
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
            bind:checked={() => flagSet.size < 1, () => (flags.input = 'NONE')}
            value="NONE"
            class="col-span-full"
          >
            <code>NONE</code>
          </Dropdown.CheckboxItem>
        </Dropdown.Group>
        <Dropdown.Separator class="col-span-full" />
      {/if}
      <Dropdown.CheckboxItem
        bind:checked={caseInsensitive.checked}
        class="grid grid-cols-[min-content_1fr]"
      >
        <Dropdown.Shortcut class="mr-auto">Aa</Dropdown.Shortcut>
        Case-Insensitive
      </Dropdown.CheckboxItem>
    </Dropdown.Content>
  </Dropdown.Root>
</InputGroup.Addon>

{#snippet flag(value: RegexpFlag, symbol: string)}
  <Dropdown.CheckboxItem
    bind:checked={() => flagSet.has(value), (on) => toggleFlag(value, on)}
    class="col-span-full grid grid-cols-subgrid"
  >
    <Dropdown.Shortcut class="mx-0 text-center">{symbol}</Dropdown.Shortcut>
    <code>{value}</code>
  </Dropdown.CheckboxItem>
{/snippet}
