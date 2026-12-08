<script lang="ts">
  import '../../layout.css';
  import { initBackendMap } from '#lib/components/backend/index.ts';
  import { MainMenu } from '#lib/components/main-menu/index.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  initBackendMap(
    () => data.backends,
    () => undefined,
  );
</script>

<div class="flex flex-col">
  <MainMenu />
  <div class="p-4">
    {@render children()}
  </div>
</div>
