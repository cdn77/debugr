<script lang="ts">
  import { ModeSwitch } from '#lib/components/ui/mode-switch/index.ts';
  import {
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuRoot,
    navigationMenuTriggerStyle,
  } from '#lib/components/ui/navigation-menu/index.ts';
  import { User } from '#lib/components/user/index.ts';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  let href = $derived(
    page.params.backend?.length
      ? resolve('/(authenticated)/[backend]/(search)', { backend: page.params.backend })
      : resolve('/(authenticated)/(default)'),
  );
</script>

<div class="flex flex-row items-center gap-2 border-b p-2">
  <NavigationMenuRoot class="me-auto">
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuLink {href} class={navigationMenuTriggerStyle()}>Search</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenuRoot>

  <div class="flex items-center gap-2">
    <ModeSwitch />
    <User />
  </div>
</div>
