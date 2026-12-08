export type ParsedContent = {
  result?: unknown;
  error?: boolean;
};

export function useParsedContent(
  active: () => boolean,
  content: () => string | undefined,
  parser: () => ((content: string) => unknown) | undefined,
) {
  const parsed = $derived.by((): ParsedContent | undefined => {
    if (!active()) {
      return undefined;
    }

    const rawContent = content();

    if (rawContent === undefined) {
      return undefined;
    }

    const parse = parser();

    if (!parse) {
      return undefined;
    }

    try {
      const result = parse(rawContent);
      return { result };
    } catch {
      return { error: true };
    }
  });

  return {
    get ok() {
      return !!parsed && !parsed.error;
    },
    get result() {
      return parsed?.result;
    },
    get error() {
      return parsed?.error ?? false;
    },
  };
}
