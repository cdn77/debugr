import type { UserConfig } from 'tsdown';

export const base = {
  entry: 'src/index.ts',
  format: ['esm', 'cjs'],
  unbundle: true,
  sourcemap: true,
  clean: true,
  dts: {
    enabled: true,
    sourcemap: true,
  },
} satisfies UserConfig;
