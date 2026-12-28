export type FieldMapper<Input, Value, Api = object> = Api & {
  parse(input: Input | null): Value;
  encode(value: Value): Input | null;
};

export type ArrayApi<Input, Value, Api = object> = {
  required(): ArrayMapper<Input, Value, Api>;
  item: FieldMapper<Input, Value, Api>;
};

export type ArrayMapper<Input, Value, Api = object> = FieldMapper<
  Input[],
  Value[],
  ArrayApi<Input, Value, Api>
>;

export type MaybeWrapped<T> = (() => T | undefined) | T | undefined;

export function unwrap<T>(value?: MaybeWrapped<T>): T | undefined {
  return typeof value === 'function' ? (value as () => T | undefined)() : value;
}

export type StringApi = {
  required(message?: string): FieldMapper<string, string, StringApi>;
};

export function string(): FieldMapper<string, string | undefined, StringApi> {
  return {
    parse(input: string | null): string | undefined {
      return input?.length ? input : undefined;
    },
    encode(value: string | undefined): string | null {
      return value?.length ? value : null;
    },
    required(message?: string) {
      return required(this, message);
    },
  };
}

export type NumericApi<V extends number | undefined = number | undefined> = {
  required(message?: string): FieldMapper<number, number, NumericApi<number>>;
  lt(value: MaybeWrapped<number>, message?: string): FieldMapper<number, V, NumericApi<V>>;
  lte(value: MaybeWrapped<number>, message?: string): FieldMapper<number, V, NumericApi<V>>;
  gt(value: MaybeWrapped<number>, message?: string): FieldMapper<number, V, NumericApi<V>>;
  gte(value: MaybeWrapped<number>, message?: string): FieldMapper<number, V, NumericApi<V>>;
};

export function float(
  message: string = 'Please enter a number',
): FieldMapper<number, number | undefined, NumericApi> {
  return {
    parse(input: number | null): number | undefined {
      if (input === null) {
        return undefined;
      }

      if (Number.isNaN(input) || !Number.isFinite(input)) {
        throw new Error(message);
      }

      return input;
    },
    encode(value: number | undefined): number | null {
      return value ?? null;
    },
    required(message?: string) {
      return required(this, message) as FieldMapper<number, number, NumericApi<number>>;
    },
    lt(value: MaybeWrapped<number>, message: string = 'Value must be < {p}') {
      return check(this, value, (input, max) => input < max, message);
    },
    lte(value: MaybeWrapped<number>, message: string = 'Value must be <= {p}') {
      return check(this, value, (input, max) => input <= max, message);
    },
    gt(value: MaybeWrapped<number>, message: string = 'Value must be > {p}') {
      return check(this, value, (input, min) => input > min, message);
    },
    gte(value: MaybeWrapped<number>, message: string = 'Value must be >= {p}') {
      return check(this, value, (input, min) => input >= min, message);
    },
  };
}

export function int(
  message: string = 'Please enter an integer',
): FieldMapper<number, number | undefined, NumericApi> {
  return check(float(), (value) => Number.isInteger(value), message);
}

export function bool(): FieldMapper<boolean, boolean> {
  return {
    parse(input: boolean | null): boolean {
      return input ?? false;
    },
    encode(value: boolean): boolean {
      return value;
    },
  };
}

export function array<I, V, A = object>(item: FieldMapper<I, V, A>): ArrayMapper<I, V, A> {
  return {
    parse(input: I[] | null): V[] {
      return (input ?? []).map((v) => item.parse(v));
    },
    encode(value: V[] | undefined): I[] {
      return (value ?? []).map((v) => item.encode(v)).filter((v) => v !== null);
    },
    required(message: string = 'Please select at least one value') {
      return refine(this, (input) => {
        if (!input?.length) {
          throw new Error(message);
        }

        return input;
      });
    },
    item,
  };
}

export function required<I, V, A = object>(
  mapper: FieldMapper<I, V | undefined, A>,
  message: string = 'Please enter a value',
): FieldMapper<I, V, A> {
  return refine(mapper, (value) => {
    if (value === undefined) {
      throw new Error(message);
    }

    return value;
  });
}

export function refine<I, M, V extends M, A = object>(
  mapper: FieldMapper<I, M, A>,
  refine: (input: M) => V,
): FieldMapper<I, V, A> {
  return {
    ...mapper,
    parse(input: I | null): V {
      return refine.call(this, mapper.parse.call(this, input));
    },
  };
}

export type Constraint<V, P = never> = (value: Exclude<V, undefined | null>, param: P) => boolean;

export function check<I, V, A = object>(
  mapper: FieldMapper<I, V, A>,
  constraint: Constraint<V>,
  message: string,
): FieldMapper<I, V, A>;
export function check<I, V, P, A = object>(
  mapper: FieldMapper<I, V, A>,
  param: MaybeWrapped<P>,
  constraint: Constraint<V, P>,
  message: string,
): FieldMapper<I, V, A>;
export function check<I, V, P, A = object>(
  mapper: FieldMapper<I, V, A>,
  paramOrConstraint: MaybeWrapped<P> | Constraint<V>,
  constraintOrMessage: Constraint<V, P> | string,
  maybeMessage?: string,
): FieldMapper<I, V, A> {
  const [param, constraint, message] =
    typeof constraintOrMessage === 'function'
      ? [paramOrConstraint as MaybeWrapped<P>, constraintOrMessage, maybeMessage as string]
      : [undefined, paramOrConstraint as Constraint<V, unknown>, constraintOrMessage as string];

  return refine(mapper, (value) => {
    const chocolate = unwrap(param);

    if (
      value !== undefined &&
      value !== null &&
      chocolate !== undefined &&
      !constraint(value as Exclude<V, undefined | null>, chocolate)
    ) {
      throw new Error(message.replace('{p}', chocolate as any));
    }

    return value;
  });
}
