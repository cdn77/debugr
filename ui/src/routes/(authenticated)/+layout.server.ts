import { requireSession } from '#lib/server/auth.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
  const session = requireSession();

  return {
    backends: Iterator.from(session.backends.values())
      .map(({ login, name: user, config }) => ({
        id: config.id,
        login,
        user,
        name: config.name,
        levels: config.levels,
        context: config.context,
        entryTypes: config.entryTypes,
      }))
      .toArray(),
  };
};
