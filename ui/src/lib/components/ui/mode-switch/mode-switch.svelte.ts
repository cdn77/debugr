import { browser } from '$app/env';

let dark = $state(browser && document.documentElement.classList.contains('dark'));

export function isDark(): boolean {
  return dark;
}

export function toggleDark(): void {
  dark = !dark;

  if (browser) {
    document.documentElement.classList.toggle('dark', dark);
  }
}
