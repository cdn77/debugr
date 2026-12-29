import { decode } from 'he';
import { Tokenizer } from '../tokenizer.ts';
import { createContext, type ParsingContext, type TokenOf } from '../types.ts';
import type { ExpressionParser } from './expression.ts';

export type HtmlTag = {
  name: string;
  attrs: Record<string, string | boolean>;
  content: HtmlNode[];
};

export type HtmlNode = HtmlTag | string;

export class HtmlParser {
  private readonly tokenizer = new Tokenizer(
    ['openingBracket', /[<{]/],
    ['closingBracket', /[}>]/],
    ['text', /[^<>{}]+/],
  );

  private readonly tagParser: TagParser;

  constructor(private readonly expressionParser: ExpressionParser) {
    this.tagParser = new TagParser(this.expressionParser);
  }

  parse(text: string): HtmlNode[];
  parse(context: ParsingContext): HtmlNode[];
  parse(arg: ParsingContext | string): HtmlNode[] {
    const ctx = createContext(arg);
    const nodes: (Tag | string)[] = [];

    for (let token = this.tokenizer.next(ctx); token; token = this.tokenizer.next(ctx)) {
      if (token.kind === 'text') {
        nodes.push(decode(token.value));
        continue;
      }

      if (token.kind === 'closingBracket') {
        throw new Error(`Parse error: unexpected '${token.value}'`);
      }

      if (token.value === '<') {
        nodes.push(this.tagParser.parse(ctx));
        this.tokenizer.require(ctx, { kind: 'closingBracket', value: '>' });
        continue;
      }

      nodes.push(this.parseExpression(ctx));
      this.tokenizer.require(ctx, { kind: 'closingBracket', value: '}' });
    }

    return this.buildTree(nodes);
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

  private buildTree(nodes: (Tag | string)[]): HtmlNode[] {
    const root: HtmlTag = { name: '#root', attrs: {}, content: [] };
    const stack: HtmlTag[] = [];
    let cursor = root;

    for (const node of nodes) {
      if (typeof node === 'string') {
        cursor.content.push(node);
        continue;
      }

      if (node.closing === 'self') {
        cursor.content.push({
          name: node.name,
          attrs: node.attrs ? Object.fromEntries(node.attrs) : {},
          content: [],
        });

        continue;
      }

      if (node.closing) {
        if (node.name !== cursor.name) {
          throw new Error(`Parse error: unexpected '</${node.name}>'`);
        }

        const parent = stack.pop();

        if (!parent) {
          throw new Error(`Parse error: unexpected end of input`);
        }

        cursor = parent;
        continue;
      }

      const child: HtmlTag = {
        name: node.name,
        attrs: node.attrs ? Object.fromEntries(node.attrs) : {},
        content: [],
      };

      cursor.content.push(child);
      stack.push(cursor);
      cursor = child;
    }

    return root.content;
  }
}

export type Tag = {
  name: string;
  closing?: boolean | 'self';
  attrs?: Map<string, string | boolean>;
};

export class TagParser {
  private readonly tokenizer = new Tokenizer(
    ['openingBracket', /\{/],
    ['closingBracket', /\}/],
    ['slash', /\//],
    ['equalsSign', /=/],
    ['quote', /["']/],
    ['whitespace', /\s+/],
    ['text', /[^{}\s/>"'=]+/],
  );

  private readonly urlAttrs: string[] = ['href', 'src'];

  constructor(private readonly expressionParser: ExpressionParser) {}

  parse(context: ParsingContext): Tag {
    let closing: boolean | 'self' = !!this.tokenizer.nextIf(context, { kind: 'slash' });
    const name = this.parseName(context);
    let attrs: Map<string, string | boolean> | undefined;
    this.skipWhitespace(context);

    if (this.tokenizer.isNext(context, { kind: 'text' }, { kind: 'openingBracket' })) {
      attrs = this.parseAttrs(context);
    }

    closing = this.checkClosing(context, closing);
    return { name, closing, attrs };
  }

  private parseAttrs(ctx: ParsingContext): Map<string, string | boolean> {
    const attrs: Map<string, string | boolean> = new Map();

    do {
      const name = this.parseName(ctx);

      if (!this.tokenizer.nextIf(ctx, { kind: 'equalsSign' })) {
        attrs.set(name, true);
        continue;
      }

      const quote = this.tokenizer.nextIf(ctx, { kind: 'quote' });
      const value = this.parseValue(ctx, name, quote?.value);

      if (quote) {
        this.tokenizer.require(ctx, quote);
      }

      attrs.set(name, value);
    } while (this.skipWhitespace(ctx));

    return attrs;
  }

  private parseName(ctx: ParsingContext): string {
    const parts: string[] = [];

    for (
      let token = this.tokenizer.nextIf(ctx, { kind: 'text' }, { kind: 'openingBracket' });
      token;
      token = this.tokenizer.nextIf(ctx, { kind: 'text' }, { kind: 'openingBracket' })
    ) {
      parts.push(this.parsePart(ctx, token));
    }

    return parts.join('').toLowerCase();
  }

  private parseValue(ctx: ParsingContext, attr: string, quote?: string): string {
    const parts: string[] = [];
    const boundary = quote
      ? this.tokenizer.guard({ kind: 'quote', value: quote })
      : this.tokenizer.guard({ kind: 'whitespace' }, { kind: 'slash' });

    for (
      let token = this.tokenizer.nextUnless(ctx, ...boundary);
      token;
      token = this.tokenizer.nextUnless(ctx, ...boundary)
    ) {
      parts.push(this.parsePart(ctx, token, attr));
    }

    return parts.join('');
  }

  private parsePart(
    ctx: ParsingContext,
    token: TokenOf<typeof this.tokenizer>,
    attr?: string,
  ): string {
    if (token.kind !== 'openingBracket') {
      return token.value;
    }

    let value = this.expressionParser.parse(ctx) ?? '';

    if (typeof value !== 'string') {
      value = JSON.stringify(value);
    }

    if (attr !== undefined && this.urlAttrs.includes(attr)) {
      value = encodeURIComponent(value);
    }

    this.tokenizer.require(ctx, { kind: 'closingBracket' });
    return value;
  }

  private checkClosing(ctx: ParsingContext, closing: boolean | 'self'): boolean | 'self' {
    if (!this.tokenizer.nextIf(ctx, { kind: 'slash' })) {
      return closing;
    }

    if (closing) {
      throw new Error(`Parse error: unexpected '/'`);
    }

    return 'self';
  }

  private skipWhitespace(ctx: ParsingContext): boolean {
    return !!this.tokenizer.nextIf(ctx, { kind: 'whitespace' });
  }
}
