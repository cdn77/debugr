<script module lang="ts">
  import type { ClassValue } from 'cn';

  export enum TaskState {
    None = 0,
    Unchanged = 1,
    Starting = 2,
    Ending = 3,
  }

  export type TaskStateInfo =
    | { state: TaskState.None }
    | { state: TaskState.Unchanged }
    | { state: TaskState.Starting; parent?: number }
    | { state: TaskState.Ending; parent?: number };

  export type TaskChangeProps = {
    tasks: TaskStateInfo[];
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { Canvas, type CanvasRendererContext } from '#lib/components/ui/canvas/index.ts';
  import { isDark } from '#lib/components/ui/mode-switch/index.ts';
  import { cn } from '#lib/utils.ts';
  import { baseTaskWidth } from './common.ts';

  let { tasks, class: className }: TaskChangeProps = $props();

  function render({ ctx, dpr, height }: CanvasRendererContext): void {
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = isDark() ? '#d1d5dc' : '#6a7282';
    ctx.setLineDash([2 * dpr, 2 * dpr]);

    const dx = dpr * baseTaskWidth;
    const x0 = dx / 2;
    const ytop = 0;
    const ybot = height;
    const ymid = ybot / 2;

    for (const [i, info] of tasks.entries()) {
      if (info.state === TaskState.None) {
        continue;
      }

      const x = x0 + i * dx;

      if (info.state === TaskState.Unchanged) {
        ctx.beginPath();
        ctx.moveTo(x, ytop);
        ctx.lineTo(x, ybot);
        ctx.stroke();
        continue;
      }

      const x2 = info.parent !== undefined ? x0 + info.parent * dx : -x0;
      const [xs, xe] = info.state === TaskState.Starting ? [x2, x] : [x, x2];

      ctx.beginPath();
      ctx.moveTo(xs, ytop);
      ctx.bezierCurveTo(xs, ymid, xe, ymid, xe, ybot);
      ctx.stroke();
    }
  }
</script>

<div class={cn('col-span-full grid grid-cols-subgrid pl-2', className)}>
  <Canvas
    {render}
    class="h-6 w-[calc(var(--width)*1px)] shrink-0 grow-0"
    width={tasks.length * baseTaskWidth}
  />
</div>
