// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { UserSession } from '#lib/server/auth.ts';

declare global {
  namespace App {
    // interface Error {}

    interface Locals {
      session?: UserSession;
    }

    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }

  type PasswordCredentialOptions = {
    id: string;
    name?: string | null;
    password: string;
    origin: string;
    iconURL?: string | null;
  };

  class PasswordCredential extends Credential {
    readonly iconURL?: string | null;
    readonly name: string;
    readonly password: string;

    constructor(form: HTMLFormElement);
    constructor(options: PasswordCredentialOptions);
  }

  interface Window {
    PasswordCredential?: PasswordCredential;
  }
}

export {};
