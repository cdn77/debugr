export function minifyGraphql(document: string): string {
  let prev = true;

  return document
    .trim()
    .split(/("(?:\\.|[^"\\])*"|[[{(,:!=)}\]]|\.\.\.|\s+)/g)
    .filter((token) => !/^\s*$/.test(token))
    .map((token) => {
      const symbol = /^[[{(".,:!=)}\]]/.test(token);

      if (!symbol && !prev) {
        token = ` ${token}`;
      }

      prev = symbol;
      return token;
    })
    .join('');
}
