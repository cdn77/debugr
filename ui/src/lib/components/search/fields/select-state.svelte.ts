import { flattenBox } from '#lib/utils.ts';
import {
  array,
  type ArrayMapper,
  type FieldMapper,
  type MaybeWrapped,
  float,
  string,
  unwrap,
} from './field-mapper.ts';
import { type CommonFieldProps, FieldState } from './field-state.svelte.ts';

export type SelectOption<T> = {
  label: string;
  value: T;
};

type SelectItem = {
  label: string;
  value: string;
};

type SelectMappingItem<T> = {
  key: string;
  value: T;
};

function resolveMapper<V, I>(
  options: SelectOption<V>[],
  mapper?: FieldMapper<I, V>,
): FieldMapper<I, V> {
  if (mapper) {
    return mapper;
  }

  return (typeof options[0]?.value === 'number' ? float().required() : string().required()) as any;
}

function createMapping<T>(
  options: SelectOption<T>[],
  getKey: (value: T) => string,
): [SelectItem[], SelectMappingItem<T>[]] {
  const items: SelectItem[] = [];
  const mapping: SelectMappingItem<T>[] = [];

  for (const { label, value } of options) {
    const key = getKey(value);
    items.push({ value: key, label });
    mapping.push({ key, value });
  }

  return [items, mapping];
}

export class SingleSelectFieldState<V, I> extends FieldState<V, I> {
  readonly multiple = false;
  readonly items: SelectItem[];
  readonly props: CommonFieldProps;

  private readonly mapping: SelectMappingItem<V>[];

  constructor(
    options: SelectOption<V>[],
    mapper: FieldMapper<I, V>,
    key: (value: V) => string,
    initialValue?: MaybeWrapped<V>,
  );
  constructor(
    options: SelectOption<V extends string | number ? V : never>[],
    mapper?: FieldMapper<I, V>,
    key?: (value: V) => string,
    initialValue?: MaybeWrapped<V>,
  );
  constructor(
    options: SelectOption<V>[],
    mapper?: FieldMapper<I, V>,
    key: (value: V) => string = (value) => String(value),
    initialValue?: MaybeWrapped<V>,
  ) {
    super(resolveMapper(options, mapper), initialValue);
    [this.items, this.mapping] = createMapping(options, key);
    this.props = flattenBox(this.commonProps);
  }

  get selection(): string {
    const value = this.state.error ? undefined : this.state.value;
    const item = this.mapping.find((item) => item.value === value);
    return item?.key ?? '';
  }

  set selection(key: string) {
    const item = this.mapping.find((item) => item.key === key);

    if (item) {
      this.input = this.mapper.encode(item.value);
    } else {
      this.input = null;
    }

    this.touched = true;
  }
}

export class MultiSelectFieldState<V, I> extends FieldState<V[], I[]> {
  readonly multiple = true;
  readonly items: SelectItem[];
  readonly props: CommonFieldProps;

  private readonly mapping: SelectMappingItem<V>[];

  constructor(
    options: SelectOption<V>[],
    mapper: ArrayMapper<I, V>,
    key: (value: V) => string,
    initialValue?: MaybeWrapped<V[]>,
  );
  constructor(
    options: SelectOption<V extends string | number ? V : never>[],
    mapper?: ArrayMapper<I, V>,
    key?: (value: V) => string,
    initialValue?: MaybeWrapped<V[]>,
  );
  constructor(
    options: SelectOption<V>[],
    mapper?: ArrayMapper<I, V>,
    key: (value: V) => string = (v) => String(v),
    initialValue?: MaybeWrapped<V[]>,
  ) {
    super(
      mapper ?? (array(resolveMapper(options)).required() as any),
      () => unwrap(initialValue) ?? [],
    );

    [this.items, this.mapping] = createMapping(options, key);
    this.props = flattenBox(this.commonProps);
  }

  get selection(): string[] {
    const values = this.state.error ? [] : this.state.value;
    return this.mapping.filter((item) => values.includes(item.value)).map((item) => item.key);
  }

  set selection(keys: string[]) {
    const values = this.mapping.filter((item) => keys.includes(item.key)).map((item) => item.value);
    this.input = this.mapper.encode(values);
    this.touched = true;
  }
}

export type SelectFieldState<V, I> = SingleSelectFieldState<V, I> | MultiSelectFieldState<V, I>;
