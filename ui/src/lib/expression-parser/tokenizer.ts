import type {
  MatchingToken,
  NonMatchingToken,
  ParsingContext,
  Token,
  TokenGuard,
} from './types.ts';

export class Tokenizer<Kind extends string> {
  private readonly pattern: RegExp;
  private readonly tokens: Map<Kind, RegExp>;

  constructor(...tokens: [kind: Kind, pattern: RegExp][]) {
    const patterns = tokens.map(([kind, pattern]) =>
      /[ims]/.test(pattern.flags)
        ? `(?<${kind}>(?${pattern.flags.replace(/[^ims]+/g, '')}:${pattern.source}))`
        : `(?<${kind}>${pattern.source})`,
    );

    this.pattern = new RegExp(patterns.join('|'), 'uy');
    this.tokens = new Map(tokens);
  }

  next(ctx: ParsingContext): Token<Kind> | undefined {
    const match = this.match(ctx);

    if (match) {
      ctx.lastIndex = this.pattern.lastIndex;
    }

    return this.matchToToken(match);
  }

  peek(ctx: ParsingContext): Token<Kind> | undefined {
    const match = this.match(ctx);
    this.pattern.lastIndex = ctx.lastIndex;
    return this.matchToToken(match);
  }

  isNext(ctx: ParsingContext, ...guards: [TokenGuard<Kind>, ...TokenGuard<Kind>[]]): boolean {
    return this.check(this.peek(ctx), ...guards);
  }

  require<Guards extends [TokenGuard<Kind>, ...TokenGuard<Kind>[]]>(
    ctx: ParsingContext,
    ...guards: Guards
  ): MatchingToken<Kind, Guards> {
    return this.assert(this.next(ctx), ...guards);
  }

  nextIf<Guards extends [TokenGuard<Kind>, ...TokenGuard<Kind>[]]>(
    ctx: ParsingContext,
    ...guards: Guards
  ): MatchingToken<Kind, Guards> | undefined {
    const token = this.peek(ctx);

    if (this.check(token, ...guards)) {
      ctx.lastIndex += token.value.length;
      return token;
    }

    return undefined;
  }

  nextUnless<Guards extends [TokenGuard<Kind>, ...TokenGuard<Kind>[]]>(
    ctx: ParsingContext,
    ...guards: Guards
  ): NonMatchingToken<Kind, Guards> | undefined {
    const token = this.peek(ctx);

    if (!token || this.check(token, ...guards)) {
      return undefined;
    }

    ctx.lastIndex += token.value.length;
    return token as NonMatchingToken<Kind, Guards>;
  }

  skip(ctx: ParsingContext, ...guards: [TokenGuard<Kind>, ...TokenGuard<Kind>[]]): void {
    for (let token = this.peek(ctx); this.check(token, ...guards); token = this.peek(ctx)) {
      ctx.lastIndex += token.value.length;
    }
  }

  // just a helper to get a type-safe token guard
  guard<Guards extends [TokenGuard<Kind>, ...TokenGuard<Kind>[]]>(...guards: Guards): Guards {
    return guards;
  }

  private match(ctx: ParsingContext): RegExpExecArray | undefined {
    this.pattern.lastIndex = ctx.lastIndex;
    return this.pattern.exec(ctx.text) ?? undefined;
  }

  private check(token?: Token<Kind>): token is Token<Kind>;
  private check<Guards extends TokenGuard<Kind>[]>(
    token?: Token<Kind>,
    ...guards: Guards
  ): token is MatchingToken<Kind, Guards>;
  private check<Guards extends TokenGuard<Kind>[]>(
    token?: Token<Kind>,
    ...guards: Guards
  ): token is MatchingToken<Kind, Guards> {
    if (!token) {
      return false;
    }

    for (const guard of guards) {
      if (
        (guard.kind === undefined || token.kind === guard.kind) &&
        (guard.value === undefined || token.value === guard.value)
      ) {
        return true;
      }
    }

    return false;
  }

  private assert(token?: Token<Kind>): Token<Kind>;
  private assert<Guards extends TokenGuard<Kind>[]>(
    token?: Token<Kind>,
    ...guards: Guards
  ): MatchingToken<Kind, Guards>;
  private assert<Guards extends TokenGuard<Kind>[]>(
    token?: Token<Kind>,
    ...guards: Guards
  ): MatchingToken<Kind, Guards> {
    if (this.check(token, ...guards)) {
      return token;
    }

    if (!token) {
      throw new Error('Parse error: unexpected end of input');
    }

    const expected = guards.map((guard) =>
      guard.kind !== undefined
        ? guard.value !== undefined
          ? `${guard.kind} '${guard.value}'`
          : guard.kind
        : (guard.value as string),
    );
    const list = expected.length > 1 ? `one of ${expected.join(', ')}` : expected.join('');

    throw new Error(`Parse error: unexpected ${token.kind} '${token.value}', expected ${list}`);
  }

  private matchToToken(match?: RegExpExecArray): Token<Kind> | undefined {
    if (!match) {
      return undefined;
    }

    for (const kind of this.tokens.keys()) {
      const value = match.groups?.[kind];

      if (value !== undefined) {
        return { kind, value };
      }
    }

    throw new Error(`Parser internal error: token kind not found`);
  }
}
