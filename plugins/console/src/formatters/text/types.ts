export type ConsoleColor = (value: string) => string;

export type ConsoleStyle = {
  blue: ConsoleColor;
  dim: ConsoleColor;
  magenta: ConsoleColor;
  none: ConsoleColor;
  red: ConsoleColor;
  yellow: ConsoleColor;
  unstyle: ConsoleColor;
};

export type ConsoleStyleName = string & keyof ConsoleStyle;

export type ConsoleTimestampFormatter = (ts: Date) => string;
