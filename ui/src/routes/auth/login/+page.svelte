<script lang="ts">
  import { Button } from '#lib/components/ui/button/index.ts';
  import * as Field from '#lib/components/ui/field/index.ts';
  import { Input } from '#lib/components/ui/input/index.ts';
  import { ModeSwitch } from '#lib/components/ui/mode-switch/index.ts';
  import * as Select from '#lib/components/ui/native-select/index.ts';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import type { PageProps } from './$types';
  import { login } from './login.remote.ts';

  let { data }: PageProps = $props();
  let backend = $derived(page.url.searchParams.get('backend'));

  $effect(() => {
    if (backend !== null) {
      login.fields.backend.set(backend);
    }
  });
</script>

<ModeSwitch class="absolute top-2 right-2" />

<div class="flex flex-wrap items-start justify-center gap-8 pt-12">
  {#if data.existingSessions.length}
    <div class="max-w-72 grow px-4">
      <h1 class="mb-4 text-center text-3xl font-bold">Existing sessions</h1>
      <div class="flex flex-col gap-2">
        {#each data.existingSessions as { user, backend } (backend)}
          <Button
            variant="outline"
            size="lg"
            class="w-full text-lg"
            href={resolve('/(authenticated)/[backend]/(search)', { backend })}
          >
            <strong>{user}</strong>
            <span class="text-muted-foreground">@</span>
            <strong>{backend}</strong>
          </Button>
        {/each}
      </div>
    </div>
  {/if}
  {#if data.options.length}
    <div class="max-w-72 grow px-4">
      {@render form(data.existingSessions.length ? 'New session' : 'Login')}
    </div>
  {/if}
</div>

{#snippet form(title: string)}
  <form {...login}>
    <Field.Set class="max-w-72">
      <h1 class="text-center text-3xl font-bold">{title}</h1>
      <Field.Field>
        <Field.Label for="backend">Backend:</Field.Label>
        <Select.Root id="backend" {...login.fields.backend.as('select', data.lastBackend)}>
          {#each data.options as { value, label } (value)}
            {#if !backend || value === backend}
              <Select.Option {value}>{label}</Select.Option>
            {/if}
          {/each}
        </Select.Root>
        {#each login.fields.backend.issues() as issue}
          <Field.Error>{issue.message}</Field.Error>
        {/each}
      </Field.Field>
      <Field.Field>
        <Field.Label for="login">Login:</Field.Label>
        <Input id="login" {...login.fields.login.as('text')} />
        {#each login.fields.login.issues() as issue}
          <Field.Error>{issue.message}</Field.Error>
        {/each}
      </Field.Field>
      <Field.Field>
        <Field.Label for="password">Password:</Field.Label>
        <Input id="password" {...login.fields.password.as('password')} />
        {#each login.fields.password.issues() as issue}
          <Field.Error>{issue.message}</Field.Error>
        {/each}
      </Field.Field>
      <Field.Field>
        {#each login.fields.allIssues() as issue}
          {#if !issue.path.length}
            <Field.Error>{issue.message}</Field.Error>
          {/if}
        {/each}
        <Button type="submit">Login</Button>
      </Field.Field>
    </Field.Set>
  </form>
{/snippet}
