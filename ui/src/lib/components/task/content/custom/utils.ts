import {
  type Expression,
  ExpressionParser,
  type PipelineProcessor,
  TextParser,
} from '#lib/expression-parser/index.ts';

const invalid = Symbol('invalid value');

export function formatContent(content: string, data: unknown): string {
  const parser = new TextParser(new ExpressionParser((expr) => resolveExpression(expr, data)));
  return parser.parse(content);
}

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

function resolveExpression(expression: Expression, data: unknown): string {
  const pipeline: PipelineFn[] = [
    (path: unknown) => (typeof path === 'string' ? resolvePath(data, path) : invalid),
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
      console.log('Source data:');
      console.log(data);
      return '{error}';
    }

    if (value === invalid) {
      return '';
    }
  }

  if (value === undefined) {
    return 'undefined';
  } else if (typeof value === 'string') {
    return value;
  } else {
    return JSON.stringify(value);
  }
}

export function resolvePath(root: unknown, path: string): any {
  return resolveKeys(root, path.split(/\./g));
}

function resolveKeys(root: unknown, keys: string[]): any {
  let cursor = root;

  for (let i = 0; i < keys.length; ++i) {
    if (typeof cursor !== 'object' || cursor === null) {
      return invalid;
    }

    const key = keys[i];

    if (Array.isArray(cursor)) {
      if (key === '*') {
        return cursor.map((value) => resolveKeys(value, keys.slice(i + 1)));
      } else if (/^\d+$/.test(key)) {
        cursor = cursor[parseInt(key, 10)];
      }
    } else {
      cursor = cursor[key as keyof typeof cursor];
    }
  }

  return cursor;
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
