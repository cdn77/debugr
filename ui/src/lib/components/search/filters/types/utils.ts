export type Validateable = {
  validate(): boolean;
};

export function validateAll(...fields: Validateable[]): boolean {
  let valid = true;

  for (const field of fields) {
    if (!field.validate()) {
      valid = false;
    }
  }

  return valid;
}
