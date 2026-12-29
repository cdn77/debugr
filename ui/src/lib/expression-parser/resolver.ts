import type { Expression, PipelineProcessor } from './lang/index.ts';
import { resolvePath, invalid } from './utils.ts';

type PipelineFn = (value: unknown) => any;

function resolveProcessor(processor: PipelineProcessor): PipelineFn {
  const fn = functions[processor.name as keyof typeof functions];

  if (!fn) {
    throw new Error(`Unknown function '${processor.name}'`);
  }

  return (value: unknown) => {
    const next = fn(value, ...((processor.args as [never]) ?? []));
    return next !== invalid ? next : processor.optional ? value : invalid;
  };
}

const functions = {
  length: (value) => {
    if (
      typeof value === 'string' ||
      (typeof value === 'object' &&
        value !== null &&
        'length' in value &&
        typeof value.length === 'number')
    ) {
      return value.length;
    }

    return invalid;
  },
  trim: (value, chars: string = '\\s') => {
    return typeof value === 'string'
      ? value.replace(new RegExp(`^[${chars}]+|[${chars}]+$`, 'g'), '')
      : invalid;
  },
  ltrim: (value, chars: string = '\\s') => {
    return typeof value === 'string' ? value.replace(new RegExp(`^[${chars}]+`), '') : invalid;
  },
  rtrim: (value, chars: string = '\\s') => {
    return typeof value === 'string' ? value.replace(new RegExp(`[${chars}]+$`), '') : invalid;
  },
  lpad: (value, length: number, char: string = ' ') => {
    return typeof value === 'string' ? value.padStart(length, char) : invalid;
  },
  rpad: (value, length: number, char: string = ' ') => {
    return typeof value === 'string' ? value.padEnd(length, char) : invalid;
  },
  upper: (value) => (typeof value === 'string' ? value.toUpperCase() : invalid),
  lower: (value) => (typeof value === 'string' ? value.toLowerCase() : invalid),
  split: (value, separator: string) => {
    return typeof value === 'string' ? value.split(separator) : invalid;
  },
  join: (value, separator: string = ', ') => {
    return Array.isArray(value) ? value.join(separator) : invalid;
  },
  if: (value: unknown, trueVal: any, falseVal?: any) => (value ? trueVal : falseVal),
  default: (value: unknown, fallback: any) => {
    return value === undefined || value === null || value === invalid ? fallback : value;
  },
} satisfies Record<string, (value: unknown, ...args: any) => any>;

export class ExpressionResolver {
  private context?: unknown;

  withContext<R>(context: unknown, cb: () => R): R {
    try {
      this.context = context;
      return cb();
    } finally {
      this.context = undefined;
    }
  }

  readonly resolve = (expression: Expression): any => {
    if (!this.context) {
      throw new Error(`Failed to resolve expression: context not set`);
    }

    const pipeline: PipelineFn[] = [
      (path: unknown) => (typeof path === 'string' ? resolvePath(this.context, path) : invalid),
      ...(expression.pipeline?.map(resolveProcessor) ?? []),
    ];

    let value: any = expression.value;

    for (const fn of pipeline) {
      try {
        value = fn(value);
      } catch (e: any) {
        console.error(`Error resolving expression`);
        console.log(expression);
        console.log(e);
        console.log('Context:');
        console.log(this.context);
        return '{error}';
      }

      if (value === invalid) {
        return undefined;
      }
    }

    return value;
  };
}
