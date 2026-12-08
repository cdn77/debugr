import type { BuiltInParserName } from 'prettier';
import * as sql from 'prettier-plugin-sql-cst';
import * as babel from 'prettier/plugins/babel';
import * as estree from 'prettier/plugins/estree';
import * as graphql from 'prettier/plugins/graphql';
import * as html from 'prettier/plugins/html';
// import * as meriyah from 'prettier/plugins/meriyah';
import { format as prettier } from 'prettier/standalone';

const builtinLangs = ['json', 'graphql', 'html'] as const satisfies BuiltInParserName[];
type BuiltInLanguage = (typeof builtinLangs)[number];

const sqlDialects = Object.keys(sql.parsers) as (keyof typeof sql.parsers)[];
type SqlDialects = (typeof sqlDialects)[number];

export type FormattableLanguage = BuiltInLanguage | SqlDialects;

const aliases = {
  gql: 'graphql',
  psql: 'postgresql',
  sql: 'postgresql',
} satisfies Record<string, FormattableLanguage>;

type LanguageAlias = keyof typeof aliases;

export type Language = FormattableLanguage | LanguageAlias;

const langMap: Map<Language, FormattableLanguage> = new Map([
  ...builtinLangs.map((lang) => [lang, lang] as const),
  ...sqlDialects.map((dialect) => [dialect, dialect] as const),
  ...(Object.entries(aliases) as [LanguageAlias, FormattableLanguage][]),
]);

export type FormattedContent = {
  content?: string;
  formatting?: boolean;
  error?: boolean;
};

type FormatterState = FormattedContent & {
  id: symbol;
};

export function canFormat(lang: string): lang is Language {
  return langMap.has(lang as Language);
}

export function useFormattedContent(
  active: () => boolean,
  content: () => string,
  language: () => string,
): FormattedContent & { content: string };
export function useFormattedContent(
  active: () => boolean,
  content: () => string | undefined,
  language: () => string,
): FormattedContent;
export function useFormattedContent(
  active: () => boolean,
  content: () => string | undefined,
  language: () => string,
): FormattedContent {
  let state = $derived.by((): FormatterState => {
    const id = Symbol();
    const raw = content();
    const parser = langMap.get(language() as Language);

    if (!active() || !raw?.length || parser === undefined) {
      return { id, content: raw };
    }

    Promise.resolve()
      .then(() => formatUsingPrettier(raw, parser))
      .then(
        (formatted) => {
          if (state.id === id) {
            state = { id, content: formatted };
          }
        },
        (error) => {
          console.log(error);
          console.log(raw);

          if (state.id === id) {
            state = { id, content: raw, error: true };
          }
        },
      );

    return { id, content: raw, formatting: true };
  });

  return {
    get content() {
      return state.content;
    },
    get formatting() {
      return state.formatting;
    },
    get error() {
      return state.error;
    },
  };
}

function formatUsingPrettier(code: string, parser: FormattableLanguage): Promise<string> {
  return prettier(code, {
    parser,
    printWidth: 120,
    singleQuote: true,
    trailingComma: 'all',
    tabWidth: 2,
    useTabs: false,
    sqlCanonicalSyntax: false,
    sqlFinalSemicolon: false,
    sqlExperimentalPlpgsql: true,
    sqlParamTypes: ['?', '?nr', '$nr', ':name', '$name'],
    sqlWrap: 'collapse',
    plugins: [babel, estree, graphql, html, sql],
  });
}
