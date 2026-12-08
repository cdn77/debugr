import { Tokenizer } from '../tokenizer.ts';
import { createContext, type ParsingContext } from '../types.ts';

export type PipelineProcessor = {
  name: string;
  args?: any[];
  optional?: boolean;
};

export type Expression = {
  value: string;
  pipeline?: PipelineProcessor[];
};

export class ExpressionParser {
  private readonly tokenizer = new Tokenizer(
    ['literal', /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?|true|false|null/i],
    ['identifier', /[a-z][-a-z0-9*._]*/i],
    ['openingParenthesis', /\(/],
    ['closingParenthesis', /\)/],
    ['openingBracket', /[{[]/],
    ['closingBracket', /[}\]]/],
    ['pipe', /\|/],
    ['comma', /,/],
    ['colon', /:/],
    ['whitespace', /\s+/],
    ['optional', /\?/],
  );

  constructor(private readonly evaluate: (expression: Expression) => any) {}

  parse(text: string): any;
  parse(context: ParsingContext): any;
  parse(arg: ParsingContext | string): any {
    const ctx = createContext(arg);

    this.skipWhitespace(ctx);
    const { value } = this.tokenizer.require(ctx, { kind: 'identifier' });
    this.skipWhitespace(ctx);

    if (!this.tokenizer.nextIf(ctx, { kind: 'pipe' })) {
      return this.evaluate({ value });
    }

    const pipeline: PipelineProcessor[] = [];

    do {
      this.skipWhitespace(ctx);
      const { value: name } = this.tokenizer.require(ctx, { kind: 'identifier' });
      this.skipWhitespace(ctx);

      let args: any[] = [];
      let optional: boolean | undefined;

      if (this.tokenizer.nextIf(ctx, { kind: 'openingParenthesis' })) {
        args = this.parseArgs(ctx);

        this.tokenizer.require(ctx, { kind: 'closingParenthesis' });
        this.skipWhitespace(ctx);
      }

      if (this.tokenizer.nextIf(ctx, { kind: 'optional' })) {
        this.skipWhitespace(ctx);
        optional = true;
      }

      pipeline.push({ name, args, optional });
    } while (this.tokenizer.nextIf(ctx, { kind: 'pipe' }));

    return this.evaluate({ value, pipeline });
  }

  private parseArgs(ctx: ParsingContext): any[] {
    this.skipWhitespace(ctx);

    if (this.tokenizer.isNext(ctx, { kind: 'closingParenthesis' })) {
      return [];
    }

    const args: any[] = [];

    do {
      args.push(this.parseArg(ctx));
      this.skipWhitespace(ctx);
    } while (this.tokenizer.nextIf(ctx, { kind: 'comma' }) && this.skipWhitespace(ctx));

    return args;
  }

  private parseArg(ctx: ParsingContext): any {
    const first = this.tokenizer.peek(ctx);

    if (!first) {
      throw new Error('Parse error: unexpected end of input');
    }

    switch (first.kind) {
      case 'literal':
        ctx.lastIndex += first.value.length;
        return this.parseLiteral(first.value);
      case 'identifier':
        return this.parse(ctx);
      case 'openingBracket': {
        ctx.lastIndex += first.value.length;
        const value = first.value === '{' ? this.parseObject(ctx) : this.parseArray(ctx);
        this.tokenizer.require(ctx, {
          kind: 'closingBracket',
          value: first.value === '{' ? '}' : ']',
        });
        return value;
      }
      default:
        throw new Error(`Parse error: unexpected ${first.kind}`);
    }
  }

  private parseArray(ctx: ParsingContext): any[] {
    this.skipWhitespace(ctx);

    if (this.tokenizer.isNext(ctx, { kind: 'closingBracket', value: ']' })) {
      return [];
    }

    const values: any[] = [];

    do {
      values.push(this.parseArg(ctx));
      this.skipWhitespace(ctx);
    } while (this.tokenizer.nextIf(ctx, { kind: 'comma' }) && this.skipWhitespace(ctx));

    return values;
  }

  private parseObject(ctx: ParsingContext): Record<string, any> {
    this.skipWhitespace(ctx);

    if (this.tokenizer.isNext(ctx, { kind: 'closingBracket', value: '}' })) {
      return {};
    }

    const obj: Record<string, any> = {};

    do {
      const token = this.tokenizer.require(ctx, { kind: 'literal' }, { kind: 'identifier' });
      const key = token.kind === 'literal' ? this.parseLiteral(token.value) : token.value;

      if (typeof key !== 'string') {
        throw new Error(`Parse error: unexpected ${typeof key} literal in object key`);
      }

      this.skipWhitespace(ctx);
      this.tokenizer.require(ctx, { kind: 'colon' });
      this.skipWhitespace(ctx);

      const value = this.parseArg(ctx);
      this.skipWhitespace(ctx);

      obj[key] = value;
    } while (this.tokenizer.nextIf(ctx, { kind: 'comma' }) && this.skipWhitespace(ctx));

    return obj;
  }

  private parseLiteral(value: string): any {
    if (value.startsWith("'") || value.startsWith('"')) {
      return value.slice(1, -1).replace(/\\(.)/g, '$1');
    }

    if (/^\d/.test(value)) {
      return parseFloat(value);
    }

    switch (value.toLowerCase()) {
      case 'true':
        return true;
      case 'false':
        return false;
      case 'null':
        return null;
    }

    throw new Error(`Parser internal error: invalid literal value '${value}'`);
  }

  private skipWhitespace(ctx: ParsingContext): boolean {
    this.tokenizer.skip(ctx, { kind: 'whitespace' });
    return true;
  }
}
