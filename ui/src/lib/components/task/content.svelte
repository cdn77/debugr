<script module lang="ts">
  export type ContentProps = {
    type?: string;
    data: Record<string, any>;
    context?: Record<string, any>;
    minimal?: boolean;
  };
</script>

<script lang="ts">
  import { getCurrentBackend } from '#lib/components/backend/index.ts';
  import { CustomEntry } from './content/custom/index.ts';
  import Generic from './content/generic.svelte';
  import GraphqlRequest from './content/graphql-request.svelte';
  import HttpRequest from './content/http-request.svelte';
  import HttpResponse from './content/http-response.svelte';
  import SqlQuery from './content/sql-query.svelte';
  import InlineContext from './inline-context.svelte';

  const backend = getCurrentBackend();
  let { type, context, ...rest }: ContentProps = $props();
</script>

{#if !type || type === 'generic'}
  <Generic {...rest} />
{:else if type === 'http.request'}
  <HttpRequest {...rest} />
{:else if type === 'http.response'}
  <HttpResponse {...rest} />
{:else if type === 'graphql.request'}
  <GraphqlRequest {...rest} />
{:else if type === 'sql.query'}
  <SqlQuery {...rest} />
{:else}
  {let blocks = $derived(backend.entryTypes[type]?.render)}

  {#if blocks?.length}
    <CustomEntry {blocks} {...rest} />
  {:else}
    <Generic {...rest} />
  {/if}
{/if}

{#if !rest.minimal && context}
  <InlineContext {context} />
{/if}
