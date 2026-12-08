<script lang="ts">
  import LogInIcon from '@lucide/svelte/icons/log-in';
  import LogOutIcon from '@lucide/svelte/icons/log-out';
  import { getBackends, getCurrentBackend } from '#lib/components/backend/index.ts';
  import * as Dropdown from '#lib/components/ui/dropdown-menu/index.ts';
  import { resolve } from '$app/paths';
  import { logout } from './logout.remote.ts';

  const id = $props.id();
  const backends = getBackends();
  const currentBackend = getCurrentBackend(false);
</script>

<Dropdown.Root>
  <Dropdown.Trigger class="text-sm">
    {#if currentBackend}
      <strong>{currentBackend.user}</strong>
      <span class="text-gray-500">@</span>
      <strong>{currentBackend.name}</strong>
    {:else}
      <em class="text-gray-500">select backend...</em>
    {/if}
  </Dropdown.Trigger>
  <Dropdown.Content align="end" class="min-w-max">
    <Dropdown.Group>
      {#each backends as backend (backend.id)}
        <Dropdown.Item class="w-full">
          {#snippet child({ props })}
            <a
              href={resolve('/(authenticated)/[backend]/(search)', { backend: backend.id })}
              {...props}
            >
              <strong>{backend.user}</strong>
              <span class="text-gray-500">@</span>
              <strong>{backend.name}</strong>
            </a>
          {/snippet}
        </Dropdown.Item>
      {/each}
      <Dropdown.Item class="w-full">
        {#snippet child({ props })}
          <a href={resolve('/auth/login')} {...props}>
            <LogInIcon />
            Add account
          </a>
        {/snippet}
      </Dropdown.Item>
    </Dropdown.Group>
    <Dropdown.Separator />
    <Dropdown.Item class="w-full">
      {#snippet child({ props })}
        <button type="submit" form={`${id}-logout-form`} {...props}>
          <LogOutIcon />
          Log out
        </button>
      {/snippet}
    </Dropdown.Item>
  </Dropdown.Content>
</Dropdown.Root>

<form id={`${id}-logout-form`} {...logout}></form>
