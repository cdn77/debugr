const dateFormatter = new Intl.DateTimeFormat('en-us', {
  dateStyle: 'medium',
});

const timeFormatter = new Intl.DateTimeFormat('en-us', {
  hourCycle: 'h24',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  fractionalSecondDigits: 3,
});

export function date(value?: Date | string | number | null): string | undefined {
  const date = normalizeDate(value);
  return date ? dateFormatter.format(date) : undefined;
}

date.toParts = (value?: Date | string | number | null): Intl.DateTimeFormatPart[] => {
  const date = normalizeDate(value);
  return date ? dateFormatter.formatToParts(date) : [];
};

export function time(value?: Date | string | number | null): string | undefined {
  const date = normalizeDate(value);
  return date ? timeFormatter.format(date) : undefined;
}

time.toParts = (value?: Date | string | number | null): Intl.DateTimeFormatPart[] => {
  const date = normalizeDate(value);
  return date ? timeFormatter.formatToParts(date) : [];
};

function normalizeDate(value?: Date | string | number | null): Date | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  return typeof value !== 'object' ? new Date(value) : value;
}
