import { requireSession } from '#lib/server/auth.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { client } = requireSession(params.backend);

  return {
    entries: await client.getTaskEntries(params.id),
  };
};
