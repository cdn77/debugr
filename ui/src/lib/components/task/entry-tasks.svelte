<script module lang="ts">
  export enum EntryTaskState {
    None = 0,
    Neighbor = 1,
    Member = 2,
  }

  export type TasksProps = {
    tasks: EntryTaskState[];
  };
</script>

<script lang="ts">
  import { Canvas, type CanvasRendererContext } from '#lib/components/ui/canvas/index.ts';
  import { isDark } from '#lib/components/ui/mode-switch/index.ts';
  import { baseTaskWidth } from './common.ts';

  let { tasks }: TasksProps = $props();

  function render({ ctx, dpr, height }: CanvasRendererContext): void {
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = isDark() ? '#d1d5dc' : '#6a7282';

    const dx = dpr * baseTaskWidth;
    const r = dx / 4;
    const x0 = dx / 2;
    const ytop = 0;
    const ybot = height;
    const ymid = dpr * (8 + 20 / 2);
    const ymt = ymid - r;
    const ymb = ymid + r;

    for (const [i, state] of tasks.entries()) {
      if (state === EntryTaskState.None) {
        continue;
      }

      const x = x0 + i * dx;
      ctx.setLineDash([2 * dpr, 2 * dpr]);

      if (state === EntryTaskState.Neighbor) {
        ctx.beginPath();
        ctx.moveTo(x, ytop);
        ctx.lineTo(x, ybot);
        ctx.stroke();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(x, ytop);
      ctx.lineTo(x, ymt);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, ymb);
      ctx.lineTo(x, ybot);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x + r, ymid);
      ctx.arc(x, ymid, r, 0, 360);
      ctx.stroke();
    }
  }
</script>

<div
  class="relative h-full w-[calc(var(--width)*1px)] shrink-0 grow-0"
  style:--width={tasks.length * baseTaskWidth}
>
  <Canvas {render} class="absolute top-0 left-0 size-full" />
</div>
