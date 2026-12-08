<script module lang="ts">
</script>

<script lang="ts">
  import { TaskReport } from '#lib/components/task/index.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<TaskReport entries={data.entries} />
