import { Tokenizer } from '../tokenizer.ts';
import { createContext, type ParsingContext } from '../types.ts';
import type { ExpressionParser } from './expression.ts';

export class TextParser {
  private readonly tokenizer = new Tokenizer(
    ['openBracket', /\{/],
    ['closeBracket', /\}/],
    ['text', /[^{}]+/],
  );

  constructor(private readonly expressionParser: ExpressionParser) {}

  parse(text: string): string;
  parse(context: ParsingContext): string;
  parse(value: ParsingContext | string): string {
    const ctx = createContext(value);
    const chunks: string[] = [];

    for (let token = this.tokenizer.next(ctx); token; token = this.tokenizer.next(ctx)) {
      if (token.kind === 'openBracket') {
        chunks.push(this.expressionParser.parse(ctx));
        this.tokenizer.require(ctx, { kind: 'closeBracket' });
      } else if (token.kind === 'closeBracket') {
        throw new Error(`Unexpected ${token.kind}`);
      } else {
        chunks.push(token.value);
      }
    }

    return chunks.join('');
  }
}
