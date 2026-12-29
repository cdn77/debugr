import { flattenBox } from '#lib/utils.ts';
import { type FieldMapper, float, type MaybeWrapped } from './field-mapper.ts';
import { type CommonFieldProps, FieldState } from './field-state.svelte.ts';

export class NumericFieldState<T extends number | undefined = number> extends FieldState<
  T,
  number
> {
  readonly props: CommonFieldProps;

  constructor(
    mapper: FieldMapper<number, T> = float().required() as FieldMapper<number, T, any>,
    initialValue?: MaybeWrapped<T>,
  ) {
    super(mapper, initialValue);
    this.props = flattenBox(this.commonProps);
  }
}
