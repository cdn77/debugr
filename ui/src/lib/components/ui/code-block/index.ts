import Actions from './code-block-actions.svelte';
import Content from './code-block-content.svelte';
import CopyButton from './code-block-copy-button.svelte';
import Footer from './code-block-footer.svelte';
import Header from './code-block-header.svelte';
import Line, {
  codeBlockLineVariants,
  type CodeBlockLineToken,
  type CodeBlockLineVariant,
} from './code-block-line.svelte';
import ParseButton from './code-block-parse-button.svelte';
import Root, {
  codeBlockVariants,
  type CodeBlockSize,
  type CodeBlockVariant,
} from './code-block-root.svelte';
import Title from './code-block-title.svelte';
import WrapButton from './code-block-wrap-button.svelte';
import CodeBlock, { type CodeBlockParser, type CodeBlockProps } from './code-block.svelte';

export {
  CodeBlock,
  Root,
  Header,
  Title,
  Actions,
  CopyButton,
  ParseButton,
  WrapButton,
  Content,
  Line,
  Footer,
  codeBlockVariants,
  codeBlockLineVariants,
  type CodeBlockVariant,
  type CodeBlockSize,
  type CodeBlockLineVariant,
  type CodeBlockLineToken,
  type CodeBlockParser,
  type CodeBlockProps,
  //
  Root as CodeBlockRoot,
  Header as CodeBlockHeader,
  Title as CodeBlockTitle,
  Actions as CodeBlockActions,
  CopyButton as CodeBlockCopyButton,
  ParseButton as CodeBlockParseButton,
  WrapButton as CodeBlockWrapButton,
  Content as CodeBlockContent,
  Line as CodeBlockLine,
  Footer as CodeBlockFooter,
};
