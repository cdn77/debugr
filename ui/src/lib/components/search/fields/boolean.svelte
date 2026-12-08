<script module lang="ts">
  import type { ClassValue } from 'cn';
  import type { RemoteFormField } from '$app/server';

  export type BooleanFieldProps = {
    id?: string;
    field: RemoteFormField<boolean>;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import * as InputGroup from '#lib/components/ui/input-group/index.ts';
  import { cn } from '#lib/utils.ts';
  import { createIssueTarget } from './issues.svelte';

  const defaultId = $props.id();
  let { id = defaultId, field, class: className }: BooleanFieldProps = $props();
  let { 'aria-invalid': ariaInvalid } = $derived(field.as('checkbox'));
  const issues = createIssueTarget(() => field.issues());
</script>

<InputGroup.Addon class={cn(className)}>
  <InputGroup.Button
    {id}
    variant="ghost"
    size="sm"
    data-slot="input-group-control"
    aria-invalid={ariaInvalid}
    onclick={() => field.set(!field.value())}
    {...issues}
  >
    {field.value() ? 'True' : 'False'}
  </InputGroup.Button>
</InputGroup.Addon>

<input {...field.as('hidden', field.value() ?? false)} />
