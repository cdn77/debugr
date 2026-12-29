import { Tokenizer } from '../tokenizer.ts';
import { createContext, type ParsingContext } from '../types.ts';
import type { ExpressionParser } from './expression.ts';

export class TextParser {
  private readonly tokenizer = new Tokenizer(
    ['openingBrace', /\{/],
    ['closingBrace', /\}/],
    ['text', /[^{}]+/],
  );

  constructor(private readonly expressionParser: ExpressionParser) {}

  parse(text: string): string;
  parse(context: ParsingContext): string;
  parse(value: ParsingContext | string): string {
    const ctx = createContext(value);
    const chunks: string[] = [];

    for (let token = this.tokenizer.next(ctx); token; token = this.tokenizer.next(ctx)) {
      if (token.kind === 'openingBrace') {
        chunks.push(this.parseExpression(ctx));
        this.tokenizer.require(ctx, { kind: 'closingBrace' });
      } else if (token.kind === 'closingBrace') {
        throw new Error(`Unexpected ${token.kind}`);
      } else {
        chunks.push(token.value);
      }
    }

    return chunks.join('');
  }

  private parseExpression(ctx: ParsingContext): string {
    const value = this.expressionParser.parse(ctx);

    if (value === undefined) {
      return 'undefined';
    } else if (typeof value === 'string') {
      return value;
    } else {
      return JSON.stringify(value);
    }
  }
}
