<script module lang="ts">
  import { createContext, type Snippet } from 'svelte';
  import { box } from 'svelte-toolbelt';
  import type { RemoteFormIssue } from '$app/server';

  export type FieldIssuesProps = {
    children?: Snippet;
  };

  export type IssueTargetProps = {
    ref?: HTMLElement | null;
    onfocusin: (evt: FocusEvent) => void;
    onfocusout: (evt: FocusEvent) => void;
  };

  class IssueTargetContext {
    readonly issues?: RemoteFormIssue[];
    anchor?: HTMLElement | null = $state(null);

    constructor(
      issues: () => RemoteFormIssue[] | undefined,
      private readonly onfocusin: (evt: FocusEvent) => void,
      private readonly onfocusout: (evt: FocusEvent) => void,
    ) {
      this.issues = $derived(issues());
    }

    get props(): IssueTargetProps {
      return box.flatten({
        ref: box.with(
          () => this.anchor,
          (anchor) => (this.anchor = anchor),
        ),
        onfocusin: this.onfocusin,
        onfocusout: this.onfocusout,
      });
    }
  }

  class IssuesContext {
    readonly targets: IssueTargetContext[] = $state([]);
    focusedTarget?: IssueTargetContext = $state();
  }

  const [getContext, setContext] = createContext<IssuesContext>();

  export function createIssueTarget(issues: () => RemoteFormIssue[] | undefined): IssueTargetProps {
    const ctx = getContext();
    const target = new IssueTargetContext(
      issues,
      () => (ctx.focusedTarget = target),
      () => {
        if (ctx.focusedTarget === target) {
          ctx.focusedTarget = undefined;
        }
      },
    );

    ctx.targets.push(target);
    return target.props;
  }
</script>

<script lang="ts">
  import ExclamationMarkIcon from '@lucide/svelte/icons/exclamation-mark';
  import * as Tooltip from '#lib/components/ui/tooltip/index.ts';

  let { children }: FieldIssuesProps = $props();

  const ctx = new IssuesContext();
  setContext(ctx);
</script>

{@render children?.()}

{#each ctx.targets as target (target)}
  {#if target.anchor && target.issues?.length}
    <Tooltip.Provider>
      <Tooltip.Root bind:open={() => true, () => {}} disableCloseOnTriggerClick>
        <Tooltip.Content
          customAnchor={target.anchor}
          class="bg-destructive text-foreground"
          arrowClasses="bg-destructive"
        >
          {#if target === ctx.focusedTarget}
            {#each target.issues as issue (issue)}
              <p>{issue.message}</p>
            {/each}
          {:else}
            <ExclamationMarkIcon class="size-4" />
          {/if}
        </Tooltip.Content>
      </Tooltip.Root>
    </Tooltip.Provider>
  {/if}
{/each}
