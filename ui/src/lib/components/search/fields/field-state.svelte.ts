import { box } from 'svelte-toolbelt';
import { track } from '#lib/utils.ts';
import { type FieldMapper, type MaybeWrapped, unwrap } from './field-mapper.ts';

export type FieldError = {
  message: string;
};

export type CommonFieldProps = {
  onblur: () => void;
  'aria-invalid': boolean | undefined;
};

export type FieldValueState<Value> =
  | { value: Value; error?: undefined }
  | { value?: undefined; error: FieldError };

export class FieldState<Value, Input> {
  public input: Input | null;
  protected state: FieldValueState<Value>;
  protected touched: boolean;

  constructor(
    protected readonly mapper: FieldMapper<Input, Value>,
    initialValue?: MaybeWrapped<Value>,
  ) {
    const init = $derived(unwrap(initialValue));
    this.touched = $derived(track(false, init));
    this.input = $derived(init !== undefined ? this.mapper.encode(init) : null);
    this.state = $derived.by(() => {
      try {
        const value = this.mapper.parse(this.input);
        return { value };
      } catch (error: any) {
        return { error };
      }
    });
  }

  get errors(): FieldError[] {
    return this.touched && this.state.error ? [this.state.error] : [];
  }

  get value(): Value {
    if (this.state.error) {
      throw new Error('Field is in invalid state');
    }

    return this.state.value;
  }

  set value(value: Value | undefined) {
    this.input = value !== undefined ? this.mapper.encode(value) : null;
  }

  validate(): boolean {
    this.touched = true;
    return !this.state.error;
  }

  protected get commonProps() {
    return {
      onblur: () => {
        this.touched = true;
      },
      'aria-invalid': box.with(() => (this.touched && this.state.error ? true : undefined)),
    };
  }
}
