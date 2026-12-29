import type { Tokenizer } from './tokenizer.ts';

export type Token<Kind extends string = string> = {
  kind: Kind;
  value: string;
};

export type TokenOf<T extends Tokenizer<any>> = T extends Tokenizer<infer K> ? Token<K> : Token;

export type TokenGuard<Kind extends string = string> =
  | { kind: Kind; value?: string }
  | { kind?: undefined; value: string };

export type MatchingToken<
  Kind extends string,
  Guards extends TokenGuard<Kind>[],
> = Guards[number] extends { kind: infer K extends Kind } ? Token<K> : Token<Kind>;

export type NonMatchingToken<
  Kind extends string,
  Guards extends TokenGuard<Kind>[],
> = Guards[number] extends { kind: infer K extends Kind } ? Token<Exclude<Kind, K>> : Token<Kind>;

export type ParsingContext = {
  text: string;
  lastIndex: number;
};

export function createContext(value: ParsingContext | string): ParsingContext {
  return typeof value === 'string' ? { text: value, lastIndex: 0 } : value;
}
