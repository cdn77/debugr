<script module lang="ts">
  import type { ClassValue } from 'cn';

  export type CanvasRendererContext = {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    width: number;
    height: number;
    dpr: number;
  };

  export type CanvasRendererCallback = (ctx: CanvasRendererContext) => void;

  export type CanvasProps = {
    render: CanvasRendererCallback;
    class?: ClassValue;
    width?: number;
    height?: number;
  };
</script>

<script lang="ts">
  import { cn } from '#lib/utils.ts';

  let { render, class: className, width, height }: CanvasProps = $props();
  let canvas: HTMLCanvasElement | undefined = $state();
  let ctx = $derived(canvas?.getContext('2d'));
  let offsetWidth = $state(0);
  let offsetHeight = $state(0);

  $effect(() => {
    if (!canvas || !ctx || offsetWidth < 1 || offsetHeight < 1) {
      return;
    }

    const dpr = window.devicePixelRatio;
    const width = (canvas.width = offsetWidth * dpr);
    const height = (canvas.height = offsetHeight * dpr);

    render({ canvas, ctx, width, height, dpr });
  });
</script>

<canvas
  bind:this={canvas}
  bind:offsetWidth
  bind:offsetHeight
  class={cn(className)}
  style:--width={width}
  style:--height={height}
></canvas>
