import {
  ExpressionResolver,
  ExpressionParser,
  TextParser,
  HtmlParser,
  type HtmlNode,
} from '#lib/expression-parser/index.ts';

const resolver = new ExpressionResolver();
const expressionParser = new ExpressionParser(resolver.resolve);
const textParser = new TextParser(expressionParser);
const htmlParser = new HtmlParser(expressionParser);

export function formatContent(content: string, context: unknown, html?: false): string;
export function formatContent(content: string, context: unknown, html: true): HtmlNode[];
export function formatContent(
  content: string,
  context: unknown,
  html: boolean = false,
): HtmlNode[] | string {
  return resolver.withContext(context, () => {
    if (html) {
      return htmlParser.parse(content);
    } else {
      return textParser.parse(content);
    }
  });
}
