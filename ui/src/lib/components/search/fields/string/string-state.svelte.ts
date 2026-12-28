import { flattenBox } from '#lib/utils.ts';
import { type FieldMapper, type MaybeWrapped, string } from '../field-mapper.ts';
import { type CommonFieldProps, FieldState } from '../field-state.svelte.ts';

export class StringFieldState<T extends string | undefined = string> extends FieldState<T, string> {
  readonly props: CommonFieldProps;

  static required(initialValue?: MaybeWrapped<string>): StringFieldState {
    return new StringFieldState(string().required(), initialValue);
  }

  static optional(initialValue?: MaybeWrapped<string>): StringFieldState<string | undefined> {
    return new StringFieldState(string(), initialValue);
  }

  constructor(mapper: FieldMapper<string, T>, initialValue?: MaybeWrapped<T>) {
    super(mapper, initialValue);
    this.props = flattenBox(this.commonProps);
  }
}
